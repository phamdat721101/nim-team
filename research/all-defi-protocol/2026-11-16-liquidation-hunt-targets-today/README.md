# Liquidation hunt targets today: walls, bonus and competition by asset

**Date:** 2026-11-16 · **Topic:** `all-defi-protocol` · **Status:** complete (point-in-time snapshot, 13:00 UTC)

## Headline takeaways
- After a −14% to −29% week and $103M of Morpho liquidations from Nov 10 to Nov 15, the books are clean. The nearest big wall is cbBTC/USDC at BTC ≈ $62.1k (−3.1%), with $5M by $61.5k and $20M by $60.7k.
- The best engine fit is in high-bonus alts with few competitors: AERO/USDC (unlisted, 0.4–2% away) and RH wsNET/USDG (1–3% away, 12.7–15% bonus). AERO needs the unlisted-market sync fix first.
- Aave (Base, Arbitrum, Ethereum) and Sui (NAVI, Suilend, Scallop) show the same post-wave quiet. Their best additions are Aave Base WETH/USDC (−1.9%) and NAVI's 15%-bonus suiETH and wBTC markets with 0–1 competitors, none of which the engine watches today.
- The 12.7%-bonus alt basket (cbXRP, SOL/JitoSOL, cbDOGE, cbLTC, cbADA, cbZEC) is the lane to arm for the next market-wide leg down.

## Files
| File | Content |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Regime, Morpho wall table, cross-protocol unified hunt list |
| [`01-aave.md`](./01-aave.md) | Aave v3 Base/Arb/Ethereum on-chain census (22,775 borrowers) |
| [`02-sui.md`](./02-sui.md) | Sui NAVI/Suilend/Scallop/AlphaLend census + hunt list |
| [`03-post-us-open-market-state-and-execution-audit.md`](./03-post-us-open-market-state-and-execution-audit.md) | Real-time audit: 309 ms EVM sentinel, TOSHI bad debt unmasking, yoUSD & RH spUSDG whale watch |
| [`evidence/census.py`](./evidence/census.py) | Morpho API pull (positions HF ≤ 1.10 + 7d liquidations) |
| [`evidence/agg.py`](./evidence/agg.py) | HF-band and 7d bonus aggregation |
| `evidence/*.json.gz`, `evidence/aave/`, `evidence/sui/` | Raw pulls + scripts per protocol |

Builds on: [why-no-potential](../2026-11-16-why-no-potential-log-vs-ground-truth/README.md). This supersedes the hotlist in [quad-chain census](../2026-11-16-quad-chain-full-positions-census/): the Arbitrum WBTC/USDC position at HF 1.0138 has left the danger zone and now needs a 5–9% drop.

## Locked sentence

*"After a week that cleared $103M of Morpho loans, the next liquidation wave needs BTC under $62k. Until then the only positions within reach are in small, unlisted, high-bonus markets like AERO and wsNET that the big bots ignore."*
