# 05-12-month-plan.md — Jul 2026 → Jul 2027 quarterly plan

**Sprint window**: Mon Jul 6, 2026 → Sat Jul 3, 2027 (52 weeks) with 4 explicit quarterly phases + 3 anchor moves + 12 monthly deliverables.

**Total Pham time**: ~250h over 12 months = ~5h/week average. Layered ATOP existing PRD-U (Aug 4-29, 168h) + PRD-V (Sep 8-19, 65h) + n-payment v0.30 W1-W12 (Jul 1-Sep 21, ~220h) + Outreach Playbook (Aug 4-Nov 1, 50h). Total workspace ~753h over 12 months — well within 60h/wk × 52 = 3120h cap.

**Note**: Q3 2026 also runs concurrent with the 6 Sat Jul 4 sessions shipped today. Some work already began (30-day proof-of-work through Jul 5).

---

## Anchor moves (3 major deliverables spanning full 12 months)

### Anchor A — XLS-x402-on-XRPL specification authorship

**Effort**: ~50h across 12 months
**Timeline**: Q3 2026 draft → Q4 2026 formal author → Q1 2027 vote → Q2 2027 mainnet
**Comparable to**: Tequ's XLS-30d Native AMM (Jun 2022 → Mar 2024)

Q3 (Jul-Sep 2026): 15h — draft v0.1
Q4 (Oct-Dec 2026): 15h — community feedback + revisions + formal author status
Q1 (Jan-Mar 2027): 12h — validator review + amendment vote entered
Q2 (Apr-Jun 2027): 8h — mainnet activation + celebration content + retro

### Anchor B — rippled C++ patch merged

**Effort**: ~30h across Q4 2026 + Q1 2027
**Timeline**: Q3 code-familiarize → Q4 submit PR → Q1 merge
**Comparable to**: Tequ's NFTokenMintOffer (Feb 2025 merged)

Q3: 5h — familiarize with XRPLF/clio codebase
Q4: 15h — patch + tests + submit PR + address review
Q1: 10h — revisions + finalization + merge

### Anchor C — Vietnamese XRPL builder cohort seeding

**Effort**: ~60h across 12 months (5h per tutorial × 12 tutorials + AMA hosting + cohort support)
**Timeline**: Q3 6 tutorials → Q4 6 more (total 12) → Q1 cohort formation → Q2 cohort scale
**Comparable to**: Tequ's Japanese-language XRPL ecosystem ownership

Q3: 30h — 6 tutorials at bi-weekly cadence
Q4: 30h — 6 more tutorials (total 12) + monthly AMA hosting starts
Q1: 20h (of ongoing) — monthly AMA + cohort formation 10+ devs
Q2: 20h (of ongoing) — cohort scale + Vietnamese-language talks at APAC DAO Tour

---

## Q3 2026 (Jul-Sep) — Foundation compounds (~67h)

### Month 1 (Jul 2026) ~20h

**Week 1 — Sun Jul 5 kickoff (Day-0)**:
- Send DM 1 to Joel Mun (@9oelM) via X + Korean Telegram — 30 min
- Send DM 2 to Tequ (@_tequ_) via X — 30 min
- Register `phamnim.dev` DNS + Vercel deployment stubs — 1h
- Draft `x402.phamnim.dev` MVP: 1-page landing + paid-MCP catalog viewer — 4h

**Week 2**:
- Ship `x402.phamnim.dev` MVP — 3h
- Draft `amm-v2.phamnim.dev`: XLS-547 curve simulator — 4h
- Draft XLS-x402-on-XRPL v0.1 outline (spec doc structure) — 3h

**Week 3**:
- Ship `amm-v2.phamnim.dev` MVP — 3h
- Draft `rlusd-calc.phamnim.dev`: multichain trust-line + cost calculator — 3h

**Week 4**:
- Ship `rlusd-calc.phamnim.dev` MVP — 3h
- Post XLS-x402-on-XRPL v0.1 to XRPLF/XRPL-Standards GitHub Discussions — 4h
- **Cluster site complete** — 3 sites live on `*.phamnim.dev`

### Month 2 (Aug 2026) ~15h

