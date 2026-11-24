# 05 — The Sui liquidations missed on Nov 12, and the upgrade for all four chains

**Measured:** 2026-11-13 ≈14:00 UTC. Read-only (Sui GraphQL events and transactions, the workspace logs and code). Evidence: [`evidence/sui/`](./evidence/sui/).

## 1. What happened on Sui (ground truth)
Liquidation events on NAVI, Suilend, Scallop and AlphaLend, Nov 12 00:00 UTC to Nov 13 14:00 UTC:

| Day (UTC) | Events | ≥ $100 repaid | Gross bonus, ≥ $100 events |
|---|---|---|---|
| Nov 12 | 362 | 19 | ≈ $7.4k (almost all in **13:05:44–13:10:16**) |
| Nov 13 | 173 | 16 | ≈ $4.4k (03:20–03:52 and 05:06) |

- **Most events are dust.** 428 events repaid under $10 and earned $139 gross in total.
- **The money is in ~30 transactions in three bursts**, all triggered by SUI price drops.
- **The largest:**
  - Suilend obligation `0xa584…4bd0` was liquidated three times: $89.3k, $79.5k and $38.0k repaid.
  - The NAVI whale `0x4438…7996` was liquidated on **Nov 12 13:05:44**: $37.2k repaid, $3.72k gross bonus (10%).
- **Two bots took 91% of the gross:**

  | Bot | Transactions | Gross | Gas | Net |
  |---|---|---|---|---|
  | `0x55ba0de9…` | 10 | $5.38k | $130 | $5.25k |
  | `0x7da6872f…` | 8 | $5.35k | $412 | $4.93k |

## 2. How the winners won
Sui orders competing transactions on the same shared objects by **gas price**. The reference gas price is 100 MIST.

| Transaction | Repaid | Gas price (MIST) | Gas paid |
|---|---|---|---|
| NAVI whale, 13:05:44 | $37.2k | 109,200,000 (1.09M× reference) | **417 SUI ≈ $334** |
| NAVI, 13:09:48 | $3.2k | 108,570,857 | 304 SUI ≈ $243 |
| Suilend, 13:09:49 | $89.3k | 6,676,554 | 40.9 SUI ≈ $33 |

Gas paid by liquidation size (NAVI and Suilend, Nov 12–13):

| Repaid | Events | Median gas | Winner net |
|---|---|---|---|
| $10–100 | 22 | 0.32 SUI | $40 total |
| $100–1k | 19 | 3.75 SUI | $279 |
| $1k–10k | 11 | 14.1 SUI | $1,175 |
| ≥ $10k | 4 | 52.6 SUI | $9,456 |

Every winning transaction is one atomic PTB that does four things:
1. Push a fresh Pyth price. Suilend uses `refresh_reserve_price`; NAVI uses `oracle_pro::update_single_price_v3`.
2. Flash-borrow. Cetus `flash_swap` / `flash_borrow_a` or DeepBook `borrow_flashloan_*`.
3. Liquidate.
4. Swap the collateral and repay.

Because anyone can push the price inside their own PTB, there is no oracle delay to wait for. The race starts the moment the off-chain Pyth price crosses a borrower's liquidation price.

## 3. Why the engine missed it: five causes, all verified
1. **Nothing was running.** `sentinel.log` starts on Nov 13 at 07:55 UTC and `fast-watcher.log` at 08:40 UTC. The cascade was on Nov 12 at 13:05–13:10. The daemon running now (PID 87918, `fast-morpho-strike-watcher.ts --daemon`) has **no Sui lane** at all.
2. **Watch coverage was too narrow.**
   - The Sui lane (`scripts/lib/sui-vector2-engine.ts:47`, `VERIFIED_NAVI_WHALES`) watches four hardcoded NAVI addresses. Three of them log `HF: Infinity`, meaning they are already closed.
   - There is no Suilend lane, and Suilend carried $230k of the $335k repaid.
   - Of the 15 liquidations ≥ $1k, only one borrower (`0x4438…`) was on the list.
   - The discovery script `test-navi-production-5points.ts:45` reads only the 50 *oldest* events, because its `listEvents` call has no `order` argument. The file-10 session also found this.
3. **The watched data was stale.** The whale's `debtNotionalUsd: 85_275.58`, `closeFactor 0.35` and `bonusRate 0.08` are hardcoded. The real bonus was 10%. On Nov 13 at 08:34 the log still showed the whale at "HF 1.091, 🟢 BUFFER", 19 hours after it had been liquidated.
   - Correction to [file 10](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/10-sui-navi-liquidation-forensics-and-missed-trades-audit.md): the whale was not "sitting safely". It had already been partly liquidated on Nov 12.
