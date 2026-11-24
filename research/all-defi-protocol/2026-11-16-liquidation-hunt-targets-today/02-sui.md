# Sui lending — liquidation census (NAVI, Suilend, Scallop, AlphaLend) · 2026-11-16 ~13:12 UTC

**Method:** Sui GraphQL (`graphql.mainnet.sui.io`) liquidation events for 7 days, covering 100% of events in all four protocols. Live positions:
- NAVI: SDK over gRPC, with health factors checked by NAVI's on-chain health-factor function.
- Suilend: obligation objects revalued at on-chain prices.
- Scallop: public API.

Full write-up: [`evidence/sui/SUMMARY.md`](./evidence/sui/SUMMARY.md). Read-only; no transactions.

## 7-day liquidations

| Protocol | Events | Repaid | ≥ $100 | Liquidators | Last ≥ $100 |
|---|---:|---:|---:|---:|---|
| Suilend | 269 | $780k | 125 | 23 | Nov 16 05:56 ($369) |
| NAVI | 2,136 | $191k | 59 | 60 | Nov 15 01:39 |
| Scallop | 231 | $104k | 31 | 19 | Nov 15 01:08 |
| AlphaLend | 121 | $0.72 | 0 | 13 | — |

By day: Nov 12 ≈ $149k · Nov 13 ≈ $135k · **Nov 14 ≈ $680k** · Nov 15 ≈ $89k · Nov 16 ≈ $0.4k. NAVI still prints about 500 events a day, but they add up to roughly $2 (dust bots). Top 7-day pairs: Suilend SUI→USDC $698k (17 liquidators) and NAVI SUI→USDC $98k (28 liquidators).

## Live book (HF ≤ 1.10)
- NAVI: $14.2M of $20.4M scanned. Suilend: $6.86M of $10.1M. Scallop: $0.29M of $0.80M.
- **Most of it only liquidates on a depeg:** NAVI BUCK/USDC (one $12.97M position, needs BUCK −6.5%), Suilend USDSUI/USDC $3.34M, Suilend sSUI/SUI $2.70M.
- Debt that becomes liquidatable if SUI and its LSTs all fall together:

| Drop | 5% | 10% | 20% | 30% |
|---|---:|---:|---:|---:|
| Suilend | $0 | $772k | $1.07M | $1.47M |
| NAVI | $91k* | $157k | $332k | $617k |
| Scallop | $52 | $10k | $27k | $83k |

\* NAVI's $91k already sits at HF < 1, mostly in 47 wUSDC→wUSDT positions. Bots only ever take the dust SUI leg ($15.74 across 77 events). The wUSDT leg looks blocked or unprofitable (the pool is being deprecated). **Test one with a read-only simulation before treating it as an opportunity.**

## Hunt list (score = bonus × debt within −10% ÷ (1 + liquidators active in the last 7 days); depeg-only pairs excluded)

| # | Market | Bonus | Debt within −10% | First trigger | 7d liquidators |
|---|---|---|---:|---|---:|
| 1 | NAVI suiETH→USDC | **15%** | $182k | ETH −5.7% | 1 |
| 2 | NAVI wBTC→USDSUI | **15%** | $74k | BTC −6.2% | 0 |
| 3 | NAVI (RWA) XAUm→USDC | 10% | $86k | gold −9.5% | — |
| 4 | Suilend sSUI→USDSUI | 3% | $130k | −7.7% | 2 |
| 5 | Suilend SUI→USDC | 3% | $582k | SUI −4.3% ($10k by −6.0%) | 17 |
| 6 | Scallop wBTC→USDC | 2% | $241k | BTC −5.8% | — |
| 7 | NAVI SUI→USDC | 10% | $40k | SUI −5.2% | 28 |

## Gaps in this census
- **The engine covers less than this census.** `fast-sui-sentinel.ts` only watches NAVI, starting from a hard-coded borrower list. Suilend (the largest Sui liquidation flow), Scallop and NAVI's suiETH/wBTC 15%-bonus markets are unwatched.
- **11 NAVI positions ($7.93M) are excluded** because NAVI's health-factor call returns 0 for them (likely e-mode accounts, incl. a $7.87M vSUI/SUI whale).
- **The borrower set is partial** (NAVI 18 d, Suilend 11 d main market, Scallop 30 d of borrow events), so these debt figures are lower bounds.
- **NAVI and Suilend price LSTs at the SUI price on-chain.** DefiLlama shows them higher, so protocol prices were used.
