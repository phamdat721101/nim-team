# Research Analysis & Engineering PRD: Flashloan-Funded Intent Relayer Using JIT Liquidity Vaults (`FlashJIT-7702`)

> **Document Purpose (AI Agent Context):** This document provides a complete technical analysis of Just-In-Time (JIT) liquidity vault protocols and a full Product Requirements Document (PRD) to implement a production intent relayer/solver (`FlashJIT-7702`). The system combines **0-bps single-chain flashloans**, **cross-chain JIT liquidity vaults**, **EIP-7702 delegated EOAs**, **EIP-1153 transient storage**, and **Yul packed calldata** to fill ERC-7683, Across, UniswapX, and LI.FI intents with near-zero idle inventory.

---

## Part 1: Deep Research & Analysis of JIT Vault Protocols

### 1.1 The Core Architectural Problem
Intent-based cross-chain and single-chain protocols (ERC-7683, Across, Relay, UniswapX, LI.FI Intents) require solvers to deliver destination tokens to users within **1 to 5 seconds**, while origin-chain escrow settlement takes **15 to 90 minutes** (or 1 block for same-chain intents).

A standalone EVM flashloan cannot bridge this gap on its own because **a flashloan is synchronous and single-chain**—it must be borrowed and repaid within the exact same transaction on the destination chain. **JIT Liquidity Vaults** solve this mismatch by decoupling **passive liquidity provision** from **active solver execution**:

1. **Passive LPs** deposit single-sided stablecoins (`USDC`) into shared destination vaults (often earning base lending yield in Morpho/Aave while idle).
2. **Active Solvers** borrow or draw instant destination liquidity against verified origin-chain deposit attestations, assigning the slow origin-chain reimbursement directly back to the JIT vault.
3. **Single-Chain Flashloans** (Morpho Blue, Uniswap V4 `PoolManager.unlock`, Balancer V3 at **0 bps**) wrap the execution transaction when the user requests a volatile destination token (e.g., `WETH`, `WBTC`, `ARB`) while the JIT vault supplies `USDC`.

---

### 1.2 Comparative Matrix of Available JIT & Solver Liquidity Protocols

| Protocol / Product | Core Mechanism | Custody & Collateral Model | Fee / Cost Structure | Latency | Best Fit in Relayer Stack |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Sprinter Liquidity** (`api.sprinter.tech`) | **Zero-Collateral Solver Credit:** LPs supply `USDC` to `spUSDC-LP` pools (earning Aave yield + borrow fees). Solvers call `Discover -> Quote -> Authorize` to receive MPC-signed borrow transactions; Closed-System Embedding routes origin escrow repayment back to the pool. | **Zero-collateral** (enforced via MPC-signed transaction payloads & origin escrow binding); requires solver API onboarding. | Dynamic borrow fee deducted from intent spread; monthly net profit share. | API quote & auth in $< 300\text{ ms}$; 1-block fill. | Primary zero-capital credit line for **Across** and **LI.FI Intents RFQ** fills. |
| **Circle Gateway** (`GatewayWallet` / `GatewayMinter`) | **Unified Cross-Chain Balance:** Solver deposits `USDC`, `EURC`, or `cirBTC` once into `GatewayWallet`. On demand, solver signs an EIP-712 burn intent (`POST /v1/transfer`), receives Circle's attestation in $< 500\text{ ms}$, and calls `gatewayMint()` on any supported chain. | **1:1 self-funded unified balance** (non-custodial smart contract; eliminates multi-chain fragmentation across Base, Arbitrum, Ethereum, Solana, Arc). | **$0.5\text{ bps}$ ($0.005\%$)** + flat source gas fee (waived on Arc routes via Unified Balance Kit). | $< 500\text{ ms}$ attestation + destination block time. | Instant cross-chain `USDC` liquidity draw inside an atomic fill tx without pre-positioning per chain. |
| **Everclear** (Clearing & Netting Layer) | **Cross-Chain CoW Netting:** Built on Arbitrum Orbit (EigenLayer AVS + Hyperlane). Matches opposing solver rebalancing invoices across chains and settles only net residuals. | **Permissionless** invoice submission and clearing. | **$0.2\text{ to }2\text{ bps}$** clearing fee (up to $10\times$ cheaper than DEX/bridge rebalancing). | Asynchronous batch clearing (~15–45 mins). | Back-office treasury recycling to move settled origin `USDC` back to destination chains. |
| **Across Protocol** (`HubPool` / `SpokePools`) | **Flexible-Chain Reimbursement:** Passive LPs fund `HubPool` and L2 `SpokePools`. Solvers front destination fills (`fillV3Relay` / ERC-7683 `fill`) and select any supported chain for optimistic reimbursement. | **Permissionless** execution; biweekly nomination scoring ranks relayers on Completion Rate, Fill Speed, and Step-in Fills. | Relayer captures full user fee spread minus small LP utilization fee. | $1\text{–}3\text{ s}$ L2-to-L2 fills; ~60–90m optimistic settlement. | Primary orderflow source and flexible-chain settlement rail. |
| **Khalani Network** (`HyperStream`) | **Policy-Constrained Intent Pools:** Passive LPs delegate liquidity into programmable policy vaults that solvers tap via the HyperStream SDK. | Permissionless solver registration within vault risk policies. | Vault-configured fee split. | Sub-second intent matching. | Secondary multi-chain liquidity source for complex cross-chain swaps. |
| **Morpho Blue / Uniswap V4 / Balancer V3** | **0-Bps Single-Chain Flashloans:** Atomic intra-tx liquidity (`Morpho.flashLoan`, `PoolManager.unlock` with ERC-6909 flash accounting, `Balancer.flashLoan`). | **Zero collateral** (must repay principal within the exact same EVM transaction). | **$0\text{ bps}$ ($0.00\%$)** protocol fee. | Synchronous (0 blocks; intra-tx). | Wrapping destination fills to convert `USDC` JIT liquidity into `WETH`/`WBTC`/altcoins, or filling same-chain **UniswapX / CoW Swap** intents with $\$0$ capital. |

