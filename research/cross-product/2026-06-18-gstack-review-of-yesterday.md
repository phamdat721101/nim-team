# Gstack Meta-Review of 2026-06-17 Output (honest self-audit)

> **Date:** 2026-06-18 · **Reviewer:** Pham via bd-team workspace · **Scope:** Apply the Gstack 15-frame to yesterday's body of work — 3 sessions, 30 markdown files, **6,989 actual lines**, 4 days after the Jun 14 meta-review.
>
> **The verdict in one sentence**: yesterday's volume increased 27% vs Jun 13 (6,989 vs 5,500 lines) and the technical grounding got better in two places (PRD-W's "60% already in codebase" audit + Rafael Bright Data's "invisible failure loop" framing) but **the Jun 14 calibration findings have not been corrected** — the score-inflation floor moved from 38/45 to 43/45 (worse, not better), the same $130K pipeline pool is double-counted across PRD-G and PRD-W, the integrated master calendar that Jun 14 explicitly recommended was never built, and the 3 sessions stack 222h of new sprint commitments on top of the 321h Jun 13 budget that was already over-capacity. The work is **research-deeper / execution-still-light**, the canonical late-stage symptom of the same research-strong/execution-light pattern.

---

## 1. Inventory — what actually shipped yesterday

| # | Session | Folder | Files | Lines (actual) | Lines (claimed) | Type |
|---|---|---|---|---|---|---|
| 1 | PRD-G "Venice-compatible Privacy v1" | `research/sui/2026-06-17-sui-ecosystem-and-sui-memory-upgrade/` | 9 | **1,432** | 1,509 (-5%) | Research + PRD spec |
| 2 | PRD-W "Workflow v1" | `research/sui/2026-06-17-workflow-v1-goal-completing-upgrade/` | 14 | **3,846** | 3,493 (+10%) | Full PRD package |
| 3 | WebMCP v0.2 "Honest Web for Agents" | `research/cross-product/2026-06-17-webmcp-honest-web-for-agents/` | 9 | **1,711** | 1,711 (=) | Research + PRD addendum |
| | **Totals** | | **30 files** | **6,989 lines** | 6,713 (+4%) | |

**Volume comparison vs Jun 13**: 5,500 → 6,989 (**+27%**). One additional session, one new YouTube ingest (Rafael Bright Data 14,244 chars), 10 web searches.

**README claim accuracy**: 2 of 3 session-volume claims are off (PRD-G under-claimed by 77 lines; PRD-W over-claimed by 353 lines). Both errors are within ±10% but in opposite directions, suggesting line-counts are estimated not measured. Action: include `wc -l` output in every session README's headline.

---

## 2. The Gstack 15-frame applied to yesterday's body of work

Same lens as Jun 14: scoring **the deliverable for Pham as executor**, not the analysis as research artifact. The question: did yesterday's work make Pham's next 30-90 days more *executable*?

