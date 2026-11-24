# Session — Flashloan engine: hit-trade integration and the $1 → $5,000 question

**Date:** 2026-11-13 (Friday) · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only. No signer, no transactions, daemon PID 38894 untouched.

**Questions:** (1) How does the engine run today, and how should it be upgraded so it actually lands trades? (2) Can a $1-funded strategy reach $5,000 in DeFi?

## Headline takeaways

1. The finder (`cycle-watch`) and the sender (`acceptance`) are separate programs. The sender sees 2–6 configured pools, polls, and needs a $10 profit.
2. The race is about 100 ms (one Robinhood block, won by bot `0x8b73…4c87`). From this machine the RPC round trip is about 265 ms, so a non-colocated sender loses essentially every race.
3. After 188 operator txs, no flash profit is visible on any chain.
4. $1 is enough capital for flash strategies, because the edge, not the funding, is the binding constraint. Micro backruns earn at most $2.11/h. Prediction EV is negative. Only liquidation cascades ($188k gross bonus in 10 h on Base, top 5 = 65%) have payouts that could produce $5,000.
5. The `one-dollar-…-ladder-20261112` lesson is contradicted by measurement, and a superseding provisional lesson is proposed.

## Files

| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-running-process-and-realized-state.md](./01-running-process-and-realized-state.md) | Daemon restart, skill version, operator nonces and balances |
| 2 | [02-hit-trade-integration-upgrade.md](./02-hit-trade-integration-upgrade.md) | Send path, measured race, event-driven pipeline, order of work, KPI |
| 3 | [03-one-dollar-to-five-thousand.md](./03-one-dollar-to-five-thousand.md) | Three lanes against measured inputs; contradicted lesson; realistic ladder |
| 4 | [04-cross-network-execution-beyond-robinhood-base-arbitrum-sui.md](./04-cross-network-execution-beyond-robinhood-base-arbitrum-sui.md) | Deep empirical investigation across Base ($188k/10h Morpho cascades), Arbitrum ($1,984 net Aave liquidation @ $0.18 gas), and Sui ($4.6k Pyth JIT bounty pool) |
| 5 | [05-all-defi-methods-beyond-liquidation-matrix.md](./05-all-defi-methods-beyond-liquidation-matrix.md) | Exhaustive taxonomy & benchmark of 8 non-liquidation DeFi trade archetypes, Resting AMM Trilemma empirical proof, Sui CLOB vs Cetus AMM yield, and Arcadia Dutch auction anti-MEV sniper |
| 6 | [06-live-morpho-liquidation-forensics-and-multihop-swap-gap.md](./06-live-morpho-liquidation-forensics-and-multihop-swap-gap.md) | Live on-chain event forensics of block 56,795,163: sentinel armed and fired on target 0xc745C7 in real time; preflight shielded $0 gas loss; competitor seized +$2,040 net via 3-hop swap route |
| 7 | [07-one-dollar-trade-high-risk-instant-profit-verification.md](./07-one-dollar-trade-high-risk-instant-profit-verification.md) | Verification of starting with $1.00 trade capital (not gas): CEX-DEX latency binary options (20x-50x), meme bonding curve sniping (10x-40x), perp DEX margin barriers, and the $1.00 priority bribe flash-strike (2,000x) |
| 8 | [08-live-market-downturn-liquidation-inventory-and-strike-targets.md](./08-live-market-downturn-liquidation-inventory-and-strike-targets.md) | Live market downturn liquidation inventory: 106 vulnerable positions identified ($1.07M debt, +$52.3k bounties), with Target #1 (Base wstETH/WETH) at 8.1 bps buffer and $853k in debt under 1% buffer |
| 9 | [09-complete-remediation-and-hit-trade-deployment.md](./09-complete-remediation-and-hit-trade-deployment.md) | Verification and complete implementation of all 5 zero-trades upgrade proposals: Robinhood Morpho $55M USDG inclusion, self-blinding filter elimination, persistent on-disk borrower registry, shadow ledger JSONL persistence, and decoupled sub-second EVM strikes |
| 10 | [10-sui-navi-liquidation-forensics-and-missed-trades-audit.md](./10-sui-navi-liquidation-forensics-and-missed-trades-audit.md) | On-chain forensic audit of Sui NAVI liquidations: deconstructing competitor wins (0x06e1ce... and 0x7da687...), proving SDK ascending event ordering bug, $1,000 retail debt blindness, and PTB Move command 9 linkage error |
| — | [evidence/](./evidence/) | Morpho liquidation sample, query, and balance / winner / competitor scripts |

## 4-state coverage

Context: [01](./01-running-process-and-realized-state.md) plus the [Nov-12 Robinhood session](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/README.md). Signals: [02 §2.2](./02-hit-trade-integration-upgrade.md) and [03 inputs](./03-one-dollar-to-five-thousand.md). Impact: [03 lanes](./03-one-dollar-to-five-thousand.md). Build-with-products: [02 §2.3–2.4](./02-hit-trade-integration-upgrade.md), and the shadow ledger output can feed an OpenX seller agent or a HyperMove x402 "spread + liquidation feed" as read-only data.

## Limits

- The window sample is 1 hour from Nov-12 (US pre-market). The liquidation sample is the latest 496 of 4,703 in 7 days, all on Base. Robinhood and Arbitrum Morpho liquidations did not appear in that page.
- Liquidation bonus is gross (seized minus repaid in USD at current API prices), not net of swap costs.
- Competitor activity was measured for 1 hour only.

## Locked sentence

*"A dollar of gas is enough capital for flash-loan DeFi, but not enough edge. The engine lands nothing until one event-driven pipeline joins its finder to its sender near the sequencer, and only liquidation cascades, not micro-arbitrage or prediction bets, pay enough for a 5,000× outcome."*