4. **The gas model is off by 5–6 orders of magnitude.** The code sets fixed budgets of 0.03–0.06 SUI (`sui-operator.ts:132`, `sui-vector2-engine.ts`) at the default gas price. The operator wallet holds **0.79 SUI**.
   - That is enough for dust only. It can't fund the median winning bid for anything over $100.
   - On Sui, gas comes from SUI the wallet already owns. A flash loan can't pay it.
5. **Nothing measured the misses.** No job compared the Sui liquidation events against the watchlist, so an empty log looked like a quiet market.

## 4. The upgrade: four changes, one design for all chains
**U1. Full borrower universe, refreshed on-chain.**
- Build the list of borrowers from each protocol's own data:
  - NAVI: users from Borrow events.
  - Suilend: obligations.
  - Scallop: obligations.
  - EVM chains: Morpho API plus Aave/Morpho events.
- Re-read balances on-chain on a schedule. Hardcode nothing.
- Count a null health factor as "unknown", never 1.0 (fix 2 in [04](./04-why-no-potential-points.md)).

**U2. Trigger on price, not on a timer.**
- For each borrower, compute the **liquidation price**: the collateral price at which HF = 1.
- Keep the list sorted by that price, and subscribe to the price stream:
  - Pyth Hermes on Sui.
  - On EVM chains, the oracle's own source: Chainlink/RedStone transmit transactions, or Morpho oracle reads.
- When a tick crosses a borrower's liquidation price, fire for that borrower straight away. One price tick recomputes thousands of positions in microseconds; no polling loop is needed.

**U3. Pre-built transactions.**
- Keep a ready-to-sign transaction for the top-N closest borrowers: price push → flash loan → liquidate → swap → repay.
- At trigger time, change only the amounts, dry-run once, then send.
- Fix the Cetus router linkage error (file 10) by using a direct pool swap.

**U4. Bid policy and miss ledger.**
- **Bid policy:** set the bid from the expected gross: `bid = min(k × gross, wallet cap)`. Winners spend 2–9% of gross; one spent 75%.
- **Gas reserve:** keep enough native gas for the size band you target. A loser whose transaction aborts still pays gas.
- **Miss ledger:** every liquidation event on every chain gets one row: on the watchlist or not, its trigger time vs. our detect time, and the winner's gas price. This turns "no points" into a measured reason.

### Applied per chain
| Chain | How liquidations are won | What U1–U4 mean there | Realistic for a $1 wallet? |
|---|---|---|---|
| **Sui** | Gas-price auction (measured above) | U1: NAVI + Suilend + Scallop + AlphaLend obligations. U2: Pyth Hermes. U4: needs ≈ 4–15 SUI of reserve for the $100–$10k band | **No.** 0.79 SUI only reaches the dust band. With ≈ $15 of SUI the $100–1k band is reachable (19 events, $279 net over 2 days, contested) |
| **Base** | Priority-fee bid at the top of the block ([04](./04-why-no-potential-points.md): one bidder took 78% of the $1.44M cascade) | U1: Morpho + Aave + Moonwell, not 254 API rows. U2: Chainlink transmit events. U4: priority fee from expected gross | **No.** Keep it measure-only (miss ledger) |
| **Arbitrum** | First-come sequencer plus a paid fast lane (Timeboost); Aave uses Chainlink SVR auctions *(general knowledge, not measured this session)* | Same U1–U2. Skip SVR-protected markets | **No.** Measure first |
| **Robinhood** | **First-come, nothing to bid** ([census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/02-measured-census.md)) | U1: registry already has 1,083 positions; remove the 1,200 cap. U2: compute HF from oracle prices (fix 1 in 04), sort by liquidation price, watch the stock oracles. U3: pre-build the Morpho `liquidate` call with its callback. Speed decides the winner, not money | **Yes.** It is the only chain where the Sui lesson turns into an edge without capital |

## 5. What this means
- **Yesterday's Sui money was real:** ≈ $11.8k gross in two days.
- **The $1 setup would not have won it even with perfect detection:** the winners paid $33–$334 in gas per trade.
- **The engine's real failure was being blind:** offline, four stale addresses, no Suilend.
- **Order of work:**
  1. Fixes 1–3 from 04, plus U1, U2 and U3 on Robinhood, where the first-come ordering rewards speed.
  2. The miss ledger (U4) on all four chains.
  3. Fund a Sui gas reserve only once the ledger shows our detect time beating the winners' send time.

Code was not changed. These changes touch `fast-morpho-strike-watcher.ts` and the Sui lane, which the Codex session edits too, so they wait for owner approval.
