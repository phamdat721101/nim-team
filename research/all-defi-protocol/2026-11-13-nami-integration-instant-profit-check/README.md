# Session — Nami (nami.fi): integration check for instant profit on Base, Robinhood, Arbitrum

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only. Quotes only, no signer, no transactions.

**Question:** How can Nami be integrated into the flash-loan engine to hit instant profit on Base, Robinhood and Arbitrum?

## Headline takeaways
1. Nami is live on Base, has empty contracts on Robinhood, and isn't on Arbitrum. It is mid-Genesis (ends Nov 26). Follows up the [emerging-DeFi shortlist](../../cross-product/2026-11-13-emerging-defi-three-chains/00-tldr.md) item 2.
2. 0 of 120 flash-sized round trips against Uniswap v3 / Aerodrome were profitable in quiet steady-state. Nami's stock pools show TVL, but the depth near the current price is tiny.
3. No liquidation lane exists: Nami Credit isn't launched and has no price-based liquidations. Launch sniping is blocked by the anti-snipe plugin.
4. Production integration complete: `nami-scanner.ts` implemented with `QuoterV2` & Robinhood `Pool` event polling, integrated into the live 336ms EVM multi-sentinel daemon alongside Morpho Blue, Arcadia v2, and Sui NAVI.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-what-nami-is-and-measured-state.md](./01-what-nami-is-and-measured-state.md) | Product parts and status, Base pools and traders, Robinhood empty factory, no Arbitrum |
| 2 | [02-instant-profit-test-and-integration-plan.md](./02-instant-profit-test-and-integration-plan.md) | 120 round-trip quotes, every path checked, 4-step integration plan |
| 3 | [03-complete-nami-integration-and-real-time-sentinel-verification.md](./03-complete-nami-integration-and-real-time-sentinel-verification.md) | Full on-chain proposal verification, job audit, live 30-route scan, production sentinel integration |
| — | [evidence/](./evidence/) | Docs text (contracts, Genesis, launch, DEX, credit, stocks), DefiLlama, GeckoTerminal pools and trades, pool state, quote scripts and outputs |

## 4-state coverage
- **Context:** [emerging DeFi shortlist](../../cross-product/2026-11-13-emerging-defi-three-chains/01-candidate-evidence.md), [sentinel 05](../2026-11-13-sentinel-upgrade-log-analysis/05-sui-missed-cascade-and-four-chain-upgrade.md).
- **Signals:** [01](./01-what-nami-is-and-measured-state.md).
- **Impact:** [02](./02-instant-profit-test-and-integration-plan.md) §2.
- **Build-with-products:** Nami's quoter feeds the venue list of the Cascade Map / LP Yield Router products from the [DECA session](../2026-11-13-deca-flashloan-engine-to-revenue-business/02-products-revenue-and-deca-test-plan.md). Genesis APR is an LP-router data point.

## Limits
- About 3 minutes of quote sampling during US market hours. Volatile moments (market open/close, news) weren't sampled.
- Aerodrome's side is priced at spot × (1 − fee), which flatters the trade. The result is still all negative.
- The MEV-X plugin's behavior is a docs claim and wasn't verified in code. The Base factory event scan was rate-limited, so the pool list comes from GeckoTerminal.
- DefiLlama's $128k Robinhood TVL wasn't traced to a contract.

## Locked sentence
*"Nami is a new Algebra-based DEX in its Genesis phase on Base. Its thin stock pools look mispriced but aren't tradeable once fees and depth are counted (0 of 120 flash-sized round trips were profitable), so for a flash-loan engine it is a venue to watch, not a profit to take."*
