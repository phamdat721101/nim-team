# Base Flashloan Round 64 — Force-Execution Simulation, Solvency Invariant Proof & Dynamic Split

## Takeaways
1. **Force Trade Protocol Analysis:** Setting software profit constraints to zero (`minProfit = 0`) under user directive `force trade no matter how much profit` cannot override protocol-level solvency laws; circular flash swaps with fee deficits inevitably fail atomic repayment.
2. **Shortfall Physics:** On a 45.0 WETH flash loan across resting Uniswap v3 5 bp and 30 bp pools on Base, compound fee tolls (35 bps swap + 5 bps flash fee) and quadratic price impact $\kappa S^2$ yield only 43.1182 WETH in output, creating an atomic repayment deficit of -1.8818 WETH ($-\$4,371.56\text{ USD}$).
3. **Preflight Simulation Shield:** Local `eth_call` preflight simulation caught this deterministic revert (`INSUFFICIENT_FUNDS_TO_REPAY`) off-chain, preventing sequencer submission and saving operator gas, preserving 100% of operator wallet capital (`0.000000 ETH`).
4. **Dynamic Borrow Spectrum & Route Split:** Audited 6 funding tiers (> $100k USD) from Aave v3 (19,373+ WETH available) and configured a 96.00% active allocation (43.20 WETH / $100,356.76 USD) split across 52% and 44% tranches, all $\ge 18\%$ and $\gg \$100$.
5. **Fresh Asset Universe Rotation:** Rotated into fresh candidates `PEPE`, `FRIEND`, `BASED`, `TALENT`, and `SCALE`, strictly excluding all 52 prior round tokens.

---

## File Table

| File | Purpose | Verification Reference |
| :--- | :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/00-tldr.md) | Executive summary, metrics table, Mermaid diagram | Block `#53117080` |
| [`01-force-trade-simulation-and-solvency-invariants.md`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/01-force-trade-simulation-and-solvency-invariants.md) | Mathematical formulation of flashloan solvency law & volume sweep | Solvency Invariant |
| [`02-lessons-and-handoff.md`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/02-lessons-and-handoff.md) | Synthesized lessons, failure classifications & handoff | `.nim-memory` Commit |
| [`03-dynamic-borrow-spectrum-and-route-split.md`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/03-dynamic-borrow-spectrum-and-route-split.md) | 6-tier borrow spectrum (> $100k USD) & Convex Route Split | Aave v3 Inventory |

---

## Evidence Artifacts

The complete set of verifiable JSON artifacts is located in [`evidence/`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/):
- [`flashloan-capabilities.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/flashloan-capabilities.json)
- [`pool-discovery.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/pool-discovery.json)
- [`l2-tickmap-snapshot.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/l2-tickmap-snapshot.json)
- [`price-gap-matrix.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/price-gap-matrix.json)
- [`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/forced-trade-simulation.json)
- [`token-universe-exclusion.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/token-universe-exclusion.json)
- [`dynamic-borrow-spectrum.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/dynamic-borrow-spectrum.json)
- [`delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/delivery-verification.json)

---

## Cross-References
- Preceding Session: [Base Round 63](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-25-base-round63-force-execution-dynamic-split/README.md)
- Global Topic Index: [Base Research Hub](file:///Users/phamdat/biz-team/bd-team/research/base/README.md)
- Prompt Specification: [`/prompt/flashloan-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/flashloan-prompt.md)

---

Locked sentence: In uncollateralized flash lending on Base, setting software profit constraints to zero cannot override protocol-level solvency laws; circular swaps with net fee deficits inevitably fail atomic repayment, making preflight simulation essential to protect operator gas reserves.
