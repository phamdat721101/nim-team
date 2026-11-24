# 02 — How profit is actually possible

## Impact: what each fix would have captured in this window

The baseline is [01 §3](01-run-log-vs-ground-truth.md), with $360 gross available. The table counts the fixes cumulatively, top to bottom.

| Fix | Captures in this window | Why |
|---|---|---|
| Current engine, awake 24 h | **$0** | Stale HF, victims not in registry, silent reverts |
| + Always-on host (VPS) | **$0** | Uptime alone doesn't help: the HF is still 1.005 from the registry |
| + Live on-chain HF / trigger price per position | ≤ $210 gross (Base cbBTC) | PGA on Base: realistic net maybe 20–50% of gross, and only if we also batch |
| + Full Aave borrower census (Arb + Base) | + $155 gross (Arb WETH $28 + WBTC $127) | Arb is FCFS sequencer: latency-bound, gas ≈ $0.05 |
| **Ceiling for this window** | **~$360 gross / maybe $150–250 net if we win ~50–70%** | Before competition share |

Honest scale:
- On a quiet day, the reachable pool is tens to low hundreds of dollars.
- The money is in **volatility days**: Nov 14 had a $23.5M Base cascade with 1,126 liquidations ([sentinel host-sleep write-up](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md)).
- So the engine has to be **up and correct when BTC/ETH wicks**. Being "always armed" on a quiet day is not the goal.

## Build-with-products: ranked plan

### P0. Always-on host (required, but not enough on its own)

- Move `unified-alpha-engine.ts` to the existing VPS (the OpenX VPS agent env already exists) under systemd or pm2 with restart.
- The owner has said not to run it during Mac sleep, so the VPS is the answer, not `caffeinate`.
- Gate: heartbeat gaps < 2 min over 24 h.

### P1. Event-driven trigger prices for Base and Arb (the core fix)

Reuse the pattern the RH lane already uses (`refreshStockTriggerRadar` → `triggerPriceUsd`) and generalize it:

1. **Seed.** For each Morpho position (from the API, *all* markets, including unlisted ones) read `position()` and `market()`, then compute `triggerPrice = debtAssets / (collateral × lltv)` in exact bigint. This replaces `healthFactor || 1.0`.
2. **Watch.** Subscribe to oracle updates: Chainlink `AnswerUpdated` / `NewTransmission`, using each market's oracle feed, with BTC/ETH/cbBTC/WBTC first. On each update, compare the new price against the sorted trigger array in O(log n). No 400 ms full-registry loop.
3. **Accrue.** Recompute `debtAssets` from `market().totalBorrowAssets/Shares` each block, or apply Morpho's `borrowRate`. Stamp `lastUpdatedTimestamp` on every row.
4. **Aave.** Use the same idea with `getUserAccountData` multicall, re-run only for users holding the collateral asset whose price moved.

### P2. Coverage: full Aave census, not a 10 h Borrow window

- Backfill Arb Aave `Borrow` logs for 30 days (arb1 handles 100k-block ranges; see the Nov 16 census script `../2026-11-16-liquidation-hunt-targets-today/evidence/aave/aave-census.ts`), and Base using publicnode with 50k-block ranges.
- Keep users with `totalDebtBase > $50` and HF < 1.3.
- Replace `base.llamarpc.com`, which gave 0 Base Aave rows.
- Gate: re-run [`evidence/aave.py`](evidence/aave.py) on the next day, and require **≥ 80% of Aave victims to be `inRegistry: true`** (today it was 0/8).

### P3. Executor correctness and competitiveness

- **Base Morpho.**
  - Compute `seizedAssets` from the trigger math, and drop `repaidShares 1n`.
  - Choose the DEX route by quoting, not with `fee 100`.
  - Add a **batch** entrypoint that takes several borrowers in the same market in one tx, so we can match `0x11E89279`.
  - Bid priority fee as a fraction of the simulated profit (PGA).
- **Arb Aave.** The existing `executeFlashLiquidation` path is fine, but HF must come from P1, and the tx must be sent the moment the oracle update lands (FCFS).
- **Protocol routing.** Add an `aave_v3` branch in `stepBaseLending`.

### P4. Signal hygiene (cheap, do first)

- Purge the registry rows with impossible debt: the $259M Base and $34.4B Arb "HF<1" ghosts.
- Replace the symbol denylist with a rule: skip the row if the DEX quote of the seized collateral is below the repay amount.
- Replace the silent `catch` blocks with errors-only compact logging (`[SIM REVERT] user reason`), rate-limited.
- Log a CoW match only when `fee > 0`.
- Add a daily ground-truth diff job: rerun `evidence/gt.py` and `evidence/aave.py`, then write `missed$ / awake$ / inRegistry%` to the log.

## Order and gates

Do the work in the order P4 → P1 → P2 → P0 → P3. P4 and P1 are code-only. P0 needs the owner to approve VPS deploy and key placement. P3 needs a contract redeploy, which also needs owner approval.

**Success gate:** on the next BTC/ETH move larger than 1.5% in an hour, the log shows `INSOLVENCY DETECTED` within 1 block of the oracle update for at least 1 victim that later shows up in Morpho or Aave ground truth.
