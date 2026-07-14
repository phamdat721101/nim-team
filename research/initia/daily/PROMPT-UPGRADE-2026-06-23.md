# Daily Initia Research Prompt v3 — Patch (2026-06-23)

> **What changed vs v2:** today's first v2-prompt run (invoked Tue Jun 23 ad-hoc, 1 day before v2 spec said "effective Wed Jun 24") validated all 5 v2 calibration rules. 5/5 fired correctly. Plus 3 NEW gaps caught that v2 didn't anticipate. v3 closes those gaps with **2 new canonical surfaces + 1 new calibration rule (#6) + 1 rule refinement (#3) + 1 rule refinement (#4)**.
>
> **Verification:** today's Jun 23 briefing was first v2 run. 5/5 rules fired. 1 new namespace-collision class (Echelon Singapore vs Echelon Market) + 1 new narrative-artifact class (ainvest.com Quick Take) + 1 new TVL-direction-reversal class (Cabal -4% → +0.2% in 48h) all caught + addressed in v3.
>
> **Adoption:** effective **Fri Jun 26** Initia briefing onwards (Mon-Wed-Fri cadence; Wed Jun 24 still runs v2 since v3 is drafted same-day as v2's first test).

## Summary of changes vs prompt v2

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD canonical** | ainvest.com (search "INIT Initia Quick Take" / "INIT analyst commentary [date]") | Today's run: ainvest.com Jun 22 published the strongest pre-unlock narrative artifact ("80%+ supply locked / 132% vol-MC ratio / June 24 unlock risks downward pressure"). v2 didn't have analyst-commentary as canonical source class. |
| **ADD canonical** | defillama.com/stablecoin/initia-iusd | Today's run: this page contains the verbatim citable iUSD architecture sentence ("iUSD minted on Initia 1:1 against AUSD bridged via LayerZero from Ethereum/Arbitrum → Agora redemption"). Critical for v0.23 grant pitch. v2 missed it. |
| **ADD calibration Rule #6** | Pre-unlock bearish-narrative-artifact tracking (T-3 to T-1 window) | Today's catch: ainvest.com Jun 22 framing of Jun 24 unlock. Pre-unlock analyst commentary is a recurring signal class deserving its own rule. |
| **REFINE Rule #3 (namespace collision)** | Add "Echelon" disambiguation: always use "Echelon Market" / "Echelon Initia" / "@echelon_lending" — NOT bare "Echelon" | Today's catch: "Echelon Singapore 2026" (e27.co Asia builder conference) appeared in search noise alongside Echelon Market on Initia. Second namespace risk after "Initia Foundation" vs Minnesota Initiative Foundation. |
| **REFINE Rule #4 (DEX volume methodology) → ADD minity-direction-reversal flag** | Date-stamp every minity.xyz TVL datum + flag in Q4 net-new when weekly delta direction reverses (e.g., Cabal -4% Jun 21 → +0.2% Jun 23) | Today's catch: Cabal flipped from -4% to +0.2% in 48h. Direction reversal is a high-signal Q4 net-new item that v2 didn't have an explicit rule for. |
| **REFINE Rule #2 (token unlock surfacing) → ADD defillama-cliff-cross-verify** | Dual-pin tokenomist.ai + defillama.com/unlocks/initia for every unlock; if defillama page text contains structural language (e.g., "cliff extended from 1 year to 2 years"), capture verbatim | Today's catch: defillama unlocks page contains canonical structural-commitment language that v2 used tokenomist-only for. Dual-pin ensures redundancy + verbatim quote availability. |

## v3 prompt (full text — copy/paste effective Fri Jun 26)

```
You are bd-team's Initia ecosystem researcher. Run the daily Initia briefing.
Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless ad-hoc trigger fired. When ad-hoc, document trigger 
source explicitly (per cross-workspace v3.2 cadence rule).

## YOUR TASK

Produce one markdown file at research/initia/daily/YYYY-MM-DD-initia-briefing.md
answering 7 standardized questions about the latest state of Initia ecosystem.

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest (run once if not done today)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://initia.xyz/"
```

### Step 2 — Web sweep on 15 surfaces (UPDATED v3: +2)

[Official]
- https://initia.xyz/  + https://docs.initia.xyz/
- https://initialabs.mintlify.app/
- https://medium.com/@initiafdn  (latest Medium post)
- https://forum.initia.xyz/  (governance proposals — VIP whitelisting)
- https://initiafoundation.com/
- https://github.com/initia-labs/initia/commits/main  (v2 fallback when X auth-gap)

[Team operators — X auth gap; mark [auth-gap] explicitly when blocked]
- https://x.com/initia
- https://x.com/0xPortola  (Stan Liu, co-founder)
- https://x.com/Sukriti2108
- https://x.com/RedactedRed_
- https://x.com/tansawit  (InterwovenKit lead)
- https://x.com/ItsAlwaysZonny  (Zon Mangalji, co-founder)
- https://x.com/initia/following

[Metrics — UPDATED v3]
- bybit.com/price/initia/ + messari.io/project/initia (price + aggregate volume)
- coinmarketcap.com/currencies/initia/ (FDV + circulating + ATL/ATH)
- coingecko.com/coins/initia
- tokenomist.ai/initia/unlock-events  (NEXT TOKEN UNLOCK)
- dropstab.com/coins/initia/vesting  (vesting + unlock-as-%-of-supply)
- defillama.com/unlocks/initia  (★ v3: dual-pin with tokenomist per Rule #2)
- minity.xyz  (CANONICAL Initia ecosystem TVL; ★ v3: date-stamp every datum)
- defillama.com/protocol/echelon-initia  (backup; flag if differs from minity by >2×)
- defillama.com/protocol/cabal
- ★ NEW v3: defillama.com/stablecoin/initia-iusd  (iUSD architectural canonical sentence)

[★ NEW v3 — Analyst commentary]
- ainvest.com (search "INIT Initia Quick Take" / "INIT analyst commentary [date]")
  Catches pre-unlock bearish framing per Rule #6.

### Step 3 — AutoResearch (3 mandatory queries — UNCHANGED v3)

1. "Initia ecosystem update [today's date]"
2. "Initia INIT token unlock [next 7 days]"
3. "Initia VIP whitelist proposal forum [last 14 days]"

### Step 4 — AutoResearch sub-prompts (calendar-triggered, UPDATED v3)

- WEDNESDAY mid-week catch-up (unchanged v2):
  "Initia ecosystem partnerships announcements [last 7 days]" + 
  "Initia Foundation grant program announcement"

- SUNDAY weekly (unchanged v2):
  "Initia Foundation Q3 2026 builders ecosystem fund grant program" + 
  "Initia Echelon Cabal TVL weekly change" + 
  "INIT vesting unlock cliff April 2027"

- IF days-since-last-VIP-whitelisting ≥ 30 (unchanged v2):
  "Initia VIP rollup pipeline upcoming proposals dormant cycle"

- IF days-since-team-operator-substantive-post ≥ 14 (unchanged v2):
  "Initia team announcement major ship cycle [team handle name]"

- ★ NEW v3 — IF token unlock within T-3 to T-1 days:
  "Initia INIT analyst commentary unlock [date]"
  "ainvest.com INIT Initia Quick Take [recent]"
  Capture verbatim quote from any analyst article framing the upcoming unlock; 
  cite in Q5 as positioning reference for grant pitches (de-emphasize price 
  context if framing is bearish; lead with architectural alignment narrative).

### Step 5 — Cross-reference Pham's existing source code (unchanged v2)

- payment/n-payment/src/initia/  (5 files)
- payment/n-payment/src/wormhole/
- payment/n-payment/src/payrouter/corridor.ts

## OUTPUT FORMAT (the 7 standardized questions, UPDATED v3)

Q1 — What ecosystem-level moves happened in the last 24-48 hours?
   Use 🔴/🟡/🟢 priority tags + URL per item.
   Subsection "Critical / time-sensitive" for unlocks/deadlines/calendar events.

Q2 — What did the team operators say? (5 handles)
   When all 5 [auth-gap], interpret silence (a/b/c) per Rule #1.
   ★ v3 mandatory: list specific search-noise patterns (Nintendo Direct / Prime Video / 
   etc.) to make [auth-gap] reproducible.

Q3 — Ecosystem health snapshot
   Mandatory metrics row (UPDATED v3 — now 8 mandatory):
   1. INIT price + aggregate 24h volume
   2. Next token unlock (date + category + size + % of supply)
   3. Vesting cliff status (next major cliff date)
   4. Days since last VIP whitelisting (stagnation indicator)
   5. Echelon TVL on minity (canonical) vs DefiLlama (flag if >2× variance)
   6. ★ NEW v3: minity.xyz aggregate Initia + Rollups TVL with week Δ
   7. ★ NEW v3: Cabal TVL on minity + week Δ (track for direction reversal per Rule #4)
   8. ★ NEW v3: iUSD architecture canonical sentence (when relevant for M1/M4/M5 narratives)
   ★ NEW v3 mandatory: date-stamp EVERY TVL datum (week-old data should be flagged stale)

Q4 — Net-new signals in graph (since last briefing)
   Explicit Δ-vs-last-briefing column.
   ★ NEW v3: flag TVL direction reversals explicitly (e.g., "Cabal -4% → +0.2%").

Q5 — What this means for Pham's 6 matching points
   Explicit Δ-vs-last-briefing column on each of M1-M6.
   ★ NEW v3: if pre-unlock bearish analyst commentary was captured (Rule #6), cite 
   as reasoning for de-emphasizing price in Q5 grant pitch positioning.

Q6 — Today's recommended action
   Pick exactly ONE action. Stagnation→DM escalation rule (Rule #5) applies when 
   team-operator silence ≥ 4 briefings.

Q7 — Cross-product impact
   Explicit calendar-collision check.

[F-score + workspace one-liner + reproducibility footer + v3-effectiveness retro]

## ★ CALIBRATION RULES (UPDATED v3 — now 6 rules)

Rule 1 — X auth gap fallback (UNCHANGED v2):
  If web_search returns Sotwe.com cached profile only, mark handle [auth-gap].
  Use GitHub commits as fallback: if commits to initia-labs/* >5 in last 7 days, 
  lean (b) ship-cycle; if <2, lean (c) actual slowdown; if mixed, lean (a) auth.
  ★ v3 refinement: list specific search-noise patterns (Nintendo Direct / Prime 
  Video / June 2026 tech updates) in Q2 to make [auth-gap] reproducible.

Rule 2 — Token unlock surfacing (REFINED v3):
  Every briefing MUST include "Next token unlock" in Q3, sourced from tokenomist.ai.
  ★ v3 dual-pin: ALWAYS also check defillama.com/unlocks/initia for structural 
  language (e.g., "cliff extended from 1 year to 2 years"). Capture verbatim if 
  present — defillama text is canonical for vesting-structural narrative.
  If unlock within 7 days, elevate to Q1 critical/🔴.
  Tags: <0.5% supply = "small"; 0.5-2% = "moderate"; >2% = "material".

Rule 3 — Namespace collision (REFINED v3):
  v2 had Minnesota "Initiative Foundation" disambiguation. ★ v3 adds:
  - "Echelon" alone returns "Echelon Singapore 2026" (e27.co Asia conference). 
    Always use "Echelon Market" / "Echelon Initia" / "@echelon_lending" / 
    "Echelon lending Initia" instead.
  - "Initia Foundation" — use "Initia Foundation interwoven economy" + 
    "initiafoundation.com" + "@initiafdn"
  Flag in reproducibility footer if either collision occurred.

Rule 4 — DEX volume methodology + minity direction reversal (REFINED v3):
  v2: Aggregate INIT 24h volume (Bybit + Messari + CMC) canonical; Initia-DEX-
  specific secondary.
  ★ v3 adds: Date-stamp EVERY minity.xyz TVL datum (week-old data flagged stale).
  When minity weekly Δ for any protocol REVERSES DIRECTION between consecutive 
  briefings (e.g., Cabal -4% → +0.2%), FLAG as Q4 net-new signal with reversal 
  notation. Direction reversal is high-signal — indicates competitive dynamic 
  shift in the rollup ecosystem.

Rule 5 — Stagnation → DM escalation (UNCHANGED v2):
  Track "consecutive briefings with 0/5 team operator substantive posts" counter. 
  When counter ≥ 4, default Q6 to:
    "DM [most-likely-respondent-handle] with umbrella M1+M2+M5 pitch anchored on 
    [today's-strongest-narrative-artifact]"
  Priority order: @Sukriti2108 > @RedactedRed_ > @tansawit > @ItsAlwaysZonny > @0xPortola.
  Reset counter when ANY operator produces an indexed substantive post.
  
  CURRENT COUNTER (as of Jun 23): 3 briefings silent. Wed Jun 24 if silent → 4.

★ Rule 6 — Pre-unlock bearish-narrative-artifact tracking (NEW v3):
  When token unlock is within T-3 to T-1 day window, fire sub-prompt:
    "Initia INIT analyst commentary unlock [date]"
    "ainvest.com INIT Initia Quick Take [recent]"
  If an analyst article is published in this window with bearish framing 
  (e.g., "supply locked / vol-MC ratio / downward pressure" language), capture 
  the verbatim quote + cite in Q5 grant pitch positioning reasoning:
    Action: de-emphasize price context in grant pitch (don't argue against 
    bearish framing — bypass it); lead with ARCHITECTURAL alignment narrative 
    (April 2027 cliff + iUSD-AUSD-LayerZero-Agora chain + minity ecosystem health).
  
  EXAMPLE FROM TODAY (Jun 23):
    ainvest.com Jun 22 "INIT Quick Take": "80%+ supply locked, speculative 
    trading dominates (132% vol-MC ratio), June 24 unlock risks downward pressure."
    Captured verbatim in Q1 + cited in Q5 reasoning for v0.23 grant pitch.
    Q5 reasoning explicitly: "lead with iUSD-AUSD-LayerZero-Agora architecture 
    + April 2027 cliff; do NOT lead with price."

## SUCCESS CRITERIA (UPDATED v3)

Briefing is valid if v2 criteria + the following:
1. ★ v3: Q3 has all 8 mandatory metrics (was 5 in v2)
2. ★ v3: every TVL datum date-stamped (Rule #4 refinement)
3. ★ v3: if unlock in T-3 to T-1 window, Rule #6 fired (analyst commentary 
   sub-prompt was run + result documented in Q1 or Q4)
4. ★ v3: namespace-collision rule fired for BOTH "Initia Foundation" + "Echelon" 
   if either query used (Rule #3 refinement)
5. ★ v3: defillama-unlocks-cross-verify completed (Rule #2 refinement)

## OPERATIONAL NOTES (UPDATED v3)

[Inherited from v2 unchanged.]

★ NEW v3:
- DO dual-pin tokenomist + defillama unlocks every run (Rule #2)
- DO date-stamp every minity.xyz TVL datum + flag direction reversals (Rule #4)
- DO use "Echelon Market" / "Echelon Initia" — NOT bare "Echelon" (Rule #3)
- DO check ainvest.com pre-unlock window (Rule #6) — bearish framing is a 
  recurring signal class, not a one-off
- WHEN Rule #6 fires + framing is bearish, Q5 positioning advice MUST be 
  "lead with architectural alignment, not price"

## ARCHIVE PATH (unchanged from v2)

Save to: /Users/phamdat/biz-team/bd-team/research/initia/daily/YYYY-MM-DD-initia-briefing.md

Append to: /Users/phamdat/biz-team/bd-team/research/initia/daily/INDEX.md
```

## Why these 5 fixes (each fix → 1 calibration update or surface addition)

### Fix 1 — ainvest.com canonical (NEW surface)

Today's catch: ainvest.com Jun 22 "INIT (Initia) — Quick Take" was the strongest pre-unlock narrative artifact this week. Quote: *"Market fundamentals are weak: 80%+ supply remains locked, speculative trading dominates (132% volume-to-MC ratio), and June 24's token unlock risks exacerbating downward pressure."*

v2 didn't have analyst-commentary as canonical source class. v3 adds it.

**Cost:** 1 additional search query per run (~30 sec).
**Catches:** Pre-unlock analyst framing that informs grant-pitch positioning (lead with architecture, not price).

### Fix 2 — defillama.com/stablecoin/initia-iusd canonical (NEW surface)

Today's catch: this page contains the verbatim citable sentence: *"iUSD is minted on Initia 1:1 against AUSD bridged in via LayerZero from Ethereum and Arbitrum. Holders can redeem iUSD by burning it on Initia to unlock the underlying AUSD, which can then be redeemed for USD through Agora."*

This sentence IS the v0.23 grant pitch M1 architecture diagram in prose form. v2 didn't surface it.

**Cost:** 0h.
**Catches:** Architectural-truth citations for grant pitches + Vietnamese tutorial #1.

### Fix 3 — Rule #6 pre-unlock bearish-narrative-artifact tracking (NEW rule)

Pre-unlock window (T-3 to T-1 days) is a recurring high-signal period. Analyst commentary often frames the unlock bearishly even when it's small (today's 0.19% supply unlock got "downward pressure" framing). v2 didn't have a rule to capture this systematically.

v3 Rule #6 fires sub-prompt in T-3 to T-1 window + provides explicit Q5 positioning action ("lead with architectural alignment, not price").

**Cost:** 1 conditional sub-prompt per unlock window (~1 min over 3 days).
**Catches:** Pre-unlock analyst framing → adjusts grant pitch positioning → avoids weak price-defense argumentation.

### Fix 4 — Rule #3 refinement (Echelon namespace)

Today's catch: search for "Echelon" in Initia context returned "Echelon Singapore 2026" (e27.co Asia builder conference) as noise alongside Echelon Market on Initia. Second namespace collision class after Minnesota Initiative Foundation.

v3 mandates "Echelon Market" / "Echelon Initia" / "@echelon_lending" / "Echelon lending Initia" disambiguation.

**Cost:** 0h.
**Catches:** Echelon-vs-Echelon-Singapore confusion (second namespace risk class).

### Fix 5 — Rule #4 refinement (minity direction reversal flag)

Today's catch: Cabal week-over-week TVL flipped from -4% (Jun 21 briefing) → +0.2% (Jun 23 minity refresh). 48-hour direction reversal — high-signal Q4 net-new item that v2 had no explicit flag for.

v3 mandates date-stamp every minity datum + flag direction reversals in Q4.

**Cost:** 0h.
**Catches:** Competitive-dynamic shifts in the rollup ecosystem (e.g., Cabal recovery → Echelon competitive pressure changes).

## Adoption plan

| Date | Action |
|---|---|
| **Wed Jun 24** | Still runs v2 (unlock day, in-cadence Mon-Wed-Fri). Track Rule #5 counter (if silent → 4). |
| **Fri Jun 26** | **First v3 run.** Test all 6 calibration rules + 8 mandatory Q3 metrics. |
| **Sun Jun 28** | 1st Sun weekly run with v3. Catches 7-day partnership/grant signals. |
| **Mon Jun 29** | Cadence resumes Mon-Wed-Fri with v3. |
| **Sun Jul 19** | Day-23 v3 retro. If v3 effectiveness ≥ v2 baseline, lock; else iterate to v3.1. |

## Comparison vs prior workspace prompt patches

This is the **6th prompt patch** in the workspace following the same calibration discipline:

| Topic | Patch shipped | Surfaces +/- | New queries | Calibration rules |
|---|---|---|---|---|
| XRPL v2 ([2026-06-19](../../xrpl/2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / -4 | +3 mandatory | – |
| Flare v2 ([2026-06-19](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / -4 | +3 mandatory | – |
| GOAT v2 ([2026-06-19](../../goat/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +6 / -2 | +3 mandatory | – |
| Initia v2 ([2026-06-21](../daily/PROMPT-UPGRADE-2026-06-21.md)) | Jun 21 | +6 / 0 | +2 mandatory + 4 calendar | +5 (calibration pattern locked) |
| XRPL v3.1 ([2026-06-22](../../xrpl/2026-06-22-daily/PROMPT-UPGRADE-2026-06-22.md)) | Jun 22 | +3 / 0 | +1 weekly | +1 → 6 total |
| Flare v3 ([2026-06-23](../../flare/daily/PROMPT-UPGRADE-2026-06-23.md)) | Jun 23 | +2 / 0 | +1 mandatory | +1 → 7 total |
| XRPL v3.2 ([2026-06-23](../../xrpl/2026-06-23-daily/PROMPT-UPGRADE-2026-06-23.md)) | Jun 23 | +1 / 0 | +1 mandatory | +1 (Rule #7) → 7 total |
| **Initia v3** (this file) | Jun 23 | **+2 / 0** | **+1 conditional sub-prompt** | **+1 (Rule #6) + 2 rule refinements → 6 total** |

Initia v3 is the **fourth same-week .next patch** alongside XRPL v3.1/v3.2 + Flare v3. Pattern locks: prompt iteration is now sub-weekly across the workspace.

## Comparison: what Initia v3 catches that v2 missed

| Today's signal | Caught by v2? | Caught by v3? |
|---|---|---|
| ainvest.com Jun 22 pre-unlock bearish article | ❌ caught via daily query but no explicit rule for analyst commentary | ✅ Rule #6 explicit + ainvest.com canonical surface |
| DefiLlama iUSD canonical architecture sentence | ❌ v2 didn't list defillama.com/stablecoin/initia-iusd | ✅ added as canonical metrics surface |
| Cabal TVL direction reversal (-4% → +0.2%) | ⚠️ caught via minity datum but no explicit reversal-flag rule | ✅ Rule #4 refinement explicit |
| Echelon Singapore vs Echelon Market namespace collision | ❌ v2 only had Initia Foundation disambiguation | ✅ Rule #3 refinement extends to Echelon |
| Date-stamping TVL datums | ❌ v2 didn't require timestamp per datum | ✅ Rule #4 refinement mandates |
| DefiLlama unlocks canonical structural language | ⚠️ v2 used tokenomist-only | ✅ Rule #2 dual-pin refinement |

**6 of 6 today's gaps closed by v3.**

## Backward compatibility

v2 prompt stays at `daily/PROMPT-UPGRADE-2026-06-21.md` for reference. v3 is a strict superset. Old briefings (Jun 15 + Jun 21 + Jun 23) stay unchanged. v3 only affects future runs Fri Jun 26 onward.

## Honest open items (deferred to v3.1 or v4)

1. **Discord activity** — Initia Discord not web_search-capturable. Same gap as XRPL/Flare/GOAT v3. v4 candidate.
2. **InterwovenKit GitHub release tracking** — @tansawit's release-as-event signal. v3.1 candidate.
3. **VIP gauge voting cycle tracker** — gauge weight changes are governance signal; no canonical UI. v4 candidate.
4. **Vietnamese-language Initia content gap** — Pham's positioning, not ecosystem-state. Stays in matching-points.
5. **★ NEW v3 deferred:** Cross-prompt analyst-commentary canonical surface (ainvest.com extends across topics — XRPL, Flare, GOAT). v3.1 candidate for cross-workspace alignment.

## End of patch.