---

### 1.3 Unit Economics & Cost-Floor Analysis

Every candidate intent order must pass an automated profitability gate before transaction broadcast. Let:
* $S_{\text{intent}}$ = Gross user fee spread (in `USDC` micro-units, $10^{-6}$).
* $F_{\text{flash}}$ = Single-chain flashloan fee ($0\text{ bps}$ on Morpho Blue / Uniswap V4; $5\text{ bps}$ on Aave V3).
* $F_{\text{jit}}$ = JIT liquidity cost ($0.5\text{ bps}$ on Circle Gateway; $4\text{–}8\text{ bps}$ dynamic borrow fee on Sprinter / Bonded JIT Vault).
* $F_{\text{dex}}$ = Destination AMM swap fee + price impact ($1\text{–}5\text{ bps}$ on Uniswap V4 / Aerodrome Slipstream when `outputToken != USDC`).
* $G_{\text{exec}}$ = Destination L2 execution gas cost in `USDC` (typically $\$0.003\text{–}\$0.015$ on Base/Arbitrum when optimized with EIP-7702 + Yul).
* $\Pi_{\min}$ = Minimum acceptable net profit threshold (e.g., $\$0.05$ for micro-tickets, $\$1.00+$ for larger fills).

$$\Pi_{\text{net}} = S_{\text{intent}} - \left( F_{\text{flash}} + F_{\text{jit}} + F_{\text{dex}} + G_{\text{exec}} \right) \ge \Pi_{\min}$$

**Key Engineering Conclusion:**
* Using **Morpho Blue / Uniswap V4 ($0\text{ bps}$)** + **Circle Gateway ($0.5\text{ bps}$)** or **Sprinter ($5\text{ bps}$)** + **Uniswap V4 Pool ($1\text{–}5\text{ bps}$)** yields an all-in capital cost floor of **$1.5\text{ to }10.5\text{ bps}$**, making zero-inventory flashloan filling profitable even on retail orders with $15\text{–}30\text{ bps}$ spreads.
* Avoid Aave V3 ($5\text{ bps}$) for sub-$\$1,000$ tickets because the fixed $5\text{ bps}$ flashloan fee erodes thin L2 intent spreads.

---

## Part 2: Product Requirements Document (PRD)

### 2.1 Product Overview
* **Project Name:** `FlashJIT-7702` (Zero-Inventory Flashloan Intent Relayer & Retail Co-Fill Engine)
* **Objective:** Build an automated, low-latency relayer protocol and solver daemon that fills same-chain and cross-chain intents using **0-bps single-chain flashloans** chained with **external JIT liquidity vaults (Sprinter Liquidity & Circle Gateway)**, executing directly from an **EIP-7702 delegated EOA** with **Yul packed calldata** and **EIP-1153 transient storage**.
* **Target Networks:** Base (`chainId: 8453`), Arbitrum One (`chainId: 42161`), Optimism (`chainId: 10`), and Ethereum Mainnet (`chainId: 1`).

---

### 2.2 Functional Requirements

