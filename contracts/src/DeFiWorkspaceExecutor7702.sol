// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IWorkspaceERC20 {
    function approve(address spender, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
}

/// @title DeFiWorkspaceExecutor7702
/// @notice EIP-7702 delegate for an EOA (`address(this)` == the user's EOA). Successor of
///         FlashJITRelayer7702 that fixes findings C1–C5:
///         - C1: session config/revoke are self-only.
///         - C2: a foreign caller can only execute with a configured, unexpired session key.
///         - C3: EIP-712 typed signature + used-nonce map (no replay).
///         - C4: flash callbacks check the immutable lender address AND the transient lock.
///         - C5: ERC-7201 slot is the real computed constant.
/// @dev Packed stream format is byte-identical to FlashJITRelayer7702 / scripts/lib/yul-packer.ts:
///      repeated frames of [target: 20B][value: uint128 16B][dataLen: uint16 2B][calldata: dataLen B].
///      Decoding is done with plain Solidity calldata slices (out-of-bounds slices revert).
///
///      Morpho repayment: the callback data is `abi.encode(address loanToken, bytes innerPacked)`
///      (same as FlashJITRelayer7702). After the inner stream runs, the contract itself approves
///      MORPHO for exactly `assets` of `loanToken`; Morpho pulls it. Balancer V2 is repaid by an
///      explicit transfer of amount+fee per token. Uniswap v4 settlement must be done inside the
///      stream (PoolManager must be allowlisted for session calls).
contract DeFiWorkspaceExecutor7702 {
    /// @custom:storage-location erc7201:defiworkspace.7702.executor.storage
    struct ExecutorStorage {
        address sessionKey;
        uint48 sessionExpiry;
        uint256 epoch;
        mapping(uint256 epoch => mapping(address target => bool allowed)) allowed;
        mapping(uint256 nonce => bool used) usedNonce;
    }

    // keccak256(abi.encode(uint256(keccak256("defiworkspace.7702.executor.storage")) - 1)) & ~bytes32(uint256(0xff))
    bytes32 internal constant _STORAGE_SLOT = 0x97f1b263649f4d5e367c9cbe053e65c6d16d33f412ac1568a431a0d98b453900;

    // EIP-1153 slot: 0 = idle, 1 = owner (self) execution, 2 = session-key execution.
    // keccak256("defiworkspace.7702.executor.lock")
    bytes32 internal constant _LOCK_SLOT = 0x4f69795dcbd6d872d6ac7f7e197c64ed7f94636ed059a77b40d624aaed8e4976;
    uint256 internal constant _MODE_OWNER = 1;
    uint256 internal constant _MODE_SESSION = 2;

    uint256 public constant MAX_SESSION_DURATION = 24 hours;

    bytes32 public constant DOMAIN_TYPEHASH =
        keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");
    bytes32 public constant EXECUTE_FILL_TYPEHASH = keccak256(
        "ExecuteFill(address profitToken,uint256 minProfit,uint256 deadline,uint256 nonce,bytes32 packedHash)"
    );

    bytes4 internal constant _SEL_TRANSFER = 0xa9059cbb; // transfer(address,uint256)
    bytes4 internal constant _SEL_APPROVE = 0x095ea7b3; // approve(address,uint256)
    bytes4 internal constant _SEL_TRANSFER_FROM = 0x23b872dd; // transferFrom(address,address,uint256)

    uint256 internal constant _SECP256K1_HALF_N =
        0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0;

    address public immutable MORPHO;
    address public immutable BALANCER_VAULT;
    address public immutable POOL_MANAGER;

    error Unauthorized();
    error InvalidSessionKey();
    error InvalidExpiry();
    error SessionExpired();
    error DeadlineExpired();
    error NonceAlreadyUsed(uint256 nonce);
    error Reentrant();
    error TargetNotAllowed(address target);
    error SelectorForbidden(uint256 stepIndex, bytes4 selector);
    error PackedCallFailed(uint256 stepIndex);
    error InsufficientProfit(uint256 balanceBefore, uint256 balanceAfter);
    error RepayFailed();

    event SessionConfigured(address indexed sessionKey, uint48 expiry, uint256 indexed epoch, uint256 targetCount);
    event SessionRevoked(uint256 indexed newEpoch);
    event PackedFillExecuted(
        address indexed caller, address indexed profitToken, uint256 profit, uint256 nonce, bool sessionCall
    );

    constructor(address morpho, address balancerVault, address poolManager) {
        MORPHO = morpho;
        BALANCER_VAULT = balancerVault;
        POOL_MANAGER = poolManager;
    }

    modifier onlySelf() {
        if (msg.sender != address(this)) revert Unauthorized();
        _;
    }

    // ------------------------------------------------------------------ session admin (C1)

    /// @notice Installs a session key with a fresh allowlist (previous allowlist is discarded).
    function configureSession(address key, uint48 expiry, address[] calldata targets) external onlySelf {
        if (key == address(0)) revert InvalidSessionKey();
        if (expiry <= block.timestamp || expiry > block.timestamp + MAX_SESSION_DURATION) revert InvalidExpiry();

        ExecutorStorage storage $ = _s();
        uint256 newEpoch = ++$.epoch;
        $.sessionKey = key;
        $.sessionExpiry = expiry;
        for (uint256 i = 0; i < targets.length; ++i) {
            $.allowed[newEpoch][targets[i]] = true;
        }
        emit SessionConfigured(key, expiry, newEpoch, targets.length);
    }

    /// @notice Clears the session key and invalidates the whole allowlist in O(1) via an epoch bump.
    function revokeSession() external onlySelf {
        ExecutorStorage storage $ = _s();
        $.sessionKey = address(0);
        $.sessionExpiry = 0;
        uint256 newEpoch = ++$.epoch;
        emit SessionRevoked(newEpoch);
    }

    // ------------------------------------------------------------------ execution (C2, C3)

    /// @notice Executes a packed call stream as the EOA. The owner (self-call) is unrestricted;
    ///         anyone else needs an EIP-712 signature from the active session key.
    function executePackedFill(
        address profitToken,
        uint256 minProfit,
        uint256 deadline,
        uint256 nonce,
        bytes calldata packed,
        bytes calldata sig
    ) external payable {
        if (_lockMode() != 0) revert Reentrant();

        bool sessionCall = msg.sender != address(this);
        if (sessionCall) {
            ExecutorStorage storage $ = _s();
            address key = $.sessionKey;
            if (key == address(0)) revert Unauthorized();
            if (block.timestamp > $.sessionExpiry) revert SessionExpired();
            if (block.timestamp > deadline) revert DeadlineExpired();
            if ($.usedNonce[nonce]) revert NonceAlreadyUsed(nonce);
            $.usedNonce[nonce] = true;

            bytes32 digest = hashExecuteFill(profitToken, minProfit, deadline, nonce, keccak256(packed));
            if (_recover(digest, sig) != key) revert Unauthorized();
        }

        uint256 balBefore = _balanceOf(profitToken);

        _setLock(sessionCall ? _MODE_SESSION : _MODE_OWNER);
        _executeStream(packed, sessionCall);
        _setLock(0);

        uint256 balAfter = _balanceOf(profitToken);
        if (balAfter < balBefore || balAfter - balBefore < minProfit) {
            revert InsufficientProfit(balBefore, balAfter);
        }

        emit PackedFillExecuted(msg.sender, profitToken, balAfter - balBefore, nonce, sessionCall);
    }

    // ------------------------------------------------------------------ flash callbacks (C4)

    /// @notice Morpho Blue flash-loan callback. `data = abi.encode(address loanToken, bytes innerPacked)`.
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external {
        bool sessionMode = _requireCallback(MORPHO);
        address loanToken = address(uint160(uint256(bytes32(data[0:32]))));
        _executeStream(_abiBytesAt(data, 32), sessionMode);
        if (!IWorkspaceERC20(loanToken).approve(MORPHO, assets)) revert RepayFailed();
    }

    /// @notice Balancer V2 flash-loan callback. `userData` is a packed stream.
    function receiveFlashLoan(
        address[] calldata tokens,
        uint256[] calldata amounts,
        uint256[] calldata feeAmounts,
        bytes calldata userData
    ) external {
        bool sessionMode = _requireCallback(BALANCER_VAULT);
        _executeStream(userData, sessionMode);
        for (uint256 i = 0; i < tokens.length; ++i) {
            if (!IWorkspaceERC20(tokens[i]).transfer(msg.sender, amounts[i] + feeAmounts[i])) revert RepayFailed();
        }
    }

    /// @notice Uniswap v4 PoolManager unlock callback. `data` is a packed stream that must settle deltas.
    function unlockCallback(bytes calldata data) external returns (bytes memory) {
        bool sessionMode = _requireCallback(POOL_MANAGER);
        _executeStream(data, sessionMode);
        return "";
    }

    // ------------------------------------------------------------------ views

    function domainSeparator() public view returns (bytes32) {
        return keccak256(
            abi.encode(
                DOMAIN_TYPEHASH,
                keccak256(bytes("DeFiWorkspaceExecutor7702")),
                keccak256(bytes("1")),
                block.chainid,
                address(this)
            )
        );
    }

    function hashExecuteFill(
        address profitToken,
        uint256 minProfit,
        uint256 deadline,
        uint256 nonce,
        bytes32 packedHash
    ) public view returns (bytes32) {
        bytes32 structHash =
            keccak256(abi.encode(EXECUTE_FILL_TYPEHASH, profitToken, minProfit, deadline, nonce, packedHash));
        return keccak256(abi.encodePacked("\x19\x01", domainSeparator(), structHash));
    }

    function sessionKey() external view returns (address) {
        return _s().sessionKey;
    }

    function sessionExpiry() external view returns (uint48) {
        return _s().sessionExpiry;
    }

    function sessionEpoch() external view returns (uint256) {
        return _s().epoch;
    }

    function isTargetAllowed(address target) public view returns (bool) {
        ExecutorStorage storage $ = _s();
        return $.allowed[$.epoch][target];
    }

    function nonceUsed(uint256 nonce) external view returns (bool) {
        return _s().usedNonce[nonce];
    }

    function storageSlot() external pure returns (bytes32) {
        return _STORAGE_SLOT;
    }

    // ------------------------------------------------------------------ internals

    /// @dev Executes frames [target 20B][value 16B][len 2B][data len B]. In session mode every target
    ///      must be allowlisted in the current epoch, self-calls are forbidden, and token-moving
    ///      selectors may only point at self or allowlisted addresses.
    function _executeStream(bytes calldata stream, bool sessionMode) internal {
        uint256 ptr = 0;
        uint256 step = 0;
        while (ptr < stream.length) {
            address target = address(bytes20(stream[ptr:ptr + 20]));
            uint256 value = uint128(bytes16(stream[ptr + 20:ptr + 36]));
            uint256 len = uint16(bytes2(stream[ptr + 36:ptr + 38]));
            bytes calldata callData = stream[ptr + 38:ptr + 38 + len];
            ptr += 38 + len;

            if (sessionMode) _checkSessionStep(step, target, callData);

            (bool ok,) = target.call{value: value}(callData);
            if (!ok) revert PackedCallFailed(step);
            unchecked {
                ++step;
            }
        }
    }

    function _checkSessionStep(uint256 step, address target, bytes calldata callData) internal view {
        // A session stream must never re-enter the EOA as itself (would pass onlySelf).
        if (target == address(this) || !isTargetAllowed(target)) revert TargetNotAllowed(target);
        if (callData.length < 4) return;

        bytes4 sel = bytes4(callData[0:4]);
        if (sel == _SEL_TRANSFER || sel == _SEL_APPROVE) {
            if (callData.length < 36 || !_recipientOk(callData[4:36])) revert SelectorForbidden(step, sel);
        } else if (sel == _SEL_TRANSFER_FROM) {
            if (callData.length < 68 || !_recipientOk(callData[36:68])) revert SelectorForbidden(step, sel);
        }
    }

    function _recipientOk(bytes calldata word) internal view returns (bool) {
        uint256 raw = uint256(bytes32(word));
        if (raw >> 160 != 0) return false; // dirty high bits: refuse rather than guess token semantics
        address who = address(uint160(raw));
        return who == address(this) || isTargetAllowed(who);
    }

    /// @dev Returns the `bytes` value whose ABI head offset sits at `data[headPos:headPos+32]`.
    function _abiBytesAt(bytes calldata data, uint256 headPos) internal pure returns (bytes calldata) {
        uint256 off = uint256(bytes32(data[headPos:headPos + 32]));
        uint256 len = uint256(bytes32(data[off:off + 32]));
        return data[off + 32:off + 32 + len];
    }

    function _requireCallback(address expectedLender) internal view returns (bool sessionMode) {
        if (msg.sender != expectedLender || expectedLender == address(0)) revert Unauthorized();
        uint256 mode = _lockMode();
        if (mode == 0) revert Unauthorized();
        return mode == _MODE_SESSION;
    }

    function _lockMode() internal view returns (uint256 mode) {
        bytes32 slot = _LOCK_SLOT;
        assembly {
            mode := tload(slot)
        }
    }

    function _setLock(uint256 mode) internal {
        bytes32 slot = _LOCK_SLOT;
        assembly {
            tstore(slot, mode)
        }
    }

    function _balanceOf(address token) internal view returns (uint256) {
        if (token == address(0)) return address(this).balance;
        return IWorkspaceERC20(token).balanceOf(address(this));
    }

    function _s() internal pure returns (ExecutorStorage storage $) {
        assembly {
            $.slot := _STORAGE_SLOT
        }
    }

    function _recover(bytes32 digest, bytes calldata sig) internal pure returns (address) {
        if (sig.length != 65) return address(0);
        bytes32 r = bytes32(sig[0:32]);
        bytes32 s = bytes32(sig[32:64]);
        uint8 v = uint8(sig[64]);
        if (v < 27) v += 27;
        if (v != 27 && v != 28) return address(0);
        if (uint256(s) > _SECP256K1_HALF_N) return address(0);
        return ecrecover(digest, v, r, s);
    }

    receive() external payable {}
}
