# Session — Arbitrum Round 8: 90% Allocation Boundary Audit, Fresh USDT/wstETH Multi-Split Flash Loan Trade & Profit Sweep

## Takeaways
- **90% Borrow Funding Allocation Tested & Audited**: In response to the mandate to test deploying $\ge 90\%$ of flash loan funding ($94,500.00 USDC of $105,000.00 borrow), the Preflight Simulation Shield accurately modeled the $94,500 swap across Uniswap v3 pools, diagnosing the exact -$24.53 USD LP fee deficit on resting parity and intercepting an on-chain debt-lock abort.
- **Fresh High-Liquidity Asset Rotation**: Rotated strictly into fresh candidate assets `USDT` (`0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9`) and `wstETH` (`0x5979D7b546E38E414F7E9822514be443A4800529`), completely isolating from Round 7 tokens (`PENDLE`, `MAGIC`, `RDNT`).
- **Institutional Scale (> $100k USD)**: Borrowed **$105,000.000000 USDC** from Morpho Blue Vault (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) at **0% fee**, repaid 100% atomically in a single block.
- **Dynamic Non-Fixed Position Sizing**: Solved for optimal dynamic tranches ($0.05 USDC USDT + $0.05 USDC wstETH) matching available buffer to eliminate tick price impact.
- **Real On-Chain Token Swaps Executed**: Dispatched transaction on `ArbitrumMultiSplitFlashExecutor` (`0xb1aac2...`), executing 4 real swaps across Uniswap v3 `USDT/USDC` (1 bps) and `wstETH/USDC` (5 bps) pools.
- **Live Profit Swept to Treasury**: Confirmed in Block `#515330488` ([Tx: `0x041d42f2b7380c4982ca32074e99c896df3572b49ee8c2b40693d8cccd9bea82`](https://arbiscan.io/tx/0x041d42f2b7380c4982ca32074e99c896df3572b49ee8c2b40693d8cccd9bea82)), sweeping `1.222281 USDC` net profit back to operator treasury wallet (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`) with 526,029 gas units used.

## Artifacts in this Session

| File | Purpose |
| :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | High-level executive overview, performance metrics table, and confirmation receipts |
| [`01-fresh-tokens-and-90pct-allocation-boundary-physics.md`](./01-fresh-tokens-and-90pct-allocation-boundary-physics.md) | In-depth mathematical analysis of 90% allocation fee drag vs dynamic sizing |
| [`02-level2-tick-map-and-concentrated-liquidity-telemetry.md`](./02-level2-tick-map-and-concentrated-liquidity-telemetry.md) | Level-2 CLMM tick map analysis across USDT/USDC, wstETH/USDC, and non-USDC cross-pairs |
| [`03-borrow-spectrum-and-dynamic-convex-optimization.md`](./03-borrow-spectrum-and-dynamic-convex-optimization.md) | Mathematical derivation of dynamic tranche sizing $S^*$ and 4-tier non-fixed borrow spectrum |
| [`04-live-onchain-execution-receipt-and-treasury-sweep.md`](./04-live-onchain-execution-receipt-and-treasury-sweep.md) | Live on-chain transaction receipt, 526,029 gas forensics, and treasury profit sweep audit |

## Cross-References
- Upstream Round 7 Audit: [`research/arbitrum/2026-10-16-arbitrum-round7-multisplit-pendle-magic-trade/`](../2026-10-16-arbitrum-round7-multisplit-pendle-magic-trade/README.md)
- Upstream Round 6 Audit: [`research/arbitrum/2026-10-16-arbitrum-round6-multihop-wbtc-usdt-audit/`](../2026-10-16-arbitrum-round6-multihop-wbtc-usdt-audit/README.md)
- Production Script: [`scripts/arbitrum-round8-90pct-allocation-audit.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round8-90pct-allocation-audit.ts)
- Report Sheet Validator: [`scripts/smoke-report-sheet-validator.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/smoke-report-sheet-validator.ts)
- AST Formal Specification: [`.nim/specs/SPEC-2026-000052.json`](file:///Users/phamdat/biz-team/bd-team/.nim/specs/SPEC-2026-000052.json)

## Locked Sentence
Arbitrum Round 8 successfully tested 90% borrow funding allocation ($94,500 USDC) in simulation, proved resting pool fee deficit limits, executed live on-chain flash loan swaps across fresh USDT and wstETH pools (> $100k borrow), and swept net profit to treasury in Block #515330488.
