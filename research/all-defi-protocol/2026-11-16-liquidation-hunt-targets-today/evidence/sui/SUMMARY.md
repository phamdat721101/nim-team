# Sui lending liquidation census — read-only, 2026-11-16 ~13:10 UTC

## Headline
- **The wave matches the Morpho one.** Sui lending liquidations peaked on **Nov 14** (NAVI $121k, Suilend $544k, Scallop $15k repaid). The last real (>= $100) liquidations were NAVI Nov 15 01:39, Scallop Nov 15 01:08 and one $369 Suilend on Nov 16 05:56. **Since Nov 15 03:00 UTC there has been one liquidation >= $100 across all four protocols.** NAVI still prints about 500 events/day, but they add up to $2 (dust farming).
- **Where the money went:** Suilend SUI->USDC ($698k over 7d, 17 liquidators, 3% bonus) is the biggest liquidation flow on Sui. Next: NAVI SUI->USDC ($98k, 28 liquidators), Scallop wBTC->USDC ($61k), Suilend sSUI->USDSUI ($33k).
- **Nothing real is liquidatable right now.** Suilend and Scallop have $0 non-dust debt with HF<1. NAVI has $91k of HF<1 debt, but it is stuck (see Anomalies).
- **Next-trigger ladder:** if SUI and its LSTs fall about 10% together, roughly $0.77M of Suilend debt and $0.16M of NAVI debt cross HF 1 (scanned set). The best bonus x size / competition sits outside SUI: **NAVI suiETH/USDC (15% bonus, $182k at an ETH -5.7% move)**, **NAVI wBTC/USDSUI (15%, $74k at BTC -6.2%)** and **Scallop wBTC/USDC ($241k at BTC -5.8%, 2% discount)**.


## 1. Liquidations, last 7 days (complete event coverage)

| Protocol | Events | Repaid USD | Seized USD | Events >=$100 | Liquidators | Events 48h | Last >=$100 | >=$100 since Nov15 03:00 |
|---|---|---|---|---|---|---|---|---|
| NAVI | 2136 | $190,644 | $209,131 | 59 | 60 | 1428 | 2026-11-15T01:39 | 0 ($0) |
| Suilend | 269 | $779,565 | $833,492 | 125 | 23 | 196 | 2026-11-16T05:56 | 1 ($369) |
| Scallop | 231 | $104,343 | $106,316 | 31 | 19 | 140 | 2026-11-15T01:08 | 0 ($0) |
| AlphaLend | 121 | $1 | n/a | 0 | 13 | 49 | - | 0 ($0) |

**Daily repaid USD (count)**

| Day | NAVI | Suilend | Scallop | AlphaLend |
|---|---|---|---|---|
| 2026-11-09 | $0 (4) | - | $1 (2) | - |
| 2026-11-10 | $59 (147) | $2,522 (13) | $17,831 (17) | $0 (6) |
| 2026-11-11 | $70 (80) | - | $1 (6) | $0 (21) |
| 2026-11-12 | $45,262 (283) | $102,406 (23) | $1,509 (27) | $0 (29) |
| 2026-11-13 | $4,855 (124) | $128,073 (27) | $2,127 (27) | $0 (12) |
| 2026-11-14 | $120,977 (906) | $544,350 (199) | $14,725 (133) | $0 (38) |
| 2026-11-15 | $19,420 (64) | $1,846 (6) | $68,148 (12) | $0 (8) |
| 2026-11-16 | $2 (528) | $369 (1) | $0 (7) | $0 (7) |

**Top pairs by 7d repaid (collateral -> debt)**

