# 07 — Pre-mortem (Tigers / Paper Tigers / Elephants)

> Stress-test the 30-day plan from `06-30-day-action-list.md`. **5 Tigers** (real problems), **5 Paper Tigers** (overblown concerns), **5 Elephants** (unspoken worries). Per the `pre-mortem` skill convention.

## 5 TIGERS — real problems we must mitigate

### T1 — sqrDAO is private + invite-only; cold DM may go nowhere (probability: 35 %)

**Risk**: [contact removed] might ignore a cold DM. sqrDAO's private membership is gated by in-person vetting at events — Twitter DM is a weak channel. Without warm intro, Anchor A could stall at "DM read but no reply".

**Mitigation**:

1. Attend sqrDAO meetup in person (Day 8-14 budget) regardless of DM response
2. Use Kevin (SuperteamVN ↔ sqrDAO bridge) as warm-intro path if direct DM fails
3. [contact removed] (Team1VN) is a W3BS speaker — secondary warm-intro if Kevin path slow
4. Don't lead with "I want to join" — lead with "I'd like to demo n-payment SDK for sqrDAO podcast / sqrBUIDL Solana season"
5. **Floor**: even without sqrDAO membership, sqrBUIDL application is open to non-members — Anchor A still ships at lower-tier success

**If realized**: Anchor A score drops to ~50 % completion; pivot to sqrBUIDL submission only.

### T2 — Risein partner-with-us has no published response SLA (probability: 40 %)

**Risk**: Risein partner application could sit for weeks without response. Tugce / curriculum team cadence unknown; competing with 25+ ecosystem partners for slots.

**Mitigation**:

1. Apply Day 2 (early) to maximize follow-up window
2. Use 2026-06-02 prior session's Risein knowledge (Stellar UniTour Vietnam team is the local contact) — DM Risein team via Twitter / X handle `@riseinweb3`
3. Offer to **co-fund a UniTour stop** ($2K-$5K co-sponsor) as concrete value — moves us above other partner applications
4. **Floor**: even if Risein never responds, the course outline v1 we draft becomes a standalone curriculum we publish on Substack / GitHub

**If realized**: Anchor C course launches via our own Substack instead of Risein — slower funnel but still ships.

### T3 — APAC DAO XRPL Tour 2.0 conflicts with Ripple's distributed funding shift (probability: 25 %)

**Risk**: Ripple's June 2026 announcement said 2026 marks a shift toward "distributed funding model where independent organizations, regional hubs, venture partners, and community-led initiatives play a larger role." Could mean Ripple wants APAC DAO to drive its own tour without our co-host involvement, or with a higher-status co-host (XRPL Commons / Tenity directly).

**Mitigation**:

1. Frame our role as **technical co-host** (n-payment + xrpl-builder demos) not **convening partner** — APAC DAO + [contact removed] stay primary
2. Anchor pitch on **the gap**: nobody has run an XRPL APAC tour anchored on agentic payment / x402 / MPT in Vietnamese language. We fill that vertical.
3. Cross-link to XRPL Commons (xrpl-commons.org) early — get them in the loop as a courtesy (not a request)
4. **Floor**: if APAC DAO declines co-host, we shift to a single-city demo workshop in HCMC during Q4 2026 — much smaller but still ships

**If realized**: Anchor B becomes single-city HCMC workshop instead of 4-city tour. ~25 % of the original value but recoverable.

### T4 — Pham calendar overflow — APAC outreach displaces v0.26 / v0.27 ship windows (probability: 30 %)

**Risk**: 26 hours over 30 days is a real budget. If sqrDAO meetup attendance + Risein curriculum drafting + Substack writing all hit the same week, n-payment v0.26 (Sep 7) or v0.27 (Sep 28) sprint slips. Sprint slip = trust signal damage in core community.

**Mitigation**:

1. **Fixed-cap 1 hour/day** budget for APAC work — no exception, even if a single move would benefit from 4 hours
2. Substack drafts in 90-min blocks; sqrDAO meetups bundle with HCMC commute / errands
3. **Operator-mode chain**: every DM goes through the AI-native pipeline (Substack-drafter agent + lead-DM-replier from 2026-06-09 plan) — saves ~30-50 % of writing time
4. **Floor**: if sprint slips by 1 week, ship dates push to Sep 14 + Oct 5 — minor and survivable

**If realized**: 1-week ship slip on either v0.26 or v0.27, not both. Acceptable.

### T5 — Vietnamese translation pipeline (Substack #14-16 + Anchor B + Anchor C) requires 6-8h/week extra (probability: 50 %)

