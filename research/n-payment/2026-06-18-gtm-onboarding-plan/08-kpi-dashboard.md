# 08 — KPI Dashboard (instrumentation + weekly review template)

> **Purpose:** measure the plan in motion. The 8 KPIs below are the only numbers that matter for the 90-day window. Each Friday, spend 30 minutes updating this dashboard; if a KPI flatlines for 2 weeks, the corresponding anchor needs surgery.

## The 8 KPIs (the numbers that matter)

### KPI 1 — Weekly npm downloads

**What it measures:** total demand for the SDK.
**Why it matters:** primary distribution proxy across all 3 anchors.
**Source:** `npmjs.com/package/n-payment` weekly stats + `npm-stat.com` historical.
**Baseline:** ~765/week (workspace estimate).
**Targets:**
- Day-30: ≥1000/week (+30%)
- Day-60: ≥1500/week (+95%)
- Day-90: ≥2000/week (+160%)

**Instrumentation:** weekly Friday check on `npmjs.com/package/n-payment`. Log to a `weekly.csv`.

### KPI 2 — Substack subscribers

**What it measures:** Anchor A3 reflexive loop momentum.
**Why it matters:** Substack is the canonical content-distribution surface; subscribers are the audience for catalog placements + grant credibility.
**Source:** Substack dashboard at phamnim.substack.com.
**Baseline:** likely <1K (5 posts since May, modest growth).
**Targets:**
- Day-30: ≥1500
- Day-60: ≥3000
- Day-90: ≥5000+

**Instrumentation:** weekly Friday. Note breakout post (which post drove the largest delta).

### KPI 3 — Grant applications filed

