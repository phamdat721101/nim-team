# 01 — Engine log vs on-chain ground truth (Nov 19 15:40Z → Nov 20 12:59Z)

**Window:** 21.3 h, continuing from the last verified check in the [Nov 19 forensics session](../2026-11-19-engine-run-log-forensics-and-profit-path/README.md).
**Inputs:** `scripts/logs/unified-alpha-engine.log` (164,698 lines in window), Morpho `marketTransactions` API, Aave `LiquidationCall` logs on Base and Arbitrum, `pmset -g log`, `cast receipt` on Base and Robinhood.
**Scripts:** `evidence/tags.py` (log census), `evidence/gt.py` (ground truth), `evidence/an.py` (ground truth vs uptime), `evidence/blk.py` (winner block position).

## 1. Ground truth: this window was not quiet

| | Count | Gross (seize − repay, at current prices) |
|---|---|---|
| Morpho liquidations, Base + Arb + Robinhood | 201 | **≈ $84,983** |
| of which Base cbBTC/USDC | 135 | $84,916 |
| of which Base cbLTC/USDC | 24 | $2,187 |
| Aave v3 liquidations, Arbitrum / Base | 20 / 7 | not valued |

Gross is before the winner's gas, and it uses today's prices, not the price at the time of each liquidation. Treat it as an order of magnitude. Two loss-making rows (stkWELL −$2,001, RH STEERUV417 −$358) pull the total down; they are bad-debt cleanups.

Almost all of the value came from **four BTC wick bursts**: 20:29–21:33Z ($66.5k), 01:54Z ($18.7k), 04:36Z (cbLTC, $1.8k), and 11:12Z (cbLTC, $0.15k).

Liquidators: `0x9cBb82b9` took 61 liquidations ($46.8k), `0xeD989EE2` 23 ($34.3k), and `0x11E89279` 9 ($5.5k). Three bots took 98% of the value.

**This contradicts** the claims "0 Morpho liquidations network-wide" and "borrowers 100% solvent" in [Nov 19 file 14](../2026-11-19-engine-run-log-forensics-and-profit-path/14-why-zero-orders-hit-and-instant-profit-path.md) and in `.nim/engine-zero-order-forensics-and-instant-profit-spec-20261120.json`. That run (restarted 03:24Z, about 4.3 h long) covers the 04:36Z cbLTC liquidations ($1.76k gross). The engine even logged them as `BASE MORPHO INSOLVENCY DETECTED` followed by `SIM REVERT`. File 14 should be marked superseded on this point.

## 2. Why the engine caught $0

### 2a. The Mac was asleep for 45% of the window and missed 76% of the value

- 27 log gaps over 60 s, totalling 9.58 h. Uptime was 55.1%.
- The repeating 927–928 s gaps match `pmset` DarkWake → Sleep cycles at a ~15.5 min cadence (local time is +07:00). For example, Sleep at 00:13 local is 17:13Z.
- **$64.4k (75.7%) of the gross happened while the engine was down.** That includes the whole 20:29–21:33Z cascade.

This is the same root cause as Nov 15, Nov 18 and Nov 19 ([[project-sentinel-host-sleep]]). It is still unfixed.

### 2b. While awake ($20.6k), the engine was structurally too late

| Burst | Winner landed | Engine "detected" | Engine result |
|---|---|---|---|
| Base cbBTC, 11 victims, $18.4k gross | 01:54:52Z, block 59746582, **tx index 2**, 15 gwei priority | 01:55:28Z, **36 s later**, only 4 of 11 victims | `SIM REVERT`: position already liquidated |
| Base cbLTC, 2 victims, $1.76k | 04:36:07Z, block 59794958, **tx index 2**, 15 gwei | 04:36:11Z, 4 s later | `SIM REVERT` |

- Every winning transaction sits at **index 2**, the first user slot after the two L1-info system transactions. Each paid exactly 15 gwei priority and called the same contract, `0x583dcfef…`, from rotating EOAs.
- There was no public `AnswerUpdated` with a BTC-scale value in the 150 blocks before the winner. This matches the Chainlink SVR (DualAggregator) pattern recorded in [[reference-base-morpho-svr-oracles]]: the price update and the liquidation arrive in the same bundle. **No public poller can win these.** Base cbBTC/WETH Morpho markets are capturable only by joining Chainlink SVR via Atlas (bond ~0.1 ETH, a solver contract, and bidding through the gateway).
- The biggest awake victim, `0xd132Fa91` ($256k debt, $13.0k gross), was in the registry at HF 1.0108 but was **never flagged**, even late.
- All 120 `SIM REVERT`s in the window decode to `position is healthy` (118), or to a bare revert after the position was already gone. There was not one case of "insolvent, but our executor failed". The detector fires only after someone else has already liquidated, or never fires at all.
- The engine loop also delays detection. `run()` waits on `Promise.allSettled([evm, across, sui, dex])` plus 400 ms, so the EVM lane ticks only as fast as the slowest lane allows. The heartbeat shows about 0.65 cycles/s, and Chainlink prices are throttled to one read every 4 s.

