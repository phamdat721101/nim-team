# Sui Round 22: Force-Execution Simulation, Move Hot-Potato Solvency Invariant Proof & Dynamic Multi-Split

> *Autonomous scan and simulation on Sui Mainnet evaluating operator directive `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit` across DeepBook v3, Cetus CLMM, Turbos Finance, and FlowX at Checkpoint `#338355935`; auditing the Trigger Dislocation Barrier (-21.74 bps / -22 ticks), proving Dual-Lender Solvency Invariance across DeepBook v3 (0 bps) and Scallop / NAVI (5 bps), rotating into fresh candidate tokens (`TYPUS`, `BLUE`, `WFTM`, `WAPT`, `WNEAR`), and intercepting execution via the Preflight Simulation Shield to preserve 100% of operator wallet capital.*

---

## Session Files

| File | Description | Status |
| :--- | :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | Executive summary, Trigger Dislocation Barrier, dual-lender comparison, and capital protection outcomes. | Verified |
| [`01-force-trade-simulation-and-solvency-invariants.md`](./01-force-trade-simulation-and-solvency-invariants.md) | Mathematical derivation of the Move Hot-Potato Solvency Invariant, resting tick gap, and off-chain execution trace. | Verified |
| [`02-lessons-and-handoff.md`](./02-lessons-and-handoff.md) | Forensic audit, candidate token rotation (`TYPUS`, `BLUE`, `WFTM`, `WAPT`, `WNEAR`), and error-recovery verification. | Verified |
| [`03-dynamic-borrow-spectrum-and-route-split.md`](./03-dynamic-borrow-spectrum-and-route-split.md) | 6-tier borrow spectrum (> $100k USD) and 96% active Convex Route Split breakdown. | Verified |
| [`evidence/`](./evidence/) | Complete JSON evidence bundle containing tick-map snapshots, capabilities, price gap matrix, and proofs. | Verified |

---

## Evidence Manifest

1. [`evidence/flashloan-capabilities.json`](./evidence/flashloan-capabilities.json): MCP public capabilities confirming discovery and verification status on Sui (`request_id: 3538a7c3-920c-49d0-88f6-b6fc405fd0f8`).
2. [`evidence/pool-discovery.json`](./evidence/pool-discovery.json): Real-time discovery of 30+ Sui pools across Cetus, DeepBook, Turbos, and Bluefin (`request_id: e495b8d6-f497-490b-9bdc-be4043ab24ce`).
3. [`evidence/l2-tickmap-snapshot.json`](./evidence/l2-tickmap-snapshot.json): Signed canonical checkpoint snapshot pinned to Checkpoint `#338355935`, digest `6keC7NvNSA8Sczdv9x8dExKzyNrHsKRrT4L7jU8D7cbb`, chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`.
4. [`evidence/price-gap-matrix.json`](./evidence/price-gap-matrix.json): Normalized price calculation ($2.1485 vs $2.1492), +3.26 bps resting spot gap vs 25.0 bps swap fee toll.
5. [`evidence/trigger-dislocation-audit.json`](./evidence/trigger-dislocation-audit.json): Trigger Dislocation Barrier audit showing a -21.74 bps (-22 tick) deficit against break-even.
6. [`evidence/forced-trade-simulation.json`](./evidence/forced-trade-simulation.json): Off-chain simulation trace under `minProfit = 0` revealing atomic deficits on DeepBook v3 (-2,041.4 SUI) and Scallop (-2,066.4 SUI).
7. [`evidence/token-universe-exclusion.json`](./evidence/token-universe-exclusion.json): Fresh candidate asset rotation (`TYPUS`, `BLUE`, `WFTM`, `WAPT`, `WNEAR`) and 47 prior excluded tokens.
8. [`evidence/dynamic-borrow-spectrum.json`](./evidence/dynamic-borrow-spectrum.json): 6 dynamic borrow funding tiers (> $100k USD) with 96% Convex Route Split compliance.
9. [`evidence/delivery-verification.json`](./evidence/delivery-verification.json): Delivery gate verification passing 9 strategy checks.

---

## Key Takeaways

1. **Move Hot-Potato Solvency Law Invariant Governs Execution:** Uncollateralized flash lending on Sui uses zero-ability `FlashLoan` receipt structs that cannot be dropped. The bytecode verifier enforces `assert!(coin::value(&coin) >= amount + fee, E_INSUFFICIENT_REPAYMENT)`. Lowering software hurdle parameters (`minProfit = 0`) cannot override this bytecode check; circular swaps across resting AMMs incur a -2,041.4 SUI shortfall on 50,000 SUI borrow, causing deterministic `MoveAbort` aborts.
2. **Dual-Lender Invariance:** Zero-fee loans (DeepBook v3) save only 25 SUI ($53.71 USD) compared to Scallop (5 bps fee), leaving the primary shortfall caused by AMM swap fees (25 bps) and quadratic slippage unresolved.
3. **Trigger Dislocation Barrier:** Resting AMMs on Sui maintain tight parity (+3.26 bps gap). Break-even requires $\ge 25.0\text{ bps}$, creating a -21.74 bps deficit (-22 ticks) that guarantees negative PnL without external order flow.
4. **Mandate-Absorption Mismatch:** $100k+ borrow mandates conflict with the $18.5k USD absorption depth of active CLMM ticks, multiplying slippage by 5.81x.
5. **Capital Preservation:** Preflight simulation intercepted the fatal callback revert off-chain, preserving 100% of operator wallet capital (**5.017896 SUI and 1.050238 USDC intact**, $0.00 lost).

---

## Cross-References

- [`research/sui/README.md`](../README.md) — Sui topic index and prior session history.
- [`research/sui/2026-10-26-sui-round21-force-execution-dynamic-split/`](../2026-10-26-sui-round21-force-execution-dynamic-split/) — Round 21 evaluation on Sui Mainnet.
- [`research/arbitrum/2026-10-26-arbitrum-round20-force-execution-dynamic-split/`](../../arbitrum/2026-10-26-arbitrum-round20-force-execution-dynamic-split/) — Sister Round 20 force-execution study on Arbitrum One.
- [`prompt/flashloan-prompt.md`](../../../prompt/flashloan-prompt.md) — Operational instructions for flashloan analysis and execution.

---

## Locked Sentence

Uncollateralized DeFi lending contracts on Sui enforce the Move Hot-Potato Protocol Solvency Law Invariant ($\text{assert!}(\text{coin::value}(\&coin) \ge \text{amount} + \text{fee}, \text{E\_INSUFFICIENT\_REPAYMENT})$) unconditionally at the bytecode level, meaning software-level force-trade directives (`minProfit = 0`) cannot force execution across resting AMM pools with a -21.74 bps dislocation deficit; the resulting -2,041.4 SUI repayment shortfall deterministically aborts off-chain across both DeepBook v3 and Scallop, which the Preflight Simulation Shield safely intercepts to preserve 100% of operator wallet capital (`5.017896 SUI`, `1.050238 USDC`).