| Protocol/mkt | Coll -> Debt | N | Repaid | Seized | Liqrs | 48h N / USD | Days |
|---|---|---|---|---|---|---|---|
| Suilend/main | SUI -> USDC | 97 | $698,414 | $747,234 | 17 | 71 / $471,211 | 10,12,13,14 |
| NAVI/main | SUI -> USDC | 235 | $97,646 | $107,410 | 28 | 173 / $56,391 | 10,11,12,13,14,15,16 |
| Scallop/main | sbwBTC -> USDC | 6 | $61,438 | $62,666 | 6 | 3 / $60,028 | 12,13,14,15 |
| Suilend/main | SPRING_SUI -> USDSUI | 4 | $33,376 | $35,375 | 2 | 3 / $32,944 | 13,14 |
| Scallop/main | SUI -> USDC | 50 | $28,481 | $29,050 | 13 | 36 / $10,556 | 10,12,13,14,15 |
| NAVI/sui-usdc | SUI -> USDC | 24 | $28,436 | $30,711 | 8 | 19 / $24,939 | 10,12,13,14 |
| NAVI/main | haSUI -> USDC | 49 | $24,791 | $27,270 | 10 | 35 / $24,783 | 10,12,13,14,15,16 |
| Suilend/main | SUI -> USDSUI | 8 | $14,036 | $15,017 | 4 | 4 / $11,236 | 10,12,13,14 |
| NAVI/main | SUI -> USDSUI | 7 | $11,368 | $12,505 | 6 | 6 / $10,273 | 12,14 |
| NAVI/main | vSUI -> USDY | 5 | $10,768 | $11,845 | 3 | 4 / $7,515 | 12,14 |
| NAVI/main | vSUI -> USDSUI | 4 | $8,946 | $9,841 | 3 | 4 / $8,946 | 14,15 |
| Suilend/main | ETH -> USDC | 10 | $8,647 | $9,164 | 5 | 7 / $7,625 | 10,14,15 |
| Scallop/main | haSUI -> SUI | 3 | $8,287 | $8,369 | 2 | 2 / $8,036 | 13,14,15 |
| Suilend/main | WAL -> USDC | 17 | $6,228 | $6,632 | 8 | 10 / $2,992 | 12,13,14 |
| Suilend/main | DEEP -> USDC | 41 | $5,236 | $5,576 | 13 | 34 / $5,074 | 10,12,13,14,15 |
| Suilend/main | SUI -> USDT | 21 | $3,471 | $3,714 | 10 | 18 / $2,730 | 10,12,14 |
| Scallop/main | scaSUI -> USDC | 15 | $2,305 | $2,328 | 6 | 12 / $2,171 | 12,13,14 |
| Suilend/main | SPRING_SUI -> USDC | 16 | $2,175 | $2,306 | 6 | 11 / $1,454 | 10,12,13,14,15 |

## 2. Live positions with HF <= 1.10 (non-dust = debt >= $50)

| Protocol | Positions w/ debt scanned | Debt scanned | N HF<=1.10 | Non-dust debt HF<1 | Non-dust debt HF<=1.10 | Dust HF<=1.10 (n / USD) |
|---|---|---|---|---|---|---|
| NAVI | 1449 | $20,408,175 | 664 | $90,661 | $14,187,984 | 521 / $1,096 |
| Suilend | 413 | $10,099,572 | 113 | $0 | $6,864,450 | 15 / $79 |
| Scallop | 161 | $796,603 | 66 | $0 | $294,767 | 53 / $325 |

**By dominant collateral / dominant debt (non-dust debt USD per HF band; drop = % fall in dominant collateral price to liquidation)**

