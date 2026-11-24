// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
}

interface IBalancerVault {
    function flashLoan(
        address recipient,
        address[] calldata tokens,
        uint256[] calldata amounts,
        bytes calldata userData
    ) external;
}

interface IPoolManagerV4 {
    function unlock(bytes calldata data) external returns (bytes memory);
}

interface IERC20 {
    function approve(address spender, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
}

/// @title FlashJITRelayer7702
/// @notice EIP-7702 EOA delegate & standalone flash executor for zero-inventory intent execution.
/// @dev Uses ERC-7201 namespaced storage, EIP-1153 transient locks, and Yul packed calldata streams.
contract FlashJITRelayer7702 {
    /// @custom:storage-location erc7201:flashjit.7702.relayer.storage
    struct RelayerStorage {
        address sessionKey;
        uint48 sessionExpiry;
        mapping(address target => bool allowed) allowedTargets;
    }

    // keccak256(abi.encode(uint256(keccak256("flashjit.7702.relayer.storage")) - 1)) & ~bytes32(uint256(0xff))
    bytes32 private constant _STORAGE_SLOT =
        0x6e4b91a2c8d3f70519e4a2b8c6d0f4e8a2c6b0d4e8f2a6c0b4d8e2f6a0c4b800;

    // EIP-1153 transient storage slot for active callback validation
    bytes32 private constant _TRANSIENT_LOCK_SLOT =
        0x9a1c3e5f7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e3b5d7f9a1c3e5f7b9d00;

    error Unauthorized();
    error SessionExpired();
    error TargetNotAllowed(address target);
    error PackedCallFailed(uint256 stepIndex);
    error InsufficientProfit(uint256 balanceBefore, uint256 balanceAfter);

    /// @notice Configures session key and target permissions.
    function configureSession(
        address _sessionKey,
        uint48 _sessionExpiry,
        address[] calldata _targets
    ) external {
        RelayerStorage storage $ = _getStorage();
        $.sessionKey = _sessionKey;
        $.sessionExpiry = _sessionExpiry;

        for (uint256 i = 0; i < _targets.length; ++i) {
            $.allowedTargets[_targets[i]] = true;
        }
    }

    /// @notice Emergency revocation of session key and target permissions.
    function revokeSession(address[] calldata _targets) external {
        RelayerStorage storage $ = _getStorage();
        $.sessionKey = address(0);
        $.sessionExpiry = 0;

        for (uint256 i = 0; i < _targets.length; ++i) {
            $.allowedTargets[_targets[i]] = false;
        }
    }

    /// @notice Primary execution entry point invoked by session key or owner.
    function executePackedFill(
        address profitToken,
        uint256 minProfit,
        uint256 deadline,
        bytes calldata packedCalls,
        bytes calldata sessionSig
    ) external payable {
        RelayerStorage storage $ = _getStorage();

        if (msg.sender != address(this) && $.sessionKey != address(0)) {
            if (block.timestamp > deadline || block.timestamp > $.sessionExpiry) {
                revert SessionExpired();
            }

            bytes32 digest = keccak256(
                abi.encodePacked(
                    "\x19Ethereum Signed Message:\n32",
                    keccak256(
                        abi.encode(
                            block.chainid,
                            address(this),
                            profitToken,
                            minProfit,
                            deadline,
                            keccak256(packedCalls)
                        )
                    )
                )
            );

            address signer = _recoverSigner(digest, sessionSig);
            if (signer == address(0) || signer != $.sessionKey) revert Unauthorized();
        }

        uint256 balBefore = _balanceOf(profitToken, address(this));

        // Activate EIP-1153 transient lock for nested flashloan / V4 callbacks
        assembly {
            tstore(_TRANSIENT_LOCK_SLOT, 1)
        }

        _executePackedStream(packedCalls);

        // Clear EIP-1153 transient lock
        assembly {
            tstore(_TRANSIENT_LOCK_SLOT, 0)
        }

        uint256 balAfter = _balanceOf(profitToken, address(this));
        if (balAfter < balBefore + minProfit) {
            revert InsufficientProfit(balBefore, balAfter);
        }
    }

    /// @notice Synchronous Morpho Blue 0-bps flashloan callback.
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external {
        _requireActiveContext();

        (address borrowedToken, bytes memory innerPackedCalls) = abi.decode(data, (address, bytes));
        _executePackedMemoryStream(innerPackedCalls);

        // Approve Morpho (msg.sender) to pull back assets
        IERC20(borrowedToken).approve(msg.sender, assets);
    }

    /// @notice Synchronous Balancer v2 0-bps flash loan callback.
    function receiveFlashLoan(
        address[] memory tokens,
        uint256[] memory amounts,
        uint256[] memory feeAmounts,
        bytes memory userData
    ) external {
        _requireActiveContext();
        _executePackedMemoryStream(userData);

        for (uint256 i = 0; i < tokens.length; ++i) {
            uint256 totalRepay = amounts[i] + feeAmounts[i];
            IERC20(tokens[i]).transfer(msg.sender, totalRepay);
        }
    }

    /// @notice Synchronous Uniswap V4 PoolManager unlock callback.
    function unlockCallback(bytes calldata data) external returns (bytes memory) {
        _requireActiveContext();
        _executePackedStream(data);
        return "";
    }

    /// @dev Decodes and executes tightly packed calldata stream: [20B target][16B value][2B len][data]
    function _executePackedStream(bytes calldata stream) internal {
        RelayerStorage storage $ = _getStorage();
        uint256 ptr;
        uint256 end;
        assembly {
            ptr := stream.offset
            end := add(ptr, stream.length)
        }

        uint256 step = 0;
        while (ptr < end) {
            address target;
            uint256 value;
            uint256 len;

            assembly {
                target := shr(96, calldataload(ptr))
                value := shr(128, calldataload(add(ptr, 20)))
                len := shr(240, calldataload(add(ptr, 36)))
                ptr := add(ptr, 38)
            }

            if ($.sessionKey != address(0) && !$.allowedTargets[target]) revert TargetNotAllowed(target);

            bool ok;
            assembly {
                let memPtr := mload(0x40)
                calldatacopy(memPtr, ptr, len)
                ok := call(gas(), target, value, memPtr, len, 0, 0)
                ptr := add(ptr, len)
            }
            if (!ok) revert PackedCallFailed(step);
            unchecked {
                ++step;
            }
        }
    }

    /// @dev Memory variant for inner callbacks decoded via abi.decode.
    function _executePackedMemoryStream(bytes memory stream) internal {
        RelayerStorage storage $ = _getStorage();
        uint256 ptr;
        uint256 end;
        assembly {
            ptr := add(stream, 32)
            end := add(ptr, mload(stream))
        }

        uint256 step = 0;
        while (ptr < end) {
            address target;
            uint256 value;
            uint256 len;

            assembly {
                let word1 := mload(ptr)
                let word2 := mload(add(ptr, 32))
                target := shr(96, word1)
                value := or(
                    shl(32, and(word1, 0xffffffffffffffffffffffff)),
                    shr(224, word2)
                )
                len := and(shr(208, word2), 0xffff)
                ptr := add(ptr, 38)
            }

            if ($.sessionKey != address(0) && !$.allowedTargets[target]) revert TargetNotAllowed(target);

            bool ok;
            assembly {
                ok := call(gas(), target, value, ptr, len, 0, 0)
                ptr := add(ptr, len)
            }
            if (!ok) revert PackedCallFailed(step);
            unchecked {
                ++step;
            }
        }
    }

    function _requireActiveContext() internal view {
        uint256 active;
        assembly {
            active := tload(_TRANSIENT_LOCK_SLOT)
        }
        if (active != 1) revert Unauthorized();
    }

    function _balanceOf(address token, address account) internal view returns (uint256 bal) {
        if (token == address(0)) {
            return account.balance;
        }
        return IERC20(token).balanceOf(account);
    }

    function _getStorage() private pure returns (RelayerStorage storage $) {
        assembly {
            $.slot := _STORAGE_SLOT
        }
    }

    function _recoverSigner(bytes32 ethSignedHash, bytes calldata sig) private pure returns (address) {
        if (sig.length != 65) return address(0);
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := calldataload(sig.offset)
            s := calldataload(add(sig.offset, 32))
            v := byte(0, calldataload(add(sig.offset, 64)))
        }
        if (v < 27) v += 27;
        if (uint256(s) > 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0) {
            return address(0);
        }
        return ecrecover(ethSignedHash, v, r, s);
    }

    receive() external payable {}
}