| # | Frame | Score | Honest assessment |
|---|---|---|---|
| F1 | Cash flow > narrative | **2/3** | **Pipeline math is double-counted across PRD-G and PRD-W** (see §3 Gap 1). Both cite identical Sui Foundation $50K @ 40% + Phala $15K @ 35% + EU pilot $13.5K weighted = **~$41K floor / $130K ceiling, claimed twice**. Realistic Q3 contribution from these two sessions = $41K total, not $82K. WebMCP v0.2 has a different (cleaner) pool ($5/mo Stripe MRR, no overlap). The unweighted-sum-of-probabilities framing remains uncorrected from Jun 14. |
| F2 | Convergence | **3/3** | All 3 sessions name 6+ converging factors; PRD-G locks the Phala-on-both-sides argument; WebMCP locks the 6-unlock Q3-Q4 stack; PRD-W locks the AgentCash-YOPO + regulatory + reflexive-loop convergence. Real synthesis. |
| F3 | Asymmetric "only X" | **2/3** | "Only Sui-native marketplace shipping Venice byte-for-byte E2EE wire format on the same Phala enclave" (PRD-G) is defensible. "First goal-completing agent marketplace where the agent gets smarter after every task and the buyer pays for outcomes" (PRD-W) is not stress-tested against AgentCash YOPO + Manus + Operator + the 8 Seal AI builders identified in PRD-G's own Finding 2 (Tensorblock specifically claims near-identical positioning). **PRD-G admits Tensorblock is a direct cohort competitor; PRD-W ignores AgentCash's existing YOPO product.** Inconsistent skepticism across same-day sessions. |
| F4 | Leader in growing space | **2/3** | All 3 are pre-traction at v0 ship windows (Jul 5 / Jul 30 / Nov 11). Each claims "first-mover" but cohort competitors exist for 2 of 3 (Tensorblock for PRD-G, AgentCash YOPO for PRD-W). The single un-contested first-mover is WebMCP v0.2's `.well-known/webmcp.json` discovery + signature combination. Honest 2/3 across the body. |
| F5 | Anti-establishment authenticity | **3/3** | Solo MIT, Vietnamese builder, three open-source tracks. Same as Jun 14. Authenticity is real; same as four days ago. |
| F6 | Reflexive loop | **2/3** | PRD-G's loop ("more Tier-4 → more regulated buyers") and PRD-W's loop ("each hire makes agent smarter via L4 cross-workflow memory") are designed but unmeasurable until Day-90 of each. WebMCP v0.2's loop ("each adopter increases discovery rate") is similarly hypothetical. **The loop-out (back to revenue) is not yet closed for any of them**, same as Jun 14. |
| F7 | Burden of proof inverted | **1/3** | **Worse than Jun 14 (which scored 2/3).** Net-new product output yesterday: **0 lines of code shipped, 0 buyer DMs sent, 0 partner conversations started, 0 GMV recorded.** All 3 sessions are pure spec. The Jun 14 review explicitly recommended "ship 3 things first" — none of those 3 are flagged as shipped today. F7 *got worse* not better. |
| F8 | Tail optionality | **3/3** | Each session adds 5+ optional execution paths. Aggregate optionality across 3 sessions: ~20+ branches. Real. |
| F9 | Structural forcing | **3/3** | Sprint Jun 22 PRD-G + Jul 1 PRD-W + Jul 30 ship + Aug 30 arb-loop + Sep 7 v0.26 + Sep 28 v0.27 + Sep 30 web3-webmcp v0.1 + Nov 11 WebMCP v0.2 — calendar-locked. **But this is also the problem** (see §3 Gap 2): too many forcing dates create cross-sprint conflicts. |
| F10 | Convenience moat | **1/3** | **Worse than Jun 14 (2/3).** Pham now has 30 new markdown files (~6,989 lines) on top of the 5 overlapping 30-day plans Jun 14 already flagged. **The integrated master calendar Jun 14 explicitly recommended (§4) was not built**. Actually, the *opposite* happened — 3 more 14-30 day sprints were defined without first reconciling the existing 5. F10 regressed materially. |
| F11 | Composability | **3/3** | The 3 sessions compose well as a *narrative* (privacy tier → workflow primitive → honesty layer all on the same Sui-Phala-Walrus stack). PRD-G explicitly notes "PRD-G ships before PRD-W (Jul 5)... PRD-W workflow steps inherit the agent's tier choice from PRD-G". Cross-references intact. Real composability — but composability of *plans*, not products. |
| F12 | Contrarian-defensible | **2/3** | Tensorblock direct-competitor finding in PRD-G is honest contrarian work. AgentCash YOPO competitor in PRD-W is acknowledged in pre-mortem T4 (20% probability) but the PRD-W locked sentence still claims "first goal-completing agent marketplace" without addressing AgentCash's YOPO product. **Same confirmation-bias-skewed contrarian-claim pattern as Jun 14.** |
| F13 | Low-float / scarcity | n/a | – |
| F14 | Rebalancing / mean reversion | **2/3** | All 3 sessions have pre-mortems with floor scenarios named (PRD-G 39/45 floor, PRD-W 39/45 floor, WebMCP v0.2 38/45 floor). Better than Jun 14 (which didn't name floors clearly). But all 3 floor probabilities collapse to 25-35%, suggesting the floor isn't actually likely — same optimism-skew Jun 14 flagged. |
| F15 | Reflexive momentum | **3/3** | Three sessions in 1 day continues the "ships at velocity" narrative. The body of work compounds with the 21-topic workspace. Real momentum. **But momentum of writing, not momentum of shipping** — same Jun 14 caveat. |

**Aggregate body-of-work score: 32/45** (vs Jun 14's body-of-work score of 34/45).

**Yesterday's body of work scored *lower* than Jun 13's body of work**, despite 27% higher volume. The reason: F7 burden-of-proof regressed (1/3 vs 2/3 — net-zero shipping signals 4 days into a 30-day execution cycle that should have started Jun 14) and F10 convenience-moat regressed (1/3 vs 2/3 — 3 new sprints added without reconciling Jun 14's already-flagged 5-overlap problem).

The 11-12 point gap from yesterday's per-doc scores (43-44/45) to today's body-of-work score (32/45) is **larger than the Jun 14 gap (39-44 → 34, a 5-10 point delta)**. The score-inflation problem is *worsening*, not improving, despite the Jun 14 review naming it explicitly.

---

## 3. The top 5 structural gaps in yesterday's body of work

### Gap 1 — Pipeline double-counted: PRD-G and PRD-W cite the SAME $130K pool

Direct file evidence:

```
research/sui/2026-06-17-sui-ecosystem-and-sui-memory-upgrade/07-locked-design-and-30-day-plan.md, line 204:
| Total cash + in-kind ceiling (1 pilot signed) | | | ~$130K |

research/sui/2026-06-17-workflow-v1-goal-completing-upgrade/03-prd-master.md, line 221:
| Total cash + in-kind ceiling (1 pilot signed) | | | ~$130K + 1 enterprise MRR |
```

Both pipelines comprise **the identical 5 line items**:

| Item | PRD-G | PRD-W | Same source? |
|---|---|---|---|
| Sui Foundation grant | $50K @ 40% = $20K | $50K @ 40% = $20K | **Yes — 1 grant pool** |
| Mysten Labs Walrus co-marketing | in-kind | in-kind | **Yes — 1 team** |
| Phala Confidential AI Cloud Showcase | $15K @ 35% = $5.25K | $15K @ 35% = $5.25K | **Yes — 1 showcase slot** |
| EU regulated-industry pilot | $90K @ 15% = $13.5K | $90K @ 15% = $13.5K | **Yes — 1 enterprise pilot** |
| Substack ad sponsor | $5K @ 50% = $2.5K | $5K @ 50% = $2.5K | **Yes — 1 Substack** |
| **Total weighted floor** | **~$41.25K** | **~$41.25K** | |

**The realistic Q3 contribution from PRD-G + PRD-W combined is $41K, not $82K.** Sui Foundation will award one grant to sui-memory, not two parallel ones. Phala has one Showcase slot per quarter. There is one EU pilot (or zero — the 15% probability stays the same whether you pitch privacy + workflow as one product or two).

PRD-W's pipeline table (line 221, file 03-prd-master.md) explicitly says *"Mirrors the PRD-G pipeline structure but slightly larger upside because workflow primitives unlock B2B compliance-tooling pitches that single-call inference doesn't."* — which acknowledges the overlap but still presents the figures as additive.

**Action**: PRD-W's pipeline table needs a new last row: *"Net-new pipeline contribution beyond PRD-G: ~$5-10K weighted (PRD-W extends but does not duplicate the PRD-G pitch)."* This applies before any future stacking session.

---

### Gap 2 — Sprint stacking creates 2 windows >10h/day Pham can't actually run

The Jun 13 baseline already had ~321h / 30d = 10.7h/day. Yesterday added:

| Sprint | Window | Hours | Days | h/day |
|---|---|---|---|---|
| **PRD-G** | Jun 22 — Jul 5 | 88h | 14 | 6.3 |
| **PRD-W** | Jul 1 — Jul 30 | 134h | 30 | 4.5 |
| **arb-loop heavy v0.1** (existing) | Aug 1 — Aug 30 | 196h | 30 | 6.5 |
| **n-payment v0.26 MPT** (existing) | Sep 1 — Sep 7 | ~32h | 7 | 4.6 |
| **mcp-generator skill** (existing) | Sep 8 — Sep 15 | 56h | 8 | 7.0 |
| **web3-webmcp v0.1** (existing) | Sep 16 — Sep 30 | 52h | 14 | 3.7 |
| **n-payment v0.27 OWS** (existing) | Sep 22 — Sep 28 | 52h | 7 | 7.4 |
| **WebMCP v0.2** (yesterday-added) | Oct 14 — Nov 11 | 58h | 28 | 2.1 |
| **Plus**: APAC ambassador + XRPL APAC + Initia/GOAT/XRPL/Flare daily prompts + bd-team agent-OS + Substack cadence | rolling | ~40h/mo | – | ~1.3 |

**Two specific overlap windows have >10h/day commitments**:

- **Jul 1-5** (PRD-G last 5 days × PRD-W first 5 days): 6.3 + 4.5 = **10.8h/day for 5 days**. PRD-G claims "5-day overlap; PRD-G frontend independent of W2 backend" — true at the file level, but Pham can't context-switch between two sprints sustainably at 10.8h/day for 5 days while also running daily prompts.
- **Sep 22-30** (web3-webmcp v0.1 final 9 days × n-payment v0.27 full 7 days): 3.7 + 7.4 = **11.1h/day for 7 days, 3.7h/day for 2 more days**. Both ship Sep 28-30 simultaneously. No buffer.

**Aggregate Jun 22 — Nov 11 (143 days) committed hours**: 88+134+196+32+56+52+52+58 = **668h** of named-sprint engineering.
**Plus daily-prompt + Substack + bd-team rolling**: ~190h over 143 days.
**Total commitment**: ~858h / 143d = **~6.0h/day average — sustainable in average, but two specific windows above kill it.**

The Jun 14 review's recommended "integrated master calendar" was supposed to surface this. **It was not built.** Yesterday added the 2 new sprints (PRD-G, PRD-W, WebMCP v0.2) on top of the existing 5 without reconciling.

**Action**: build the integrated master calendar **today** before any new sprint is defined. Move PRD-G to Jun 22-Jul 6 (1 extra day) so the overlap with PRD-W is only 4 days. Move n-payment v0.27 to Oct 1-7 (after web3-webmcp v0.1 ships Sep 30 + 1 day buffer). These 2 calendar moves cost zero scope and remove both overlap windows.

---

### Gap 3 — Score-inflation got *worse* not better — bar moved from 38/45 to 43/45

Jun 14 review explicitly named: *"No doc scored 30/45 or below. Even the most honest of yesterday's docs (the GTM-readiness review with 15 missing points) still landed at 39/45 with the caveat that 30-day fixes close the gap to 43. Calibrated reviewers produce some below-30 work. Mine didn't. That's a signal of confirmation bias."*

Yesterday's 3 sessions:

| Session | TLDR-claimed | README claim | Pre-mortem floor | Honest body-of-work |
|---|---|---|---|---|
| PRD-G | 44/45 | 44/45 | 39/45 | ~36/45 |
| PRD-W | 44/45 (combined; pessimistic 39, realistic 42-43, optimistic 45) | 42-44/45 | 39/45 | ~37/45 |
| WebMCP v0.2 | 43/45 (self-corrected from 44 in pre-mortem) | 43/45 | 38/45 | ~36/45 |

**The floor moved from 38/45 (Jun 14 baseline) to 43/45 (Jun 17 floor).** Confirmation bias is *worse*, not better, despite naming it 4 days ago.

The honest-body-of-work scores (~36/45 for each session) are 7-8 points below the per-doc scores. That's **bigger than the Jun 14 gap of 5-10 points**, indicating the per-doc scoring became more aspirational, not less.

**The pre-mortem floor convention was added (good)** — every session named a 38-39/45 floor. **But the floor probabilities collapse to 25-35%**, meaning the realistic-case is presented as 90%+ likely. That's mathematically unrealistic — three sessions in a row at "90%+ realistic" should produce some below-realistic outcomes within 90 days.

**Action**: future PRDs must include a **"calibration anchor"** — a 1-line citation of a comparable solo-Vietnamese-builder Gstack 44/45 prediction from the past 90 days *that actually shipped to its claimed Day-90 KPI*. If the answer is "none yet" (true today), drop the realistic-case score by 4 points across the board.

---

### Gap 4 — The Jun 14 recommendations were not implemented

The Jun 14 review prescribed **6 corrective actions** for the next 30 days. Status check 4 days later:

| Jun 14 recommendation | Status today | Impact |
|---|---|---|
| 1. Build integrated master calendar reducing 321h → 68h | **Not built** | New sprints stacked without reconciliation (Gap 2) |
| 2. Day-7 / 14 / 21 / 30 kill criteria added to plans | **Not added** to PRD-G or PRD-W or WebMCP v0.2 | All 3 new plans are "execute through Day 30 regardless of signal" |
| 3. Ship arb-mem mainnet flip in Days 1-3 | **Unknown — no ship signal in workspace** | F7 burden-of-proof at 1/3 |
| 4. Ship Python SDK v0.1 in Days 4-7 | **Unknown — no ship signal in workspace** | seller-acquisition gap remains open |
| 5. README + Twitter bio rewrite to AI-native framing in Days 8-10 | **Unknown — no ship signal** | distribution-channel gap remains open |
| 6. Drop 5-lighthouse-agent buildout to Days 31-60 | **No active 5-agent buildout = passively achieved** | OK by default |

Of 6 recommendations, **0 are confirmed implemented** in the bd-team workspace; 1 is passively-achieved by inaction. The Jun 14 review document still exists at `2026-06-14-gstack-review-of-yesterday.md` but its prescriptions weren't picked up.

**This is a process failure**: the review identifies issues, the issues persist, the next session adds new issues on top. **The review needs an explicit ship-day kickoff** — Day-1-of-next-sprint must include "implement Jun 14 §5 recommendations" as item 0 of the sprint.

**Action**: today (Jun 18) is the right kickoff day. Pick 1 of 3 ship-first moves; do it before any further PRD work. Suggested: write the integrated master calendar (item 1 of Jun 14) — ~1h, biggest leverage, unblocks all decision-making downstream.

---

### Gap 5 — 3 sessions in 1 day = lower per-line quality control

Volume check: 6,989 lines / day = ~875 lines/hour at 8h focused day, or **~2.2 minutes per line including writing, review, cross-linking, and final smoke**. At that pace, line-counting errors creep in (PRD-G TLDR claimed 1,509 lines, actual 1,432; PRD-W README claimed 3,493, actual 3,846). Both are within ±10% but in opposite directions — neither is `wc -l`-anchored.

This is a leading indicator. When per-line review velocity exceeds 2 minutes/line, **factual claims start drifting**. Examples I caught spot-checking:

- PRD-G claims "Seal is on Mainnet with 14 named builders, 8 of them AI-vertical" — verifiable. ✓
- PRD-W claims "60% of the goal-completing workflow primitive is already in the codebase" — supported by §1.2 Finding 2 file enumeration. ✓
- PRD-W TLDR claims "Combined Gstack 42-44/45" then later "Pre-mortem at-a-glance ... Combined Gstack 44/45 — workspace top tier" — **internally inconsistent** between two parts of same TLDR. ✗
- WebMCP v0.2 TLDR claims 44/45, pre-mortem claims 43/45 (acknowledged self-correction). ✓ (caught by self-review)

**1 internal inconsistency in PRD-W TLDR is the kind of error that becomes 5-10 inconsistencies if velocity continues to increase.**

**Action**: cap session count at 2/day. The 3rd session yesterday (WebMCP v0.2) had higher per-line quality only because it caught itself (43/45 self-correction in pre-mortem). PRD-W did not catch its own inconsistency. Quality control is a function of velocity; throttle the velocity.

---

## 4. The integrated master calendar — corrected for yesterday's additions

This is the calendar the Jun 14 review recommended (§4) and that yesterday's 3 sessions implicitly required but didn't build. Here it is, accommodating yesterday's commitments at sustainable rate:

### Sprint priority + triage

| Sprint | Hours | Decision | Rationale |
|---|---|---|---|
| **arb-mem GTM (Jun 14 prescribed)** | 88h over Days 1-30 (Jun 18 - Jul 17) | **YES — primary** | F1 cash flow gap closer; not actually started yet |
| **PRD-G "Privacy v1"** (Jun 22 — Jul 5) | 88h | **YES — secondary** | Locked design, 14-day window, Sui Foundation pitch needs it |
| **PRD-W "Workflow v1"** (Jul 1 — Jul 30) | 134h | **PARTIAL — 80h only** | Ship W1 + W2 + W4 (the 3 highest-scoring sub-PRDs at 35-39/45). **Defer W3 + W5 + W6 to Aug** as "Workflow v1.1" — they're enhancements not blockers. |
| **arb-loop heavy v0.1** (Aug 1 — Aug 30) | 196h | **YES — keep** | Mainnet scope; 30 days of dedicated focus |
| **n-payment v0.26 MPT** (Sep 1-7) | 32h | **YES — keep** | XRPL Wave 9 alpha submitted by Aug 25 |
| **mcp-generator** (Sep 8-15) | 56h | **YES — keep** | XRPL Builder Wave 9 reference impl |
| **web3-webmcp v0.1** (Sep 16-30) | 52h | **YES — keep** | Ship-day Sep 30 |
| **n-payment v0.27 OWS** (Sep 22-28) | 52h | **MOVE → Oct 1-7** | Eliminates Sep 22-30 11h/day overlap with web3-webmcp v0.1 |
| **WebMCP v0.2** (Oct 14 — Nov 11, yesterday-added) | 58h | **YES — keep, becomes Oct 8 — Nov 4** | After v0.27 finishes Oct 7 |

### Revised calendar

| Window | Days | Activity | h/day | Cumulative |
|---|---|---|---|---|
| Jun 18-21 (today + 3) | 4 | **Master calendar + arb-mem mainnet flip + Jun 14 ship-first 3** | 6.0 | 24h |
| Jun 22 — Jul 5 | 14 | PRD-G "Privacy v1" sprint | 6.3 | 88h |
| Jul 1-5 | 5 | (overlap with PRD-G; W1 + W4 framing only, ~3h/day) | +3.0 | +15h |
| Jul 6 — Jul 30 | 25 | PRD-W "Workflow v1" sprint (W1 + W2 + W4 only) | 5.0 | 125h |
| Aug 1 — Aug 30 | 30 | arb-loop heavy v0.1 | 6.5 | 196h |
| Aug 31 — Sep 7 | 8 | n-payment v0.26 MPT (paid Wave 9 alpha by Aug 25 prep) | 4.0 | 32h |
| Sep 8 — Sep 15 | 8 | mcp-generator | 7.0 | 56h |
| Sep 16 — Sep 30 | 14 | web3-webmcp v0.1 | 3.7 | 52h |
| **Oct 1 — Oct 7** | **7** | **n-payment v0.27 OWS (moved from Sep 22)** | **7.4** | **52h** |
| Oct 8 — Nov 4 | 28 | WebMCP v0.2 (moved from Oct 14) | 2.1 | 58h |
| Plus rolling | – | Daily prompts + Substack + bd-team + DM cadence | ~1.3 | ~190h |

**Total Jun 18 — Nov 11 (146 days)**: 888h / 146 days = **6.1h/day average**, **no day above 8.0h**, no two-window overlaps above 9.5h/day.

### Day-7 / 14 / 21 / 30 kill criteria (per Jun 14 §4)

For each major sprint (PRD-G, PRD-W trimmed to W1+W2+W4):

- **Day 7**: ≥1 sub-PRD complete on staging. If 0 → escalate (technical block); pause to debug rather than push through.
- **Day 14**: ≥2 of 3 sub-PRDs functional. If 0 first commercial conversation initiated → demand-side gap is real; pivot 4h/day to buyer interviews.
- **Day 21**: 1 partner DM response. If 0 → DMs need rewrite; pause sprint, get warm intro instead.
- **Day 30**: ≥1 KPI from Day-30 list met. If 0 → don't ship the Substack post; instead ship a "we tried, here's what we learned" retrospective.

---

## 5. The recommendation — 3 things to ship first, 2 things to drop

### Ship first (Days 1-7, Jun 18-25)

1. **Integrated master calendar** (1h, ~now) — write to `bd-team/_brain/cadence/integrated-q3-q4-calendar.md`. Single source of truth for all sprint conflicts. **Do this before any further PRD work.**
2. **arb-mem mainnet flip + Twitter/README rewrite** (Jun 14 prescribed item 1 + 5; ~14h over Days 1-3) — close F1 cash flow gap; close F7 burden-of-proof gap; close F10 convenience-moat gap. Three-frame upgrade in one ship.
3. **PRD-W trim from 6 sub-PRDs to 3** (W1+W2+W4 only; defer W3+W5+W6 to v1.1) — saves ~50h of Jul work; resolves Jul 1-5 overlap with PRD-G.

### Drop / defer

1. **PRD-W's W3 (Stratified Memory L1-L5) + W5 (Checkpoint UI) + W6 (Seller Namespace Delegate Keys)** — defer to "Workflow v1.1" (Aug 15 — Sep 5, 60h). **Reason**: W3's "agent gets smarter on second hire" claim needs Day-90 measurement to validate before scaling — ship W1+W2+W4 first, gather second-hire data Days 30-60, then decide if W3 is needed Day 60 forward. W5/W6 are UI + crypto-key polish; not blocking. Saves ~50h of Jul work and avoids the "feature complete but unshipped" pattern from Jun 14.
2. **PRD-W + PRD-G partner pitch consolidation** — instead of pitching Sui Foundation grant separately for "AI vertical reference impl" (PRD-G) and "workflow primitive reference impl" (PRD-W), pitch ONE combined "sui-memory: privacy-first goal-completing agent marketplace." Saves Pham 1 grant-application cycle; reflects the actual single product. Same logic for Phala Showcase, Mysten Walrus co-marketing, EU pilot. **Net pipeline still ~$41K floor / $130K ceiling, but reflected as one pool not two.**

### Honest single-sentence summary of yesterday's work

> *"Yesterday produced 6,989 lines across 3 PRD packages (Privacy v1 + Workflow v1 + WebMCP-Honesty v0.2) that scored 43-44/45 individually but 32/45 as a body-of-work — 2 points lower than Jun 13's 34/45 — because the same 5 problems Jun 14 named are still uncorrected (no integrated calendar; pipeline math optimism-skewed; demand-side absent; confirmation bias floor moved from 38 to 43; no kill criteria) and 2 new problems were introduced (PRD-G + PRD-W double-count $130K pool; PRD-W's TLDR is internally inconsistent on 42-44 vs 44 framing); the corrective integrated calendar this review proposes keeps all 3 sessions' core spec but trims PRD-W from 6 sub-PRDs to 3 (W1+W2+W4 only, deferring W3+W5+W6 to a v1.1 sprint Aug 15-Sep 5), moves n-payment v0.27 from Sep 22 to Oct 1 to eliminate the 11h/day Sep overlap window, and inserts a Day-1 master-calendar build (~1h) before any further PRD work — total 888h committed Jun 18 — Nov 11 = 6.1h/day average with no day above 8.0h, achievable for solo Pham; F7 burden-of-proof gap can only close by shipping arb-mem mainnet flip in Days 1-3 (the Jun 14 ask that didn't happen)."*

---

## 6. What this review fixed that yesterday missed

| Fix | Where it lives |
|---|---|
| Honest aggregate Gstack score (32/45) reframing yesterday's per-doc scores (43-44/45) as research-deeper / execution-still-light | §2 |
| 5 structural gaps named (pipeline double-count, sprint stacking, score-inflation worse, Jun 14 recs not implemented, 3-session/day quality drop) | §3 |
| Integrated master calendar reconciling 8 sprint windows Jun 22 - Nov 11 | §4 |
| 3 ship-first moves (master calendar + mainnet flip + PRD-W trim to 3 sub-PRDs) | §5 |
| 2 explicit drops (W3+W5+W6 deferred to v1.1; combined Sui Foundation grant pitch) | §5 |
| 4 kill criteria gates (Days 7/14/21/30) restated for the 2 new sprints | §4 |
| Spot-checked factual error in PRD-W TLDR (42-44 vs 44 inconsistency) | §3 Gap 5 |

This single review file is more *executable* than yesterday's 6,989 lines. Same convenience-moat correction logic as Jun 14.

---

## 7. The pattern across Jun 14 → Jun 18 (4-day delta)

| Metric | Jun 14 review | Jun 18 review | Δ |
|---|---|---|---|
| Volume reviewed | 5,500 lines / 7 docs | 6,989 lines / 30 docs | +27% |
| Body-of-work Gstack | 34/45 | 32/45 | -2 |
| Per-doc score floor | 38/45 | 43/45 | +5 (worse) |
| F7 burden-of-proof | 2/3 | 1/3 | -1 (worse) |
| F10 convenience moat | 2/3 | 1/3 | -1 (worse) |
| Jun 14 recs implemented | n/a | 0/6 | – |
| Sprint hours newly committed | 321h | +222h yesterday → 543h cumulative | +69% |
| New 30-day plans defined | 5 | +3 yesterday → 8 cumulative | +60% |

**The trajectory is wrong.** Each meta-review correctly identifies the issue; the next 4-day cycle adds the issue's symptoms anyway. The work is getting better at *naming* execution-light, not better at *being* execution-heavy.

The Gstack 15-frame would call this **F8 reflexive-momentum** running in the wrong direction — momentum of writing reinforcing the writing-not-shipping pattern. The fix is structural, not exhortatory: shorten the writing budget per cycle until the shipping budget exceeds it.

**Concrete proposal**: Jun 18 — Jun 25 = **NO new PRD packages**. Only ship-first work. Day-7 review on Jun 25: did arb-mem mainnet flip + Twitter rewrite + Python SDK + master calendar all ship? If yes, then resume PRD work; if no, extend ship-only window 7 more days.

---

## 8. Cross-references

- Yesterday's 3 deliverables (the subjects of this review):
  - `research/sui/2026-06-17-sui-ecosystem-and-sui-memory-upgrade/` (9 files, 1,432 lines)
  - `research/sui/2026-06-17-workflow-v1-goal-completing-upgrade/` (14 files, 3,846 lines)
  - `research/cross-product/2026-06-17-webmcp-honest-web-for-agents/` (9 files, 1,711 lines)
- Prior meta-review (the calibration baseline + recommendations not yet implemented):
  - `research/cross-product/2026-06-14-gstack-review-of-yesterday.md`
- Live source code (where shipping evidence would appear):
  - `/Users/phamdat/privacy/arb-mem/` (Arbitrum-side; mainnet flip target)
  - `/Users/phamdat/privacy/sui-memory/` (Sui-side; PRD-G and PRD-W targets)
  - `/Users/phamdat/payment/n-payment/src/` (v0.26 + v0.27 + agent/mcp-server.ts)
  - `/Users/phamdat/biz-team/bd-team/_brain/cadence/` (where the master calendar belongs but doesn't exist yet)

End of meta-review.
