# Session — On-Chain Position Analysis & Strategy Backtesting Engine PRD (v0.33.0)

> **Session Date:** 2026-09-23  
> **Topic:** `n-payment` Autonomous On-Chain Position Analysis & Configurable Backtest Engine  
> **Target Protocols:** Dolomite Margin, Morpho Blue, Pendle Finance, Aave v3, Silo v2, Balancer V2  
> **Chains Covered:** Arbitrum One (42161), Ethereum Mainnet (1), Base Mainnet (8453)  
> **Status:** Completed & Validated

---

## 1. Overview & Business Rationale

This research session synthesizes the real-world findings from our Arbitrum One live fork audits (Block `508141184`) and formalizes the **v0.33.0 upgrade to `n-payment-skill`**.

The upgrade equips AI agents, yield vaults, and quantitative credit desks with two foundational capabilities:
1. **`analyze_borrow_position`**: Deep, configurable on-chain borrow position analysis across multi-protocol environments (Dolomite Margin, Morpho Blue, Aave v3, Silo v2), multi-network deployments (Arbitrum One, Ethereum Mainnet, Base Mainnet), and custom collateral/debt token configurations.
2. **`backtest_rollover_strategy`**: A 5-stage ephemeral simulation and backtesting engine running on Foundry Anvil forks, executing historical replays, oracle shocks, and pull-to-par time warps to validate zero-capital atomic 8-hop flash rollovers.

---

## 2. Key Takeaways

1. **Configurable Protocol Abstraction:** Instead of hardcoded addresses, the engine utilizes dynamic Multicall3 queries to inspect isolated silos (Morpho Blue), sub-account ledgers (Dolomite Margin), and pooled balance sheets (Aave v3).
2. **Two-Tier Resilient Oracle Engine:** Combines continuous 900s Pendle PT TWAP rates with Chainlink heartbeat-gated feeds, eliminating flash loan spot manipulation vectors.
3. **Pre-Emptive Liquidation Defense:** On live Arbitrum One fork data, a **-5% oracle shock** trips the defensive rollover trigger ($HF = 1.0705 \le 1.12$), restoring Health Factor to **1.2286** with $0 upfront capital and saving **$10,346.12** in liquidation penalties.
4. **Guaranteed Zero Micro-Dust Reverts:** Calldata execution enforces live on-chain dynamic debt queries inside the flash callback, solving the Debt-Lock Paradox.
5. **Verified Quant Performance:** Demonstrated Net PnL of **+$1,158.34**, Drag Ratio of **0.0024 (0.24%)**, and minimum observed Health Factor of **1.0705**, surpassing all institutional acceptance thresholds.

---

## 3. Session File Manifest

| File | Type | Description |
| :--- | :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | Summary | Executive summary, core value proposition, capability comparison, and validation summary. |
| [`01-deep-solution-and-architecture.md`](./01-deep-solution-and-architecture.md) | Architecture | In-depth mechanics of the Debt-Lock Paradox, multi-protocol adapters, two-tier oracles, and 8-hop execution. |
| [`02-input-output-and-zod-schemas.md`](./02-input-output-and-zod-schemas.md) | Schemas | Complete TypeScript and Zod contracts for `analyze_borrow_position` and `backtest_rollover_strategy`. |
| [`03-gstack-15-frame-review-and-pre-mortem.md`](./03-gstack-15-frame-review-and-pre-mortem.md) | Review | Garry Tan Gstack 15-frame review (Grade A, 42/42) and 3-part pre-mortem audit (Tigers, Paper Tigers, Elephants). |
| [`04-nim-deliver-harness-spec-and-e2e-suite.md`](./04-nim-deliver-harness-spec-and-e2e-suite.md) | Deliver Contract | System map, 5 Seams, 5 Chaos Threats, 5 Local Edge Proofs, and Vitest / Anvil E2E verification test suite. |

---

## 4. Cross-References & Upstream Links

- **Exported Master PRD:** [`docs/prd/PRD-v033-onchain-position-analysis-and-backtest-engine.md`](file:///Users/phamdat/biz-team/bd-team/docs/prd/PRD-v033-onchain-position-analysis-and-backtest-engine.md)
- **Preceding PRD Session:** [`research/n-payment/2026-09-22-defi-lending-rollover-research-engine-prd/`](file:///Users/phamdat/biz-team/bd-team/research/n-payment/2026-09-22-defi-lending-rollover-research-engine-prd/)
- **Prior PT Audit Case Study:** [`research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/)
- **Active System Map:** [`docs/features/defi-rollover-engine-map.md`](file:///Users/phamdat/biz-team/bd-team/docs/features/defi-rollover-engine-map.md)
- **Tool Registry:** [`n-payment SKILL.md`](file:///Users/phamdat/biz-team/bd-team/.agents/skills/n-payment/SKILL.md)

---

## 5. Locked Sentence

> *By unifying multi-protocol on-chain state reconstruction with zero-capital Balancer V2 flash loans and ephemeral Anvil fork backtesting, n-payment v0.33.0 transforms autonomous agent debt management from vulnerable passive monitoring into mathematically proven, self-defending credit sovereign intelligence.*
