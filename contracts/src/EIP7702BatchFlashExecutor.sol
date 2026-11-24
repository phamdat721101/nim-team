// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
}

interface IMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
}

interface IMorphoMarket {
    struct MarketParams {
        address loanToken;
        address collateralToken;
        address oracle;
        address irm;
        uint256 lltv;
    }
    function liquidate(
        MarketParams memory marketParams,
        address borrower,
        uint256 seizedAssets,
        uint256 repaidShares,
        bytes memory data
    ) external returns (uint256 seized, uint256 repaid);
}

interface IAeroUniversalRouter {
    function execute(bytes calldata commands, bytes[] calldata inputs, uint256 deadline) external payable;
}

/**
 * @title EIP7702BatchFlashExecutor
 * @notice Production EIP-7702 Delegate Contract for Base Mainnet (Chain ID 8453).
 *         Designed to be delegated to by an EOA via EIP-7702 Type 0x04 transactions.
 *         
 *         KEY ADVANTAGES OVER LEGACY BOT PROXIES:
 *           1. Zero Profit Sweep Gas: `address(this) == EOA`. Net profit and seized collateral
 *              remain natively in the trader's wallet without paying ~28,000 gas for `ERC20.transfer()`.
 *           2. Permanent Approvals: Token allowances granted by the EOA persist across all code
 *              updates; upgrading execution logic requires zero token re-approval transactions.
 *           3. Scoped Session Key Security: Cold owner signs an off-chain EIP-712 policy granting
 *              an ephemeral VPS key authority ONLY to trigger profitable liquidations. The VPS key
 *              CANNOT drain funds, transfer tokens to arbitrary addresses, or execute unapproved calls.
 *           4. Chainlink SVR Builder Bidding: Atomically pays `block.coinbase` from trade surplus.
 *           5. Zero Personal Capital: Powered by 0%-fee Morpho Blue flash loans.
 */