| Protocol/mkt | Coll / Debt | Bonus | <1.00 | 1.00-1.01 | 1.01-1.03 | 1.03-1.10 | Dust n | Drop 1st | Drop $10k | $100k | $1M | Flags |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NAVI/main | BUCK / USDC | 10.0% | - | - | - | $12,970,721 (1) | 0 | 6.5% | 6.5% | 6.5% | 6.5% | corr,stable-coll |
| Suilend/main | USDSUI / USDC | 3.0% | - | - | - | $3,338,036 (10) | 0 | 3.7% | 3.7% | 4.0% | 4.0% | corr,stable-coll |
| Suilend/main | SPRING_SUI / SUI | 3.0% | - | - | - | $2,696,269 (22) | 5 | 6.9% | 7.4% | 7.6% | 7.8% | corr |
| Suilend/main | SUI / USDC | 3.0% | - | - | - | $599,847 (35) | 4 | 4.3% | 6.0% | 6.0% | 24.6% |  |
| NAVI/eearn-usdc | eEARN / USDC | 8.0% | - | - | - | $500,476 (5) | 1 | 3.8% | 3.8% | 3.9% | - | corr,stable-coll |
| Scallop/main | sbwBTC / USDC | 2.0% | - | - | - | $241,038 (2) | 1 | 5.8% | 5.8% | 5.8% | - |  |
| NAVI/main | suiETH / USDC | 15.0% | - | - | - | $182,568 (2) | 1 | 5.7% | 5.7% | 5.7% | - |  |
| Suilend/main | SPRING_SUI / USDSUI | 3.0% | - | - | - | $134,929 (3) | 1 | 7.7% | 7.7% | 7.7% | - |  |
| NAVI/main | vSUI / haSUI | 10.0% | - | - | - | $134,642 (1) | 0 | 7.9% | 7.9% | 7.9% | - | corr |
| NAVI/rwa | XAUm / USDC | 10.0% | - | - | - | $86,261 (1) | 0 | 9.5% | 9.5% | 31.0% | - |  |
| NAVI/main | wUSDC / wUSDT | 8.0% | $80,499 (47) | $403 (3) | - | - | 11 | 0.9% | 0.0% | - | - | corr,stable-coll,deprec |
| NAVI/main | wBTC / USDSUI | 15.0% | - | - | $73,661 (1) | - | 0 | 6.2% | 6.2% | - | - |  |
| NAVI/main | SUI / USDC | 10.0% | - | - | - | $40,553 (11) | 41 | 5.2% | 5.9% | 21.3% | - |  |
| Suilend/main | SUI / USDSUI | 3.0% | - | - | - | $39,861 (3) | 0 | 5.0% | 5.0% | 64.3% | - |  |
| NAVI/main | SUI / SUI | 10.0% | $723 (1) | - | - | $37,411 (2) | 14 | 4.7% | 4.7% | - | - | corr |
| Scallop/main | sbETH / USDC | 2.0% | - | - | - | $32,489 (1) | 0 | 10.7% | 10.7% | 28.3% | - |  |
| Suilend/main | XBTC / USDSUI | 3.0% | - | - | - | $24,961 (3) | 0 | 8.3% | 9.2% | - | - |  |
| NAVI/main | USDC / USDC | 8.0% | $3,782 (3) | $10,018 (10) | $1,962 (1) | - | 18 | 0.0% | 0.5% | - | - | corr,stable-coll |
| NAVI/xbtc-usdc | XBTC / USDC | 8.0% | - | - | - | $14,347 (1) | 0 | 7.6% | 7.6% | - | - |  |
| Scallop/main | FDUSD / USDC | 2.0% | - | - | $13,646 (1) | - | 1 | 1.1% | 1.1% | - | - | corr,stable-coll |
| NAVI/vsui-usdc | vSUI / USDC | 8.0% | - | - | - | $10,530 (1) | 0 | 7.1% | 7.1% | 34.0% | 38.6% |  |
| Suilend/main | FUD / USDC | 5.0% | - | - | - | $10,370 (1) | 0 | - | - | - | - |  |
| NAVI/main | USDY / USDSUI | 8.0% | - | - | - | $7,986 (1) | 0 | 6.6% | - | - | - | corr,stable-coll |
| Suilend/main | BTC / USDT | 3.0% | - | - | - | $6,638 (1) | 0 | 10.3% | - | - | - |  |
| NAVI/main | suiETH / suiUSDT | 15.0% | - | - | - | $4,736 (1) | 0 | 13.4% | - | - | - |  |
| NAVI/main | suiETH / USDSUI | 15.0% | - | - | - | $4,323 (1) | 0 | 10.3% | - | - | - |  |
| Suilend/main | ETH / USDC | 3.0% | - | - | - | $3,992 (4) | 0 | 4.8% | 21.2% | - | - |  |
| Scallop/main | SUI / USDC | 2.0% | - | - | - | $3,962 (2) | 4 | 4.9% | 15.4% | - | - |  |

**Debt that becomes liquidatable if all SUI-family assets (SUI + LSTs) fall together by x%, other prices fixed (non-dust, scanned set)**

| Protocol | 0% | 2% | 5% | 10% | 15% | 20% | 30% |
|---|---|---|---|---|---|---|---|
| NAVI | $90,661 | $90,661 | $90,960 | $156,902 | $261,926 | $331,896 | $617,394 |
| Suilend | $0 | $0 | $198 | $772,305 | $828,366 | $1,071,108 | $1,471,145 |
| Scallop | $0 | $0 | $52 | $10,201 | $14,483 | $27,103 | $83,251 |

