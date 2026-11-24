# 04 — Executor Engine Architecture, Strategy, and Missing Pieces to Hit Live Trades

> **Context:** Architectural breakdown of `flashloan-skill` (`FlashloanOrchestrator`, `ArbitrumExecutorAdapter`, `risk.ts`), comparison with live MEV bots, and detailed specifications of the five missing pieces preventing scanned signals from converting into executed trades.

---

## 1. Engine Architecture & Execution Strategy

The installed `flashloan-skill` engine is architected around a safe, non-custodial pipeline that enforces zero-loss invariants before broadcasting transactions.

```mermaid
flowchart TD
    subgraph Discovery
        P[JsonOpportunityProvider] -->|Opportunity[]| ORCH[FlashloanOrchestrator]
    end

    subgraph Allocation & Sizing
        ORCH -->|For each borrow tier $100k, $200k, $500k| BUILD[buildAllocation Plan]
        BUILD -->|AllocationPlan[]| SIM[ArbitrumExecutorAdapter.simulate]
    end

    subgraph Risk Gate
        SIM -->|eth_call + estimateGas| RISK[evaluateRisk]
        RISK -->|Check limits: gas, impact, daily loss, profit floor| DEC[ExecutionDecision]
    end

    subgraph Execution Lock & Preflight
        DEC -->|Filter allowed & ok| WIN[Sort Winner by Expected Net Profit]
        WIN -->|Atomic Preflight Check| PRE[Re-simulate immediately before send]
        PRE -->|Pass| BCAST[walletClient.sendTransaction]
        BCAST -->|Tx Receipt| LEDGER[DailyLossLedger.recordProfit]
    end
```

### Component Roles

| Component | File | Core Function |
|---|---|---|
| `FlashloanOrchestrator` | `src/orchestrator.ts` | Discovers opportunities, schedules multi-tier allocations, evaluates risk, and manages atomic preflight-before-broadcast. |
| `ArbitrumExecutorAdapter` | `src/arbitrum.ts` | Low-level `viem` adapter. Validates chain ID (42161), confirms executor deployed bytecode, performs `publicClient.call` simulations, and broadcasts via `walletClient`. |
| `evaluateRisk` | `src/risk.ts` | Strict risk engine. Checks `priceImpactBps <= maxPriceImpactBps`, `gasCostUsd <= maxGasUsd`, `expectedNetProfitUsd >= minNetProfitUsd`, `dailyRealizedLossUsd < maxDailyLossUsd`, and validates that allocation legs sum to exactly 10,000 bps. |
| `DailyLossLedger` | `src/loss-ledger.ts` | Persists daily realized losses and cumulative profits across restarts, halting the engine if the daily loss budget ($10,000) is reached. |
| `ExecutionLock` | `src/execution-lock.ts` | File-system mutex preventing concurrent transaction broadcasts and nonce desynchronization. |

---

## 2. Why the Current Engine Cannot Hit Trades: The Five Missing Pieces

