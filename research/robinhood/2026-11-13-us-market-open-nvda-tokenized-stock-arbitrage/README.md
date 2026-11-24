# Session — US Market Open NVDA Tokenized Stock Arbitrage & Liquidation Matrix

**Date:** 2026-11-13 (14:30 UTC / 9:30 AM EST — US Equity Opening Bell) · **Topic:** [Robinhood Chain](../../README.md) · **Status:** Production Verified & Active

## Headline Takeaways

1. **Opening Bell Dislocation Identified:** Right at 14:30 UTC, US equity markets opened. On Robinhood Chain, the on-chain Morpho NVDA oracle pushed its opening tick from `$171.43 USDG` down to `$170.29 USDG` on Block 113424880, while off-chain benchmark spot was `$166.19 USD`.
2. **Uniswap v4 $4.05M Deep Liquidity:** Discovered that the Uniswap v4 Singleton PoolManager (`0x8366a39cc6...`) holds **23,803.98 NVDA tokens ($4,053,600 USD)** in resting pool liquidity, disproving the misconception that Robinhood Chain has only micro-liquidity.
3. **Execution Vector 1 (Pure Flash Arbitrage):** A **+45.0 bps dislocation** on NVDA yields an optimal **$100,000 USDG flash borrow** (0% fee from Morpho Blue's $47.7M facility) returning **+$150.00 USD net profit** per block tranche at **$0.0012 L2 gas** (`Executable: true`).
4. **Execution Vector 2 (Lending Cascade Liquidation):** Whale `0x498752...` holds **4,662.44 NVDA collateral ($793.9k USD)** against **$379,513 USDG debt** at LLTV 0.625 (current HF 1.3075). If NVDA breaches **$131.36 USDG** (-22.8%), the liquidation trigger awards **+$47,432 USDG** net bounty (12.5% LIF).
5. **Full System Integration:** Integrated NVDA into `ROBINHOOD_TOKENS` and `EXTERNAL_EQUITY_BENCHMARKS` across [`robinhood-scanner.ts`](../../scripts/lib/robinhood-scanner.ts) and [`robinhood-v4-arb-engine.ts`](../../scripts/lib/robinhood-v4-arb-engine.ts). Standing daemons (`task-8386` on EVM and `task-8405` on Sui) are live and polling every block.

## Files in this Session

| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Executive summary, catalyst mechanics, and headline numbers |
| 1 | [01-nvda-tokenized-stock-onchain-inventory.md](./01-nvda-tokenized-stock-onchain-inventory.md) | Exhaustive inventory of 31 NVDA borrowing positions, whale concentration, and DEX pool depth |
| 2 | [02-opening-bell-dislocation-and-arbitrage-execution-spec.md](./02-opening-bell-dislocation-and-arbitrage-execution-spec.md) | Mathematical tranche derivation, Cancun transient storage execution spec, and on-chain verification proof |
| 3 | [03-live-market-open-oracle-drop-and-whale-hf-audit.md](./03-live-market-open-oracle-drop-and-whale-hf-audit.md) | Live post-open Chainlink feed drop ($164.48), Morpho oracle calculation, and Whale HF compression to 1.264 |
| 4 | [04-yesterday-nov12-nvda-flash-crash-forensics-and-missed-trades-audit.md](./04-yesterday-nov12-nvda-flash-crash-forensics-and-missed-trades-audit.md) | Forensic audit of Nov 12 flash crash ($150.14), 25 competitor Uniswap v4 swaps, and root causes of missed trades |

## Locked Sentence

*"The US equity opening cross breaks the resting AMM equilibrium on Robinhood Chain; by coupling the $4.05M Uniswap v4 NVDA pool with Morpho Blue's 0%-fee $47.7M USDG flash facility, the engine extracts $150/block in pure price dislocation while remaining armed for a $47.4k single-shot liquidation if equity volatility breaches $131.36."*
