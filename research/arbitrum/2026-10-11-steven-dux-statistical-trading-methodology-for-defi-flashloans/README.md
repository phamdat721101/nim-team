# Session — Steven Dux Statistical Methodology Applied to DeFi Flashloan Arbitrage

**Date:** 2026-10-11 (Sunday)  
**Topic:** [Arbitrum](../README.md)  
**Owner:** Biz/BD & Algorithmic Trading Team  
**Methodology:** Quantitative trading comparative analysis + Steven Dux equity statistical modeling + DeFi concentrated liquidity quoter calculus + closed-form sizing optimization.

---

## Source

- **Trading Case Study**: Steven Dux's systematic retail equity transformation ($10,000 to $3,000,000+) via multi-variable spreadsheet databases, setup win rates, and expectancy filters.
- **DeFi Telemetry Logs**: [`.nim/agent-support-log.md`](file:///Users/phamdat/biz-team/bd-team/.nim/agent-support-log.md), [`.nim/lessons.jsonl`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl)
- **Arbitrum One Infrastructure**:
  - Live Hit: Block `#513460243`, Tx [`0x4c73e517b59462dd278ac699f64a5e450bee134166bb815edee9fb62052aecb2`](https://arbiscan.io/tx/0x4c73e517b59462dd278ac699f64a5e450bee134166bb815edee9fb62052aecb2)
  - Production Multi-Split Executor: [`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f)
  - Aave v3 Pool: [`0x794a61358D6845594F94dc1DB02A252b5b4814aD`](https://arbiscan.io/address/0x794a61358d6845594f94dc1db02a252b5b4814ad)

---

## Files in This Session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 1 | [`00-tldr.md`](./00-tldr.md) | Executive summary mapping Steven Dux's statistical equity trading framework directly to DeFi flashloan arbitrage on Arbitrum One. | 5 min |
| 2 | [`01-steven-dux-data-engine-and-statistical-filters.md`](./01-steven-dux-data-engine-and-statistical-filters.md) | Deep breakdown of the $10k to $3M journey, multi-variable spreadsheet logging architecture, 5 core setups, and the statistical filter funnel. | 8 min |
| 3 | [`02-translating-dux-statistics-to-defi-flashloans.md`](./02-translating-dux-statistics-to-defi-flashloans.md) | Algorithmic translation: parameter mapping, diagnosing the resting chop failure mode, 4 flash loan setups, and closed-form convex liquidity sizing calculus. | 9 min |
| 4 | [`03-statistical-tracking-schema-and-agent-engine-upgrade.md`](./03-statistical-tracking-schema-and-agent-engine-upgrade.md) | Production telemetry JSON schema, quantitative expectancy rules for subsequent agent rounds, and TypeScript statistical engine architecture. | 7 min |

**Recommended reading order:** Read [`00-tldr.md`](./00-tldr.md) for the executive blueprint, [`01-steven-dux-data-engine-and-statistical-filters.md`](./01-steven-dux-data-engine-and-statistical-filters.md) to understand Dux's statistical mechanics, [`02-translating-dux-statistics-to-defi-flashloans.md`](./02-translating-dux-statistics-to-defi-flashloans.md) for the DeFi mathematical translation, and [`03-statistical-tracking-schema-and-agent-engine-upgrade.md`](./03-statistical-tracking-schema-and-agent-engine-upgrade.md) for the operational schema and code specification.

---

## Headline Takeaways

1. **Stop Trading the Chop (The Quiescent Parity Rule)**: Dux succeeded by refusing to trade mid-day chop where volume dries up. Similarly, flash loan bots have a 0% win rate when polling resting DEX pools because protocol fees (16.5–75 bps) exceed spot spreads (0.1–0.5 bps). The engine must remain idle until an on-chain catalyst occurs.
2. **Event-Driven Catalysts as Triggers**: In equities, Dux waited for volume spikes and news catalysts. In DeFi, flash loans must be triggered exclusively by on-chain events: whale swaps $> \$50\text{k}$, lending liquidations on Aave/Morpho, or oracle price lags.
3. **The 4 Flashloan Setups**: We codified four high-expectancy setups: (A) *Whale Wake Dislocation*, (B) *Pegged Asset Triangular Loop*, (C) *Liquidation Cascade Arbitrage*, and (D) *Asymmetric Parallel Multi-Split*.
4. **Closed-Form Convex Sizing**: Solved the mathematical sizing equation $\Delta x^* = (netSpread \cdot PoolDepth) / 20000$, proving why borrowing $100k creates negative returns in low-spread regimes while dynamic sizing extracts optimal dollar edge.
5. **The 5:1 Expectancy Invariant**: Require $\text{Net Profit} / \text{Gas Cost} \ge 5.0$ and $\text{Net Profit} \ge \$1.00$ before broadcasting, with the Preflight Simulation Shield driving $P(\text{revert}) \rightarrow 0$.

---

## Open Follow-Ups

- **Fast Feed Sub-Block WebSocket Ingestion**: Hooking the statistical engine into Arbitrum's Fast Feed to calculate post-whale tick displacement before the transaction is officially mined.
- **Automated Parameter Calibration**: Periodically aggregating `scripts/.scan-logs/statistical-telemetry.jsonl` to adjust pool liquidity coefficients ($L$) and dynamic fee tiers.

---

## Cross-References

- **Arbitrum Topic Overview**: [`research/arbitrum/README.md`](../README.md)
- **Flashloan Engine Retrospective & Operational Sheet**: [`research/arbitrum/2026-10-11-flashloan-engine-retrospective-and-operational-sheet/`](../2026-10-11-flashloan-engine-retrospective-and-operational-sheet/)
- **Flashloan Agent Skill PRD**: [`research/cross-product/2026-10-04-flashloan-agent-skill-prd/`](../../cross-product/2026-10-04-flashloan-agent-skill-prd/)

---

## Locked Sentence

Locked sentence: By replacing naive resting parity polling with Steven Dux's empirical statistical filtering, the flash loan engine transitions into an event-driven quantitative system where execution occurs exclusively during high-dislocation catalyst events with mathematically optimized convex sizing and proven positive expectancy.
