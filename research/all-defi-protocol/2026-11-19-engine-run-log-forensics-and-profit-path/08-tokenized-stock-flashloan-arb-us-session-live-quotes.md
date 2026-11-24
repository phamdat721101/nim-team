# 08 — Tokenized-stock flashloan arbitrage in the live US session: real quotes, not gaps

**Window:** 2026-11-19, roughly 13:57Z → 15:03Z, covering the 14:30Z US cash open. Follows [07](07-radar-fix-verified-and-dex-arb-lane-phantom-spreads.md).
**Evidence:** [`evidence/stock-arb-probe/`](evidence/stock-arb-probe/) (all read-only: `eth_call` and `getLogs` only, nothing signed):
- `roundtrip.mts` and `roundtrip-us-session.jsonl`: live exact round-trip quotes through the official Uniswap v4 Quoter `0x8dc178ef…8f94`. The address comes from Uniswap's v4 deployments page, and its PoolManager `0x8366a39c…0951` matches the engine's.
- `spy1h.mts` and `spy-1h-us-open.json`: a re-run of the [Nov 12 SPY cluster gap replay](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md) over the most recent 35,700 blocks.
- `window-capture.mts` and `window-capture.json`: the top gap windows re-quoted at their exact block (archive state via pocket), plus how long each one stayed open.
- `q0.mts` and `q1.mts`: checks of which contract is the quoter.

## 1. Context — what the engine does with stocks

The build running since 14:19Z (PID 80360, log `scripts/logs/unified-alpha-engine.log`) has **no stock-arbitrage lane**. The Robinhood lane is a liquidation backrunner:
- a 75 ms loop with 97 cached stock targets;
- 27 `ROBINHOOD ORACLE TRANSMIT` lines (NVDA, COIN, TSLA, GOOGL, AAPL) since the restart;
- 0 insolvencies and 0 transactions.

The only "arb" lane is the Base/Arbitrum DEX lane, which is now detect-only. It logged 53 reverts and 0 passing simulations.

## 2. Signals — live on-chain measurements

### 2a. Exact round trips during the session (15:01:10 → 15:02:51Z, blocks 118,305,761 → 118,306,758)

There were 630 quotes, covering 30 routes × 3 sizes × 7 sweeps. The routes were:
- every ordered pair of SPY/USDG pools (fee 1 bp, 5 bp, 30 bp and the dynamic hook pool);
- MSTR 25 bp ↔ 24 bp;
- NVDA and TSLA across their v4 pools;
- triangles through SPY as a hub: USDG→SPY→X→USDG and the reverse, for NVDA, GOOGL, AAPL and TSLA.

**Positive round trips: 0 of 630.** These are the best values seen per route:

| Route | $100 | $1,000 | $5,000 |
|---|---|---|---|
| SPY 1bp → dyn-hook | −1.8 bps | −4.4 | −20.1 |
| SPY 5bp → 1bp | −2.1 | −4.9 | −14.8 |
| SPY dyn-hook → 1bp | −2.0 | −5.6 | −21.2 |
| SPY 1bp → 5bp | −5.4 | −5.9 | −12.8 |
| Triangle USDG→NVDA→SPY→USDG | −19.5 | −30.8 | −81.1 |
| Triangle USDG→SPY→AAPL→USDG | −31.9 | −35.5 | −49.9 |
| Triangle USDG→SPY→NVDA→USDG | −42.8 | −55.3 | −110.8 |

The SPY hub triangles cost 20–110 bps, because they pay three fees and three price impacts. Moving between the SPY pools costs 2–6 bps even at rest.

### 2b. Gap windows over the last hour (2,070 SPY swaps; ≈ $784k volume)

- 191 "positive windows" by the same metric as Nov 12: a mid-price gap larger than the sum of the two pools' fees. The largest excess was **+9.28 bps**, after a $3,229 swap into the dynamic-hook pool.
- Re-quoted at the end of the same block, the top 12 windows were worth:
  - **$0.011 → $0.027** at a $250 round trip, before gas, for 9 of them;
  - **less than zero** for the 3 largest, because the gap had already closed inside its own block.
