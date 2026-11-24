# 01 — Where the money flows on Base, Arbitrum, Robinhood and Sui (measured 2026-11-13 ≈12:35 UTC)

**Sources:**
- DefiLlama `overview/fees` and `overview/dexs` per chain, and `yields.llama.fi/pools` (free API; the derivatives endpoint is paywalled).
- Merkl `v4/opportunities` (LIVE).
- Lighter `api/v1/funding-rates`.
- Web and social search.

Evidence is in [`evidence/`](./evidence/). Fees are what users **pay**; each line is an income pool someone captures.

## 1. Chain totals
| Chain | Fees 24h | Fees 7d | DEX volume 7d | TVL |
|---|---|---|---|---|
| Base | $1.94M | $14.57M | $6.81B | $5.49B |
| **Robinhood Chain** | $1.16M | **$9.11M** | **$3.94B** | $1.03B |
| Arbitrum | $0.36M | $3.95M | $1.22B | $1.35B |
| Sui | $0.14M | $0.73M | $0.13B | $0.40B |

Robinhood Chain now earns **2.3× Arbitrum's fees** and does **3.2× its DEX volume** on less TVL. Per dollar of TVL it is the highest-turnover chain of the four.

## 2. Fees by category, 7 days
| Category | Base | Robinhood | Arbitrum | Sui |
|---|---|---|---|---|
| DEX (LP fees) | $4.34M | **$4.72M** | $0.57M | $0.14M |
| Lending (interest + liquidation) | $4.86M¹ | $0.46M | $0.47M | $0.22M |
| Launchpad / memecoin | $0.16M | **$1.40M** (Pons V2 $1.11M) | — | — |
| Perps | $0.22M | **$0.85M** (Lighter $0.47M, Arcus $0.38M) | $0.40M (GMX) | $0.01M |
| Bridge / relayer | $0.08M | **$0.69M** (Relay) | $0.03M | — |
| Risk curators (vault fees) | $1.39M | $0.41M | $0.06M | — |
| RWA / yield vaults | $0.60M | $0.32M | $0.25M | $0.27M (Ember) |
| Trading apps (bots/terminals) | — | $0.23M (GMGN, fomo, Axiom) | $0.34M | — |
| AI agents / TCG / games | $0.95M | $0.16M | — | $0.05M |

¹ Base Morpho logged $2.0M in fees in 24 h (+520%). That is today's cbBTC liquidation cascade ([04](../2026-11-13-sentinel-upgrade-log-analysis/04-why-no-potential-points.md)): $1.44M gross went to liquidators, 78% to a single priority-fee bidder.

**Read-across:** liquidation is a minority income pool everywhere. It is also the only one a $0-capital flash-loan engine can reach atomically, which is why the engine was built around it. DEX fees, launchpad flow, perps, bridging and incentives are each larger, but every one needs capital, time, ordering or reputation instead of a flash loan.

## 3. Yield pools (DefiLlama, TVL ≥ $250k)
| Chain | Organic (fee) yield, today | Stable yield | Incentive yield |
|---|---|---|---|
| Base | Uni v3 WETH-USDC $126M TVL **117%** today (30-day mean 61%); WETH-VVV 127% | Veranta USDC 27.9%, Harvest USDC 25.1% | Aerodrome emissions on long-tail pairs (hundreds of %, token-price risk) |
| Arbitrum | Uni v3 WETH-USDC 57–71%; GMX ETH-USDC GM 38–55% | GMX GLV USDG 32% today (30-day mean 13%), JUSD 11.8% | `everything` EV-USDT0 38.5% |
| Sui | Cetus USDC-SUI 73% + 16% rewards; Bluefin SUI-USDC 69% + 37% | Ember USDC 10–17% (Ember is Sui's #1 fee earner) | DEEP-SUI 56% |
| Robinhood | (Uni v3/v4 pools not indexed by DefiLlama) | Mellow rUSDG 10%, Midas 7.5%, Steakhouse USDG 7.7% | **Fables** ETH-USDG 155%, MCD-USDG 269%, SPY-USDG 53% |

Today's organic numbers are inflated by the volatility day. Use the 30-day means for planning.

## 4. Live incentive budgets (Merkl, TVL ≥ $50k)
| Chain | Daily rewards | What's new |
|---|---|---|
| Base | $109.6k/day (71 campaigns) | Mostly Morpho USDe and Steakhouse (2–5% on $300M+, so no marginal edge). Makina tokenized-stock vaults 10%; Aave v4 Coinbase Stocks (GOOGLc) 3% |
| Robinhood | **$101.5k/day (24 campaigns)** | **Uniswap V4 stock-pair LP:** SPY-TSLA **56.7%**, SPY-NVDA **50.9%**, SPY-MU 36.7%, SPY-AAPL 20%, SPY-GOOGL 17%. Each pool is only $230k–$600k TVL, so small capital earns the headline APR. ETH-USDG dynamic-fee LP 27.2% on $4.8M |
| Arbitrum | $19.4k/day (8 campaigns) | Morpho USDG vaults 4.5%, GMX GLV USDG 7% |
| Sui | (Merkl n/a) | Cetus, Bluefin and DEEP emissions (see §3) |

## 5. Perp funding (Lighter API, raw rates; unit appears to match Binance's 8 h, *unverified*)
- Stock perps exist on Lighter for NVDA, TSLA, AAPL, GOOGL, SPY, MSTR, COIN, HOOD, META, AMZN, MSFT, QQQ, CRCL, MU, SPCX, INTC and PLTR. Robinhood Chain also hosts Lighter's points campaign: an $11M LIT pool, with 2× points via Robinhood Wallet.
- Lighter vs Binance/Bybit/Hyperliquid rates:

| Stock | Lighter | Others |
|---|---|---|
| MSTR | **+0.000232** | 0–0.00005 |
| CRCL | +0.000208 | 0.00015–0.00035 |
| NVDA, MU | +0.000096 | — |

  If the unit is 8 h, MSTR longs pay shorts ≈25% APR. A long spot RH-MSTR token plus a short Lighter MSTR perp is a **delta-neutral funding carry**, and it also accrues LIT points.

## 6. Social / web signals (low freshness; most indexed posts are 2–4 months old)
- **Robinhood Chain:**
  - No Robinhood token has been announced.
  - Points programs run on Lighter (LIT pool) and Arcus (Season 1 since 2026-10-01; token unconfirmed).
  - 90-day gas sponsorship for Robinhood-chain activity.
- **Arbitrum:** DRIP (80M ARB via Merkl) Season 1 was scheduled to end 2026-01-20; the current season status is unverified. Today's Arbitrum Merkl budget is only $19k/day.
- **Base:** no Base token or airdrop confirmed. Clanker launchpad fees $120k/7d.
- **Sui:** no fresh November campaign found. Historical pattern: Suilend points → partner airdrops (Bluefin, SEND).