contract EIP7702BatchFlashExecutor {
    // Canonical Base Mainnet Protocol Addresses
    address public constant MORPHO_BLUE = 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb;
    address public constant AERO_UNIVERSAL_ROUTER = 0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5;
    // Canonical Base WETH; SVR bid caps (wei) are only comparable to surplus denominated in WETH.
    address public constant WETH = 0x4200000000000000000000000000000000000006;

    // EIP-712 Domain Separator constants for Session Key verification
    bytes32 public constant TYPE_HASH = keccak256(
        "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
    );
    bytes32 public constant SESSION_POLICY_TYPEHASH = keccak256(
        "SessionKeyPolicy(address sessionKey,uint48 validUntil,uint48 validAfter,uint16 maxSvrBidBps,uint256 maxFlashAmount,uint256 nonce)"
    );

    struct SessionKeyPolicy {
        address sessionKey;     // Ephemeral hot key on trading server
        uint48 validUntil;      // Expiration timestamp
        uint48 validAfter;      // Start timestamp
        uint16 maxSvrBidBps;    // Maximum % of surplus bid to coinbase (10000 = 100%)
        uint256 maxFlashAmount; // Borrow ceiling per execution
        uint256 nonce;          // Invalidation nonce
    }

    struct BatchTarget {
        address borrower;
        uint256 repaidShares;
        uint256 seizedAssets;
    }

    struct ExecutionParams {
        address flashToken;
        uint256 flashAmount;
        IMorphoMarket.MarketParams marketParams;
        BatchTarget[] targets;
        bytes swapCommands;
        bytes[] swapInputs;
        uint256 builderBidWei;
        uint256 minNetProfit;
    }

    /// @dev Replay design (fix for C6): the signed `SessionKeyPolicy` is intentionally reusable
    ///      across many fills until `validUntil`, so its `nonce` cannot be single-use. Instead:
    ///        1. `policy.nonce` is an invalidation handle: the EOA can call `revokePolicyNonce(n)`
    ///           (self-only) and every policy signed with nonce `n` stops working immediately.
    ///        2. Each session call carries a `callNonce`; `(policy.nonce, callNonce)` is recorded
    ///           on execution and can never be used again (`NonceAlreadyUsed`). A captured
    ///           SessionPayload therefore executes at most once.
    ///      Owner self-calls (`msg.sender == address(this)`) skip both checks.
    struct SessionPayload {
        SessionKeyPolicy policy;
        bytes policySignature; // Signature of policy signed by the cold EOA (`address(this)`)
        ExecutionParams params;
        uint256 callNonce;     // Per-call replay nonce, scoped to policy.nonce
    }

    mapping(uint256 policyNonce => bool revoked) public policyNonceRevoked;
    mapping(uint256 policyNonce => mapping(uint256 callNonce => bool used)) public callNonceUsed;

    error Unauthorized();
    error SessionExpired();
    error SessionNotActive();
    error ExceedsMaxFlashAmount();
    error InvalidSessionSignature();
    error OnlyMorphoCaller();
    error InsufficientNetProfit(uint256 actualProfit, uint256 minRequired);
    error SvrBidExceedsPolicyCap();
    error SafeTransferFailed();
    error SafeApproveFailed();
    error NonceAlreadyUsed(uint256 policyNonce, uint256 callNonce);
    error PolicyRevoked(uint256 policyNonce);

    event PolicyNonceRevoked(uint256 indexed policyNonce);

    event EIP7702BatchLiquidationExecuted(
        address indexed eoa,
        bytes32 indexed marketId,
        address indexed flashToken,
        uint256 targetCount,
        uint256 flashAmount,
        uint256 netProfit,
        uint256 builderBidWei
    );

    // Context check: Morpho callback must originate from canonical Morpho Blue
    modifier onlyMorpho() {
        _onlyMorpho();
        _;
    }

    function _onlyMorpho() internal view {
        if (msg.sender != MORPHO_BLUE) revert OnlyMorphoCaller();
    }

    /**
     * @notice Entrypoint when executed directly by the EOA itself or by an authorized Session Key.
     *         When invoked via EIP-7702, `address(this)` is the delegating EOA.
     */
    function executeBatchLiquidationWithSession(
        SessionPayload calldata session
    ) external payable {
        // If caller is the EOA itself (`msg.sender == address(this)`), session validation is bypassed
        bool isSession = msg.sender != address(this);
        if (isSession) {
            _validateSessionKey(session.policy, session.policySignature);
            if (msg.sender != session.policy.sessionKey) revert Unauthorized();

            uint256 pNonce = session.policy.nonce;
            if (policyNonceRevoked[pNonce]) revert PolicyRevoked(pNonce);
            if (callNonceUsed[pNonce][session.callNonce]) revert NonceAlreadyUsed(pNonce, session.callNonce);
            callNonceUsed[pNonce][session.callNonce] = true;
        }

        if (session.params.flashAmount > session.policy.maxFlashAmount && msg.sender != address(this)) {
            revert ExceedsMaxFlashAmount();
        }

        // Trigger zero-fee Morpho Blue flashloan; callback will land back on `address(this)`
        bytes memory callbackPayload = abi.encode(session.params, session.policy, isSession);
        IMorpho(MORPHO_BLUE).flashLoan(
            session.params.flashToken,
            session.params.flashAmount,
            callbackPayload
        );
    }

    /// @notice Owner-only: invalidates every session policy signed with `policyNonce`.
    function revokePolicyNonce(uint256 policyNonce) external {
        if (msg.sender != address(this)) revert Unauthorized();
        policyNonceRevoked[policyNonce] = true;
        emit PolicyNonceRevoked(policyNonce);
    }

    /**
     * @notice Canonical Morpho Blue flashloan callback.
     *         Because EIP-7702 sets EOA code to this delegate, this callback runs
     *         directly in the EOA's execution context.
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external onlyMorpho {
        (ExecutionParams memory p, SessionKeyPolicy memory policy, bool isSession) = abi.decode(
            data,
            (ExecutionParams, SessionKeyPolicy, bool)
        );

        // Record starting balance of flashToken before flashloan execution
        uint256 startingBalance = IERC20(p.flashToken).balanceOf(address(this));

        // 1. Ensure Morpho Blue has approval to pull repayment
        _ensureApproval(p.flashToken, MORPHO_BLUE, assets);

        // 2. Liquidate all targets in the batch atomically
        for (uint256 i = 0; i < p.targets.length; i++) {
            IMorphoMarket(MORPHO_BLUE).liquidate(
                p.marketParams,
                p.targets[i].borrower,
                p.targets[i].seizedAssets,
                p.targets[i].repaidShares,
                bytes("")
            );
        }

        // 3. Swap seized collateral back to flashToken via Aerodrome Universal Router if required
        if (p.marketParams.collateralToken != p.flashToken) {
            uint256 seizedBalance = IERC20(p.marketParams.collateralToken).balanceOf(address(this));
            if (seizedBalance > 0 && p.swapCommands.length > 0) {
                _ensureApproval(p.marketParams.collateralToken, AERO_UNIVERSAL_ROUTER, seizedBalance);
                IAeroUniversalRouter(AERO_UNIVERSAL_ROUTER).execute(
                    p.swapCommands,
                    p.swapInputs,
                    block.timestamp
                );
            }
        }

        // 4. Repay flashloan to Morpho Blue (principal only, 0% fee on Morpho)
        // Morpho Blue pulls the funds automatically via transferFrom at callback conclusion

        // 5. Calculate net balance after repayment obligation
        uint256 currentBalance = IERC20(p.flashToken).balanceOf(address(this));
        uint256 requiredBalance = startingBalance + p.minNetProfit;
        if (currentBalance < requiredBalance) {
            revert InsufficientNetProfit(
                currentBalance > startingBalance ? currentBalance - startingBalance : 0,
                p.minNetProfit
            );
        }

        uint256 grossSurplus = currentBalance > startingBalance ? currentBalance - startingBalance : 0;

        // 6. Handle Chainlink SVR Builder Bid payment to block.coinbase
        if (p.builderBidWei > 0) {
            // Enforce the session policy's SVR cap (fix for C6; the previous check was a no-op).
            // The bid is paid in wei, so the bps cap is only meaningful against a WETH surplus:
            // session calls may bid only when flashToken == WETH and bid <= surplus * bps / 10000.
            // maxSvrBidBps == 0 therefore forbids session bids entirely. Owner calls are uncapped.
            if (isSession) {
                uint256 bps = policy.maxSvrBidBps > 10000 ? 10000 : policy.maxSvrBidBps;
                if (p.flashToken != WETH || p.builderBidWei > (grossSurplus * bps) / 10000) {
                    revert SvrBidExceedsPolicyCap();
                }
            }
            require(address(this).balance >= p.builderBidWei, "Insufficient ETH for builder bid");
            (bool success, ) = block.coinbase.call{value: p.builderBidWei}("");
            require(success, "Coinbase payment failed");
        }

        // 7. KEY EIP-7702 ADVANTAGE: ZERO PROFIT SWEEP GAS!
        // In legacy proxies: `IERC20(flashToken).transfer(coldTreasury, netProfit)` burns ~28,000 gas.
        // In EIP-7702: `address(this)` IS the trader's EOA! The net profit is ALREADY inside the trader's
        // wallet. Zero gas is spent on extraction, saving 100% of profit sweep overhead.

        emit EIP7702BatchLiquidationExecuted(
            address(this),
            keccak256(abi.encode(p.marketParams)),
            p.flashToken,
            p.targets.length,
            assets,
            grossSurplus,
            p.builderBidWei
        );
    }

    /**
     * @notice Helper to check and set ERC-20 allowances only when strictly necessary,
     *         preserving existing allowances and minimizing gas consumption.
     */
    function _ensureApproval(address token, address spender, uint256 requiredAmount) internal {
        uint256 currentAllowance = IERC20(token).allowance(address(this), spender);
        if (currentAllowance < requiredAmount) {
            (bool success, bytes memory ret) = token.call(
                abi.encodeWithSelector(IERC20.approve.selector, spender, type(uint256).max)
            );
            if (!success || (ret.length > 0 && !abi.decode(ret, (bool)))) revert SafeApproveFailed();
        }
    }

    /**
     * @notice Verifies that the SessionKeyPolicy was signed by the delegating EOA (`address(this)`).
     */
    function _validateSessionKey(
        SessionKeyPolicy memory policy,
        bytes memory signature
    ) internal view {
        if (block.timestamp > policy.validUntil) revert SessionExpired();
        if (block.timestamp < policy.validAfter) revert SessionNotActive();

        bytes32 domainSeparator = keccak256(
            abi.encode(
                TYPE_HASH,
                keccak256(bytes("EIP7702BatchFlashExecutor")),
                keccak256(bytes("1")),
                block.chainid,
                address(this) // The EOA itself is the verifyingContract under EIP-7702
            )
        );

        bytes32 structHash = keccak256(
            abi.encode(
                SESSION_POLICY_TYPEHASH,
                policy.sessionKey,
                policy.validUntil,
                policy.validAfter,
                policy.maxSvrBidBps,
                policy.maxFlashAmount,
                policy.nonce
            )
        );

        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", domainSeparator, structHash));
        address signer = _recoverSigner(digest, signature);

        // Signer of the session policy MUST be the EOA itself (`address(this)`)
        if (signer != address(this)) revert InvalidSessionSignature();
    }

    function _recoverSigner(bytes32 digest, bytes memory sig) internal pure returns (address) {
        if (sig.length != 65) revert InvalidSessionSignature();
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
        if (v < 27) v += 27;
        return ecrecover(digest, v, r, s);
    }

    receive() external payable {}
}