- **Vietnamese Tutorial #1** (bi-weekly cadence): *"OpenX seller onboarding on OpenX + XRPL: hướng dẫn cho developer Việt Nam"* — 5h drafting + 1h publish
- **Vietnamese Tutorial #2**: *"Cách sử dụng xrpl-builder MCP (27 tools) cho AI agent"* — 5h drafting + 1h publish
- **Weekly**: sqrDAO Fri all-hands attendance + mention XRPL cluster + XLS-x402 draft — 30 min × 4 = 2h
- **XRPL Apex 2026 NYC early-bird registration** — 30 min + travel prep

### Month 3 (Sep 2026) ~32h

- **Vietnamese Tutorial #3** — 6h
- **Vietnamese Tutorial #4** — 6h
- **XLS-x402 v0.2**: address community feedback, revise + polish — 6h
- **XRPL Grants Wave 9 application prep** (submission Oct-Nov 2026): draft proposal document — 5h
- **HyperMove × GOAT Q3 retro reporting** — 2h
- **Ripple × Tenity Cohort VIII application** (deadline Jan 2027): prep initial draft — 3h
- **XRPL Apex NYC ticket confirmed** — 30 min
- **Sub-agent orchestration + auto-dream via PRD-U shipping** (dogfood n-payment SDK on OpenX Sep 3 flip): Pham runs n-payment SDK as reference user, generates X + LinkedIn engagement content — 3h
- **Weekly**: sqrDAO Fri × 4 = 2h

**Q3 total: ~67h · Q3 deliverables**: 3 utility sites + 4 Vietnamese tutorials + XLS-x402 v0.1+v0.2 + XRPL Apex registered + 2 grant/accelerator prep

---

## Q4 2026 (Oct-Dec) — Ecosystem contribution ramp (~70h + 3 days travel)

### Month 4 (Oct 2026) ~25h

- **Vietnamese Tutorial #5** — 6h
- **Vietnamese Tutorial #6** — 6h (total 6/12)
- **XLS-x402 v0.3**: expand from v0.2 with production reference impl in n-payment v0.27 candidate — 6h
- **Attend XRPL Apex 2026 NYC** (Oct 27-29): 3 days travel + attendance + networking
- **Meet Joel Mun in-person if attending** (Ripple typically attends Apex)
- **Meet Tequ in-person if attending** (Japan-based; likely attends Apex)
- **Meet Denis Angell + Roman Thpt** (XLS-547 co-authors) — pitch collaboration on x402
- **Meet Ripple Ventures / Ripple Insights team**
- **Post-Apex tweet thread + LinkedIn Article**: highlight what Pham brought to Apex — 4h

### Month 5 (Nov 2026) ~25h

- **Vietnamese Tutorial #7** — 5h
- **Vietnamese Tutorial #8** — 5h (total 8/12)
- **Start rippled/clio C++ familiarization**: clone XRPLF/clio repo, read core code — 5h
- **XLS-x402 v0.4**: final polish + submit as formal RFC to XRPLF — 5h
- **XRPL Grants Wave 9 submission** (deadline Nov 2026) — 3h
- **Weekly**: sqrDAO Fri × 4 = 2h

### Month 6 (Dec 2026) ~20h

- **Vietnamese Tutorial #9** — 5h
- **Vietnamese Tutorial #10** — 5h (total 10/12)
- **Draft rippled/clio C++ PR locally**: `feat(clio): decode XLS-x402 envelope in tx response` — 8h
- **Ripple × Tenity Cohort VIII application submitted** — 2h final polish + submit

**Q4 total: ~70h · Q4 deliverables**: 6 more Vietnamese tutorials (total 10/12) + XLS-x402 v0.4 formal RFC + rippled C++ patch drafted + Wave 9 submitted + Tenity Cohort VIII applied + XRPL Apex attended

---

## Q1 2027 (Jan-Mar) — Community leadership (~65h)

### Month 7 (Jan 2027) ~20h

- **Vietnamese Tutorial #11** — 5h
- **Vietnamese Tutorial #12** — 5h (COMPLETE 12/12)
- **Submit rippled/clio C++ PR** — 4h formal submit + PR description
- **XLS-x402 validator review begins** — coordinate with 3-5 validators — 3h
- **Monthly Vietnamese XRPL AMA #1**: host Zoom + Telegram announcement — 3h

### Month 8 (Feb 2027) ~25h