### 2c. Robinhood lane: 16 on-chain strikes, 16 reverts, and one phantom target from a decimals bug

- The SPY target `0x4fac1acb` sits in market `0x4e92b336…` (**SPY collateral / WETH loan**, LLTV 38.5%). Its debt is $0.02.
- `refreshStockTriggerRadar()` formats debt with `formatUnits(debtAssets, 6)` (`scripts/unified-alpha-engine.ts:470`, inside `refreshStockTriggerRadar`). For an 18-decimal WETH loan that inflates the debt by 10¹², and it is in ETH, not USD. The result is `Trigger: $62,079,379,792.57`, so **every SPY oracle push fires a strike**.
- No preflight runs before `writeContract`. That is by design ("on-chain guards revert safely").
- Cost: 16 reverted transactions, 0.00000987 ETH in total (about $0.02). The money is trivial, but the bug pollutes the "strike" signal and is the same decimals bug class as the Nov 18 cbLTC oracle scaling. Per WR-02, I grepped every `formatUnits(…, 6)` in the file. Lines 1533–1737 are USDC amounts, which is correct. **Line 1025** (`profitUsd = formatUnits(sim.result, 6)`) has the same risk for any non-6-decimal loan token, such as the Base bsdETH/**eUSD** market, which is in the SIM REVERT list.
- The NVDA strike at 01:57Z (`0xd60Ae87E`, trigger $147.33, live $144.00) also reverted. The engine's price came from the aggregator, but the position was healthy against Morpho's oracle. The trigger model and the on-chain oracle disagree.

### 2d. The other lanes are noise generators, not profit lanes

- **Across/CoW relayer:** 147,681 `COW NETTING MATCH` lines, **90% of the log**, the same three pairs re-logged every ~1.5 s. One `PREFLIGHT PASSED` fill was for $0.19. With a float of $1.06 on Base and $0.27 on Arbitrum, the lane cannot fill the intents it logs, which are ≥ $10. This was previously verified ([Nov 19 file 13](../2026-11-19-engine-run-log-forensics-and-profit-path/13-across-relayer-fill-mechanics-and-flashloan-funding-forensics.md)).
- **DEX arbitrage:** 5,880 `DETECT-ONLY` lines, mostly +2–3 bps, and 267 simulations that revert in `executeTriangularArbitrage`. These are phantom spreads, already proven in [Nov 19 file 07](../2026-11-19-engine-run-log-forensics-and-profit-path/07-radar-fix-verified-and-dex-arb-lane-phantom-spreads.md).

## 3. What would actually have paid in this window

| Lever | $ reachable in this window | Status |
|---|---|---|
| Uptime (VPS, not the Mac) | +$64.4k becomes *visible*. It is still SVR-gated, so 0 is capturable without Atlas. | Not done; repeated 4× |
| Chainlink SVR / Atlas searcher for Base cbBTC | Up to ~$85k gross pool in a volatile day, shared with 3 incumbents | Not started |
| Non-SVR push-feed markets (e.g. cbLTC via `0x47f961E6…`) | ~$2.2k gross; the winner still landed at idx 2 with 15 gwei, so the top-of-block priority auction applies | Detector is 4 s late |
| Robinhood decimals fix | $0 (a dust position) | Signal hygiene only |
| Relayer / DEX lanes | $0 | Turn logging down |

**Bottom line:** "No potential" is wrong as a description of the market; the market paid ≈$85k in 21 h. It is right as a description of the engine. A laptop-hosted public-RPC poller cannot win SVR-bundled liquidations, and it was asleep for the rest. The profit path is not more lanes. It is (1) a hosted process, (2) SVR/Atlas participation for the markets where the money is, and (3) event-driven, top-of-block submission for the push-feed markets.

## 4. Ranked engine fixes (for the owner to approve; none were applied in this session)

1. **Host it.** Run it on a VPS or under systemd. This has been the #1 fix four sessions running.
2. **Classify each target's oracle as SVR or push before arming it.** `lib/oracle-classifier.ts` already exists. Mark SVR targets `ATLAS_ONLY` instead of simulating them after the fact.
3. **Decouple the EVM lane from the `allSettled` tick.** Subscribe to `newHeads`, read the Morpho oracle `price()` per market (not the generic Chainlink aggregator), and submit at top of block with priority bidding.
4. **Robinhood:** convert debt using the loan token's decimals and its USD price, add a min-debt filter, and `eth_call` before `writeContract`.
5. **Log hygiene:** emit CoW matches as a per-minute counter. That cuts about 90% of log volume, which is what makes forensics like this one slow.
