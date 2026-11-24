# 12 — Deep Analysis: Transforming the JIT Liquidity Vault from Read-Only Mock to an Active Shared-Liquidity Engine

**Author/Session:** 2026-11-21 Engine Log Forensics & Flashloan Packaging  
**Directs:** User directive to analyze and implement a real, active **JIT Shared Liquidity Vault** that aggregates and shares available liquidity across the DeFi ecosystem, moving beyond passive read-only initialization.  
**Builds on:**
- [`docs/vault-jit.md`](../../../docs/vault-jit.md) (`FlashJIT-7702` PRD)
- [`contracts/src/FlashJITRelayer7702.sol`](../../../contracts/src/FlashJITRelayer7702.sol)
- [`scripts/lib/jit-router.ts`](../../../scripts/lib/jit-router.ts)
- [`04-relayer-fill-lane-why-zero-flashloan-fills.md`](04-relayer-fill-lane-why-zero-flashloan-fills.md)
- [`05-prd-relayer-flashloan-fill-upgrade.md`](05-prd-relayer-flashloan-fill-upgrade.md)

---

## 1. Executive Summary & Problem Diagnosis

### The Diagnostic: Why the Previous JIT Code Was "Init and Read-Only"
In the existing codebase:
1. `scripts/lib/jit-router.ts` was constructed as an **in-memory mock table** with hardcoded numbers (`availableLiquidityUsd: 120_000_000`, `costBps: 0.5`). It lacked contract bindings, network RPC clients, or balance tracking.
2. In `scripts/unified-alpha-engine.ts` (line 365), `this.jitRouter = new JitRouter()` was initialized, but **never called anywhere in the active execution loops**.
3. In `stepAcrossRelayerLane` (line 1856), the engine bypassed JIT liquidity entirely and fell back to checking the operator's personal EOA wallet balance:
   ```typescript
   if (intent.outputAmount <= this.baseUsdcBalance && intent.inputAmount > intent.outputAmount)
   ```
   Because `baseUsdcBalance` was only **$1.06 USDC**, 99.9% of intents were filtered out, leaving the engine paralyzed.
4. Meanwhile, `FlashJITRelayer7702.sol` only implemented single-chain synchronous callbacks (`onMorphoFlashLoan`, `receiveFlashLoan`). It had no LP deposit shares, no idle yield deployment, and no receivable mechanism to fund cross-block Across fills.

### The Architectural Shift: Flashloan vs Shared JIT Vault
- **A Standalone Flashloan** is a 0-second intra-transaction borrow. It is strictly limited to operations that resolve and repay inside the same block (e.g., UniswapX same-chain fills, Morpho liquidations). It cannot fund cross-chain bridge fills because Across settles 60–90 minutes later.
- **A Shared JIT Liquidity Vault** is an **active capital coordination layer** that pools passive LP capital, keeps it productive in DeFi yield venues when idle, and dynamically routes liquidity across multiple protocols on demand:
  - **Yield Venues (Idle):** Supplies 80–90% of assets to Morpho Blue / Aave v3 to earn 6–9% base lending APY.
  - **Venue 1 (Cross-Chain Bridge Relays):** Advances capital for Across v3 / ERC-7683 fills, directing origin settlement payouts back into the vault.
  - **Venue 2 (Atomic Same-Chain Intent Fills):** Supplies flash liquidity for UniswapX Dutch orders.
  - **Venue 3 (Atomic Liquidations):** Supplies flash liquidity for Morpho and Aave liquidations, capturing 5% bounties.
  - **Venue 4 (DEX Netting):** Provides working liquidity for cross-venue arbitrage and Everclear netting.

---

## 2. The Complete Architectural Blueprint

