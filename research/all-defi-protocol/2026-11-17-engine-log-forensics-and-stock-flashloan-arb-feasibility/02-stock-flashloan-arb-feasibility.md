# 02 — How a tokenized-stock arb with flashloan funding could actually hit profit

## What the sniper saw today

`us-equity-open-sniper.log`, 173 lines:
- **0** `ACTIONABLE` lines.
- Base Nami-vs-Aero stock spreads (MSTRc/METAc/GOOGLc/NVDAc) were −1 to −20 bps at $100 size, net about −$0.03 to −$0.20.
- One near-miss: NVDAc at $500 netted +$0.54 at 05:57 UTC on a quoter round trip. The `$1` threshold correctly rejected it.
- Ticks take **16–27 s** (`US OPEN TICK … 16313 ms / 24984 ms / 26985 ms`).

Code issues in `scripts/us-equity-open-sniper.ts:84-104`:
- Both lanes swallow errors with an empty `catch {}`, so a broken RH v4 lane would look the same as a quiet market.
- The actionable branch is a comment (`// Execution hook with simulation shield`). It cannot trade.
- `lib/robinhood-v4-arb-engine.ts` sizes a flat $3,000 at mid price with no price impact. It also keeps stale constants, for example `SPY: 598.50`, while live SPY is about $740.

## On-chain replay: Robinhood v4 SPY/USDG cluster (4 pools)

Live at block ~116.62M: 1bp **740.150**, 5bp **739.991**, 30bp **740.129**, dyn **740.017** (dyn fee observed 5 bps). The max gap is 2.16 bps against a fee hurdle of ≥6 bps.

Replay of **2,831 Swap events** across blocks 116,336,338–116,624,191 (≈8.8 h, including pre-market):

| Metric | Value |
|---|---|
| Distinct net-of-fee positive windows | **21** |
| Best net edge | **+3.42 bps** (1bp vs dyn) ≈ **$1.03 on $3k** before price impact |
| Median window lifetime | **1 block ≈ 0.11 s** (several closed in the same block) |
| Closers | ≥10 distinct contracts (`0xf4488a…`, `0x520ed4…`, `0x204fac…`, …). The top 5 senders each made ~100–140 swaps in 3 h |

**Conclusion:** atomic cross-pool stock arb on Robinhood exists only as sub-second, ~$1 slivers, and incumbent bots already take them. A 250 ms–25 s polling loop cannot win, even at zero gas.

## The paths to real stock + flashloan profit, ranked

| # | Path | Atomic? | Edge source | Today's evidence | Verdict |
|---|---|---|---|---|---|
| 1 | **Gap-day stock-collateral liquidation** on Robinhood Morpho (LLTV 0.625, LIF ≈ 1.127) | Yes: Morpho free flashloan USDG → liquidate → sell stock token on v4 | 12.7% incentive | 51 loans, $1.79M debt. Closest large ones: NVDA $380k at HF 1.205 (**−17.0%**), GOOGL $7.5k (**−11.7%**), NVDA $162k (−25.2%). One prior real fill: NVDA liquidation netted $20,742 on 2026-11-12 | **Best EV, but event-driven** (earnings or macro gap). Pre-arm now |
| 2 | Cross-pool same-token arb on Robinhood v4 / Slipstream / Nami, triggered by large swaps or oracle pushes | Yes | Fee-band breach during repricing | 21 windows / 8.8 h, ≤3.4 bps, 1-block life | Only with sequencer-feed streaming + pre-signed tx + low-latency endpoint. Expect cents to about $1 per win |
| 3 | Base Nami vs Aero (NVDAc/MSTRc/…) | Yes | Quoter round trip | −1 to −20 bps all session; one +$0.54 at $500 | Not viable at current depth |
| 4 | Tokenized stock vs real-market price at US open (14:30 UTC) | **No.** The hedge leg is off-chain or cross-chain | Oracle and pool lag | — | Not a flashloan trade. It needs inventory plus a hedge (perp) and carries basis risk |
| 5 | Issuer mint/redeem arb | No | NAV vs DEX | Robinhood stock tokens have **no permissionless redeem** | Not available |

## What would make path 1 pay (concrete)

1. **Exit-depth check:** quote seized NVDA/GOOGL → USDG on Robinhood v4 for each loan's seize size. A $380k debt seizes about $428k of NVDA. If depth cannot absorb that inside the 12.7% bonus, the engine must partial-liquidate in tranches sized to the depth. Pool depth was not measured in this session. **It is the next check.**
2. **Trigger on the oracle, not on polling:** subscribe to `AnswerUpdated`/`NewTransmission` on the stock feeds (the backrunner was designed for this). Pre-compute the liquidatable set for −5/−10/−15/−20% shocks so that the transaction is pre-built.
3. **Watchlist alerts:** page when any loan with debt > $5k comes within 3% of HF 1. Today none is closer than 11.7%. During normal days nothing will fire, and that is correct.
4. **Logging:** the backrunner writes only to its TTY (no `logs/*.log`). Add a file log before relying on it.
