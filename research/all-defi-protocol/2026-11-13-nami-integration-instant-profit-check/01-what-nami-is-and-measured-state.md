# 01 — What Nami is, and what is live on each chain (measured 2026-11-13 ≈14:45–15:05 UTC)

Sources: docs.nami.fi pages read with the gstack headless browser, DefiLlama `protocol/nami`, GeckoTerminal and DexScreener APIs, and on-chain reads with `cast`. Base reads used `base-rpc.publicnode.com`; Robinhood reads used the official RPC. Files are in [`evidence/`](./evidence/).

## 1. What Nami says it is
| Part | What the docs say | Status |
|---|---|---|
| **V4 CLAMM DEX** | Algebra Integral v1.2 core with upgradeable plugins: dynamic fee, anti-snipe (no trading before a start time, plus a linear early fee), and a "native MEV-X engine" that captures value "otherwise extracted by external bots" | **Live on Base.** Robinhood has the contracts but no liquidity (§3) |
| d(3,3) / veNAMI voting | ve(3,3)-style emissions; 100% of net revenue to NAMI buybacks | Epoch 0 voting is in the last Genesis week |
| **Genesis Phase** | 3 weeks; LPs earn Genesis Points (up to 100,000 NAMI, "up to $500,000"), choosing Max Fees (90% fees, 0.15× points), Balanced or Max Points (0% fees, 1.0×) | **Running; ends 2026-11-26 00:00 UTC** |
| NAMI / ogNAMI launch | Single-sided launch curves on Base from a $5 / $10 reference price; anti-snipe | NAMI trades ≈ **$8.6–8.7**, ogNAMI ≈ $12.0 |
| OmniSwap / Omni layer | Meta-aggregator and a cross-chain layer on CCIP (Ethereum hub, Base and Robinhood spokes) | Contracts listed; usage not measured |
| **Nami Credit** | veNAMI-backed USDC loans with **no interest and no price-based liquidations**, repaid from voting rewards | **Not launched** ("after sufficient historical data") |
| Tokenized stocks | STOCK/USD market for Coinbase stocks on Base (B20, quoted in USDC) and Robinhood stock tokens (quoted in USDG) | Live on Base only |

Chains in the contract list: **Base, Ethereum (hub), Robinhood.** There is **no Arbitrum deployment.** Robinhood Chain is built on Arbitrum technology, but it is a separate chain.

## 2. Base: live pools (GeckoTerminal, dex id `nami`)
| Pool | TVL | 24 h volume | Recent trades (last 300) |
|---|---|---|---|
| NAMI/WETH | $735k | $4.1k (DexScreener: $59k) | launch curve |
| ogNAMI/WETH | $360k | $4.9k | launch curve |
| cbBTC/USDC | $60k | $208k | 300 trades in 65 min, 99 senders, median $157 |
| WETH/USDC | $49k | $182k | 300 in 48 min, 85 senders, median $108 |
| cbBTC/WETH | $32k | $21k | |
| NVDAc/USDC | $22k | $98k | 98 senders; `0x7a57bc3d…` made 52 of 300 |
| MSTRc/USDC | $9.5k | $35k | `0x3b1c96c3…` made 57 of 300 |
| GOOGLc, METAc, VVV | $3–6k | $10–18k | `0x3b1c96c3…` shows up in every stock pool |

- **Turnover is high and trades are small** (3–4× TVL a day, median $43–157). Many wallets trade the incentivized pools during Genesis, and one address (`0x3b1c96c3…`) shows up across all stock pools; it looks like an arbitrage or rebalancing bot.
- **TVL overstates the usable depth.** In MSTRc/USDC ($9.5k TVL), a $100 quote moved the price ≈ 2% (`QuoterV2` → `sqrtPriceAfter` 7.68e28 vs 7.51e28). The liquidity sits away from the current price.

## 3. Robinhood: contracts but no market
- **The factory has created one pool.** `AlgebraFactory 0xDeDB…bdA2` made it in the last 6M blocks (deployed around block 109.6M): WETH/NAMI `0xfd10…769f`.
- **That pool has 0 WETH, 0 NAMI and liquidity 0** (`balanceOf`, `liquidity()`).
- **DefiLlama's Robinhood TVL is not from this factory.** It reports $128k for Robinhood, but none of that is in a pool this factory created. Not traced.

## 4. Arbitrum
Not deployed. Nothing to integrate.