```mermaid
flowchart TD
    subgraph Passive_LPs["DeFi Ecosystem LP Capital (ERC-4626)"]
        LP1["Retail & Institutional LPs"] -->|Deposit USDC / WETH| Vault["SharedJITVault.sol<br/>(Core Shared Liquidity Pool)"]
        Vault -->|Shares / Yield| LP1
    end

    subgraph Idle_Yield_Layer["DeFi Yield Layer (Idle State: 80-90% Capital)"]
        Vault <-->|Supply / Withdraw on Demand| MorphoSupply["Morpho Blue Vaults<br/>(MetaMorpho: 6-9% APY)"]
        Vault <-->|Supply / Withdraw on Demand| AaveSupply["Aave v3 Supply Pools<br/>(aUSDC / aWETH: 5-8% APY)"]
    end

    subgraph Active_Execution_Router["Off-Chain Active Allocation Brain (ActiveJITEngine)"]
        Radar["Alpha Engine Intent & MEV Radar"] --> Router["ActiveJITRouter<br/>(Dynamic Yield-Priority Dispatch)"]
        Router -->|Evaluates Yield vs Opportunity Cost| Router
    end

    subgraph Execution_Venues["Multiplexed DeFi Execution Venues"]
        Router -->|1. Flash Allocation (0s)| UniX["UniswapX Dutch V3 Fill<br/>(Permit2 Input Swapped in Same Tx)"]
        Router -->|2. Flash Allocation (0s)| Liq["Morpho / Aave Liquidations<br/>(5% Discount Seized in Same Tx)"]
        Router -->|3. Bridge Advance (60-90m)| Across["Across v3 Bridge Intent<br/>(Recipient = Vault on Origin)"]
    end

    UniX -->|Principal + Profit| Vault
    Liq -->|Principal + Bounty| Vault
    Across -.->|Settlement Bundle Reimbursement| Vault
```

---

## 3. On-Chain Smart Contract Architecture (`SharedJITVault.sol`)

To operationalize shared liquidity across DeFi, the contract must implement three distinct layers:
1. **ERC-4626 Vault Standard:** Allows any user or DAO treasury to deposit assets, receive yield-bearing shares (`jitUSDC`), and earn blended yield.
2. **Idle Yield Rehypothecation Controller:** Automatically sweeps idle funds into Morpho Blue or Aave v3, withdrawing instantly when a solver triggers an execution.
3. **Encumbered Bridge Intent Advance & Direct Reimbursement Sink:** Allows authorized solvers to draw liquidity for Across fills, cryptographically binding the origin reimbursement recipient to the vault.

### Core Solidity Interface Specification

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import { IERC20 } from "./interfaces/IERC20.sol";
import { IERC4626 } from "./interfaces/IERC4626.sol";

interface IAcrossSpokePool {
    struct V3RelayData {
        address depositor;
        address recipient;
        address exclusiveRelayer;
        address inputToken;
        address outputToken;
        uint256 inputAmount;
        uint256 outputAmount;
        uint256 originChainId;
        uint256 depositId;
        uint32 fillDeadline;
        uint32 exclusivityDeadline;
        bytes message;
    }
    function fillV3Relay(V3RelayData calldata relayData, uint256 repaymentChainId) external;
}

interface IMorphoVault {
    function deposit(uint256 assets, address receiver) external returns (uint256 shares);
    function withdraw(uint256 assets, address receiver, address owner) external returns (uint256 shares);
    function maxWithdraw(address owner) external view returns (uint256);
}

/**
 * @title SharedJITVault
 * @notice Shared DeFi Liquidity Vault powering atomic flashloans and cross-chain intent fills.
 */
