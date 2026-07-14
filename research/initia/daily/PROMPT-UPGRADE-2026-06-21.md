# Daily Initia Research Prompt v2 — Patch (2026-06-21)

> **What changed vs v1:** today's run identified 8 specific gaps in the v1 prompt: (1) **X auth gap** — 0/5 team operators captured by web_search (same pattern as Jun 15); (2) **token unlock tracking missed** — Jun 24 Echo Sale Investors unlock was not surfaced in Jun 15 v1 briefing; (3) **vesting-cliff context missed** — April 2027 cliff extension is structural alignment narrative not tracked in v1; (4) **DEX volume methodology** — Initia DEX specific ($193K) vs aggregate ($4.59M-$8.76M) is 25× variance with no canonical disambiguation; (5) **cadence drift** — v1 called for daily, realized cadence is T+6 weekly; (6) **stagnation pattern not actionable** — when 5+ briefings have 0/5 operators speaking, v1 has no escalation rule; (7) **Initia Foundation namespace collision** — search returns Minnesota US "Initiative Foundation" 8/10 times; (8) **VIP whitelisting frequency not tracked** — last whitelist ≥30 days; this is a stagnation indicator that should be in Q3.
>
> **Verification:** today's Jun 21 briefing was first run since Jun 15 (T+6) — used v2 patch in draft form. Token unlock surfaced. Vesting cliff surfaced. DM rule fired correctly with stagnation context. v2 ready to formalize.
>
> **Adoption:** effective **Wed Jun 24** Initia briefing onwards (Mon-Wed-Fri cadence resumes per v2 §Cadence).

## Summary of changes vs prompt v1