## 3. Hunt list

Score = liquidator bonus x reachable debt (HF<1 now, or liquidatable after <=10% drop of the dominant collateral price) / (1 + distinct 7d liquidators on that pair). Correlated (LST/SUI, stable/stable) and stable/yield-stable-collateral pairs are excluded from scoring (they need a depeg, not a price move) and listed under anomalies.

| # | Protocol/mkt | Coll -> Debt | Bonus | Reachable <=10% | <=5% | HF<1 now | 1st drop | 7d liqs / repaid | Liqrs 7d | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | NAVI/main | suiETH -> USDC | 15.0% | $182,464 | $0 | $0 | 5.7% | 1 / $7 | 1 | 13,684.8 |  |
| 2 | NAVI/main | wBTC -> USDSUI | 15.0% | $73,661 | $0 | $0 | 6.2% | 0 / $0 | 0 | 11,049.2 |  |
| 3 | NAVI/rwa | XAUm -> USDC | 10.0% | $86,261 | $0 | $0 | 9.5% | 0 / $0 | 0 | 8,626.1 |  |
| 4 | Suilend/main | SPRING_SUI -> USDSUI | 3.0% | $130,140 | $0 | $0 | 7.7% | 4 / $33,376 | 2 | 1,301.4 |  |
| 5 | Suilend/main | SUI -> USDC | 3.0% | $581,683 | $198 | $0 | 4.3% | 97 / $698,414 | 17 | 969.5 |  |
| 6 | Scallop/main | sbwBTC -> USDC | 2.0% | $241,038 | $0 | $0 | 5.8% | 6 / $61,438 | 6 | 688.7 |  |
| 7 | NAVI/xbtc-usdc | XBTC -> USDC | 8.0% | $14,347 | $0 | $0 | 7.6% | 1 / $1,377 | 1 | 573.9 |  |
| 8 | Suilend/main | XBTC -> USDSUI | 3.0% | $15,537 | $0 | $0 | 8.3% | 0 / $0 | 0 | 466.1 |  |
| 9 | NAVI/vsui-usdc | vSUI -> USDC | 8.0% | $10,530 | $0 | $0 | 7.1% | 1 / $0 | 1 | 421.2 |  |
| 10 | Suilend/main | SUI -> USDSUI | 3.0% | $40,557 | $0 | $0 | 5.0% | 8 / $14,036 | 4 | 243.3 |  |
| 11 | NAVI/main | SUI -> USDC | 10.0% | $40,360 | $0 | $0 | 5.2% | 235 / $97,646 | 28 | 139.2 |  |
| 12 | NAVI/rwa | XAGm -> USDC | 10.0% | $1,127 | $1,127 | $0 | 2.6% | 0 / $0 | 0 | 112.7 |  |
| 13 | Suilend/main | BTC -> USDC | 3.0% | $2,148 | $0 | $0 | 7.5% | 0 / $0 | 0 | 64.4 |  |
| 14 | NAVI/sui-usdc | SUI -> USDC | 8.0% | $7,175 | $0 | $0 | 7.5% | 24 / $28,436 | 8 | 63.8 |  |
| 15 | Suilend/main | WBTC -> USDC | 3.0% | $1,584 | $0 | $0 | 6.2% | 2 / $383 | 1 | 23.8 |  |