- **C++ PR revisions**: address review comments — 10h (aim for merge by end of month; Feb 2025 was Tequ's merge month)
- **XLS-x402 v0.5**: incorporate validator feedback — 4h
- **Monthly Vietnamese XRPL AMA #2** — 3h
- **XRP Tokyo 2027 speaker slot pitched** (typically Apr conference) — 3h
- **XRPL Apex 2027 speaker slot pitched** — 3h
- **Vietnamese XRPL builder cohort recruitment**: sqrDAO + APAC DAO + Superteam VN outreach for 10+ devs — 2h

### Month 9 (Mar 2027) ~20h

- **C++ PR MERGED** (target Feb-Mar 2027) — celebrate + retro post 3h
- **Vietnamese XRPL builder cohort ≥10 devs** confirmed building — support 5h
- **XLS-x402 amendment vote entered** — coordinate with validators — 4h
- **Ripple Insights blog cross-authored pitch** — 3h
- **Monthly Vietnamese XRPL AMA #3** — 3h
- **XRPL Grants Wave 9 outcome check** (may be awarded Q1)

**Q1 total: ~65h · Q1 deliverables**: 12 Vietnamese tutorials complete + rippled C++ PR MERGED (parallel to Tequ Feb 2025) + XLS-x402 vote entered + cohort seeded ≥10 devs + XRP Tokyo/Apex 2027 speaker slots pitched

---

## Q2 2027 (Apr-Jun) — Team offer target (~60h + 6 days travel)

### Month 10 (Apr 2027) ~25h + 3 days travel

- **XLS-x402 vote continues** (may need multiple rounds; validator vote count target 80%) — 5h
- **XRP Tokyo 2027 attendance** (typically Apr): 3 days travel + attendance
- **XLS-30d + XLS-x402 collaboration retro** — if awarded, tweet celebration
- **Monthly Vietnamese XRPL AMA #4** — 3h
- **XRPLF org membership application** — draft + submit — 3h
- **Vietnamese XRPL builder cohort scale to 20+ devs** — mentoring support — 4h
- **Ripple DevRel APAC role application** (if opening) — prep resume + application — 5h

### Month 11 (May 2027) ~15h + 3 days travel

- **XRPL Apex 2027 attendance + talk delivered** (if slot accepted) — 3 days
- **XLS-x402 activated on mainnet** (target May 2027 if validator consensus reached) — celebration content 3h
- **Xahau org membership application** — 3h
- **Ripple Ventures partnership pitch** — prep + submit — 5h
- **Monthly Vietnamese XRPL AMA #5** — 3h

### Month 12 (Jun 2027) ~20h

- **Ripple team offer negotiation** (if offer received) — 10h
- **OR Ripple Ventures partnership discussions** — 8h
- **OR XRPLF org membership formal review** — 3h
- **Monthly Vietnamese XRPL AMA #6** — 3h
- **Retrospective + planning for Year 2** — 5h
- **12-month plan retro Substack post published** — 5h

**Q2 total: ~60h + 6 days travel · Q2 deliverables**: XLS-x402 mainnet activated + XRPLF + Xahau org membership applied + Ripple DevRel APAC role applied (if opening) + Ripple Ventures partnership pitched + speaker at Apex + XRP Tokyo attended

---

## Monthly deliverable summary

| Month | Key deliverables | Effort |
|---|---|---|
| Jul 2026 | phamnim.dev cluster (3 sites) + XLS-x402 v0.1 draft + DMs to Joel Mun + Tequ | ~20h |
| Aug 2026 | 2 Vietnamese tutorials + Apex registration | ~15h |
| Sep 2026 | 2 more tutorials + XLS-x402 v0.2 + Wave 9 prep + Tenity prep | ~32h |
| Oct 2026 | 2 tutorials + XLS-x402 v0.3 + XRPL Apex NYC attendance | ~25h + 3d |
| Nov 2026 | 2 tutorials + XLS-x402 v0.4 formal RFC + rippled familiarization + Wave 9 submitted | ~25h |
| Dec 2026 | 2 tutorials + rippled C++ PR drafted + Tenity Cohort VIII applied | ~20h |
| Jan 2027 | 2 tutorials (COMPLETE 12) + C++ PR submitted + first Vietnamese XRPL AMA | ~20h |
| Feb 2027 | C++ PR revisions + XLS-x402 v0.5 + Tokyo/Apex speaker pitch + AMA #2 | ~25h |
| Mar 2027 | **C++ PR MERGED** + XLS-x402 vote entered + cohort ≥10 devs + AMA #3 | ~20h |
| Apr 2027 | XRP Tokyo attendance + XRPLF membership applied + AMA #4 | ~25h + 3d |
| May 2027 | **XLS-x402 mainnet activated** + Xahau apply + Ripple Ventures pitch + Apex talk | ~15h + 3d |
| Jun 2027 | **Ripple team offer negotiation OR Ripple Ventures partnership** + retro | ~20h |

---

## Critical dependencies + risk mitigation

### Dependency 1 — Tequ + Denis Angell relationship

Meet Tequ + Denis Angell + Roman Thpt at XRPL Apex 2026 NYC (Oct 27-29). If none of the three attend, alternative: X DM outreach + Discord engagement + attempt XRP Tokyo 2027 April meet.

### Dependency 2 — Ripple team hiring in APAC

If Ripple doesn't open APAC DevRel role during 12-month window: focus on Ripple Ventures partnership (higher-probability path) + XRPLF org membership (community-contributor path).

### Dependency 3 — XLS-x402 validator adoption

Requires 5+ validators to agree on the amendment for vote to enter. Contingency: if adoption is slow, ship XLS-x402 as **Xahau amendment first** (smaller consensus threshold), then propose XRPL migration.

### Dependency 4 — Vietnamese cohort formation

If Vietnamese devs don't respond to tutorial cadence: pivot to Vietnamese-language streaming (YouTube live coding), Vietnamese TikTok educational content, in-person hackathons at HCMC universities.

### Dependency 5 — rippled C++ PR merge timeline

XRPLF review can be 3-6 months. If merge slips past Q2 2027, still valid as pending contribution — just not fully-merged status at time of offer negotiation.

---

## Success benchmarks

### 3-month benchmark (Sep 30, 2026)
- 3 sites at `*.phamnim.dev` live
- 4 Vietnamese tutorials published (per plan cadence)
- XLS-x402 v0.2 posted to XRPLF Discussions
- Response from Joel Mun (any type)
- Response from Tequ (any type)
- XRPL Apex NYC ticket confirmed

### 6-month benchmark (Dec 31, 2026)
- 10 Vietnamese tutorials published
- XLS-x402 v0.4 formal RFC
- rippled/clio C++ PR drafted locally (not yet submitted)
- Attended XRPL Apex NYC
- Wave 9 grant submitted
- Tenity Cohort VIII applied

### 9-month benchmark (Mar 31, 2027)
- 12 Vietnamese tutorials complete
- **rippled/clio C++ PR MERGED** (target)
- XLS-x402 amendment vote entered
- Vietnamese XRPL builder cohort ≥10 devs
- Speaker slot for XRPL Apex 2027 accepted (target)

### 12-month benchmark (Jun 30, 2027)
- At least ONE of: (a) Ripple DevRel APAC role offered · (b) Ripple Ventures partnership signed · (c) XRPLF+Xahau org membership granted · (d) $75K+ Wave 9 grant awarded
- XLS-x402 activated on mainnet
- Speaking at XRPL Apex 2027 delivered

---

## Locked plan

*"12-month sprint Mon Jul 6 2026 → Sat Jul 3 2027 with 3 anchor moves (XLS-x402 spec authorship, rippled/clio C++ PR merged, Vietnamese XRPL builder cohort seeding) + monthly deliverables + 4 quarterly phases. Total Pham time ~250h at 5h/wk avg within 60h/wk cap. Compresses Tequ's 9-year path to 12 months via SDK-first foundation + funded status + empty Vietnamese market. Direct warm-DM channel to Joel Mun accelerates Ripple APAC recognition. Target: at least one meaningful outcome by Q2 2027 (75% probability): Ripple DevRel APAC offer, Ripple Ventures partnership, XRPLF+Xahau org membership, or Wave 9/10 grant. Sun Jul 5 kickoff: DM Joel Mun + DM Tequ + phamnim.dev DNS + XLS-x402 v0.1 draft + XRPL Apex NYC registration."*
