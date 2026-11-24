// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {EIP7702BatchFlashExecutor, IMorphoMarket} from "../src/EIP7702BatchFlashExecutor.sol";

contract ReplayMockToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amt) external {
        balanceOf[to] += amt;
    }

    function transfer(address to, uint256 amt) external returns (bool) {
        balanceOf[msg.sender] -= amt;
        balanceOf[to] += amt;
        return true;
    }

    function approve(address spender, uint256 amt) external returns (bool) {
        allowance[msg.sender][spender] = amt;
        return true;
    }

    function transferFrom(address from, address to, uint256 amt) external returns (bool) {
        if (allowance[from][msg.sender] != type(uint256).max) allowance[from][msg.sender] -= amt;
        balanceOf[from] -= amt;
        balanceOf[to] += amt;
        return true;
    }
}

contract ReplayMockMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external {
        ReplayMockToken(token).transfer(msg.sender, assets);
        EIP7702BatchFlashExecutor(payable(msg.sender)).onMorphoFlashLoan(assets, data);
        ReplayMockToken(token).transferFrom(msg.sender, address(this), assets);
    }
}

contract BatchExecutorReplayTest is Test {
    EIP7702BatchFlashExecutor internal exec; // EOA with delegated code
    ReplayMockToken internal token;
    address internal eoaAddr;
    uint256 internal eoaPk;
    address internal sessionAddr;
    address internal constant MORPHO = 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb;

    function setUp() public {
        vm.warp(1_700_000_000);
        (eoaAddr, eoaPk) = makeAddrAndKey("eoa");
        sessionAddr = makeAddr("session");

        EIP7702BatchFlashExecutor impl = new EIP7702BatchFlashExecutor();
        vm.etch(eoaAddr, address(impl).code); // simulate EIP-7702 delegation
        exec = EIP7702BatchFlashExecutor(payable(eoaAddr));

        vm.etch(MORPHO, address(new ReplayMockMorpho()).code);
        token = new ReplayMockToken();
        token.mint(MORPHO, 1_000e18);
    }

    function _payload(uint256 callNonce, uint16 maxSvrBidBps, uint256 bidWei)
        internal
        view
        returns (EIP7702BatchFlashExecutor.SessionPayload memory s)
    {
        s.policy = EIP7702BatchFlashExecutor.SessionKeyPolicy({
            sessionKey: sessionAddr,
            validUntil: uint48(block.timestamp + 1 hours),
            validAfter: uint48(block.timestamp - 1),
            maxSvrBidBps: maxSvrBidBps,
            maxFlashAmount: 500e18,
            nonce: 1
        });
        s.params.flashToken = address(token);
        s.params.flashAmount = 100e18;
        s.params.marketParams = IMorphoMarket.MarketParams(address(token), address(token), address(0), address(0), 0);
        s.params.builderBidWei = bidWei;
        s.callNonce = callNonce;
        s.policySignature = _signPolicy(s.policy);
    }

    function _signPolicy(EIP7702BatchFlashExecutor.SessionKeyPolicy memory p) internal view returns (bytes memory) {
        bytes32 domain = keccak256(
            abi.encode(
                exec.TYPE_HASH(),
                keccak256(bytes("EIP7702BatchFlashExecutor")),
                keccak256(bytes("1")),
                block.chainid,
                eoaAddr
            )
        );
        bytes32 structHash = keccak256(
            abi.encode(
                exec.SESSION_POLICY_TYPEHASH(),
                p.sessionKey,
                p.validUntil,
                p.validAfter,
                p.maxSvrBidBps,
                p.maxFlashAmount,
                p.nonce
            )
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(eoaPk, keccak256(abi.encodePacked("\x19\x01", domain, structHash)));
        return abi.encodePacked(r, s, v);
    }

    function test_ReplaySameCallNonceReverts() public {
        EIP7702BatchFlashExecutor.SessionPayload memory s = _payload(5, 0, 0);
        vm.prank(sessionAddr);
        exec.executeBatchLiquidationWithSession(s);
        assertTrue(exec.callNonceUsed(1, 5));

        vm.prank(sessionAddr);
        vm.expectRevert(abi.encodeWithSelector(EIP7702BatchFlashExecutor.NonceAlreadyUsed.selector, 1, 5));
        exec.executeBatchLiquidationWithSession(s);
    }

    function test_PolicyReusableWithFreshCallNonce() public {
        EIP7702BatchFlashExecutor.SessionPayload memory s1 = _payload(1, 0, 0);
        EIP7702BatchFlashExecutor.SessionPayload memory s2 = _payload(2, 0, 0);
        vm.prank(sessionAddr);
        exec.executeBatchLiquidationWithSession(s1);
        vm.prank(sessionAddr);
        exec.executeBatchLiquidationWithSession(s2);
    }

    function test_RevokedPolicyNonceReverts() public {
        vm.prank(sessionAddr);
        vm.expectRevert(EIP7702BatchFlashExecutor.Unauthorized.selector);
        exec.revokePolicyNonce(1);

        vm.prank(eoaAddr);
        exec.revokePolicyNonce(1);

        EIP7702BatchFlashExecutor.SessionPayload memory s = _payload(9, 0, 0);
        vm.prank(sessionAddr);
        vm.expectRevert(abi.encodeWithSelector(EIP7702BatchFlashExecutor.PolicyRevoked.selector, 1));
        exec.executeBatchLiquidationWithSession(s);
    }

    function test_SvrBidCapEnforcedForSession() public {
        vm.deal(eoaAddr, 1 ether);
        // Non-WETH surplus (and zero surplus) => any session bid exceeds the cap.
        EIP7702BatchFlashExecutor.SessionPayload memory s = _payload(3, 5000, 1 wei);
        vm.prank(sessionAddr);
        vm.expectRevert(EIP7702BatchFlashExecutor.SvrBidExceedsPolicyCap.selector);
        exec.executeBatchLiquidationWithSession(s);
    }
}