While the engine is mathematically safe and protects operator capital from revert penalties, it cannot hit live on-chain trades without five critical components:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        THE FIVE ARCHITECTURAL GAPS                                     │
├──────────────────────────┬─────────────────────────────────────────────────────────────┤
│ 1. Transformer Gap       │ No encoder converts ScanOpportunity -> Opportunity calldata │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 2. Unwind Quoter Solver  │ No off-chain DEX quoter solver to liquidate & swap back     │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 3. Sizing Dynamic Mismatch│ Fixed borrow tiers ($100k) fail on smaller borrower debts   │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 4. Sub-Second Latency    │ Polling eth_getLogs over HTTP loses to Nitro sequencer bots │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 5. Callback Transformers │ Balancer & Uni v4 flash loans require contract callback     │
│    for Balancer / Uni v4 │ data encoders (receiveFlashLoan / unlock delta settlement)  │
└──────────────────────────┴─────────────────────────────────────────────────────────────┘
```

### Gap 1: The Signal-to-Opportunity Transformer Gap
* **Current State**: `ArbitrumScanner` outputs declarative observation objects:
  ```json
  {
    "id": "aave-v3:21045231:0x9f74...",
    "protocol": "aave-v3",
    "kind": "liquidation-watch",
    "status": "actionable",
    "target": { "borrower": "0x9f74...", "pool": "0x794a..." },
    "executionIntent": { "kind": "aave-v3-liquidation", "contract": "0x794a...", "metadata": { "borrower": "0x9f74..." } }
  }
  ```
* **Required Input for Orchestrator**: The orchestrator consumes `Opportunity` objects where `buildAllocation(tier)` returns pre-encoded EVM bytecode:
  ```json
  {
    "transaction": {
      "to": "0xFLASH_EXECUTOR_ADDRESS",
      "data": "0x5c82a1b9000000000000000000000000..."
    },
    "legs": [{ "venue": "uniswap-v3", "allocationBps": 10000, "minAmountOut": "100500000" }]
  }
  ```
* **Missing Component**: There is **no in-engine transformer** in `flashloan-skill` that takes an `executionIntent` and compiles it into an encoded executor call. The only provider is `JsonOpportunityProvider`, requiring human-authored JSON.

---

### Gap 2: Missing Collateral Unwind Quoter & Routing Solver
Executing a liquidation is an asymmetric triangular operation:
1. Flash-borrow debt token $D$ (e.g. USDC).
2. Repay debt on Aave/Morpho to seize collateral $C$ (e.g. WETH at 105% bonus).
3. Sell seized collateral $C$ on a DEX to receive debt token $D$.
4. Repay flash loan $D$ + fee; retain the surplus as profit.

* **Missing Component**: Step 3 requires an active routing solver that queries DEX Quoter contracts (`IQuoterV2.quoteExactInputSingle`) across pool fee tiers (5 bps, 30 bps, 100 bps) to calculate:
  $$\text{ExpectedOut} = \text{Quote}(C \to D)$$
  $$\text{SlippageProtection} = \text{ExpectedOut} \times (1 - \text{MaxSlippageBps})$$
* Without this quoter solver, the engine cannot set `amountOutMinimum` or specify the swap route inside the executor calldata.

---

### Gap 3: Fixed Sizing Ladder vs. Protocol Close Factor Constraints
* In `config.risk.borrowTiersUsd`, the engine defines static borrow tiers: `[100000, 200000, 500000]`.
* In lending markets, liquidation size is strictly capped:
  $$\text{MaxRepay} = \text{BorrowerDebt} \times \text{CloseFactor}$$
  For Aave v3, `CloseFactor = 50%`. If a borrower owes \$12,000, attempting to borrow and repay \$100,000 will revert with Aave error code `EC_MUST_NOT_EXCEED_CLOSE_FACTOR` (or `LPCM_HEALTH_FACTOR_NOT_BELOW_THRESHOLD`).
* **Missing Component**: Dynamic sizing logic that sets the flash loan borrow amount based on the borrower's exact debt and collateral balance rather than arbitrary fixed risk tiers.

---

### Gap 4: Reactive HTTP Polling vs. Sub-Second Sequencer Priority
* Arbitrum Nitro operates a First-Come, First-Served (FCFS) sequencer with block intervals around ~250ms.
* `ArbitrumScanner` polls `eth_getLogs` over HTTP every 5,000ms.
* **Empirical Reality**: When an on-chain oracle (Chainlink or Morpho Oracle) updates and pushes a position below $HF < 1.0$, professional MEV bots monitoring the sequencer or mempool submit liquidation transactions within 50–150ms.
* By the time `scanOnce` detects the log 3–5 seconds later, the position has already been liquidated, and any subsequent transaction will revert with `POSITION_NOT_INSOLVENT`.

---

### Gap 5: Protocol-Specific Callback Execution Calldata
* `flashloan-agent/SKILL.md` explicitly highlights:
  > *"Balancer v2 flash-loan callbacks and Uniswap v4 unlock delta settlement require a separately capability-verified executor transformer."*
* Neither the scanner nor the orchestrator contains the callback logic:
  * **Balancer v2**: Requires `IFlashLoanRecipient.receiveFlashLoan(tokens, amounts, feeAmounts, userData)`.
  * **Uniswap v4**: Requires `IPoolManager.unlock(data)` where the caller receives `unlockCallback`, performs swaps via `IPoolManager.swap`, and settles negative currency balances via `IPoolManager.settle` / `take`.
* Calldata generation for these protocols requires dedicated transformer contracts that match the deployed executor interface.

---

## 3. Engineering Roadmap to Enable Trade Execution

To bridge the gap between `ScanOpportunity` and executed on-chain trades:

1. **Implement `LiquidationOpportunityProvider`**:
   Replace or augment `JsonOpportunityProvider` with an in-memory provider that takes actionable `ScanOpportunity` records, calls `IQuoterV2` to price the seized collateral swap, bounds the repay amount by the 50% close factor, and returns a fully encoded `AllocationPlan`.
2. **Dynamic Borrow Sizing**:
   Calculate exact borrow size:
   $$\text{BorrowSize} = \min(\text{BorrowerDebt} \times 0.50, \text{CollateralValue} / \text{LIF})$$
3. **Quoter-Driven Minimum Out Enforcement**:
   Compute `minAmountOut = quoterResult * 995 / 1000` (allowing 50 bps slippage) to satisfy the executor contract's `amountOutMinimum` parameter.
4. **Sequencer Feed / WebSocket Upgrade**:
   Replace HTTP polling with a WebSocket connection (`wss://arb1.arbitrum.io/feed`) to trigger the simulation within the same block the oracle deviation transaction lands.

---

## 4. Locked Sentence

The flashloan engine successfully enforces uncompromised zero-loss safety and risk bounds, but cannot hit live trades until a dynamic transformer bridges scanner observations into Quoter-priced, close-factor-bounded execution calldata.
