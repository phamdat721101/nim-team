# Partnership proposal — 3 paths + recommended combined path

## Executive summary

**3 paths to work with PolyStation team**:
- **Path A (fast wedge)**: Ship Profiles engine as 4-6 week sponsored sprint
- **Path B (deep composition)**: Position OpenX + HyperMove + n-payment as PolyStation workspace integration layer
- **Path C (RECOMMENDED)**: Combine A+B — Profiles as wedge → deeper partnership Q4 2026

**Recommendation**: **Path C**. Send DM with Path A as concrete opener + Path B implied for follow-up.

## Path A — Build-sprint (fast wedge)

### The offer

"I can ship the Profiles engine end-to-end in 4-6 weeks as sponsored work, with 80% of the primitives already-shipped from my existing stack."

### Deliverables (6 sub-primitives per `03-pham-stack-mapping.md`)

1. Polymarket Data API integration + wallet parsing (~12h)
2. 6-Skill signal computation (~20h)
3. Snapshot distribution + OSRS 1-99 curve (~14h)
4. Card generation surface (Next.js 14; ~28h)
5. MCP tool `polystation_profile_query` (~8h; 8-host installer)
6. Landing page + waitlist backend (~10h)

**Total engineering**: 92-120h across 4-6 weeks

### Sprint gantt (Path A alone)

```
Week 1 (Jul 27 - Aug 2):   Sub-primitive 1 + 2 (API + signals)
Week 2 (Aug 3 - Aug 9):    Sub-primitive 3 + start 4 (distribution + card start)
Week 3 (Aug 10 - Aug 16):  Sub-primitive 4 continues (card finish)
Week 4 (Aug 17 - Aug 23):  Sub-primitive 5 + 6 (MCP + landing)
Week 5 (Aug 24 - Aug 30):  Testing + PolyStation review cycle + polish
Week 6 (Aug 31 - Sep 6):   Launch prep + Substack co-post + waitlist deployment
Week 7 (Sep 7 - Sep 13):   Post-launch monitoring + first-week retro
```

