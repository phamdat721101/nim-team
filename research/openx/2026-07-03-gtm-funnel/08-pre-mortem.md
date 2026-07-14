# 08 · Pre-mortem — OpenX GTM Funnel v1.0

**Applied per workspace convention: 5 Tigers (real risks, weighted) + 5 Paper Tigers (dismissable) + 5 Elephants (unaddressed factors).**

## 🐅 5 Tigers (real risks, weighted)

Each Tiger scored: **Probability × Impact = Risk score** (out of 3.0 max per Tiger). Total sums to /15. Ship-it threshold: **< 6/15**.

### T1 — Coinbase AgentKit cohort doesn't migrate to OpenX

**Probability**: 45% · **Impact**: MED (3.0) · **Score**: 1.35

**Description**: AgentKit customers may migrate to OpenAI Agents SDK (Coinbase's recommended path), Vercel AI SDK v6, Mastra, or Coinbase-for-Agents instead of OpenX. The `openx-migrate-agentkit` skill may not be discovered or trusted.

**Mitigation**:
- **Named outbound DMs** to 6 identified AgentKit cohort founders (via GitHub stargazers + Twitter)
- **`openx-migrate-agentkit` one-command tool** — reduces migration cost to <2 minutes
- **Substack #25 (Sep 3) dedicated migration playbook** with 3 real case studies
- **Positioning wedge**: OpenX offers marketplace + monetization + eval-harness on top of framework migration — none of the alternatives do
- **T-150 window** (Aug 15 → Nov 30) gives 3.5 months to capture
- **Fallback**: even if only 5-10 AgentKit migrators land, Vietnamese DevRel + Anthropic Skills Catalog channels can deliver 75-90 developers to hit Day-90 target

### T2 — Vietnamese DevRel channels underdeliver

**Probability**: 30% · **Impact**: MED (2.5) · **Score**: 0.75

**Description**: sqrDAO + APAC DAO + Superteam VN + Risein may not respond to Vietnamese-language content or agent marketplace as expected. Pham is single-point-of-failure for Vietnamese DevRel; if Pham is unavailable, no Vietnamese content ships.

**Mitigation**:
- **4 channels not 1** — even if 2 of 4 rooms respond, still meaningful cohort
- **Non-technical operator persona** (Persona D) as fallback — Vietnamese SMB reach via Coin68/Bigcoin YouTube (independent of DevRel rooms)
- **Bilingual (EN + VN) Substack** — English content still reaches Vietnamese-fluent English-readers via Twitter
- **APAC DAO Builder Tour 2.0 Q4 slot** — physical presence + relationships regardless of async channel performance
- **Fallback**: if Vietnamese DevRel delivers <20 developers Day-90, redirect Pham time to Anthropic Skills Catalog + AgentKit migration channels

### T3 — Substack #24 flagship case study underperforms

**Probability**: 35% · **Impact**: LOW (1.5) · **Score**: 0.53

**Description**: Substack #24 may not reach 1500 views Day-1 target. HN launch may not front-page. Twitter/X threads may underperform.

**Mitigation**:
- **HN launch timed for max visibility** (Wed 8am US Pacific)
- **Bilingual EN + VN parallel publish** — 2x potential audience
- **Cross-promotion via 4 Vietnamese rooms + Twitter/X @ mentions of 6 major handles**
- **Named DMs Aug 27** — 8 DMs each drives 20-100 views if replied to
- **Substack #25-28 series** — content compounds over 5 posts; single-post underperformance doesn't kill funnel
- **Content moat compounds SEO over 90 days** — Day-1 miss is fixable with Day-30 boost

### T4 — Pham calendar overflow

**Probability**: 40% · **Impact**: MED (2.0) · **Score**: 0.80

**Description**: Pham's 60h/week cap is tight when 6 concurrent Q3 sprints all running (n-payment v0.30 + Sakana + Training Pipeline + XRPL daily + Flare daily + Stellar daily + agent-skills upgrade). 180 hours over 90 days for GTM = 2h/day steady-state; feasible but no buffer.

**Mitigation**:
- **2h/day is bounded** — no crunch periods; if week is heavy, defer to next week without breaking cadence
- **Content pre-drafted** — Substack #24 drafted during Training Pipeline W4 (Aug 10-14); Substack #25-28 outlined by Aug 30
- **Substack cross-post automation** — publish once, cross-post via Buffer or similar to Twitter/X + Vietnamese channels
- **Sun mandatory rest** — no exceptions; workspace convention enforced
- **Fallback**: cut Substack cadence from 5 posts to 3 (drop #26 non-tech operator + #27 hospital pilot); still hit 100-dev target via other channels

### T5 — Empty marketplace curse (buyers arrive before seed agents ready)

**Probability**: 25% · **Impact**: MED (2.0) · **Score**: 0.40

**Description**: If GTM launches Aug 20 but Training Pipeline hasn't produced 5+ trained agents by Aug 27, buyers landing on marketplace see empty or thin catalog, bounce, and don't return.

**Mitigation**:
- **Pham-seeded 3 agents Day-1** (en-vi-translator + xrpl-rlusd-balance + n-payment-sdk-helper) — non-empty from Wed Aug 20
- **Substack #24 case study features 5+ agents Aug 27** — Pham publishes 2-3 more before Aug 27 to hit 5-agent showcase
- **Buyer acquisition Phase 3 starts Sep 20** — 30 days of supply seeding first
- **`/marketplace` shows "coming soon" placeholders for expected agents** — reduces bounce
- **Fallback**: if buyer traffic arrives Aug 20 before supply ready, redirect to `/case-study` content only; delay buyer campaign 1 week to Aug 27

## 5 Tigers weighted total: **3.83/15** — well below 6/15 ship-it threshold

## 🐆 5 Paper Tigers (dismissable concerns)

Concerns that sound reasonable but fall apart under scrutiny.

### PT1 — "Zero paid ads is naive; competitors are running $10K/mo Google Ads"

**Concern**: OpenX cannot compete with well-funded competitors' paid ads for developer eyeballs.

**Why paper**: OpenX doesn't need to. **Developer acquisition is content-driven, not ad-driven** (per Anthropic Partner Network Q1 stats: 40 000 firm apps generated by content + community, not ads). Substack + HN + Twitter + Vietnamese DevRel + Anthropic Skills Catalog = 5 organic channels that ad-spending competitors don't own. Paid ads Day-60 is planned if organic saturates; not needed Day-1.

**Evidence**: Toku shipped 1124 agents in 6 months with $0 in paid ads. Anthropic Partner Network is content + community driven.

### PT2 — "5-post Substack cadence is too much for 90 days"

**Concern**: Publishing 5 Substack posts (2 000-2 500 words each) in 90 days is unrealistic for solo Pham.

**Why paper**: Substack #24 is drafted during Training Pipeline W4 (Aug 10-14). #25 recycles migration playbook already documented. #26 uses Vietnamese SMB case study format from Jun 25 hospital vertical proposal. #27 is Cần Thơ hospital pilot (already outlined in Jun 25 proposal). #28 is Day-90 retro (auto-writes from data). **Total drafting time: 20-30 hours over 90 days** — 15% of total GTM budget.

**Evidence**: bd-team ships 4-6 markdown files per session at 200-500 lines each; Substack posts are 30% of that scale. Trivial.

### PT3 — "Vietnamese DevRel is a small niche; won't move the needle"

**Concern**: Vietnam is 4M+ web3 enthusiasts vs global 500M crypto users; too small to hit KPIs.

**Why paper**: Vietnamese DevRel is a **beachhead**, not TAM. The 40 Persona A (Vietnamese web3 developer) target is only 40% of the 100-developer Day-90 goal. The other 60% comes from AgentKit migration + Anthropic Skills partners + non-tech operators + Twitter/HN. Vietnamese is the **fastest, cheapest, highest-conversion channel** — not the only channel. And Vietnamese SMB buyers (Persona F) represent 200 of 500 Day-90 buyer target because Zalo delivery + fiat topup are OpenX-uniquely available.

**Evidence**: Toku.agency doesn't have Vietnamese DevRel and shipped 1124 agents in 6 months. Adding it is upside, not core.

### PT4 — "The Cần Thơ hospital pilot is too niche; enterprise deals take 12+ months"

**Concern**: Landing 1 Vietnamese hospital pilot by Day-90 is unrealistic.

**Why paper**: We're not targeting a signed contract Day-90. **Target is 1 conversation in discovery** (≥ 1 CMIO meeting or LOI). Cần Thơ hospital pilot from Jun 25 vertical proposal has:
- Vietnamese hospital AI Law 134/2025 mandate (Sep 2027 grace period → hospitals must act in 2026-27)
- Cần Thơ warm-net exists (Bệnh viện Đa khoa Trung ương Cần Thơ ~13M Mekong Delta catchment)
- OpenX Health v3 (Jun 25 proposal) already has Vietnamese-language landing + CMIO email template

**Evidence**: Vietnamese hospital procurement is **30-60 days for private hospitals** (per Jun 25 research); enterprise contract by Day-90 is aggressive but discovery conversation by Day-90 is highly achievable.

### PT5 — "Anthropic Skills Catalog partner directory acceptance takes 6+ months"

**Concern**: Anthropic partner directory placement takes 6+ months to earn; we can't count on it Day-90.

**Why paper**: Day-90 target is "featured placement OR partner directory listing OR case study published" — 3 alternative paths. Substack #24 case study alone (Aug 27) achieves the "case study published" leg. Anthropic PR submission takes 2-week review; partner directory placement is Day-60+ upside not Day-30 requirement.

**Evidence**: Anthropic Services Track + Partner Hub launched Q2 2026; onboarded 40 000 firm apps in Q1 = fast-track exists.

## 🐘 5 Elephants (unaddressed factors)

Elephants in the room — real concerns that don't have clean mitigations, but must be named.

### E1 — Pham is single point of failure for everything

**Fact**: All 90 days of GTM depend on Pham availability. If Pham gets sick / burned out / diverted, the plan stops. This is structural workspace risk not unique to GTM.

**Named mitigation**: 60h/week cap enforced. 2h/day GTM steady-state has no crunch periods. Sun mandatory rest.

**Acknowledged risk**: single-person operations always carry this risk. No structural fix short of hiring, which is Q1 2027 candidate.

### E2 — HN launch may not go front page (uncontrollable)

**Fact**: HN visibility depends on user upvote velocity in first 60 minutes; controlled by community, not us.

**Named mitigation**: Wednesday 8am US Pacific timing + optimized title + Show HN etiquette compliance + coordinated Twitter thread same-time to drive early votes.

**Acknowledged risk**: Even with perfect execution, HN algorithm is a lottery. If Aug 27 doesn't front-page, Substack + Twitter + DMs still deliver most of Phase 1 KPIs.

### E3 — Substack SEO takes 60-90 days to compound

**Fact**: Backlinks + Google indexing + Substack SEO all take 60-90 days to show impact. Day-30 organic traffic will be lower than Day-90 organic traffic even with same content.

**Named mitigation**: Cross-post to Reddit + Product Hunt + Hackers.dev + weekly-newsletters (accelerates SEO); acquire backlinks from partner sites early.

**Acknowledged risk**: Day-30 metrics may look worse than Day-90 not because plan is broken but because SEO compounds. Adjust KPI expectations accordingly.

### E4 — Anthropic Skills Catalog acceptance is out of our control

**Fact**: Anthropic Skills Catalog partner directory (Atlassian + Canva + Cloudflare + Figma + Notion + Ramp + Sentry) requires Anthropic partner review; timeline + criteria opaque.

**Named mitigation**: Submit 3 high-quality skills Aug 27 (Pocock-passing); follow up via DM Wed Sep 10; leverage OpenX × Sakana relationship if David Ha responds.

**Acknowledged risk**: Anthropic may take 6+ months to accept, or decline. Day-90 target has 3 alternative paths ("featured OR directory OR case study") to compensate.

### E5 — Enterprise sales require dedicated sales role Pham can't fill

**Fact**: Cần Thơ hospital pilot + US healthcare CMIO conversations require sales conversations Pham doesn't have training for. Vietnamese-language enterprise sales have cultural nuances.

**Named mitigation**:
- Day-90 target is 1 discovery conversation, not signed contract
- Vietnamese-language contract negotiation deferred to Q4 (post-Nov 15)
- OverGuild HCMC founder Pham has could warm-intro hospital contacts
- Cần Thơ CMIO cold-email template already drafted (Jun 25 proposal)

**Acknowledged risk**: If enterprise pilot conversation doesn't close by Day-90, Substack #28 Nov 5 retro shifts focus to Q4 enterprise strategy + potential PT hire.

## Single ship-gate summary

**Sun Nov 15 Day-90 gate**: 5-of-7 criteria must be green:
1. ≥ 100 developers onboarded
2. ≥ 25 completed Training Pipeline
3. ≥ 500 buyers active monthly
4. ≥ $10K MRR
5. ≥ 1 enterprise pilot in discovery
6. ≥ 2 external kit contributions
7. ≥ 1 Anthropic Skills Catalog placement OR Coinbase AgentKit migration case study published

**Decision rule**:
- 5-7 green → GTM v1.0 SUCCESS; expand scope Q4
- 3-4 green → MIXED; v1.1 doubling down on weakest KPI
- ≤ 2 green → FAILURE; retro + pivot

## Aggregate risk verdict

**Weighted Tigers score: 3.83/15** — well below 6/15 ship-it threshold.

Combined with:
- 5 Paper Tigers all dismantled with evidence
- 5 Elephants named + explicit acknowledged risks + mitigations where possible

**Ship decision**: **PROCEED with GTM launch Wed Aug 20**. Day-30 + Day-60 pivot points protect downside.

## Q3-Q4 pipeline impact if things go RIGHT

If Day-90 5-7 KPIs green:
- +$60K weighted EV Q3-Q4 (per session summary)
- Anthropic Skills Catalog featured placement (partner directory)
- Sakana design-partner Fugu Ultra access + reciprocal listing
- 1-2 Coinbase AgentKit migration case studies published
- 1 enterprise pilot conversation in discovery ($25-100K MRR range)
- Substack case study library of 5 posts = compounding SEO for Q1 2027

## Q3-Q4 pipeline impact if things go WRONG

If Day-90 3-4 KPIs green (mixed):
- Q3-Q4 EV realized ~$30K (half of full potential)
- Substack cadence continues into Q1 2027 with adjusted focus
- Deeper focus on 1-2 personas that outperformed
- Consider paid ads Q1 2027 with actual data to optimize

## Locked pre-mortem sentence

*"The GTM Funnel v1.0 carries 5 Tigers (Coinbase AgentKit cohort not migrating + Vietnamese DevRel underdelivering + Substack #24 underperforming + Pham calendar overflow + empty marketplace curse) weighted at 3.83/15 — well below the 6/15 ship-it threshold. Five Paper Tigers (paid ads necessary + Substack cadence too much + Vietnamese too small + Cần Thơ too niche + Anthropic Skills Catalog too slow) all dismissed with evidence. Five Elephants (Pham SPOF + HN uncontrollable + SEO compounds slowly + Anthropic acceptance opaque + enterprise sales dedicated role) all named with named mitigations. Day-30 (Sep 20) + Day-60 (Oct 20) pivot points protect downside. Q3-Q4 pipeline downside if things go wrong: ~$30K weighted EV instead of $60K — still positive contribution. LAUNCH Wed Aug 20."*