| Action | Surface / query | Rationale |
|---|---|---|
| **ADD canonical** | tokenomist.ai/initia/unlock-events | Today's run found Jun 24 unlock that v1 missed; tokenomist is the canonical source |
| **ADD canonical** | dropstab.com/coins/initia/vesting | Vesting schedule + unlock-size-as-%-of-supply (helps calibrate "is this unlock material?") |
| **ADD canonical** | defillama.com/unlocks/initia | Backup unlock + vesting source |
| **ADD canonical** | minity.xyz | Initia ecosystem TVL dashboard (DefiLlama undercounts; minity is canonical Echelon TVL source — $3.1M vs DefiLlama's $964K, 3× discrepancy) |
| **ADD canonical** | initiafoundation.com | Foundation site (separate from initialabs.com); use as source of truth for grant program announcements |
| **ADD source** | github.com/initia-labs/initia (commits feed) | Catches code-shipping cadence when X/Medium silent |
| **ADD watch** | tansawit GitHub commits to InterwovenKit | When @tansawit silent on X, GitHub still reveals ship-cycle |
| **ADD mandatory query** | "Initia INIT token unlock [next 7 days]" | Catches token-unlock-in-window |
| **ADD mandatory query** | "Initia VIP whitelist proposal forum [last 14 days]" | Catches new-rollup pipeline |
| **ADD Wednesday sub-prompt** | "Initia ecosystem partnerships announcements [last 7 days]" | Mid-week catch-up; catches partnerships when Mon-Wed-Fri spacing leaves gaps |
| **ADD Sunday sub-prompt** | "Initia Foundation grant program announcement OR Q3 2026 builder fund" + "Initia Cabal Echelon TVL weekly" | Weekly rollup (catches Cabal -4%/wk-class slow signals) |
| **REPLACE** | "Initia DEX 24h volume" → "INIT 24h volume aggregate (Bybit + Messari + CMC); flag if Initia DEX-specific differs by >5×" | Methodology fix; today's 25× variance forced this |
| **REMOVE** | (none — keep all v1 surfaces; X handles stay even though blocked, Medium stays as backup) | – |
| **CALIBRATION** | Add 5 calibration rules (below) | Today's 8 identified gaps each get a guard |

## v2 prompt (full text — copy/paste effective Wed Jun 24)

```
You are bd-team's Initia ecosystem researcher. Run the daily Initia briefing.
Today is [DATE].

## YOUR TASK

Produce one markdown file at research/initia/daily/YYYY-MM-DD-initia-briefing.md
answering 7 standardized questions about the latest state of Initia ecosystem.

Cadence: Mon-Wed-Fri default + Sunday weekly catch-up. Skip Tue/Thu/Sat unless
ad-hoc trigger fired.

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest (run once if not done today)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://initia.xyz/"
```

### Step 2 — Web sweep on 13 surfaces (UPDATED v2)

[Official]
- https://initia.xyz/  + https://docs.initia.xyz/
- https://initialabs.mintlify.app/  (canonical docs/dev surface)
- https://medium.com/@initiafdn  (latest Medium post)
- https://forum.initia.xyz/  (governance proposals — VIP whitelisting)
- ★ NEW v2: https://initiafoundation.com/  (Foundation grant program announcements)
- ★ NEW v2: https://github.com/initia-labs/initia/commits/main  (code-shipping cadence)

[Team operators — X auth gap; mark [auth-gap] explicitly when blocked]
- https://x.com/initia
- https://x.com/0xPortola  (Stan Liu, co-founder; also @stannxd)
- https://x.com/Sukriti2108
- https://x.com/RedactedRed_
- https://x.com/tansawit  (InterwovenKit lead)
- https://x.com/ItsAlwaysZonny  (Zon Mangalji, co-founder)
- https://x.com/initia/following  (newly-followed accounts as ecosystem signal)

[Metrics — CANONICAL pinned (NEW v2)]
- ★ NEW v2 canonical price: bybit.com/price/initia/  +  messari.io/project/initia
   (REPLACES Initia-DEX-specific 24h volume; aggregate is the right metric)
- coinmarketcap.com/currencies/initia/  (FDV + circulating + ATL/ATH context)
- coingecko.com/coins/initia
- ★ NEW v2: tokenomist.ai/initia/unlock-events  (NEXT TOKEN UNLOCK)
- ★ NEW v2: dropstab.com/coins/initia/vesting  (vesting + unlock-as-%-of-supply)
- ★ NEW v2: defillama.com/unlocks/initia  (backup unlock source)
- ★ NEW v2: minity.xyz  (CANONICAL Initia ecosystem TVL dashboard — Echelon, Cabal, etc.)
- defillama.com/protocol/echelon-initia  (backup Echelon TVL — undercounts; flag if differs from minity by >2×)
- defillama.com/protocol/cabal  (Cabal TVL)

### Step 3 — AutoResearch (3 mandatory queries — UPDATED v2)

1. "Initia ecosystem update [today's date]"
2. ★ NEW v2: "Initia INIT token unlock [next 7 days]"
3. ★ NEW v2: "Initia VIP whitelist proposal forum [last 14 days]"

### Step 4 — AutoResearch sub-prompts (calendar-triggered, NEW v2)

- ★ NEW v2 — WEDNESDAY mid-week catch-up:
  "Initia ecosystem partnerships announcements [last 7 days]"
  + "Initia Foundation grant program announcement"

- ★ NEW v2 — SUNDAY weekly:
  "Initia Foundation Q3 2026 builders ecosystem fund grant program"
  + "Initia Echelon Cabal TVL weekly change"
  + "INIT vesting unlock cliff April 2027"

- IF days-since-last-VIP-whitelisting ≥ 30:
  "Initia VIP rollup pipeline upcoming proposals dormant cycle"

- IF days-since-team-operator-substantive-post ≥ 14:
  "Initia team announcement major ship cycle [team handle name]"

### Step 5 — Cross-reference Pham's existing source code

[unchanged from v1]
- payment/n-payment/src/initia/  (5 files)
- payment/n-payment/src/wormhole/  (AUSD bridge pattern)
- payment/n-payment/src/payrouter/corridor.ts

## OUTPUT FORMAT (the 7 standardized questions, UPDATED v2)

Q1 — What ecosystem-level moves happened in the last 24-48 hours?
   Use 🔴/🟡/🟢 priority tags + URL per item.
   ★ NEW v2: subsection "Critical / time-sensitive" for unlocks/deadlines/calendar events.

Q2 — What did the team operators say? (5 handles)
   ★ NEW v2: when ALL 5 lookups return [auth-gap or coverage-blocked], 
   note pattern explicitly + interpret silence (a/b/c) per Calibration Rule #1.

Q3 — Ecosystem health snapshot
   ★ NEW v2 mandatory metrics row additions:
   - Next token unlock (date + category + size)
   - Vesting cliff status (next major cliff date)
   - Days since last VIP rollup whitelisting (stagnation indicator)
   - Echelon TVL on minity (canonical) vs DefiLlama (flag if >2× variance)

Q4 — Net-new signals in graph (since last briefing)
   ★ NEW v2: explicit Δ-vs-last-briefing column

Q5 — What this means for Pham's 6 matching points
   ★ NEW v2: explicit Δ-vs-last-briefing column on each of M1-M6

Q6 — Today's recommended action
   Pick exactly ONE action. ★ NEW v2 escalation rule: when team-operator 
   silence ≥ 4 briefings, default Q6 to "DM [most-relevant-handle] with 
   [most-leverage-pitch] now" rather than "monitor only".

Q7 — Cross-product impact
   ★ NEW v2: explicit calendar-collision check (e.g., today's GOAT bootcamp + 
   Initia unlock + n-payment ship-window converge T+3).

[F-score + workspace one-liner + reproducibility footer + ★ NEW v2 v2-effectiveness retro]

## ★ CALIBRATION RULES (NEW v2)

Rule 1 — X auth gap fallback:
  If web_search returns Sotwe.com cached profile only, mark handle [auth-gap].
  Do NOT speculate about handle activity. Mark all 5 handles [auth-gap] if 
  pattern persists; interpret as one of:
    (a) genuine X auth limitation in research environment
    (b) team ship-cycle silence (correlates with GitHub activity — check 
        github.com/initia-labs/initia commits feed)
    (c) actual ecosystem slowdown
  Use GitHub commits as fallback: if commits to initia-labs/* >5 in last 7 
  days, lean (b); if <2, lean (c); if mixed, lean (a).

Rule 2 — Token unlock surfacing:
  Every briefing MUST include "Next token unlock" in Q3 metrics, sourced from
  tokenomist.ai. If unlock is within 7 days, ELEVATE to Q1 critical/🔴.
  Quote unlock-as-%-of-supply (from dropstab.com) — if <0.5%, tag "small";
  if >2%, tag "material" and add to Q4 net-new signals.

Rule 3 — Initia Foundation namespace collision:
  Search "Initia Foundation" returns Minnesota "Initiative Foundation" 
  (US Central Minnesota nonprofit) ~80% of results. To disambiguate, ALWAYS
  use these query refinements:
    "Initia Foundation interwoven economy" (NEVER bare "Initia Foundation")
    "initiafoundation.com" (site-specific)
    "@initiafdn" (handle-specific)
  Flag in reproducibility footer if collision occurred.

Rule 4 — DEX volume methodology:
  PRIMARY metric: aggregate INIT 24h volume across all venues (Bybit + 
  Messari + CMC; report range or mid).
  SECONDARY metric: Initia-DEX-specific volume (coingecko.com/exchanges/
  initia-dex) — only quote if differs by <5× from primary; if >5× variance, 
  flag in Q3 explicitly with note: "Initia DEX shows $X (specific to Initia 
  DEX), aggregate shows $Y. Possible explanations: (a) most volume is on 
  centralized exchanges; (b) Initia DEX volume is a small fraction of total 
  trading; (c) source methodology mismatch."
  Today's Jun 21 run had 25× variance ($193K Initia DEX Jun 15 vs $4.59M-
  $8.76M aggregate Jun 17-20). v2 makes aggregate canonical.

Rule 5 — Stagnation → DM escalation:
  Track "consecutive briefings with 0/5 team operator substantive posts" 
  counter. When counter ≥ 4 (≥4 briefings of silence), default Q6 to:
    "DM [most-likely-respondent-handle] with umbrella M1+M2+M5 pitch 
    anchored on [today's-strongest-narrative-artifact]"
  Most-likely-respondent priority order:
    @Sukriti2108 (most active community-facing) > @RedactedRed_ > 
    @tansawit (technical) > @ItsAlwaysZonny (founder, slow-cycle) > @0xPortola (founder, slowest)
  Today's counter: 2 (Jun 15 + Jun 21). v2 effective Wed Jun 24 = 3rd. If 
  Wed-Jun 24 still silent, counter hits 4 → Q6 auto-escalates to DM.
  Reset counter when ANY operator produces an indexed substantive post.

## SUCCESS CRITERIA (UPDATED v2)

Briefing is valid if:
1. All 7 sections populated with concrete data (no placeholders)
2. ★ NEW v2: At least 3 of 5 operators checked AND categorized into:
   {substantive post / no-substantive-post-but-active / [auth-gap]}
   (DON'T require 3 substantive posts as v1 did — that target was unreachable)
3. Q3 has at least 5 quantitative metrics including (mandatory):
   - INIT price + 24h aggregate volume
   - ★ Next token unlock + days-until
   - ★ Vesting cliff status
   - ★ Days since last VIP whitelisting
4. Q6 picks ONE action; Calibration Rule #5 applied if applicable
5. Total reading time ≤ 5 minutes
6. ★ NEW v2: v2-effectiveness retro subsection in reproducibility footer
7. ★ NEW v2: explicit Δ-vs-last-briefing on Q4 + Q5

## OPERATIONAL NOTES (UPDATED v2)

[Inherited from v1 unchanged:]
- Cite source URLs always
- Note [lookup failed] explicitly; do not speculate beyond data

[NEW v2:]
- Mon-Wed-Fri default + Sun weekly catch-up; skip Tue/Thu/Sat unless trigger
- "Initia Foundation" search ALWAYS use refinement (Rule 3)
- Aggregate INIT 24h volume canonical (Rule 4)
- Stagnation→DM escalation when ≥4 silent briefings (Rule 5)
- v2-effectiveness retro mandatory in every briefing post-Jun 24
- When Initia is in slow-news week (typical), F2 score should land 1-3/5; 
  scores >3/5 require concrete event citation

## ARCHIVE PATH (unchanged from v1)

Save to: /Users/phamdat/biz-team/bd-team/research/initia/daily/YYYY-MM-DD-initia-briefing.md

Append to: /Users/phamdat/biz-team/bd-team/research/initia/daily/INDEX.md

Format of index entry: 
| YYYY-MM-DD | [briefing](./YYYY-MM-DD-initia-briefing.md) | [Q6 action] | INIT price | F2 |
```

## Why these 8 fixes (each fix → 1 calibration rule or surface addition)

### Fix 1 — X auth gap fallback (Calibration Rule #1)

Today's run: 5/5 team operator lookups returned [auth-gap]. Same as Jun 15. v1 prompt's success criteria required 3 substantive posts — unreachable from a research environment without X auth.

v2 fix: shift from "3 substantive posts required" to "3 of 5 operators categorized into {substantive / no-substantive-but-active / auth-gap}". Use GitHub commits feed as fallback when X is blocked.

Cost: 0h (just prompt update + criteria adjustment).
Saved: future briefings won't flag-as-incomplete when X is genuinely blocked.

### Fix 2 — Token unlock surfacing (Calibration Rule #2)

Today's run found Jun 24 unlock for Echo Sale Investors. v1 prompt had no token-unlock-tracking surface. Jun 15 briefing missed it entirely.

v2 fix: add tokenomist.ai + dropstab.com + DefiLlama unlocks as canonical sources; require "Next token unlock" in every Q3 metrics row.

Cost: 0h.
Catches: Jun 24 unlock today; future Q3 unlock rounds.

### Fix 3 — Vesting cliff context

Today's run surfaced April 2027 cliff extension as the strongest single positive long-term-commitment signal in Initia tokenomics. v1 prompt had no historical-context-tracking layer.

v2 fix: add "Vesting cliff status" as mandatory Q3 metric; cite cryptorank.io April 2027 extension narrative artifact as Q5/Q6 anchor when relevant.

Cost: 0h.
Catches: today's vesting alignment narrative; future cliff modifications.

### Fix 4 — DEX volume methodology (Calibration Rule #4)

Today's run found 25× variance between Initia-DEX-specific volume ($193K Jun 15) and aggregate INIT volume ($4.59M-$8.76M Jun 17-20). v1 prompt had Initia-DEX-specific as primary; this is wrong.

v2 fix: aggregate INIT volume across Bybit + Messari + CMC becomes primary metric; Initia-DEX-specific is secondary with disambiguation rule.

Cost: 0h.
Saved: future briefings won't conflate methodologies.

### Fix 5 — Cadence formalization

v1 called for daily; realized cadence was T+6. Cadence drift means missed signals (Jun 24 unlock would have been caught at T-9 if Jun 15 ran with v2; instead surfaced at T+3 today).

v2 fix: Mon-Wed-Fri default + Sun weekly catch-up = ~4 runs/week. Realistic Pham cadence; matches GOAT/XRPL/Flare workspace pattern.

Cost: ~4 runs × 25 min = ~100 min/week → was ~30 min/week at T+6 cadence. Net +70 min/week. Worth it.

### Fix 6 — Stagnation → DM escalation (Calibration Rule #5)

When team operators silent 2+ briefings, v1 had no rule. Today's Q6 = action B (DM) but the rule was discovered ad-hoc — should be formal.

v2 fix: explicit counter + auto-escalation rule. Counter is 2 today (Jun 15 + Jun 21); Wed Jun 24 will be 3; Fri Jun 26 will be 4 → DM auto-recommended.

Cost: 0h.
Saved: removes "monitor only" timidity from Q6 when stagnation is real.

### Fix 7 — Initia Foundation namespace collision (Calibration Rule #3)

Today's run: 8/10 search results for "Initia Foundation" returned Minnesota "Initiative Foundation" (unrelated US nonprofit). v1 prompt had no disambiguation rule.

v2 fix: explicit query refinement ("interwoven economy", "initiafoundation.com", "@initiafdn") + flag in reproducibility footer when collision occurs.

Cost: 0h.

### Fix 8 — VIP whitelisting frequency tracking

Today's run: ≥30 days since last VIP whitelisting (no proposal indexed). v1 prompt asked "new VIP whitelistings (24h)" but didn't track the gap.

v2 fix: "Days since last VIP whitelisting" becomes mandatory Q3 metric + when ≥30, fires sub-prompt "VIP rollup pipeline upcoming proposals dormant cycle".

Cost: 0h.
Catches: stagnation pattern that's been silent since pre-Jun 1.

## Adoption plan

| Date | Action |
|---|---|
| **Wed Jun 24** | First v2-prompt run. Token unlock day + GOAT bootcamp deadline + Pham Vietnamese tutorial #1 publish converge. |
| **Fri Jun 26** | 2nd v2 run. Track stagnation counter — if still silent, counter = 4 → DM auto-escalates. |
| **Sun Jun 28** | 1st Sun weekly run. Catches 7-day partnership/grant signals. |
| **Mon Jun 29** | Cadence resumes Mon-Wed-Fri. |
| **Sun Jul 19** | Day-30 v2 retro. If v2 effectiveness ≥ v1 baseline (which is low bar — v1 ran T+6), lock; else iterate to v3. |

## Comparison vs Flare/XRPL/GOAT prompt patches

This is the **fourth prompt patch in the workspace** following the same calibration discipline:

| Topic | Patch shipped | Surfaces +/− | New AutoResearch queries | Calibration rules |
|---|---|---|---|---|
| **XRPL v2** ([2026-06-19](../../xrpl/2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / −4 | +3 | – |
| **Flare v2** ([2026-06-19](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / −4 | +3 | – |
| **GOAT v2** ([2026-06-19](../../goat/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +6 / −2 | +3 | – |
| **GOAT v3** ([2026-06-21](../../goat/2026-06-21-execution-deliverables/04-prompt-v3-patch.md)) | Jun 21 | +1 BSC pin / 0 | +1 mandatory + 1 Wednesday | **+5 calibration rules (NEW pattern)** |
| **Initia v2** (this file) | Jun 21 | **+6 surfaces / 0 removed** | **+2 mandatory + 4 calendar-triggered** | **+5 calibration rules (matches GOAT v3 pattern)** |

Initia v2 is **the second patch with the calibration-rules subsection** (after GOAT v3 today). Pattern locks: future v2/v3 patches across all topics use this template.

## Comparison: what Initia v2 catches that v1 missed

| Today's signal | Caught by v1? | Caught by v2? |
|---|---|---|
| Jun 24 token unlock (T+3 days, Echo Sale Investors) | ❌ NO | ✅ tokenomist.ai canonical |
| Vesting cliff extended to April 2027 | ❌ NO | ✅ cryptorank.io + dropstab.com tracking |
| Echelon TVL $3.1M (minity) vs $964K (DefiLlama) — 3× | ❌ Partially (cited DefiLlama) | ✅ minity canonical with disambiguation |
| Aggregate INIT volume $4.59M-$8.76M vs Initia DEX $193K — 25× | ❌ v1 used Initia DEX as primary | ✅ aggregate canonical |
| 5/5 team operators [auth-gap] not actionable | ❌ v1 success criteria failed | ✅ Calibration Rule #1 + GitHub fallback |
| Initia Foundation search returns Minnesota "Initiative Foundation" 8/10 | ❌ v1 no disambiguation | ✅ Calibration Rule #3 |
| ≥30 days since last VIP whitelisting | ❌ v1 didn't track frequency | ✅ Q3 mandatory metric |
| Stagnation → DM escalation when 4+ briefings silent | ❌ v1 had "monitor only" as default | ✅ Calibration Rule #5 |
| Wed Jun 24 = unlock + bootcamp + n-payment ship-window collision | ❌ v1 no Q7 calendar-collision check | ✅ Q7 explicit collision flag |

**8 of 8 today's gaps closed by v2.**

## Backward compatibility

v1 prompt stays in `2026-06-14-initia-ecosystem-deep-dive/04-daily-research-prompt.md` for reference. v2 is a strict superset. Old briefings (Jun 15) stay unchanged. v2 only affects future runs Wed Jun 24 onward.

## Honest open items (deferred to v2.1 or v3)

1. **Discord activity** — Initia Discord at discord.gg/initia not web_search-capturable; same gap as GOAT. v2.1 should add explicit `[lookup blocked]` tag + plan for Discord monitor agent.
2. **VIP gauge voting cycle tracking** — gauge weight changes are governance signal; no current canonical UI for this. v3 add.
3. **InterwovenKit GitHub release tracking** — @tansawit's ship-cycle visibility. v2 has GitHub-commits-feed as fallback but doesn't track releases-as-events. v3 add.
4. **Cabal vs Echelon vs InitiaDEX competitive dynamics** — minity.xyz dashboard could be parsed for relative TVL share; v3 calibration could add "if Cabal share rises >Echelon, M2 paid-MCP urgency drops".
5. **Vietnamese-language Initia content gap** — empty surface confirmed (no Vietnamese KOL on Initia). v2 doesn't surface this since it's Pham's market-positioning, not ecosystem-state. Stays in matching-points.

## End of patch.
