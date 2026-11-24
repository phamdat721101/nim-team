# Robinhood Chain tech stack and use cases

| Layer | What is observed | What remains to verify |
|---|---|---|
| RPC/execution | Chain 4663, Nitro client string, changing base fee [R1](./02-evidence-ledger.md) | Full rollup/governance specifications from an accessible official source |
| Lending/flash | Nonempty code at recorded Morpho address [R2](./02-evidence-ledger.md) | Verified ABI/source, asset balance, flash fee, return path and revert behavior |
| AMM | Nonempty code at recorded v4 PoolManager [R2](./02-evidence-ledger.md) | Pool-level hooks, liquidity, fee, quote freshness and settlement |
| LP-manager routes | Same-day Delta sample and pair-specific tax trap [R3](./02-evidence-ledger.md) | Both directions for every route, execution-sized exact quotes and transfer deltas |
| Tokenized stocks | Prior-day ground-truth flags synthetic mappings and fee walls [R4](./02-evidence-ledger.md) | Current eligible instruments, pools, market hours and executable spreads |

**Trending use cases this evidence can support:** read-only liquidity/route diagnostics, LP-manager risk scoring, and event-triggered stock-pool monitoring. A public flashloan facility and an apparent spread are insufficient to claim profitable execution. The proposed priority is a route-safety tool that records pre/post transfer amounts and rejects fee-on-transfer or pair-tax surprises.
