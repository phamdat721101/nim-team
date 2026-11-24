# TL;DR — Which assets are worth hunting for liquidations today (2026-11-16, 13:00 UTC)

**Data:** Morpho API, Base + Arbitrum + Robinhood. It covers all live positions with HF ≤ 1.10 (5,969 rows, listed and unlisted markets) and every liquidation in the last 7 days (7,823 events). Prices come from DefiLlama. Scripts are in [`evidence/`](./evidence/).

## Market regime
- The 7-day move is −14% to −29% (BTC −14.4%, ETH −15.2%, SOL −18.4%, ZEC −29.6%, AERO −28.8%). Today it is −2% to −7%.
- Liquidations came in waves: $6.8M on Nov 10, $8.3M on Nov 12, $27.5M on Nov 13, $48.5M on Nov 14, and $12.0M on Nov 15 (early UTC). Since then only $11k. The weak positions have already been cleared, so the next wave needs a fresh leg down of **at least 3%**.

## Liquidation walls (Base, debt that becomes liquidatable as the collateral price falls)

| Collateral / loan | Bonus | First trigger | Bigger walls | Competition (7d liquidators) |
|---|---|---|---|---|
| **cbBTC/USDC** | 4.4% | −3.10% → **BTC ≈ $62.1k** | $1M at −3.5% ($61.8k) · $5M at −4.1% ($61.5k) · $20M at −5.3% ($60.7k) · $50M at −7.4% | 83 liquidators, SVR oracle → contested |
| WETH/USDC | 4.4% | −4.7% → **ETH ≈ $1,713** | $1M at −7.3% ($1,666) | 44 |
| cbXRP/USDC | 12.7% | −5.5% → **XRP ≈ $0.897** | $1M at −7.7% ($0.875) | 44 |
| SOL/USDC, JitoSOL/USDC | 12.7% | −4.7% → **SOL ≈ $67.3** | ~$330k within −9% | 20–23 |
| cbDOGE / cbLTC / cbADA / cbZEC (USDC) | 7.4–12.7% | −3% to −5% | $16k–$70k each | 15–24 |
| **AERO/USDC (unlisted)** | 12.7% | **−0.4%** ($301), −1.x% ($5.1k) | ~$11k total | 5 |
| **wsNET/USDG (RH, unlisted)** | 12.7–15% | −1% to −3% ($27.7k) | — | 1 |

## Ranking for the engine today
1. **High-bonus alts with few competitors: AERO/USDC (Base) and wsNET/USDG (RH).** They already sit within 0–3% of liquidation, pay a 12.7–15% bonus and face 1–5 competitors. AERO is −7.3% today. **But AERO is invisible to the engine** until the `marketListed: true` sync filter is removed (fix B1 in [yesterday's findings](../2026-11-16-why-no-potential-log-vs-ground-truth/01-findings.md)). The RH sync has no such filter, so wsNET is covered.
2. **12.7%-bonus alt basket: cbXRP, SOL/JitoSOL, cbDOGE, cbLTC, cbADA, cbZEC.** These have the best bonus-to-competition ratio when a market-wide leg down comes, and they cascaded alongside BTC every day of the last week. Arm them for a BTC move toward $62k.
3. **cbBTC/USDC is the biggest prize but the hardest to win.** $18M of debt sits in the −3% to −5% band. It paid $3.76M in bonuses over 7 days, but 83 liquidators compete and the SVR oracle auctions the backrun. Treat it as a signal and lead indicator, not the main lane, unless the engine bids through SVR.
4. **Watch only: stablecoin and LST loops** (USDe/USDC $34M at HF 1.00–1.01, syrupUSDG, spUSDG, mGLO, wstETH/WETH). The bonus is 1–2.6%, and they only liquidate on a depeg or slow interest drift. They don't suit a price-crash engine.

The sections above cover Morpho only. Aave is in [01-aave](./01-aave.md) and Sui is in [02-sui](./02-sui.md); both are merged below.

## Cross-protocol view (Morpho + Aave + Sui) — added after the Aave and Sui censuses

All three protocol families show the same pattern: a wave from Nov 12 to 15, then about 34 hours of near-zero liquidations.

| Family | 7d repaid | Since Nov 15 03:00 UTC |
|---|---:|---:|
| Morpho (Base, Arbitrum, RH) | ~$103M | $11k |
| Aave v3 (Base, Arbitrum, Ethereum) | $39.5M | ~$333 |
| Sui (NAVI, Suilend, Scallop, AlphaLend) | $1.07M | ~$0.4k |

### Unified hunt list: what fires at each price level
| Trigger | Fires | Bonus | Competition |
|---|---|---|---|
| **Already within 0–3%** | Morpho AERO/USDC (unlisted), RH wsNET/USDG, **Aave Base WETH/USDC ($15k at ETH −1.9%)** | 5–15% | low to medium |
| **BTC ≈ $62k (−3%)** | Morpho cbBTC/USDC wall, Aave Arbitrum WBTC (−3.1%), Aave Base cbBTC (−3.6%) | 4.4–7% | high (SVR / 80+ bots on Morpho) |
| **ETH −4% to −6%** | Aave Arbitrum WETH, Morpho WETH (−4.7%), **NAVI suiETH→USDC (15%, $182k at −5.7%, 1 competitor)**, Aave Ethereum weETH whale ($1.24M at −3.7%) | 5–15% | NAVI suiETH is the standout |
| **SUI −4% to −10%** | Suilend SUI→USDC ($582k, 3%), NAVI SUI→USDC (10%), Suilend $772k by −10% | 3–10% | 17–28 bots |
| **BTC −6%** | NAVI wBTC→USDSUI (15%, $74k, 0 competitors), Scallop wBTC→USDC | 2–15% | low |
| **Alt leg down (−5%)** | Morpho 12.7% alt group (cbXRP, SOL, DOGE, LTC, ADA, ZEC) | 12.7% | 15–44 |

**Best risk/reward overall:** the 15%-bonus NAVI markets (suiETH, wBTC) with zero or one competitor, and the 12.7%-bonus unlisted or alt Morpho markets. Ignore stablecoin/LST loops (Base Aave cbETH/WETH $82M, NAVI BUCK $13M, Suilend USDSUI $3.3M): they only liquidate on a depeg.

**Engine coverage gaps:** Aave is unwatched (no lane at all). Sui watches NAVI only, starting from a hard-coded borrower list, so Suilend, Scallop and the NAVI 15%-bonus markets are unwatched. Morpho excludes unlisted markets.