- **All 12 closed on the very next block (≈0.1 s).** 11 different swapper contracts closed them, so this is contested, bot-saturated flow.

### 2c. Stock-collateral liquidations (Morpho API, chain 4663)

- Liquidations today: 0.
- All Robinhood stock-collateral debt with HF ≤ 2.5 totals ≈ **$393k**:
  - NVDA: 6 positions, $384k. The closest needs an 8% NVDA drop.
  - GOOGL: $8k.
  - SPY: $648.
- The remaining ≈ $450M of Robinhood debt is stable/stable loops (USDe, syrupUSDG, mGLO, spUSDG). It liquidates only through rate accrual or a depeg, not through stock moves.

## 3. Impact — why tokenized-stock flash arbitrage pays nothing today

1. **Cross-pool and hub arbitrage is a sub-cent, one-block race.** The largest real capture in the hour of the open was $0.027. Each window lived one block and was taken by one of at least 11 competing contracts. A flash loan adds nothing here, because size is not the constraint: in-range depth is. At $1k and above, every route is negative even at its best moment.
2. **The figures in the parallel session [`robinhood/2026-11-19-us-stock-flashloan-universe-and-execution-matrix/03`](../../robinhood/2026-11-19-us-stock-flashloan-universe-and-execution-matrix/03-four-flashloan-stock-trading-mechanisms.md) don't hold up when quoted:**
   - "41 windows/h, $0.30–0.70 net per window" reuses a Nov 12 mid-price count. Executable today it is ≈ $0.01–0.03 gross.
   - "QQQ/SPY $1.73M liquidity" is full-range TVL from a Nov 12 DexScreener listing, not in-range depth.
   - "Gasless under Karma quotas" describes Status Network, not Robinhood Chain. The Nov 12 NVDA liquidation receipt paid $0.29 in gas.
3. **The stock liquidation lane has a real but small pot.** About $393k of stock-collateral debt pays a 12.7% incentive (LLTV 0.625), but only on a move of 8% or more in NVDA or GOOGL. A US session like today's (NVDA +2.6%, AAPL/GOOGL −1.2% at the open) clears nothing.

## 4. Build-with-products — where stock profit can actually come from

Ranked by expected value per unit of work:

1. **Keep the stock lane as an event-driven liquidator, which is its current form.** The only fat payoff is the gap-day print: a stock gapping 8% or more at the open, or on a split (`uiMultiplier`). The NVDA Nov 12 receipt netted $20.7k. The 75 ms loop plus a zero-capital `onMorphoLiquidate` callback is the right shape. What is missing is a pre-open scenario table: at −8%, −10%, −15% per stock, who is liquidatable and the swap-out quote on the deepest unhooked pool.
2. **Do not build a polling cross-pool or SPY-hub arb lane.** Its measured ceiling is cents per hour against at least 11 incumbent bots. If one is built anyway, it has to run **in-block**: subscribe to PoolManager `Swap` on the sequencer feed and backrun the specific large swap (≥ $1k into the dynamic-hook or 1 bp pool) in the next block, sized by an exact quote. Even then, expect cents.
3. **Off-hours / gap-open dislocation versus the reference price** is the only arbitrage with fat tails. When the US market is closed, stock tokens trade on-chain with no anchor. At 14:30Z, oracle transmits reset the reference and pools that drifted overnight snap back. Measure it before building: log pool mid versus the first oracle transmit at the next open, per stock, and size from that.

**Success gate for any stock-arb code:** at least one exact quote showing a positive round trip, net of gas, at a size of $250 or more, still positive at block N+1. Until a probe shows that, the lane stays unbuilt.

## Locked sentence

*"During today's US cash open, 630 exact Uniswap v4 round-trip quotes on Robinhood Chain's tokenized stocks, covering SPY cluster pools and SPY-hub triangles, returned zero profitable trades. The hour's 191 'gap windows' were each worth one to three cents and were closed within one 0.1-second block by eleven competing contracts. Tokenized-stock profit is a gap-day liquidation and open-reset game on about $393k of NVDA/GOOGL debt, not a flashloan polling arbitrage."*