Aligns with:
- **OpenClaw Bootcamp Stage 2 ends Aug 24** (per GOAT v3.6 Rule #10 correction) — Pham's other Q3 activities wind down
- **HyperMove Sprint 1 launches Aug 1** — Pham has capacity for parallel work
- **OpenX PRD-U OAP v2 sprint ends Aug 29** — Pham's OpenX engineering ends before Profiles sprint completes

### Compensation model

**Ask for**:
- **$15-30K cash for 4-6 week sprint** (based on 100h × $150-300/hr)
- **PolyStation credit as "build partner"** in launch materials
- **Substack co-post attribution** (Pham writes launch retro, PolyStation cross-shares)
- **Ownership of Sub-primitive 5 MCP tool** (openx-builder-skill v0.1 template already MIT; polystation_profile_query MCP remains MIT-licensed under Pham's namespace with PolyStation credit)

**Fallback if budget is thin**:
- **Sweat-equity**: build sprint in exchange for advisor equity / RSU / warrant tranche (0.5-1.5% common for early-stage build partner)
- **Deferred payment**: bill 50% at ship + 50% at first-100-users milestone

### Risk analysis for Path A

**Risk A1**: PolyStation doesn't have budget for external partner → convert to Path B directly (no immediate cash but partnership floor)
**Risk A2**: PolyStation internal team wants to build Profiles themselves → Path A collapses; convert to Path B advisory-only
**Risk A3**: Profiles ships but core workspace product delays → wasted momentum on Profiles side
**Risk A4**: Pham time-conflict with Substack #17 (Sun Jul 20) + OpenX PRD-U (Aug 4-29) + HyperMove Sprint 1 (Aug 1) → over-committed

**Mitigation for A4** (dominant risk): Path A sprint window intentionally starts **Jul 27** = 1 week after Substack #17 publishes; OpenX PRD-U continues in parallel (~29h/week Pham cap OK — Path A adds ~15-20h/week, total 44-49h/week within 60h/week cap).

### Path A weighted EV

- Cash: $15-30K × 35% probability of Path A converting = **$5-10K weighted**
- Credit + Substack: $2K equivalent × 60% probability = **$1.2K weighted**
- Reference-customer story for future pitches (non-monetary): high

**Total Path A weighted**: $7-12K + reference-customer credit

## Path B — Deep composition (long-cycle partnership)

### The offer

"Beyond Profiles: OpenX + HyperMove + n-payment + PRD-U OAP v2 + brain-skill are the 5 composition layers PolyStation's workspace product should sit on top of. Let's have a strategic partnership conversation about how PolyStation composes with my stack."

### The 5 integrations (per `03-pham-stack-mapping.md`)

1. **OpenX marketplace** as PolyStation's agent marketplace
2. **HyperMove** as PolyStation's agent-callable dApp integration layer
3. **n-payment SDK** as PolyStation's agentic-payment rail (27 chains × 14 protocols × 5 stablecoin rails)
4. **OpenX PRD-U OAP v2** as PolyStation's sub-agent orchestration + auto-dream memory
5. **brain-skill** as PolyStation's ingest layer for company-context

### Compensation model

**Ask for**:
- **PolyStation as OpenX enterprise customer** ($5-25K/month MRR based on agent-hire volume; 70/25/5 revenue split standard)
- **PolyStation reference-customer story** for OpenX + HyperMove + n-payment marketing
- **HyperMove Sprint 1 lighthouse demo** = PolyStation workspace calling HyperMove-enabled dApps (co-marketing multiplier)
- **Cross-listing**: PolyStation-authored agents automatically listed on OpenX + AgentCash + BlockRun + Toku via n-payment v0.30 marketplace federator
- **Long-term**: PolyStation includes OpenX/HyperMove/n-payment in their enterprise workspace bundle (revenue-share on downstream deals)

### Timing

- **Q3 2026 (Jul-Sep)**: Path A sprint conversation + relationship-building
- **Q4 2026 (Oct-Dec)**: Path B strategic partnership formalized after Profiles ship
- **2027 (H1)**: Deep integration with core workspace product launch

### Path B weighted EV

- OpenX enterprise customer: $10K/month × 12 months × 15% probability of Path B converting = **$18K weighted annual**
- HyperMove enterprise integration: $3K/month × 12 months × 20% probability = **$7.2K weighted annual**
- n-payment SDK enterprise support: $2K/month × 12 months × 20% probability = **$4.8K weighted annual**
- **Total Path B weighted annual**: **$30K weighted MRR annualized** = potential $250K MRR peak if PolyStation grows to 1000+ enterprise seats

## Path C — Combined (RECOMMENDED)

### Why Path C

- Path A alone risks being "one-off engagement" not "strategic partnership"
- Path B alone risks being "slow-cycle conversation with no immediate momentum"
- Path C uses Path A as the wedge for Path B, with warm-relationship momentum on Path A converting to Path B trust

### Sequencing

**Phase 1 (Weeks 1-2, Jul 10-24)**: **Response + call + scope**
- DM sent Thu Jul 10 or Fri Jul 11 (approval-required)
- 30-min call scheduled Mon Jul 13 or Tue Jul 14
- Scope agreement + soft LOI or verbal commitment
- Optional: introduction to Pham's Vietnamese DevRel network (sqrDAO + APAC DAO + Superteam VN + Risein 400K devs)

**Phase 2 (Weeks 3-8, Jul 27 - Aug 30)**: **Path A sprint ship**
- Profiles engine 6-sub-primitive build sprint
- Weekly demo check-ins with PolyStation team
- Substack co-post draft in parallel

**Phase 3 (Weeks 9-10, Aug 31 - Sep 13)**: **Path A ship + Path B kickoff**
- Profiles engine launches at `profiles.polystation.[tld]`
- Substack co-post publishes (Pham writes; PolyStation cross-shares)
- Path B strategic partnership conversation formally begins
- OpenX + HyperMove + n-payment integration proposals shared

**Phase 4 (Weeks 11-16, Sep 14 - Oct 25)**: **Path B integration ramp**
- OpenX enterprise customer LOI drafted
- HyperMove Sprint 1 lighthouse demo integrates PolyStation workflow
- n-payment SDK bundled with PolyStation enterprise pricing tier

**Phase 5 (Week 17+, Oct 26+)**: **Path B production**
- PolyStation Q4 2026 workspace core product launch
- OpenX + HyperMove + n-payment featured in launch materials
- Cross-workspace narrative day (coordinated Substack posts)

### Path C sprint gantt

```
Jul 10-11:  DM send (approval-required)
Jul 13-14:  30-min call + scope agreement
Jul 15-19:  Sprint kickoff prep + LOI + first sub-primitive spec review
Jul 20-26:  Substack #17 XRPL publish window (parallel)
Jul 27:     Path A sprint start (Sub-primitive 1)
Aug 1:      HyperMove Sprint 1 launches (parallel)
Aug 4-29:   OpenX PRD-U OAP v2 sprint (parallel; 29h/week)
Aug 24:     OpenClaw Bootcamp Stage 2 ends (parallel; time frees)
Aug 30:     Path A sprint complete (Sub-primitive 6 shipped)
Sep 6-13:   Profiles engine launches
Sep 14-27:  Path B kickoff conversation
Sep 28:     OpenX PRD-U production flip (per prior sprint plans)
Oct 26+:    Path B production integration
```

### Path C compensation model

**Phase 1-2 (cash)**: $15-30K sponsored sprint on Path A (per Path A comp)

**Phase 3-5 (revenue-share + long-term)**: 
- $10-25K/month OpenX enterprise customer MRR from PolyStation
- 5% platform revenue-share on PolyStation-authored agents listed on OpenX
- Warrant tranche 0.5-1.5% common for early build-partner + long-term integration commitment

### Path C weighted EV

- Path A cash: $7-12K weighted (per Path A analysis)
- Path B annual: $30K weighted MRR annualized (per Path B analysis)
- **Combined Path C weighted**: $37-42K weighted Q3-Q4 + reference-customer + potential 0.5-1.5% equity upside

### Path C risk analysis

**Risk C1**: Path A fails to convert (no build sprint agreed) → fallback to Path B advisory-only conversation (still has value but slower)
**Risk C2**: Path A ships but PolyStation core workspace product cancels / stalls → Path B collapses; Pham keeps reference-customer credit only
**Risk C3**: PolyStation doesn't respond to DM → Path C doesn't start; try one follow-up Day 3 + Day 7 + Day 14 per communications.md ladder

**Mitigation for C1**: even if Path A doesn't convert, DM opens the relationship. Path B conversation can start advisory-only.

**Mitigation for C2**: Path A ship gives Pham a portfolio piece regardless of PolyStation outcome. Weighted EV is $7-12K cash upfront; the $30K MRR is delta-upside.

**Mitigation for C3**: DM is approval-required; if no response by Day 14, log as "cold — retry Q4 with new PolyStation-adjacent hook" and move on.

## Decision rule

**Send DM with Path A as concrete opener + Path B implied for follow-up (Path C sequencing).**

- If PolyStation replies with interest in Path A → immediately schedule 30-min call + prepare scope agreement
- If PolyStation replies with interest in Path B only (no build sprint) → convert to advisory role + partnership discussion
- If PolyStation replies with no interest → thank them, wish them luck, log as "cold" in `_brain/sales/lighthouse-pipeline.md`
- If PolyStation doesn't reply by Day 3 → soft nudge with 1 new piece of info (e.g., "Just published Substack #17 XRPL Sun Jul 20 with cross-references to Polymarket data patterns")
- If PolyStation doesn't reply by Day 7 → alternative-path check (email if LinkedIn failed; LinkedIn if email failed)
- If PolyStation doesn't reply by Day 14 → warm-drop; log in pipeline

## Locked one-liner

*"Path C combines Path A (Profiles build sprint 4-6 weeks Aug-Sep, $15-30K cash) with Path B (OpenX + HyperMove + n-payment as PolyStation workspace composition layer, $30K weighted MRR annualized). Combined weighted EV $37-42K Q3-Q4 + reference-customer credit + potential 0.5-1.5% equity upside. DM sent Thu Jul 10 / Fri Jul 11 approval-required per communications.md. If PolyStation replies with Path A interest → schedule call + scope; if Path B only → advisory conversation; if no reply by Day 14 → warm-drop + retry Q4 with new hook."*