## Anomalies and excluded positions
- **NAVI wUSDC->wUSDT (47 positions, $80k), wUSDT/wUSDT, USDC/USDC, USDY/USDY: HF<1, and the on-chain `getHealthFactor` agrees** (0.92-0.999). All 59 non-dust NAVI HF<1 positions were "liquidated" in the last 7 days, but only on their dust SUI leg (77 events, $15.74 in total). The stable and wormhole collateral leg is left alone, which suggests it is blocked or unprofitable (wUSDT pool is `deprecating`, wormhole liquidity is thin). Before treating this as free money, dry-run one liquidation (devInspect).
- **Excluded: 11 NAVI positions where `getHealthFactor` returns 0** (likely e-mode or capped accounts). All are correlated pairs (vSUI/SUI, USDC/USDSUI), $7.93M debt, including one vSUI/SUI whale with $7.87M debt. My formula, using the plain main-market threshold, gives HF 0.89-1.05. These are clearly not liquidatable in practice, so they are left out of every band.
- **Depeg-only exposure (excluded from scoring):** NAVI BUCK/USDC whale $12.97M (HF about 1.069; needs BUCK -6.5%). Suilend USDSUI/USDC $3.34M (needs USDSUI -3.7%). Suilend sSUI/SUI $2.70M (needs sSUI/SUI to depeg about 7%). NAVI eEARN/USDC $0.50M (yield vault token; needs -3.8%).
- **Oracle note:** NAVI and Suilend both price LSTs (vSUI, haSUI, stSUI, sSUI) at SUI parity on-chain (for example vSUI $0.7202 vs SUI $0.7203 in today's NAVI liquidation events), while DefiLlama has them at about $0.765. I used the protocol oracle prices.

## Coverage caveats
- **Events (section 1) cover 100% of the 7 days** for all four protocols: GraphQL pages were walked back past the cutoff (2026-11-09 13:12 UTC). NAVI and Scallop USD values use the oracle price inside each event. Suilend and AlphaLend use DefiLlama historical prices at 12:00 UTC of the event's day (today: current price). Suilend "seized" = repay x withdraw/(withdraw - fee - bonus), which includes the protocol fee. AlphaLend seized is not computed (units unclear). AlphaLend is pure dust ($0.72 repaid on 121 events).
- **Positions (section 2) are partial.** The borrower set comes only from BorrowEvents plus the obligations liquidated in the last 7 days:
  - NAVI: senders from the last **18.4 days** of BorrowEvents (8,100 events; 150 s budget hit), plus 7d liquidation users and 8 sentinel seeds. That is 1,419 addresses, all read with `getLendingState` across 13 markets.
  - Suilend: obligations from the last **11.4 days** of main-market BorrowEvents (6,800 events; budget hit), plus 7d liquidated obligations (515 obligations). The isolated Suilend market `0x8a8d8e13` is not scanned.
  - Scallop: **30 days, complete** (497 BorrowEventV3), plus 7d liquidated obligations (221).
  - Long-dormant borrowers who have not borrowed recently are missed, so treat the debt figures as lower bounds.
- **HF method.** NAVI: Σ supply x oracle price x threshold / Σ borrow x price, using NAVI open-API pool oracle prices. All 142 main-market non-dust HF<=1.10 positions were re-checked against the SDK's on-chain `getHealthFactor`: 131 matched within 0.005 and 11 returned 0 (excluded). Suilend: revalued with the LendingMarket on-chain reserve prices (SUI/USDC refreshed about 2 min earlier; DEEP/WAL/USDT/ETH/XBTC/USDSUI about 35 min; BTC about 3.5 h), ctoken ratio and borrow index. Median ratio to the obligation's own cached HF is 0.9997. Scallop: prices, borrowIndex and liquidation params come from `sdk.api.scallop.io/api/market/migrate`, not on-chain xOracle.
- **"Drop" assumption.** Only the dominant collateral's price moves; other assets and debt stay fixed. Groups are keyed on the dominant collateral and dominant debt, so multi-asset positions are approximate.
- **SDK note.** The NAVI SDK runs on gRPC (`fullnode.mainnet.sui.io:443`) and works. The deprecated JSON-RPC was not used. The Scallop SDK was not used.
- **Price sources:** protocol oracles (NAVI events and pools API, Suilend reserves, Scallop events and API); DefiLlama `coins.llama.fi` for Suilend and AlphaLend event USD and for decimals.

## Files
`liq7d.json` (per_protocol, by_pair, daily, events), `positions.json` (per_protocol, groups, positions_le_1.10, excluded_unverified_emode, bonus_tables, ladder, coverage), `hunt.json`. Raw: `liq7d-raw.json`, `borrowers.json`, `navi-states.json`, `suilend-positions-raw.json`, `scallop-positions-raw.json`, `navi-verify-hf.json`. Scripts: `liq_pull.py`, `liq_analyze.py`, `borrowers_pull.py`, `navi_positions.mts`, `navi_hf_check.mts`, `suilend_positions.py`, `scallop_positions.py`, `positions_analyze.py`, `summarize.py`.
