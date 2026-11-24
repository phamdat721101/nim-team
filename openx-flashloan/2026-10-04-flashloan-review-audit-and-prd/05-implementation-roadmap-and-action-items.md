# 05 — Implementation Roadmap & Action Items

## 1. Engineering Sprints & Milestone Breakdown

The transition from the legacy hardcoded scripts to the institutional-grade **OpenX Autonomous Flashloan Engine** is structured across **three focused 1-week sprints**:

```
+----------------------------------------------------------------------------------------------------+
|                                    ENGINEERING IMPLEMENTATION ROADMAP                              |
+----------+------------------------------------------+-----------------------+----------------------+
| Sprint   | Theme                                    | Key Deliverables      | Quality Gate Target  |
+----------+------------------------------------------+-----------------------+----------------------+
| Sprint 1 | Dynamic Indexing & Live Oracle Engine    | Subgraph/Multicall3   | Zero hardcodes in    |
| (Week 1) |                                          | Indexer, Chainlink v3 | codebase (AST check) |
+----------+------------------------------------------+-----------------------+----------------------+
| Sprint 2 | Quoter Solver & Calldata Bridge          | Quoter v2 Solver,     | Pre-flight fork sim  |
| (Week 2) |                                          | Dynamic Sizing Bridge | verified on Anvil    |
+----------+------------------------------------------+-----------------------+----------------------+
| Sprint 3 | Private Relaying & Daemon Autonomous Ops | Flashbots Protect RPC,| 24/7 background run  |
| (Week 3) |                                          | Autonomous CLI Daemon | with profit sweep    |
+----------+------------------------------------------+-----------------------+----------------------+
```

---

## 2. Sprint Details & Deliverables

### Sprint 1: Dynamic Indexing & Live Oracle Architecture (Week 1)
- **Objective:** Eliminate all static arrays (`AT_RISK_BORROWERS`, `MORPHO_WATCHLIST`) and hardcoded pricing constants (`WETH_PRICE_USD`).
- **Core Tasks:**
  1. Build `AaveBorrowerIndexer`:
     - Listen to Aave v3 `Borrow` event logs over 50,000-block rolling horizons.
     - Persist discovered borrower addresses to local SQLite store (`.flashloan-agent/store/borrowers.db`).
     - Query batched account health factors via `Multicall3` every 5 blocks for positions with $HF < 1.10$.
  2. Build `MorphoBlueMarketIndexer`:
     - Dynamically discover all active isolated markets from `CreateMarket` events.
     - Query individual market oracle prices and loan-to-value ratios.
  3. Build `LivePriceOracle`:
     - Query Chainlink Aggregator v3 for `ETH`, `BTC`, `ARB`, `USDC`, and `USDT` real-time rates.
     - Enforce a 60-minute heartbeat staleness filter.
- **Verification Gate:** Run `npx tsx scripts/smoke-dynamic-indexer.ts` to confirm $> 1,000$ accounts scanned in $< 5\text{s}$.

### Sprint 2: Quoter Solver & Calldata Transformer Bridge (Week 2)
- **Objective:** Connect discovery observations with executable smart contract calldata.
- **Core Tasks:**
  1. Implement `DynamicDebtSizer`:
     - Calculate maximum legal repayment using Aave v3 health-factor-dependent close factor ($50\%$ vs $100\%$).
     - Calculate asset-specific liquidation bonus ($4.5\%\text{--}10\%$) using protocol reserve configuration.
  2. Implement `ConvexQuoterSolver`:
     - Query Uniswap v3 Quoter v2 and Camelot v3 Quoter to obtain exact quote outputs for seized collateral.
     - Calculate slippage and select the optimal fee tier (100, 500, or 3000 bps).
  3. Implement `CalldataTransformerBridge`:
     - Encode `executeFlashLiquidation()` function calldata with exact parameters.
     - Package into an `AllocationPlan` consumable by `FlashloanOrchestrator`.
- **Verification Gate:** Run `npx tsx scripts/smoke-calldata-bridge.ts` against an Anvil local fork of Arbitrum One at a historical liquidation block.

### Sprint 3: Private Relaying & Autonomous Daemon (Week 3)
- **Objective:** Deploy production daemon with private transaction submission to eliminate frontrunning.
- **Core Tasks:**
  1. Implement `PrivateSequencerRelay`:
     - Configure dual broadcast pipeline: Flashbots Protect RPC (`https://rpc.flashbots.net?bundle=arbitrum`) and Arbitrum Nitro Sequencer direct endpoint.
     - Enforce zero public mempool leaks.
  2. Build `OpenXDaemon`:
     - CLI command `openx-flashloan daemon` running non-blocking background loop.
     - Automatic daily profit tracking, loss ledger enforcement, and automatic sweeping to treasury address.
  3. Deploy Multi-Chain Adapters:
     - Add Status Network gasless transaction handler (`baseFeePerGas = 0x0` via `linea_estimateGas`).
     - Add Linea zkEVM configuration.
- **Verification Gate:** 48-hour continuous run in dry-run simulation mode without memory leaks or RPC rate-limit errors.

---

## 3. Action Items Checklist

| Task ID | Action Description | Owner | Target Completion | Status |
|---|---|---|---|:---:|
| **ACT-01** | Remove `const WETH_PRICE_USD = 2720` across all script files | Engineering | Sprint 1, Day 1 | ⏳ PENDING |
| **ACT-02** | Implement Multicall3 batch health-factor checker | Engineering | Sprint 1, Day 3 | ⏳ PENDING |
| **ACT-03** | Integrate Chainlink Aggregator v3 price feed client | Engineering | Sprint 1, Day 4 | ⏳ PENDING |
| **ACT-04** | Build Aave close factor ($50\%/100\%$) calculation logic | Engineering | Sprint 2, Day 1 | ⏳ PENDING |
| **ACT-05** | Implement Uniswap v3 & Camelot v3 Quoter solver | Engineering | Sprint 2, Day 3 | ⏳ PENDING |
| **ACT-06** | Wire `ScanOpportunity` transformer into `AllocationPlan` | Engineering | Sprint 2, Day 5 | ⏳ PENDING |
| **ACT-07** | Integrate Flashbots Protect RPC endpoint | Security | Sprint 3, Day 1 | ⏳ PENDING |
| **ACT-08** | Implement Anvil fork pre-flight simulation gate | Engineering | Sprint 3, Day 3 | ⏳ PENDING |
| **ACT-09** | Deploy 24/7 autonomous daemon CLI with telemetry | Engineering | Sprint 3, Day 5 | ⏳ PENDING |

---

## 4. Production Launch Checklist

Before flipping `isLive = true` on the production daemon:
- [ ] Operator account holds at least $0.05\text{ ETH}$ on Arbitrum One for execution gas reserves.
- [ ] `ArbitrumFlashLoanExecutor` contract is confirmed verified on Arbiscan.
- [ ] `TREASURY_ADDRESS` is set to a cold multisig wallet (Safe `2-of-3`).
- [ ] `OPERATOR_PRIVATE_KEY` is validated and stored in environment variable with permissions `chmod 600`.
- [ ] Anvil local fork dry-run confirms zero reverts across 10 historical liquidation events.
- [ ] Flashbots Protect RPC is verified active and responding to simulated bundles.
- [ ] Discord / Telegram webhook alerting is configured for all executed trades.