**Risk**: Translation work compounds — every Substack post is ~1,500 words English, ~1,800 words Vietnamese, plus terminology consistency check. If we self-translate, that's 1-2 extra hours per post = 6-8 hours over 30 days for 3 Substacks.

**Mitigation**:

1. Use AI translation pipeline (Claude or DeepL Pro) for first pass + human-edit second pass — cuts time to ~30 min per post
2. Build a **terminology dictionary** for n-payment / agentic / x402 / multichain Vietnamese terms (one-time ~2 hours; saves time on every future post)
3. Recruit a Vietnamese-language partner (any sqrDAO member who podcasts in Vietnamese is a candidate) for review
4. **Floor**: if translation quality is concerning, publish English-only and skip Vietnamese for these 3 — the 12-week pipeline already has its own Vietnamese cadence

**If realized**: Substack #14-16 are English-only; Anchor C Vietnamese tutorial pipeline progresses independently. Acceptable trade-off.

---

## 5 PAPER TIGERS — overblown concerns

### P1 — "Vietnamese builder graph already saturated; we're too late"

**Why this is paper**: 36 npm releases × 27 chains = no other Vietnamese builder ships at this velocity. The graph is *active* but not *saturated*. New builders join sqrDAO / APAC DAO every month. Anchor positions are still up for grabs in the agentic-payment vertical because nobody owns it yet.

### P2 — "sqrDAO membership is impossible without Vietnamese-only Telegram presence"

**Why this is paper**: sqrDAO website is in English; Twitter is in English; W3BS is bilingual. The network is bilingual. Vietnamese helps but is not a hard gate. Pham is already a fluent speaker — no friction.

### P3 — "Network School / Network State is not a serious builder community for crypto-native work"

**Why this is paper**: Solana Network State 5-week Build Station is co-located with the Colosseum Hackathon — that's the most serious Solana builder gathering on Earth. NS hosts Superteam Ignition Season 3 winners. Base Builder Loft Malaysia is geographically adjacent. The campus is serious; only the marketing reads pop-philosophy.

### P4 — "The 13-surface map is so big we'll diffuse our energy"

**Why this is paper**: we explicitly pick **4 priority surfaces** + 5 ride-alongs. The other 4-5 surfaces get monitor-only treatment. The plan is bounded.

### P5 — "If we engage all 4 communities at once, they'll see us as not committed to any one"

**Why this is paper**: the personnel graph proves the opposite. Kevin is dual SuperteamVN + sqrDAO Chad. [contact removed] speaks at W3BS while running Team1VN. [contact removed] runs APAC DAO + 8SIAN + XRPL SEA simultaneously. **Multi-community engagement is the norm, not the exception**, in the Vietnamese builder graph.

---

## 5 ELEPHANTS — unspoken worries

### E1 — Pham's identity confusion with [contact removed] (Viet Builder Hub, XRPL SEA ambassador)

**The unspoken worry**: there's already a "Pham" in the XRPL SEA ambassador graph — [contact removed], founder of Viet Builder Hub, listed as an XRPL SEA ambassador. Could create confusion when our Pham starts engaging XRPL APAC.

**Address it**: lead with **full name (Pham Nim or Pham Dat — whichever is on npm + Substack)** in every DM and email. Differentiate from [contact removed] via product narrative — n-payment SDK + XLS-x402 work is technically distinct from Viet Builder Hub's community-event focus. Likely complementary, not competitive. **Possible upside**: [contact removed] could become a warm intro into XRPL SEA ambassador tier.

### E2 — [contact removed] has explicit ex-VC posture; may filter solo operators

**The unspoken worry**: ex-VCs sometimes carry a bias toward "fundable team" shape vs solo-builder shape. sqrDAO's investment portfolio (Harmonix, Xitadel, Paradise Tycoon, Midas.trade) shows they fund teams — could read solo operator as less serious.

**Address it**: lead with **shipped code velocity** — 36 npm releases, 27 chains, 7 products is a "team output" from a solo operator. Frame Pham as "solo CTO + Pham-as-team via AI-native operator stack" (per 2026-06-07 Dan Martell + 2026-06-09 AI-native upgrade thesis). [contact removed] as ex-VC may actually appreciate the narrative if framed correctly.

### E3 — APAC DAO 2024 XRPL tour was Ripple-funded; 2026 tour might require Ripple buy-in we can't get

**The unspoken worry**: original 4-city tour 2024 was clearly a Ripple-sponsored event (per "Ripple x APAC DAO Builder Meetup" branding). If we propose Tour 2.0 without Ripple sponsorship, it might not have the same legitimacy / budget.

