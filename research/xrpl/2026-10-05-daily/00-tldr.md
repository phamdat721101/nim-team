# 00 — XRPL daily briefing: three activations, one listing, record inflows

> **Date:** 2026-10-05 · **Topic:** [XRPL](../README.md) · **Prompt:** v4.59 -> **v4.60**
> **Trigger:** Sun ad-hoc catch-up (Mon-Wed-Fri-Sun cadence).
> **Source rule:** time-sensitive claims tagged with evidence class; secondary never laundered into primary fact.

## Executive summary

Three XRPL amendments converge **Oct 8-9**: PermissionDelegationV1_1 ~21:25 UTC Oct 8, then fixBatchV1_2 ~14:12 UTC and BatchV1_1 ~14:46 UTC Oct 9 — if validator support holds. Timestamps are secondary (CoinPaper Oct 2), so all three stay **pending until live re-verification**. See CoinPaper report.

Shareholder gate cleared: Armada II approved the Evernorth merger Oct 1; close expected Oct 7, **Nasdaq XRPN debut Oct 8** with ~473M XRP (~710M USD at ~1.50) plus ~300M gross cash. Mandate: grow XRP/share via yield + ecosystem participation. See Cointelegraph Oct 1.

US spot XRP ETFs posted their **biggest week of 2026: 110.49M net inflows (+177.7% WoW), cumulative ~1.79B**, XRP near 1.52 — positive through Oct 1 while BTC (-150.24M) and ETH (-13.89M) funds saw single-day outflows. See StartupFortune Oct 2 and CryptoBriefing Oct 1.

RLUSD sustained: 2.409B circulating / 2.5315B reserves as of Sep 24 (Ripple transparency via Crypto-Economy Oct 2). Sep-30 DeFiLlama cross-check ~2.521B total (~1.396B ETH / ~1.125B XRPL) is methodology difference, not contradiction.

## Signal register

| State | Signal | Evidence | Decision |
|---|---|---|---|
| NEW / secondary | Triple activation window Oct 8-9 with per-amendment timestamps. | CoinPaper Oct 2 | Live re-checks Oct 8 + Oct 9; Batch broadcast stays disabled until enabled-confirmed. |
| NEW / secondary | Evernorth vote passed; XRPN lists Oct 8, 473M XRP + ~300M cash; Ripple/Kraken/Pantera/SBI/Arrington/GSR backers. | Cointelegraph Oct 1 | Oct 8 = observable catalyst; no yield-deployment inference without filing or trace. |
| NEW / secondary | Record ETF week 110.49M (+177.7%), cum. 1.79B; Bitwise ~542.69M / Canary ~468.12M / Franklin ~434.16M; XRP ~1.52. | StartupFortune Oct 2 | Snapshot only. Watch 18-22M/day pace resumption. |
| SUSTAINED / secondary | RLUSD 2.409B / 2.5315B (Sep 24); chain split methodology-dependent. | Crypto-Economy Oct 2 | Totals only; simulation demo valid, lending claims quarantined. |
| SUSTAINED / historical | Clearpool CPOOL->CLEAR 1:1 XRPL migration; RLUSD settlement; Devnet pending lending vote. | Crypto-Economy Sep 11 | Partner watch; no mainnet credit claim. |
| OBSERVED / historical | Record 3,254-tx batch Sep 13, bot-driven. | StartupFortune Oct 2 | Batch demand anecdote, not organic-throughput proof. |

## Context -> signals -> impact -> build

**Context.** Product state 2026-10-05: n-payment 0.31.0 (XRPL/T54 live), payment-skill 2.1.0 (read-only vault), HyperMove 0.1.0 (WebMCP+x402). Five repos missing — no phantom paths.

**Signals.** Dated triple-activation window + cleared SPAC vote with Oct-8 listing + record ETF week + sustained RLUSD reserves converge in one 96-hour window (Oct 7 close -> Oct 8 listing+delegation -> Oct 9 batch).

**Impact.** Quarantines hold: no activation without live amendment evidence; no split/yield/treasury inference from totals or announcements. Oct 8-9 timestamps are scheduling inputs, not launch facts.

**Build.** Capability registry earns its keep: two dated decision points (Oct 8 delegation, Oct 9 batch) + XRPN observation card + ETF snapshot card — all read-only, source-linked. See 01-build-with-all-products.md.

## Top actions

1. Live amendment re-checks Oct 8 (~21:25 UTC) and Oct 9 (~14:12/14:46 UTC); flip canBroadcast only on enabled-confirmed.
2. Add XRPN-listing + ETF-week observation cards to openx-rollover (read-only, no yield manufacture).
3. Keep RLUSD simulation demo as event artifact; refresh capability contract post-Oct-9 evidence.

## F2 quality gate

**Effective unlocks: 4/5, grade A-.** Dated activation window + cleared active-treasury listing + record passive inflows + sustained collateral converge. Not revenue.

## Deferred catalysts

- Live status of all three amendments at each window (RPC/explorer re-check).
- XRPN Oct 8 debut price + treasury deployment (observable post-listing only).
- Senate CLARITY cloture + Fed decision next catalysts (flagged, no position).
- Swell/Apex/UBRI final-week-Oct window: demo deadline, unchanged.