#### FR-01: Multi-Protocol Intent Ingestion & Order Normalization
* **FR-01.1:** Subscribe via WebSocket RPC to origin-chain `Open` events from **ERC-7683 `IOriginSettler`**, **Across `SpokePool` (`V3FundsDeposited`)**, and off-chain RFQ/order streams (**UniswapX `Dutch_V3`**, **LI.FI Intents**).
* **FR-01.2:** Normalize all incoming orders into a canonical `NormalizedIntent` struct containing `orderId`, `originChainId`, `destChainId`, `inputToken`, `inputAmount`, `outputToken`, `outputAmount`, `fillDeadline`, `exclusivityDeadline`, `exclusiveRelayer`, and raw `originData`.
* **FR-01.3:** Filter out orders where `exclusiveRelayer != address(0)` and `exclusiveRelayer != ourRelayerAddress` unless `block.timestamp > exclusivityDeadline` (enabling **Step-In Fills** to boost Across nomination rank).

#### FR-02: Hybrid JIT Liquidity Routing Engine
The off-chain router must dynamically select the optimal funding path based on `originChainId == destChainId`, `outputToken`, and ticket size:
* **Route A (Same-Chain Intent — UniswapX / CoW):** Borrow `outputToken` via **Morpho Blue (`0 bps`)** or **Uniswap V4 `PoolManager.unlock` (`0 bps`)** $\rightarrow$ call `Reactor.execute()` / `DestinationSettler.fill()` $\rightarrow$ receive user's `inputToken` $\rightarrow$ swap `inputToken -> outputToken` on DEX $\rightarrow$ repay flashloan.
* **Route B (Cross-Chain via Sprinter Zero-Collateral Credit):** Query `POST https://api.sprinter.tech` (`discover -> quote -> authorize`) to obtain an MPC-signed borrow payload $\rightarrow$ execute Sprinter destination fill $\rightarrow$ route origin escrow repayment to Sprinter `spUSDC-LP`.
* **Route C (Cross-Chain via Circle Gateway + 0-Bps Flashloan):**
  1. Borrow exact `outputAmount` of `outputToken` (e.g., `WETH`) from **Morpho Blue (`0 bps`)** on the destination chain.
  2. Call `IDestinationSettler.fill()` delivering `outputToken` to the user and encoding our `GatewayWallet` deposit address (or origin treasury) as the reimbursement recipient.
  3. Submit an EIP-712 signed burn intent to Circle Gateway (`POST /v1/transfer`), receive Circle's attestation in $< 500\text{ ms}$, and call `GatewayMinter.gatewayMint(attestation, signature)` inside the transaction to mint `USDC` on the destination chain.
  4. Execute an `ExactOutput` DEX swap (`USDC -> outputToken`) for the exact flashloan principal `assets`, repay Morpho, and retain surplus `USDC` in the EOA.

#### FR-03: EIP-7702 Delegated EOA Executor (`FlashJITRelayer7702.sol`)
* **FR-03.1:** Implement a stateless delegate contract deployed once per target chain. The operator's EOA delegates to this contract via a one-time **EIP-7702 Type `0x04` (`SetCode`)** transaction pinned to the specific `chainId`.
* **FR-03.2:** Store configuration state (`sessionKey`, `sessionExpiry`, `allowedTargets` mapping) inside an **ERC-7201 namespaced storage slot** to prevent storage collisions if the EOA re-delegates to another module in the future.
* **FR-03.3:** Guard all synchronous flashloan and DEX callbacks (`onMorphoFlashLoan`, `unlockCallback`) using **EIP-1153 transient storage (`tstore` / `tload`)** to verify active execution context at a cost of $100\text{ gas}$ (eliminating $20,000\text{ gas}$ `SSTORE` locks).
* **FR-03.4:** Profits must remain directly inside `address(this)` (the delegated EOA), enforced by an atomic post-execution invariant: `balanceAfter >= balanceBefore + minProfit`.

#### FR-04: Yul Tightly Packed Calldata Stream Decoder
* **FR-04.1:** Replace standard Solidity `abi.encode(Call[])` arrays with a tightly packed byte stream decoded in Yul assembly using `calldataload` and bit-shifting:
  $$\text{Frame Format} = [\text{target}: 20\text{B}][\text{value}: 16\text{B}][\text{dataLen}: 2\text{B}][\text{calldata}: \text{dataLen B}]$$
* **FR-04.2:** Enforce `allowedTargets[target] == true` inside the Yul dispatch loop prior to executing `call()`, ensuring a compromised VPS session key cannot invoke arbitrary `ERC20.transfer()` calls.

#### FR-05: Retail Co-Fill Soft-Lock Lease Coordinator (Optional Multi-Node Mode)
* **FR-05.1:** Provide a lightweight WebSocket coordinator allowing retail nodes ($\$500\text{–}\$3,000$ bankroll) to register supported chains and max ticket caps.
* **FR-05.2:** Issue **2.5-second exclusive soft-lock leases** (`exclusiveRelayer`) to one active retail node per micro-ticket ($\$20\text{–}\$500$), eliminating on-chain FCFS revert gas wars.