**Address it**: position Tour 2.0 as a **Wave 9 community-led initiative** — explicitly leverages Ripple's June 2026 distributed funding announcement. We apply for Wave 9 funds *as the community-led initiative*, with APAC DAO as convening partner. Reframes the budget question: $25K-$50K from Wave 9 covers 4 cities at $5-10K each. Self-funding via Wave 9 grant rather than waiting for Ripple sponsorship.

### E4 — n-payment v0.25 just shipped 2 days ago; usage data not yet visible

**The unspoken worry**: when we DM partners with "n-payment SDK ~765 weekly downloads", that's *pre-v0.25 baseline*. v0.25 released Jun 10; npm download trend takes ~2 weeks to stabilize. We don't yet know if v0.25 spikes the trendline.

**Address it**: cite **36 published versions** as the headline (cumulative reach), not "current weekly" (which is volatile). Use *trend* language ("growing weekly downloads, currently ~765") not point-in-time. By Day 30, 2-3 weeks of v0.25 data is available; numbers refresh themselves.

### E5 — 30-day window overlaps with the 2026-06-09 AI-native 30-day rollout

**The unspoken worry**: we already have a 30-day AI-native upgrade plan running (Days 1-7 bd-team brain → Days 8-14 OpenX brain → Days 15-21 n-payment brain → Days 22-30 Kinetic brain). Adding *another* 30-day APAC outreach plan on the same calendar = competing for Pham hours.

**Address it**: the two plans **compound** rather than compete. Every APAC outreach DM should run through the AI-native pipeline (lead-DM-replier agent + Substack-drafter agent). Every meetup notes get capture-crons. Every research session feeds the bd-team brain. Specifically:

- AI-native Day 1-7 (bd-team brain) is *the prerequisite* for APAC outreach Day 1-7 — lead-DM-replier agent makes Anchor A + B DMs faster
- AI-native Day 8-14 (OpenX brain) feeds APAC Anchor B + C — OpenX use cases become Risein course content
- AI-native Day 15-21 (n-payment brain) feeds APAC Anchor C — n-payment skill chains become Risein curriculum unit
- AI-native Day 22-30 (Kinetic brain + Substack #5) overlaps with APAC Substack #14-16 — Kinetic content fills 1 of the 3 slots

**Net**: the two plans are **the same plan, viewed two ways** — the AI-native plan is the "how" (operator stack); the APAC plan is the "what" (where the operator stack points its outputs).

---

## Pre-mortem summary

5 Tigers (mitigated) + 5 Paper Tigers (dismissed) + 5 Elephants (named + addressed) = the 30-day plan ships at expected ~80 % success rate (4 of 5 anchors / ride-alongs reach Day-30 milestone).

**Worst case**: 50 % anchor failure (Anchor A or B stalls; Anchor C ships independently via our own Substack; 2 ride-alongs submitted; 1 Substack published) → still **net positive** because (a) source-code and Substack content drops keep our brand momentum, (b) the cross-product brain federation work is independent of APAC outcomes, (c) sqrBUIDL re-applications and ambassador queues remain open for the next cycle.

**Best case**: 90 % anchor success (sqrDAO meetup + sqrBUIDL submission + APAC DAO tour pitch signed + Risein course outline approved + 3 of 5 ride-alongs submitted + 3 Substacks published) → unlocks Day-60 demo at sqrBUIDL Demo Day + Day-90 Risein course launch + Day-120 W3BS 2027 partner conversation.

Either way, the 30-day window is **non-destructive and additive** — every move builds a relationship or a published artifact that compounds beyond the 30 days.

## Self-review notes (for future-Pham)

If reading this in Q3 2026 retrospective:

- The 4-priority decision (sqrDAO + APAC DAO + Superteam VN + Risein) should have held as the right priorities. If it didn't, the most likely reason is Network State / Solana Network State residency turned out to be the surprise winner — that would be a Q3 lesson worth re-prioritizing for Q4.
- The Anchor A → B → C ordering should have held; Anchor B (XRPL Tour) is the longest-tail (Q4 2026) so it's intentionally last.
- If sqrBUIDL Cohort 3 was Solana season vs Lisk season, that affects which product we lead with. Solana season → Kinetic; Lisk season → arb-loop or n-payment generalist.
- If [contact removed] Team1VN warm intro proved more valuable than expected, factor that into Q3 priorities (Avalanche pipeline gets bigger weight).
- If Network School Solana Build Station Spring 2026 closed, target Spring 2027 application window in Q4 2026 (apply 6 months out).

End of pre-mortem.
