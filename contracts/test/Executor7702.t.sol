// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test} from "forge-std/Test.sol";
import {DeFiWorkspaceExecutor7702} from "../src/DeFiWorkspaceExecutor7702.sol";

contract MockERC20 {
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

interface IMorphoCallback {
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external;
}

contract MockMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external {
        MockERC20(token).transfer(msg.sender, assets);
        IMorphoCallback(msg.sender).onMorphoFlashLoan(assets, data);
        MockERC20(token).transferFrom(msg.sender, address(this), assets);
    }
}

/// @dev Stand-in for a profitable venue: pays out tokens it holds.
contract MockVenue {
    function pay(address token, address to, uint256 amt) external {
        MockERC20(token).transfer(to, amt);
    }
}

contract Executor7702Test is Test {
    DeFiWorkspaceExecutor7702 internal impl;
    DeFiWorkspaceExecutor7702 internal eoa; // the EOA with delegated code
    MockERC20 internal token;
    MockMorpho internal morpho;
    MockVenue internal venue;

    address internal eoaAddr;
    address internal sessionAddr;
    uint256 internal sessionPk;
    address internal attacker = makeAddr("attacker");

    function setUp() public {
        vm.warp(1_700_000_000);
        token = new MockERC20();
        morpho = new MockMorpho();
        venue = new MockVenue();
        impl = new DeFiWorkspaceExecutor7702(address(morpho), makeAddr("balancer"), makeAddr("poolManager"));

        (eoaAddr,) = makeAddrAndKey("eoa");
        (sessionAddr, sessionPk) = makeAddrAndKey("session");
        // Simulate EIP-7702 delegation: the EOA runs the delegate's runtime code against its own storage.
        vm.etch(eoaAddr, address(impl).code);
        eoa = DeFiWorkspaceExecutor7702(payable(eoaAddr));

        token.mint(address(morpho), 1_000e18);
        token.mint(address(venue), 1_000e18);
    }

    // ----------------------------------------------------------------- helpers

    function _frame(address target, uint256 value, bytes memory data) internal pure returns (bytes memory) {
        return abi.encodePacked(target, uint128(value), uint16(data.length), data);
    }

    function _configure(address[] memory targets) internal {
        vm.prank(eoaAddr);
        eoa.configureSession(sessionAddr, uint48(block.timestamp + 1 hours), targets);
    }

    function _defaultTargets() internal view returns (address[] memory t) {
        t = new address[](3);
        t[0] = address(morpho);
        t[1] = address(venue);
        t[2] = address(token);
    }

    function _sign(uint256 pk, uint256 minProfit, uint256 deadline, uint256 nonce, bytes memory packed)
        internal
        view
        returns (bytes memory)
    {
        bytes32 digest = eoa.hashExecuteFill(address(token), minProfit, deadline, nonce, keccak256(packed));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(pk, digest);
        return abi.encodePacked(r, s, v);
    }

    /// @dev Flash-borrow 100 from Morpho; inside the callback the venue pays the EOA `profit`.
    function _profitStream(uint256 profit) internal view returns (bytes memory) {
        bytes memory inner =
            _frame(address(venue), 0, abi.encodeCall(MockVenue.pay, (address(token), eoaAddr, profit)));
        bytes memory cbData = abi.encode(address(token), inner);
        return _frame(address(morpho), 0, abi.encodeCall(MockMorpho.flashLoan, (address(token), 100e18, cbData)));
    }

    function _execAsRelayer(uint256 minProfit, uint256 nonce, bytes memory packed, bytes memory sig) internal {
        vm.prank(attacker);
        eoa.executePackedFill(address(token), minProfit, block.timestamp + 60, nonce, packed, sig);
    }

    // ----------------------------------------------------------------- tests

    function test_01_ForeignCallerCannotConfigureSession() public {
        vm.prank(attacker);
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        eoa.configureSession(attacker, uint48(block.timestamp + 1 hours), _defaultTargets());

        vm.prank(attacker);
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        eoa.revokeSession();
    }

    function test_02_NoSessionKeyForeignCallerUnauthorized() public {
        bytes memory packed = _frame(address(token), 0, abi.encodeCall(MockERC20.transfer, (attacker, 1)));
        vm.prank(attacker);
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        eoa.executePackedFill(address(token), 0, block.timestamp + 60, 1, packed, "");
    }

    function test_03_ReplaySameNonceReverts() public {
        _configure(_defaultTargets());
        bytes memory packed = _profitStream(5e18);
        bytes memory sig = _sign(sessionPk, 1e18, block.timestamp + 60, 7, packed);
        _execAsRelayer(1e18, 7, packed, sig);

        vm.expectRevert(abi.encodeWithSelector(DeFiWorkspaceExecutor7702.NonceAlreadyUsed.selector, 7));
        _execAsRelayer(1e18, 7, packed, sig);
    }

    function test_04_SpoofedMorphoCallbackReverts() public {
        bytes memory inner = _frame(address(token), 0, abi.encodeCall(MockERC20.transfer, (attacker, 1)));
        bytes memory data = abi.encode(address(token), inner);

        vm.prank(attacker);
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        eoa.onMorphoFlashLoan(1, data);

        // Real Morpho address, but no active transient lock.
        vm.prank(address(morpho));
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        eoa.onMorphoFlashLoan(1, data);
    }

    function test_05_SessionTransferToForeignEoaForbidden() public {
        _configure(_defaultTargets());
        bytes memory packed = _frame(address(token), 0, abi.encodeCall(MockERC20.transfer, (attacker, 1e18)));
        bytes memory sig = _sign(sessionPk, 0, block.timestamp + 60, 1, packed);
        vm.expectRevert(
            abi.encodeWithSelector(DeFiWorkspaceExecutor7702.SelectorForbidden.selector, 0, MockERC20.transfer.selector)
        );
        _execAsRelayer(0, 1, packed, sig);
    }

    function test_06_TargetNotAllowlistedReverts() public {
        address[] memory t = new address[](1);
        t[0] = address(morpho);
        _configure(t);
        bytes memory packed = _frame(address(venue), 0, abi.encodeCall(MockVenue.pay, (address(token), eoaAddr, 1)));
        bytes memory sig = _sign(sessionPk, 0, block.timestamp + 60, 1, packed);
        vm.expectRevert(abi.encodeWithSelector(DeFiWorkspaceExecutor7702.TargetNotAllowed.selector, address(venue)));
        _execAsRelayer(0, 1, packed, sig);
    }

    function test_07_ExpiredSessionReverts() public {
        _configure(_defaultTargets());
        vm.warp(block.timestamp + 2 hours);
        bytes memory packed = _profitStream(5e18);
        bytes memory sig = _sign(sessionPk, 0, block.timestamp + 60, 1, packed);
        vm.expectRevert(DeFiWorkspaceExecutor7702.SessionExpired.selector);
        _execAsRelayer(0, 1, packed, sig);
    }

    function test_08_HappyPathSessionProfit() public {
        _configure(_defaultTargets());
        bytes memory packed = _profitStream(5e18);
        bytes memory sig = _sign(sessionPk, 4e18, block.timestamp + 60, 42, packed);
        _execAsRelayer(4e18, 42, packed, sig);

        assertEq(token.balanceOf(eoaAddr), 5e18, "profit stays in EOA");
        assertEq(token.balanceOf(address(morpho)), 1_000e18, "morpho repaid");
        assertTrue(eoa.nonceUsed(42));
    }

    function test_09_MinProfitNotMetReverts() public {
        _configure(_defaultTargets());
        bytes memory packed = _profitStream(1e18);
        bytes memory sig = _sign(sessionPk, 2e18, block.timestamp + 60, 1, packed);
        vm.expectRevert(abi.encodeWithSelector(DeFiWorkspaceExecutor7702.InsufficientProfit.selector, 0, 1e18));
        _execAsRelayer(2e18, 1, packed, sig);
    }

    function test_10_RevokeThenOldKeyFails() public {
        _configure(_defaultTargets());
        vm.prank(eoaAddr);
        eoa.revokeSession();
        assertFalse(eoa.isTargetAllowed(address(morpho)), "allowlist reset by epoch bump");

        bytes memory packed = _profitStream(5e18);
        bytes memory sig = _sign(sessionPk, 0, block.timestamp + 60, 1, packed);
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        _execAsRelayer(0, 1, packed, sig);
    }

    function test_11_StorageSlotMatchesErc7201Formula() public view {
        bytes32 expected = keccak256(abi.encode(uint256(keccak256("defiworkspace.7702.executor.storage")) - 1))
            & ~bytes32(uint256(0xff));
        assertEq(impl.storageSlot(), expected);
    }

    // ----------------------------------------------------------------- extra guards

    function test_SessionCannotTargetSelf() public {
        address[] memory t = new address[](1);
        t[0] = eoaAddr;
        _configure(t);
        bytes memory packed = _frame(eoaAddr, 0, abi.encodeCall(DeFiWorkspaceExecutor7702.revokeSession, ()));
        bytes memory sig = _sign(sessionPk, 0, block.timestamp + 60, 1, packed);
        vm.expectRevert(abi.encodeWithSelector(DeFiWorkspaceExecutor7702.TargetNotAllowed.selector, eoaAddr));
        _execAsRelayer(0, 1, packed, sig);
    }

    function test_ExpiryOver24hRejected() public {
        vm.prank(eoaAddr);
        vm.expectRevert(DeFiWorkspaceExecutor7702.InvalidExpiry.selector);
        eoa.configureSession(sessionAddr, uint48(block.timestamp + 24 hours + 1), _defaultTargets());
    }

    function test_WrongSignerRejected() public {
        _configure(_defaultTargets());
        (, uint256 otherPk) = makeAddrAndKey("other");
        bytes memory packed = _profitStream(5e18);
        bytes memory sig = _sign(otherPk, 0, block.timestamp + 60, 1, packed);
        vm.expectRevert(DeFiWorkspaceExecutor7702.Unauthorized.selector);
        _execAsRelayer(0, 1, packed, sig);
    }

    function test_OwnerSelfCallUnrestricted() public {
        bytes memory packed = _profitStream(3e18);
        vm.prank(eoaAddr);
        eoa.executePackedFill(address(token), 3e18, 0, 0, packed, "");
        assertEq(token.balanceOf(eoaAddr), 3e18);
    }
}