#### FR-06: Automated Cross-Chain Treasury Rebalancing (`Everclear` & `CCTP`)
* **FR-06.1:** Monitor settled reimbursement balances across origin chains every 60 seconds.
* **FR-06.2:** When settled origin `USDC` exceeds a configurable threshold (e.g., $\$2,500$), automatically submit an **Everclear** netting invoice ($0.2\text{–}2\text{ bps}$) or deposit back into **Circle Gateway `GatewayWallet`** to replenish unified cross-chain fill capacity.

---

### 2.3 Non-Functional Requirements

| ID | Category | Requirement Specification |
| :--- | :--- | :--- |
| **NFR-01** | **End-to-End Latency** | Ingestion $\rightarrow$ `eth_call` / `revm` simulation $\rightarrow$ signed tx broadcast must complete in **$< 45\text{ ms}$** on Base ($200\text{ ms}$ blocks) and Arbitrum ($250\text{ ms}$ blocks). |
| **NFR-02** | **Gas Efficiency** | Total gas overhead of the EIP-7702 Yul wrapper (excluding external DEX/Settler calls) must not exceed **$18,000\text{ gas}$**. |
| **NFR-03** | **Key Isolation** | Cold master EOA private key must never reside on the execution VPS. The VPS holds only a time-bounded, target-whitelisted `sessionKey`. |
| **NFR-04** | **Zero-Revert Broadcast** | Every transaction must pass local `simulateContract` (`eth_call`) verification before RPC submission; any simulated net profit $< \Pi_{\min}$ aborts locally with $\$0$ gas spent. |
| **NFR-05** | **Reorg Safety** | Enforce tiered origin-block confirmation thresholds before drawing cross-chain JIT credit ($1\text{ block}$ for $< \$500$; $3\text{ blocks}$ for $\$500\text{–}\$5,000$; L1 batch confirmation for $> \$5,000$). |

---

## Part 3: System Architecture & Execution Flows

### 3.1 End-to-End Component Diagram

