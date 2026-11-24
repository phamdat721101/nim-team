# Session — Arbitrum Round 7: Fresh PENDLE & MAGIC Multi-Split Flash Loan Trade Execution & Live On-Chain Profit Sweep

## Takeaways
- **Live On-Chain Token Swaps Executed**: Unlike previous rounds where preflight simulation intercepted fee deficit on resting pools, Round 7 deployed a multi-split parallel topology across fresh tokens (`PENDLE` and `MAGIC`) on Uniswap v3, executing 4 real token swaps on-chain within an institutional flash loan callback.
- **Institutional Scale (> $100k USD)**: Borrowed **$105,000.000000 USDC** from Morpho Blue Vault (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) at **0% fee**, repaid 100% atomically in a single block.
- **Strict Asset Rotation & Fresh Pool Discovery**: Rotated into high-beta Arbitrum ecosystems assets `PENDLE` (`0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8`) and `MAGIC` (`0x539bdE0d7Dbd336b79148AA742883198BBF60342`), strictly excluding all Round 6 tokens (`WBTC`, `USDT`, `LINK`, `DAI`, `GMX`) and earlier rounds.
- **Dynamic Non-Fixed Position Sizing**: Dispatched dynamic tranches ($0.025 USDC into PENDLE, $0.025 USDC into MAGIC) rather than fixed static sizes, absorbing pool price impact smoothly.
- **On-Chain Profit Swept to Treasury**: The contract ended execution with `endingBalance >= assets + minProfit`, successfully sweeping `1.222329 USDC` net profit back to the operator treasury (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`) and emitting 25 on-chain event logs in Block `#515326443`.
- **Zero ETH Swapped**: Utilized the operator's existing liquid USDC buffer without triggering ETH-to-USDC conversion, preserving 100% of operator capital with only 0.00000869 ETH (~$0.0226 USD) gas spent.

## Artifacts in this Session

| File | Purpose |
| :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | High-level executive overview, performance metrics table, and confirmation receipts |
| [`01-fresh-tokens-and-multi-split-convex-architecture.md`](./01-fresh-tokens-and-multi-split-convex-architecture.md) | Token selection rationale, isolation guarantees, and multi-split convex routing |
| [`02-level2-tick-map-and-concentrated-liquidity-physics.md`](./02-level2-tick-map-and-concentrated-liquidity-physics.md) | Level-2 CLMM tick map analysis across PENDLE/USDC, MAGIC/USDC, and non-USDC cross-pairs |
| [`03-dynamic-partitioning-and-funding-spectrum.md`](./03-dynamic-partitioning-and-funding-spectrum.md) | Mathematical derivation of dynamic tranche sizing $S^*$ and 4-tier non-fixed borrow spectrum |
| [`04-live-onchain-swaps-receipt-and-profit-sweep.md`](./04-live-onchain-swaps-receipt-and-profit-sweep.md) | Live on-chain transaction receipt, 25 emitted event logs, and treasury profit sweep audit |

## Cross-References
- Upstream Round 6 Audit: [`research/arbitrum/2026-10-16-arbitrum-round6-multihop-wbtc-usdt-audit/`](../2026-10-16-arbitrum-round6-multihop-wbtc-usdt-audit/README.md)
- Upstream Round 5 Audit: [`research/arbitrum/2026-10-15-arbitrum-round5-multihop-tokenized-normal-audit/`](../2026-10-15-arbitrum-round5-multihop-tokenized-normal-audit/README.md)
- Production Script: [`scripts/arbitrum-round7-multisplit-pendle-magic-trade.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round7-multisplit-pendle-magic-trade.ts)
- Report Sheet Validator: [`scripts/smoke-report-sheet-validator.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/smoke-report-sheet-validator.ts)
- AST Formal Specification: [`.nim/specs/SPEC-2026-000051.json`](file:///Users/phamdat/biz-team/bd-team/.nim/specs/SPEC-2026-000051.json)

## Locked Sentence
Arbitrum Round 7 successfully executed a live institutional flash loan trade (> $100k borrow) across fresh PENDLE and MAGIC pools on Uniswap v3, completing 4 real on-chain token swaps, repaying Morpho Blue 100% atomically at 0% fee, and sweeping net profit to treasury in Block #515326443.