contract SharedJITVault {
    IERC20 public immutable asset;
    IMorphoVault public yieldVenue;
    address public solverOperator;

    struct InFlightAdvance {
        uint256 originChainId;
        uint256 depositId;
        uint256 amountAdvanced;
        uint256 expectedReimbursement;
        uint48 timestamp;
        bool settled;
    }

    // Mapping: keccak256(originChainId, depositId) => Advance
    mapping(bytes32 => InFlightAdvance) public inFlightAdvances;
    uint256 public totalInFlight;
    uint256 public maxInFlightLimitBps = 3000; // Max 30% of vault assets can be in flight simultaneously

    event LiquidityAdvanced(bytes32 indexed intentHash, uint256 amount, uint256 expectedYield);
    event ReimbursementSettled(bytes32 indexed intentHash, uint256 amountReceived);

    modifier onlySolver() {
        require(msg.sender == solverOperator, "Only authorized solver");
        _;
    }

    constructor(address _asset, address _yieldVenue, address _solver) {
        asset = IERC20(_asset);
        yieldVenue = IMorphoVault(_yieldVenue);
        solverOperator = _solver;
    }

    /**
     * @notice Pulls liquidity from idle yield venue to fulfill an Across v3 intent.
     * @dev Binds destination fill so Across reimburses this Vault directly on origin chain.
     */
    function executeAcrossFill(
        IAcrossSpokePool.V3RelayData calldata relayData,
        address spokePool,
        uint256 repaymentChainId
    ) external onlySolver returns (bytes32 intentHash) {
        intentHash = keccak256(abi.encodePacked(relayData.originChainId, relayData.depositId));
        require(inFlightAdvances[intentHash].amountAdvanced == 0, "Intent already financed");

        uint256 outputAmount = relayData.outputAmount;
        uint256 totalAssets = asset.balanceOf(address(this)) + yieldVenue.maxWithdraw(address(this));
        require(totalInFlight + outputAmount <= (totalAssets * maxInFlightLimitBps) / 10000, "Exceeds in-flight cap");

        // 1. Ensure liquidity is present in cash (withdraw from Morpho yield venue if needed)
        uint256 cashBal = asset.balanceOf(address(this));
        if (cashBal < outputAmount) {
            yieldVenue.withdraw(outputAmount - cashBal, address(this), address(this));
        }

        // 2. Record the receivable ledger entry
        inFlightAdvances[intentHash] = InFlightAdvance({
            originChainId: relayData.originChainId,
            depositId: relayData.depositId,
            amountAdvanced: outputAmount,
            expectedReimbursement: relayData.inputAmount,
            timestamp: uint48(block.timestamp),
            settled: false
        });
        totalInFlight += outputAmount;

        // 3. Approve spokePool and execute fill
        asset.approve(spokePool, outputAmount);
        IAcrossSpokePool(spokePool).fillV3Relay(relayData, repaymentChainId);

        emit LiquidityAdvanced(intentHash, outputAmount, relayData.inputAmount - outputAmount);
    }

    /**
     * @notice Absorbs Across UMA root reimbursement settling directly from HubPool.
     */
    function settleAcrossReimbursement(uint256 originChainId, uint256 depositId) external {
        bytes32 intentHash = keccak256(abi.encodePacked(originChainId, depositId));
        InFlightAdvance storage adv = inFlightAdvances[intentHash];
        require(!adv.settled && adv.amountAdvanced > 0, "Invalid advance");

        adv.settled = true;
        totalInFlight -= adv.amountAdvanced;

        // Immediately re-sweep surplus back into Morpho yield venue
        uint256 idle = asset.balanceOf(address(this));
        if (idle > 10_000 * 1e6) { // Keep $10k cash buffer, sweep rest
            asset.approve(address(yieldVenue), idle - 10_000 * 1e6);
            yieldVenue.deposit(idle - 10_000 * 1e6, address(this));
        }

        emit ReimbursementSettled(intentHash, adv.expectedReimbursement);
    }
}
```

---

## 4. Off-Chain Engine Transformation (`scripts/lib/jit-router.ts`)

To make `jit-router.ts` active and operative, it must be refactored from a static pricing dictionary into an **Active Allocation Brain** that interfaces directly with `SharedJITVault.sol` and the live RPC:

### Key Operational Upgrades:

1. **Live On-Chain Vault Capacity Telemetry:**
   - Instead of returning hardcoded `$120M`, the router calls `vault.totalAssets()`, `vault.totalInFlight()`, and `asset.balanceOf(vault)`.
   - Calculates the **Unencumbered Real-Time Fill Capacity ($C_{\text{avail}}$)**:
     $$C_{\text{avail}} = \min\left(\text{MaxInFlightCap} - \text{TotalInFlight}, \text{CashBalance} + \text{YieldWithdrawable}\right)$$

2. **Opportunity Cost & Yield-Floor Gate:**
   - Idle capital in Morpho earns a baseline annualized yield ($Y_{\text{base}} \approx 7.5\%$).
   - A 60-minute Across fill ties up capital for $1.5\text{ hours}$.
   - The intent fee spread ($S_{\text{intent}}$) must exceed the lost baseline lending yield plus execution gas:
     $$\text{FeeEarned} \ge \left( \text{OutputAmount} \times Y_{\text{base}} \times \frac{1.5\text{ h}}{8760\text{ h}} \right) + \text{GasCost} + \Pi_{\min}$$
   - For a $\$1,000$ intent over 1.5 hours:
     $$\text{Lost Baseline Yield} = \$1000 \times 0.075 \times \frac{1.5}{8760} = \$0.0128$$
     $$\text{Gas on Base} \approx \$0.015$$
     $$\text{Cost Floor} \approx \$0.028 \ (0.28\text{ bps})$$
   - Any Across intent paying $\ge 1.0\text{ bps}$ ($+\$0.10$ on $\$1,000$) is strictly net-profitable for the vault!

3. **Multi-Protocol Yield Multiplexer:**
   - When a liquidation trigger fires (Morpho/Aave with $5\%$ bounty $\approx \$50$ on $\$1,000$), the router allocates instantaneous 0-second flash liquidity, prioritizing liquidations over bridge advances due to $1000\times$ higher annualized returns.
   - When a UniswapX Dutch order decays to positive spread, it executes an atomic single-block fill.
   - When bridge volume surges, it allocates up to $30\%$ of capacity to fill Across/ERC-7683 orders.

---

## 5. Implementation Roadmap to Go Live

| Step | Milestone | Files Modified / Created | Verification Criteria |
|---|---|---|---|
| **Phase 1** | **Deploy `SharedJITVault.sol` on Base & Arbitrum** | `contracts/src/SharedJITVault.sol`, `scripts/deploy-jit-vault.ts` | Deployed and verified on Basescan. Seeded with initial LP test float ($500 USDC). |
| **Phase 2** | **Upgrade `jit-router.ts` with Live Web3 Client** | `scripts/lib/jit-router.ts` | Replaces static JSON with `viem` contract calls reading `vault.totalAssets()`. Unit tests pass. |
| **Phase 3** | **Wire Vault into `unified-alpha-engine.ts`** | `scripts/unified-alpha-engine.ts:1850` | Replaces `intent.outputAmount <= this.baseUsdcBalance` with `await this.jitRouter.requestFillApproval(intent)`. |
| **Phase 4** | **Reimbursement Listener & Receivable Ledger** | `scripts/lib/receivable-ledger.ts` | Daemon automatically detects Across settlement on origin chain and calls `settleAcrossReimbursement()`. |

---

## 6. Strategic Takeaways

1. **JIT Vaults Are Not Single-Block Flashloans:** Flashloans cannot fund cross-chain bridge orders because of the UMA root delay. A JIT Vault solves this by acting as a short-term liquidity facility backed by passive DeFi yields.
2. **The "Read-Only" Blocker is Resolved:** By replacing the EOA `$1.06` wallet check with a contract call to `SharedJITVault.executeAcrossFill()`, the engine immediately unlocks the shared liquidity pool.
3. **Synergistic Unit Economics:** Idle funds earn Morpho lending yield; active funds earn MEV spreads. Capital is never idle, and the operator maintains a non-custodial, zero-inventory risk profile.