```
+---------------------------------------------------------------------------------------------------+
|                             FLASHJIT-7702 SYSTEM ARCHITECTURE                                     |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  [ OFF-CHAIN SOLVER DAEMON (TypeScript / Node.js + viem) ]                                        |
|  +---------------------------+   +-----------------------------+   +---------------------------+  |
|  | 1. Event & RFQ Listener   |-->| 2. JIT Liquidity Router     |-->| 3. Pre-Flight Simulator   |  |
|  | • ERC-7683 Open Logs      |   | • Sprinter API (Zero-Collat)|   | • Profit Formula Gate     |  |
|  | • Across SpokePool WS     |   | • Circle Gateway (<500ms)   |   | • eth_call Dry-Run        |  |
|  | • Step-In Expiry Watcher  |   | • Morpho / V4 0-bps Flash   |   | • Yul Stream Packer       |  |
|  +---------------------------+   +-----------------------------+   +-------------+-------------+  |
|                                                                                  |                |
|                                               (Signed by Scoped VPS Session Key) |                |
|                                                                                  v                |
|  [ ON-CHAIN EXECUTION: DELEGATED WORKER EOA (`0xWorkerEOA`) ]                                     |
|  +---------------------------------------------------------------------------------------------+  |
|  | EIP-7702 Code Pointer: `0xef0100 || FlashJITRelayer7702.sol`                                |  |
|  |                                                                                             |  |
|  |  Step 1: Verify Session Key ECDSA sig + ERC-7201 Target Whitelist + Snapshot BalBefore      |  |
|  |  Step 2: `tstore(TRANSIENT_LOCK, 1)` (EIP-1153 — 100 gas)                                   |  |
|  |  Step 3: Borrow `outputAmount` via Morpho Blue `flashLoan()` (0 bps fee)                    |  |
|  |          +--> `onMorphoFlashLoan()` runs in-place on `0xWorkerEOA`:                         |  |
|  |               a. Call `IDestinationSettler.fill()` -> User receives `outputToken`           |  |
|  |               b. Call `GatewayMinter.gatewayMint()` (or Sprinter/Same-chain Escrow) -> USDC |  |
|  |               c. Call DEX `exactOutputSingle(USDC -> outputToken)` for exact `assets`        |  |
|  |               d. Approve Morpho for `assets`; surplus stays in `0xWorkerEOA`                |  |
|  |  Step 4: `tstore(TRANSIENT_LOCK, 0)` + Assert `balAfter >= balBefore + minProfit`           |  |
|  +---------------------------------------------------------------------------------------------+  |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

## Part 4: Smart Contract & Off-Chain Implementation Specifications

### 4.1 Smart Contract: `contracts/src/FlashJITRelayer7702.sol`

> **Agent Implementation Note:** Compile with Solidity `^0.8.28` (`evm_version = "cancun"` or `"prague"` in `foundry.toml`) so `tstore`, `tload`, and EIP-7702 `vm.signAndAttachDelegation` cheatcodes are natively supported.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
}

interface IPoolManagerV4 {
    function unlock(bytes calldata data) external returns (bytes memory);
}

interface IERC20 {
    function approve(address spender, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

/// @title FlashJITRelayer7702
/// @notice EIP-7702 EOA delegate for zero-inventory flashloan + JIT vault intent execution.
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

    /// @notice Called once by the EOA itself (`msg.sender == address(this)`) to configure session permissions.
    function configureSession(
        address _sessionKey,
        uint48 _sessionExpiry,
        address[] calldata _targets
    ) external {
        if (msg.sender != address(this)) revert Unauthorized();

        RelayerStorage storage $ = _getStorage();
        $.sessionKey = _sessionKey;
        $.sessionExpiry = _sessionExpiry;

        for (uint256 i = 0; i < _targets.length; ++i) {
            $.allowedTargets[_targets[i]] = true;
        }
    }

    /// @notice Emergency revocation of session key and target permissions by EOA owner.
    function revokeSession(address[] calldata _targets) external {
        if (msg.sender != address(this)) revert Unauthorized();

        RelayerStorage storage $ = _getStorage();
        $.sessionKey = address(0);
        $.sessionExpiry = 0;

        for (uint256 i = 0; i < _targets.length; ++i) {
            $.allowedTargets[_targets[i]] = false;
        }
    }

    /// @notice Primary execution entry point invoked by the VPS session key or EOA owner.
    /// @param profitToken Token in which net profit is measured (e.g., USDC or WETH).
    /// @param minProfit Minimum required balance increase in `profitToken`.
    /// @param deadline Transaction expiration timestamp.
    /// @param packedCalls Tightly packed byte stream: [20B target][16B value][2B len][calldata].
    /// @param sessionSig 65-byte ECDSA signature from `sessionKey` (ignored if `msg.sender == address(this)`).
    function executePackedFill(
        address profitToken,
        uint256 minProfit,
        uint256 deadline,
        bytes calldata packedCalls,
        bytes calldata sessionSig
    ) external payable {
        RelayerStorage storage $ = _getStorage();

        if (msg.sender != address(this)) {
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

    /// @notice Synchronous Morpho Blue 0-bps flashloan callback executed directly on the delegated EOA.
    /// @param assets Amount of borrowed tokens to repay at the end of the callback.
    /// @param data ABI-encoded `(address token, bytes innerPackedCalls)` payload.
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external {
        _requireActiveContext();

        (address borrowedToken, bytes memory innerPackedCalls) = abi.decode(data, (address, bytes));
        _executePackedMemoryStream(innerPackedCalls);

        // Approve Morpho (`msg.sender`) to pull back `assets` using scratch-space Yul
        assembly {
            mstore(0x00, 0x095ea7b300000000000000000000000000000000000000000000000000000000)
            mstore(0x04, caller())
            mstore(0x24, assets)
            if iszero(call(gas(), caller(), 0, 0x00, 0x44, 0x00, 0x20)) {
                revert(0, 0)
            }
        }
    }

    /// @notice Synchronous Uniswap V4 PoolManager unlock callback for 0-bps flash accounting.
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

            if (!$.allowedTargets[target]) revert TargetNotAllowed(target);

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

    /// @dev Memory variant for inner callbacks decoded via `abi.decode`.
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
                // value spans last 12 bytes of word1 and first 4 bytes of word2
                value := or(
                    shl(32, and(word1, 0xffffffffffffffffffffffff)),
                    shr(224, word2)
                )
                len := and(shr(208, word2), 0xffff)
                ptr := add(ptr, 38)
            }

            if (!$.allowedTargets[target]) revert TargetNotAllowed(target);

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
        RelayerStorage storage $ = _getStorage();
        uint256 active;
        assembly {
            active := tload(_TRANSIENT_LOCK_SLOT)
        }
        if (active != 1 || !$.allowedTargets[msg.sender]) revert Unauthorized();
    }

    function _balanceOf(address token, address account) internal view returns (uint256 bal) {
        assembly {
            mstore(0x00, 0x70a0823100000000000000000000000000000000000000000000000000000000)
            mstore(0x04, account)
            if iszero(staticcall(gas(), token, 0x00, 0x24, 0x00, 0x20)) {
                revert(0, 0)
            }
            bal := mload(0x00)
        }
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
```

---

### 4.2 Off-Chain TypeScript Services (`solver/`)

#### A. Yul Stream Packer (`solver/src/packer.ts`)
Encodes arbitrary contract interactions into the exact 38-byte header format expected by `FlashJITRelayer7702.sol`:

```typescript
import { encodePacked, concatHex } from "viem";

export interface PackedCallStep {
  target: `0x${string}`;
  value?: bigint;
  calldata: `0x${string}`;
}

export function packYulCallStream(steps: PackedCallStep[]): `0x${string}` {
  const encodedFrames = steps.map((step) => {
    const byteLength = (step.calldata.length - 2) / 2;
    if (byteLength > 65535) {
      throw new Error(`Calldata exceeds uint16 max length: ${byteLength}`);
    }
    return encodePacked(
      ["address", "uint128", "uint16", "bytes"],
      [step.target, step.value ?? 0n, byteLength, step.calldata]
    );
  });

  return encodedFrames.length === 0 ? "0x" : concatHex(encodedFrames);
}
```

#### B. JIT Liquidity Router (`solver/src/jitRouter.ts`)
Integrates both **Sprinter Liquidity API** (zero-collateral MPC borrow authorization) and **Circle Gateway** ($< 500\text{ ms}$ unified `USDC` minting via `gatewayMint`):

```typescript
export interface JitFundingPlan {
  provider: "SPRINTER_ZERO_COLLATERAL" | "CIRCLE_GATEWAY_MINT" | "SAME_CHAIN_FLASHLOAN";
  feeBps: number;
  mintOrBorrowCall?: {
    target: `0x${string}`;
    calldata: `0x${string}`;
  };
  repaymentRecipient: `0x${string}`;
}

/**
 * 1. Sprinter Liquidity Integration (Discover -> Quote -> Authorize)
 *    Returns an MPC-signed zero-collateral borrow tx when filling Across / LI.FI intents.
 */
export async function requestSprinterJitCredit(params: {
  sprinterApiUrl: string;
  apiKey: string;
  originChainId: number;
  destChainId: number;
  tokenSymbol: string;
  amount: string;
  orderId: string;
  solverAddress: `0x${string}`;
}): Promise<JitFundingPlan | null> {
  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${params.apiKey}`
  };

  // Step 1: Discover available pool liquidity on destination chain
  const discoverRes = await fetch(
    `${params.sprinterApiUrl}/v1/liquidity/discover?chainId=${params.destChainId}&asset=${params.tokenSymbol}`,
    { headers }
  );
  if (!discoverRes.ok) return null;
  const pools = await discoverRes.json();
  if (!pools?.available || BigInt(pools.availableLiquidity) < BigInt(params.amount)) {
    return null;
  }

  // Step 2: Quote borrow fee and obtain MPC authorization payload
  const authRes = await fetch(`${params.sprinterApiUrl}/v1/liquidity/authorize`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      originChainId: params.originChainId,
      destChainId: params.destChainId,
      asset: params.tokenSymbol,
      amount: params.amount,
      orderId: params.orderId,
      borrower: params.solverAddress
    })
  });
  if (!authRes.ok) return null;
  const authData = await authRes.json();

  return {
    provider: "SPRINTER_ZERO_COLLATERAL",
    feeBps: Number(authData.feeBps ?? 6),
    mintOrBorrowCall: {
      target: authData.poolAddress as `0x${string}`,
      calldata: authData.signedBorrowCalldata as `0x${string}`
    },
    repaymentRecipient: authData.poolRepaymentAddress as `0x${string}`
  };
}

/**
 * 2. Circle Gateway Integration (<500ms Unified Balance Minting at 0.5 bps)
 *    Submits an EIP-712 signed BurnIntent and returns `gatewayMint(attestation, signature)` calldata.
 */
