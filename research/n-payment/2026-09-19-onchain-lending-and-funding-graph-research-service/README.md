# Session — On-Chain Lending & Funding Allocation Graph Research Service for n-payment SDK

> *Technical specification, Gstack 15-frame verification, and implementation blueprint for the `OnchainLendingResearchService` upgrade to `n-payment SDK` (v0.31.0): enabling autonomous agents to audit counterparty lending health, trace causal liquidation graphs, and verify on-chain transaction explorer links.*

---

## 1. Executive Takeaways

1. **Strategic Pivot:** Extends `n-payment SDK` from a transactional transfer library into an **Agentic Research & Capital Routing Engine**, protecting autonomous agent treasuries from counterparty insolvency, silent bad debt, and negative carry accrual.
2. **Causal Transaction DAG:** The core output is `GraphNodeReport`: a deterministic Directed Acyclic Graph where **every single node is an on-chain transaction equipped with verified block explorer links** (Etherscan, BaseScan, Phalcon, Tenderly), solving the auditability bottleneck for institutional Web3 payments.
3. **Rigorous Financial Models:** Integrates zero-coupon Macaulay duration sensitivity ($\partial P_{\text{PT}} / \partial r$), exponential debt index compounding, and Liquidation Incentive Factor ($LIF$) boundedness directly into the off-chain TypeScript runtime.
4. **Gstack & Harness Verified:** Scored **42/42 Grade A** under the Garry Tan Gstack 15-Frame Evaluation with a **2.25/15 Composite Tiger Risk**, accompanied by a 5-proof `nim-deliver` verification gate and full Vitest test suite.

---

## 2. File Index

| File | Type | Focus & Content |
|:---|:---|:---|
| **[`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/2026-09-19-onchain-lending-and-funding-graph-research-service/00-tldr.md)** | Summary | High-level synthesis, 4-stage pipeline diagram, value proposition, and key deliverables. |
| **[`01-deep-solution-and-graph-schema.md`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/2026-09-19-onchain-lending-and-funding-graph-research-service/01-deep-solution-and-graph-schema.md)** | Technical Spec | TypeScript interfaces, Zod schemas for `LendingResearchRequest` and `GraphNodeReport`, and `ExplorerResolver`. |
| **[`02-gstack-15-frame-review-and-pre-mortem.md`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/2026-09-19-onchain-lending-and-funding-graph-research-service/02-gstack-15-frame-review-and-pre-mortem.md)** | Quality Review | Garry Tan Gstack 15-Frame Evaluation (42/42 Grade A) and 3-part pre-mortem (5 Tigers, 5 Paper Tigers, 5 Elephants). |
| **[`03-nim-deliver-harness-spec-and-e2e-suite.md`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/2026-09-19-onchain-lending-and-funding-graph-research-service/03-nim-deliver-harness-spec-and-e2e-suite.md)** | Implementation Blueprint | System Map, 5 Seam Chaos Threats, 5 Local Edge Proofs, and complete Vitest test suite. |
| **[`04-vault-strategy-and-funding-allocation-engine.md`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/2026-09-19-onchain-lending-and-funding-graph-research-service/04-vault-strategy-and-funding-allocation-engine.md)** | Vault Strategy | The "Why" and "How": 3-tier barbell allocation (Instant Aave, Isolated Morpho, Fixed Pendle PT), mathematical optimization, FSM triggers, and instant unbonding for `PayRouter`. |

---

## 3. Cross-References

- **On-Chain Practice Drill:** [`research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/README.md) — The forensic foundation for the research service.
- **Isolated Vault Rollover Architecture:** [`research/pendle-yield-strategy/2026-09-19-loan-rollover-in-isolated-vaults/`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-loan-rollover-in-isolated-vaults/README.md) — 4 canonical debt rollover archetypes.
- **n-payment Topic Hub:** [`research/n-payment/README.md`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/README.md) — Complete repository documentation for `n-payment`.

---

## 4. Locked Sentence

Autonomous payment infrastructure cannot remain a passive settlement pipe: in the agentic era, payment routing requires continuous causal graph telemetry of counterparty lending health, transforming raw transaction logs into verifiable on-chain intelligence before a single dollar moves.