**What it measures:** Anchor A1 pipeline production.
**Why it matters:** every grant application is an asset whether it funds or not (it's a re-usable proposal template).
**Source:** Pham's grant tracking spreadsheet (one row per application).
**Targets:**
- Day-30: ≥3 filed
- Day-60: ≥6 filed
- Day-90: ≥7 filed

**Instrumentation:** weekly Friday. Grant tracker columns: ecosystem | program | $ ask | $ awarded | status | date filed | date answered.

### KPI 4 — Grants funded (cash)

**What it measures:** Anchor A1 cash conversion.
**Why it matters:** the plan ships if cash arrives; cash is the only output that proves the SDK has commercial value.
**Source:** Pham's bank account + grant program portals.
**Targets:**
- Day-30: ≥1 (GOAT expansion likely)
- Day-60: ≥2
- Day-90: ≥3-4 ($80-120K cumulative)

**Instrumentation:** weekly Friday + alert on disbursement.

### KPI 5 — Catalog placements LIVE

**What it measures:** Anchor A2 distribution surface coverage.
**Why it matters:** catalog placements are forever (or until policy changes); each LIVE placement is a recurring traffic source.
**Source:** Pham's catalog tracker.
**Targets:**
- Day-30: ≥3 placements LIVE
- Day-60: ≥5 placements LIVE
- Day-90: ≥6 placements LIVE

**Tracker columns:** catalog name | submission date | review status | go-live date | weekly installs from this catalog (if measurable).

### KPI 6 — Vietnamese tutorials published

**What it measures:** Anchor A3 cadence discipline.
**Why it matters:** the cadence is what builds the search-engine moat in Vietnamese-language BTCFi+agent space.
**Source:** phamnim.substack.com publish log.
**Targets:**
- Day-30: ≥4 (1/week × 4 weeks)
- Day-60: ≥8 (cumulative)
- Day-90: ≥12 (cumulative — final calendar week 12)

**Instrumentation:** weekly Friday, automated check against the calendar in [`06-locked-3-anchors.md#anchor-a3-substack-12-week-vietnamese-pipeline`](./06-locked-3-anchors.md).

### KPI 7 — Lighthouse case studies published

**What it measures:** distribution surface for grant proof + buyer-side conversion.
**Why it matters:** each case study is a multi-purpose asset (Substack + grant pitch + catalog page + DevRel material).
**Source:** Pham's content tracker.
**Targets:**
- Day-30: ≥1 (HyperMove integration retrospective)
- Day-60: ≥3
- Day-90: ≥5+

**Tracker columns:** case study title | date published | featured customer | revenue impact | substack URL.

### KPI 8 — `paid-mcp.phamnim.dev` services listed

**What it measures:** seller-side ecosystem health (Anchor A2 sub-deliverable).
**Why it matters:** every listed service is a buyer-side install candidate + every service uses n-payment underneath = SDK dependency lock-in.
**Source:** `paid-mcp.phamnim.dev/api/services` (deploy at Day-30 milestone).
**Targets:**
- Day-30: ≥5 services
- Day-60: ≥25 services
- Day-90: ≥50+ services

## Secondary KPIs (track but don't act on)

| KPI | What it tells | Source |
|---|---|---|
| Twitter/X follower count (@phamnim) | A3 amplification reach | x.com/phamnim |
| GitHub stars on github.com/phamdat721701/n-payment | Open-source social proof | github.com |
| LinkedIn post engagement | Professional-audience pickup | linkedin.com |
| OverGuild/sqrDAO/APAC DAO Telegram engagement | Vietnamese community pickup | per-channel |
| Cumulative grant pipeline weighted EV | A1 forecast | Pham's spreadsheet |
| `paid-mcp.phamnim.dev` weekly visits | A2 directory traffic | Vercel Analytics |
| Substack open rate | A3 content quality | Substack dashboard |
| Substack click-through rate | A3 conversion to install | Substack dashboard |
| Avg post views (Day-7) | A3 content quality | Substack dashboard |
| `npmjs.com/package/n-payment` weekly download trend | KPI 1 momentum | npm |

## Weekly review template (Fridays, 30 min)

Copy-paste this template into a new section weekly:

```markdown
## Week N — [Date Friday] review

### KPI snapshot (vs Day-1 baseline + last-week)

| KPI | Day-1 baseline | Last week | This week | Δ this week | Day-30 target | On-track? |
|---|---|---|---|---|---|---|
| 1. Weekly npm DLs | 765 | _ | _ | _ | 1000 | _ |
| 2. Substack subs | _ | _ | _ | _ | 1500 | _ |
| 3. Grant apps filed | 0 | _ | _ | _ | 3 | _ |
| 4. Grants funded ($) | $0 | _ | _ | _ | $25K | _ |
| 5. Catalog placements LIVE | 0 | _ | _ | _ | 3 | _ |
| 6. Vietnamese tutorials published | 0 | _ | _ | _ | 4 | _ |
| 7. Lighthouse case studies | 0 | _ | _ | _ | 1 | _ |
| 8. paid-mcp.phamnim.dev services | 0 | _ | _ | _ | 5 | _ |

### What shipped this week
- [ ] item 1
- [ ] item 2
- [ ] item 3

### What's at risk
- [ ] risk 1 (mitigation)
- [ ] risk 2 (mitigation)

### Top 3 actions next week (from [`07-day-1-7-30-90-action-calendar.md`](./07-day-1-7-30-90-action-calendar.md))
1. action 1
2. action 2
3. action 3

### Notes for the next briefing
- _decisions to revisit_
- _signals to watch_
```

## Decision rules (when to act on KPI signals)

### Rule 1 — Anchor cut/keep (Day-30 + Day-60)

If at Day-30 review fewer than 3 of the 5 must-hit KPIs (1, 2, 3, 5, 6) are on-track:
- **Cut the lowest-scoring anchor** by Gstack (defer M3 Substack to fortnightly cadence, OR defer M2 Skill catalogs after first 2 placements LIVE)
- **Re-allocate hours** to the top-2 anchor

### Rule 2 — Substack cadence at risk

If Substack hits 0 published in any 2-week window:
- **Drop to fortnightly cadence** (6 posts × 2 weeks = same calendar 12 posts shifted)
- **Re-prioritize** topics by Substack subscriber lift (drop low-engagement themes)

### Rule 3 — Grant pipeline at risk

If at Day-30 fewer than 2 grant applications have been filed:
- **Pause Anchor A2** (catalog work) and put all hours on grant applications
- **Cold-DM 5 ecosystem founders** with the cold-pitch template before Day-45

### Rule 4 — npm download flatline

If KPI 1 doesn't move +20% in any 4-week window:
- **Audit Anchor A3** for buyer-side conversion (is Substack lifting installs?)
- **Run a paid-acquisition test** ($500 budget on Twitter/X targeted to AI-engineer audience) — Day-180 elephant, but Day-60 if KPI 1 flat

### Rule 5 — Catalog rejection

If 2+ catalog submissions get rejected:
- **Audit submission-quality** (demos, descriptions, code samples)
- **Pivot to GitHub Topics + npm Suggested + AgentKit GitHub README** as alternate distribution
- **Re-submit refined version Day-21**

### Rule 6 — Cash runway pressure

If at any point Pham's runway drops below 3 months without a grant disbursement:
- **Pause non-grant Anchor A1 work** (defer Stellar SCF + NEAR + Frax) and finish active applications
- **Take 1 lighthouse customer pilot** ($2-10K MRR contract) as 60-day bridge

## Reporting cadence

| Cadence | Output |
|---|---|
| **Daily (M-F, 30 min morning)** | Skim KPI dashboard, pick #1 GTM action |
| **Weekly (Friday, 30 min)** | Update KPI dashboard with weekly review template above |
| **Bi-weekly (every other Friday)** | Cross-product review against bd-team workspace KPIs |
| **Day-30 / Day-60 / Day-90 (1h)** | Trigger anchor cut/keep decision per Rule 1 |

## What to NOT track

| KPI | Why excluded |
|---|---|
| Pham's hours worked | Vanity input metric; outputs are what matter |
| Twitter likes on individual tweets | Engagement is too noisy at Pham's audience size |
| Gas spent on testnet transactions | Dev cost; not a GTM signal |
| GitHub commit count | Output of product work, not GTM work |
| Code coverage / test count | Product KPI, not GTM KPI |
| MRR in Q3 | Premature — Day-180+ metric |
| Fund-raising progress | Out-of-scope per `00-tldr.md` |

End of KPI dashboard.