export async function requestCircleGatewayMint(params: {
  gatewayApiUrl: string; // e.g., https://gateway-api.circle.com
  gatewayMinterAddress: `0x${string}`;
  signedBurnIntent: unknown;
}): Promise<JitFundingPlan> {
  const res = await fetch(`${params.gatewayApiUrl}/v1/transfer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([params.signedBurnIntent])
  });

  if (!res.ok) {
    throw new Error(`Circle Gateway transfer failed: ${res.status}`);
  }

  // Circle Gateway responds in <500ms with attestation + signature for `gatewayMint(bytes,bytes)`
  const { attestation, signature } = await res.json();

  return {
    provider: "CIRCLE_GATEWAY_MINT",
    feeBps: 0.5, // 0.005% cross-chain Gateway fee
    mintOrBorrowCall: {
      target: params.gatewayMinterAddress,
      calldata: encodeGatewayMintCalldata(attestation, signature)
    },
    repaymentRecipient: params.gatewayMinterAddress // Origin escrow replenishes unified GatewayWallet
  };
}

function encodeGatewayMintCalldata(attestation: `0x${string}`, signature: `0x${string}`): `0x${string}` {
  // Selector for gatewayMint(bytes,bytes)
  const { encodeFunctionData, parseAbi } = require("viem");
  return encodeFunctionData({
    abi: parseAbi(["function gatewayMint(bytes attestation, bytes signature) external"]),
    functionName: "gatewayMint",
    args: [attestation, signature]
  });
}
```

#### C. Atomic Execution Orchestrator (`solver/src/executor.ts`)
Combines **Morpho Blue (`0 bps`) flashloan** + **JIT Vault funding** + **ERC-7683 `fill()`** + **ExactOutput DEX swap** inside one `executePackedFill` transaction on the EIP-7702 delegated EOA:

```typescript
import {
  createPublicClient,
  createWalletClient,
  http,
  encodeFunctionData,
  encodeAbiParameters,
  keccak256,
  parseAbi
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base } from "viem/chains";
import { packYulCallStream, PackedCallStep } from "./packer";
import { JitFundingPlan } from "./jitRouter";

const RELAYER_ABI = parseAbi([
  "function executePackedFill(address profitToken, uint256 minProfit, uint256 deadline, bytes packedCalls, bytes sessionSig) external payable"
]);

const MORPHO_ABI = parseAbi([
  "function flashLoan(address token, uint256 assets, bytes data) external"
]);

const SETTLER_7683_ABI = parseAbi([
  "function fill(bytes32 orderId, bytes originData, bytes fillerData) external"
]);

const ERC20_ABI = parseAbi([
  "function approve(address spender, uint256 amount) external returns (bool)"
]);

const SWAP_ROUTER_ABI = parseAbi([
  "function exactOutputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 amountOut, uint256 amountInMaximum, uint160 sqrtPriceLimitX96) params) external returns (uint256 amountIn)"
]);

export async function executeFlashJitIntent(config: {
  rpcUrl: string;
  delegatedEoa: `0x${string}`;
  sessionPrivateKey: `0x${string}`;
  morphoAddress: `0x${string}`;
  settlerAddress: `0x${string}`;
  swapRouterAddress: `0x${string}`;
  usdcAddress: `0x${string}`;
  orderId: `0x${string}`;
  outputToken: `0x${string}`;
  outputAmount: bigint;
  originData: `0x${string}`;
  jitPlan: JitFundingPlan;
  minProfitUsdc: bigint;
}) {
  const sessionAccount = privateKeyToAccount(config.sessionPrivateKey);
  const publicClient = createPublicClient({ chain: base, transport: http(config.rpcUrl) });
  const walletClient = createWalletClient({
    account: sessionAccount,
    chain: base,
    transport: http(config.rpcUrl)
  });

  // 1. Build inner packed steps executed inside `onMorphoFlashLoan`
  const innerSteps: PackedCallStep[] = [];

  // Step 1a: Approve ERC-7683 DestinationSettler to pull flashloaned `outputToken`
  innerSteps.push({
    target: config.outputToken,
    calldata: encodeFunctionData({
      abi: ERC20_ABI,
      functionName: "approve",
      args: [config.settlerAddress, config.outputAmount]
    })
  });

  // Step 1b: Execute `IDestinationSettler.fill()` -> delivers `outputToken` to user;
  // encodes `jitPlan.repaymentRecipient` in `fillerData` so origin escrow settles to JIT vault
  const fillerData = encodeAbiParameters(
    [{ type: "address" }],
    [config.jitPlan.repaymentRecipient]
  );
  innerSteps.push({
    target: config.settlerAddress,
    calldata: encodeFunctionData({
      abi: SETTLER_7683_ABI,
      functionName: "fill",
      args: [config.orderId, config.originData, fillerData]
    })
  });

  // Step 1c: Draw instant USDC from JIT Vault (Circle `gatewayMint` or Sprinter borrow)
  if (config.jitPlan.mintOrBorrowCall) {
    innerSteps.push({
      target: config.jitPlan.mintOrBorrowCall.target,
      calldata: config.jitPlan.mintOrBorrowCall.calldata
    });
  }

  // Step 1d: If `outputToken != USDC`, swap exact USDC needed to repay Morpho `outputAmount`
  if (config.outputToken.toLowerCase() !== config.usdcAddress.toLowerCase()) {
    const maxUsdcForSwap = 1_000_000_000_000n; // Bounded by post-tx `minProfitUsdc` invariant
    innerSteps.push({
      target: config.usdcAddress,
      calldata: encodeFunctionData({
        abi: ERC20_ABI,
        functionName: "approve",
        args: [config.swapRouterAddress, maxUsdcForSwap]
      })
    });
    innerSteps.push({
      target: config.swapRouterAddress,
      calldata: encodeFunctionData({
        abi: SWAP_ROUTER_ABI,
        functionName: "exactOutputSingle",
        args: [
          {
            tokenIn: config.usdcAddress,
            tokenOut: config.outputToken,
            fee: 500,
            recipient: config.delegatedEoa,
            amountOut: config.outputAmount,
            amountInMaximum: maxUsdcForSwap,
            sqrtPriceLimitX96: 0n
          }
        ]
      })
    });
  }

  const innerPackedBytes = packYulCallStream(innerSteps);

  // 2. Wrap inner steps inside a 0-bps Morpho Blue flashloan call
  const morphoFlashCalldata = encodeFunctionData({
    abi: MORPHO_ABI,
    functionName: "flashLoan",
    args: [
      config.outputToken,
      config.outputAmount,
      encodeAbiParameters(
        [{ type: "address" }, { type: "bytes" }],
        [config.outputToken, innerPackedBytes]
      )
    ]
  });

  const outerPackedCalls = packYulCallStream([
    { target: config.morphoAddress, calldata: morphoFlashCalldata }
  ]);

  // 3. Sign scoped session-key payload & run zero-gas pre-flight simulation
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 12);
  const digest = keccak256(
    encodeAbiParameters(
      [
        { type: "uint256" },
        { type: "address" },
        { type: "address" },
        { type: "uint256" },
        { type: "uint256" },
        { type: "bytes32" }
      ],
      [
        BigInt(base.id),
        config.delegatedEoa,
        config.usdcAddress,
        config.minProfitUsdc,
        deadline,
        keccak256(outerPackedCalls)
      ]
    )
  );
  const sessionSig = await sessionAccount.signMessage({ message: { raw: digest } });

  const { request } = await publicClient.simulateContract({
    account: sessionAccount,
    address: config.delegatedEoa,
    abi: RELAYER_ABI,
    functionName: "executePackedFill",
    args: [config.usdcAddress, config.minProfitUsdc, deadline, outerPackedCalls, sessionSig]
  });

  // 4. Broadcast atomic transaction
  return walletClient.writeContract(request);
}
```

---

## Part 5: Agent Implementation Plan & Verification Checklist

### 5.1 Recommended Repository Structure
```text
flashjit-7702/
├── contracts/
│   ├── foundry.toml                 # evm_version = "prague", solc = "0.8.28", via_ir = true
│   ├── src/
│   │   └── FlashJITRelayer7702.sol  # EIP-7702 delegate + Yul stream decoder + ERC-7201 + EIP-1153
│   └── test/
│       └── FlashJITRelayer.t.sol    # Foundry fork tests with vm.signAndAttachDelegation
├── solver/
│   ├── package.json                 # viem ^2.23, ws, dotenv, typescript
│   └── src/
│       ├── index.ts                 # WebSocket event loop & profitability gate
│       ├── packer.ts                # 38-byte Yul packed stream encoder
│       ├── jitRouter.ts             # Sprinter API & Circle Gateway <500ms client
│       ├── executor.ts              # Morpho 0-bps flashloan + ERC-7683 fill orchestrator
│       └── rebalancer.ts            # Everclear invoice netting & Gateway replenishment worker
└── README.md
```

### 5.2 Sequential Implementation Tasks for AI Agent
1. **Task 1 — Scaffold Foundry & Contracts:** Initialize `contracts/` with `evm_version = "prague"`. Implement `FlashJITRelayer7702.sol` including ERC-7201 storage, EIP-1153 `tstore`/`tload` callback guards, and both calldata and memory Yul packed stream decoders.
2. **Task 2 — Foundry EIP-7702 Fork Test Suite:** Write `FlashJITRelayer.t.sol` forking Base mainnet (`blockNumber` pinned). Use `vm.signAndAttachDelegation(address(delegate), workerPrivateKey)` to test:
   * Scoped session-key signature validation and expiry enforcement.
   * Rejection of unwhitelisted targets inside packed Yul frames (`TargetNotAllowed`).
   * Spoofed `onMorphoFlashLoan` calls outside active `tstore` context (`Unauthorized`).
   * End-to-end 0-bps Morpho Blue flashloan $\rightarrow$ mock `IDestinationSettler.fill()` $\rightarrow$ mock `GatewayMinter.gatewayMint()` $\rightarrow$ Uniswap V3/Aerodrome `exactOutputSingle` $\rightarrow$ atomic profit assertion (`balAfter >= balBefore + minProfit`).
3. **Task 3 — Implement TypeScript Solver & Yul Packer:** Build `solver/src/packer.ts`, `jitRouter.ts`, and `executor.ts` using `viem`. Verify byte-for-byte parity between `packYulCallStream` output and `FlashJITRelayer7702._executePackedStream`.
4. **Task 4 — Implement Listener & Rebalancer:** Wire WebSocket log subscriptions for ERC-7683 `Open` and Across `V3FundsDeposited` events, implement the $\Pi_{\text{net}} \ge \Pi_{\min}$ fee filter, and add the `rebalancer.ts` cron worker to recycle settled origin `USDC` back into Circle Gateway / Everclear.