# 09 — 30/60/90 Consolidated Action Plan

**Day-by-day rollout with hour budgets, dependencies, and Day-30 / Day-60 / Day-90 anchors.**

## The 30-day sprint at a glance

```
Days 1-7:    bd-team brain + 13 skills + 6 chains  (FOUNDATIONAL — every product brain is shaped after this)
Days 8-14:   OpenX brain + 8 skills + 5 chains + fork-able marketplace UI  (MOST-LEVERAGED PRODUCT)
Days 15-21:  n-payment brain + 8 skills + 4 chains + capture cron + autonomy-4 demo  (REVENUE-ATTACHED)
Days 22-30:  Kinetic brain + 11 skills + 5 chains + swipe-outcome capture + Substack #5 (NARRATIVE)
```

**Total Pham hours over 30 days: ~110 hrs (~3.7 hrs/day average).** Lower than the prior 30-day cadence (the n-payment v0.6 → v0.23 sprint was ~5 hrs/day for 27 days = ~135 hrs). Because the brain is *additive* not *replacing*, the existing v0.24 / v2-Somnia-native / OpenX-v3 product sprints **continue inside the new brain folders** — they don't compete for budget.

## Day-by-day (the 30 days)

### Week 1 — bd-team foundation (Days 1-7)

| Day | Owner | Hours | Deliverable |
|---|---|---|---|
| **1 (Mon Jun 9 night)** | Pham | 4 | `bd-team/_brain/` folders + `_skills/` + `_skill-chains/` directories. Ingest YouTube source. Author 4 highest-leverage skills: `ingest-and-synthesize.md`, `draft-prd.md`, `draft-substack.md`, `gstack-15-frame.md`. |
| **2 (Tue)** | Pham | 4 | Author 5 more skills: `market-scan.md`, `competitive-teardown.md`, `weekly-retro.md`, `autoresearch-8-segment.md`, `brainstorm-plays.md`. |
| **3 (Wed)** | Pham | 4 | Author 4 final skills: `grant-application.md`, `write-pitch-deck.md`, `write-cold-email.md`, `write-tweet-thread.md`. **13 skills total live in `bd-team/_skills/` by EOD.** |
| **4 (Thu)** | Pham | 4 | Author 6 skill chains: `new-session.md`, `daily-cycle.md`, `weekly-cycle.md`, `grant-submission.md`, `hackathon-submission.md`, `substack-cycle.md`. |
| **5 (Fri)** | Pham | 4 | Eval rubrics for 13 skills + 6 chains. Each rubric is 5 yes/no questions; auto-graded by Claude Opus 4.8. |
| **6 (Sat)** | Pham | 4 | Migrate top-10 highest-leverage research-session decisions into `bd-team/_brain/decisions/`. Seed `bd-team/_brain/customers/` with the top-20 partner wallets from prior BD interactions. |
| **7 (Sun)** | Pham | 4 | First autonomous skill chain run: `new-session.md` for the *next* research topic Pham planned. Pham reviews + edits 1-2 things only. **bd-team is at autonomy level 3 by EOD Day 7.** Tag commit `bd-team-ai-native-v0.1`. |

**Day-7 anchor:** `bd-team/_brain/` complete; 13 skills + 6 chains published; first autonomous research session shipped end-to-end.

### Week 2 — OpenX upgrade (Days 8-14)

| Day | Owner | Hours | Deliverable |
|---|---|---|---|
| **8** | Pham | 3 | Author 8 OpenX skills (mirror the existing 5 MCP tools + `seller-onboard`, `buyer-discover`, `escrow-attest`). |
| **9** | Pham | 5 | `fhe-ai-context/_brain/` folder + migrate `docs/{prd,pitch,design}/` → `_brain/decisions/`. Split `PROJECT_CONTEXT.md` (25 KB) into per-subsection mds. |
| **10** | Pham | 4 | Author 5 OpenX skill chains: `marketing-workflow.md`, `sales-prep-workflow.md`, `weekly-research.md`, `daily-content.md`, `customer-onboarding.md`. |
| **11** | Pham | 4 | Eval rubrics for 8 skills + 5 chains. Update `workflowRunner.ts` to load chain manifests from `.md` (preferred) or YAML (legacy fallback). |
| **12** | Pham | 6 | Marketplace surface: render chain `.md` on `/marketplace/workflow/<slug>` with the *fork-able* UI. PR + tests. |
| **13** | Pham | 5 | Fork-and-publish flow + fork-fee + 5/95 split contract logic. Smoke test e2e. |
| **14** | Pham | 3 | First 9 reference workflow listings live (5 from Kinetic skill chains drafted as previews + 4 from n-payment chains drafted as previews). Substack draft #4.5 announcement: *"Every OpenX listing is now markdown you can fork."* |

**Day-14 anchor:** OpenX has 8 skills + 5 chains + `_brain/` + fork-able marketplace UI live. First fork-and-publish e2e tested. **OpenX is at autonomy level 3 → 4 (chains chain other chains).**

### Week 3 — n-payment upgrade (Days 15-21)

| Day | Owner | Hours | Deliverable |
|---|---|---|---|
| **15** | Pham | 3 | Author 8 n-payment skills (convert 6 bash skills + add `pay-xrpl-rlusd-vault.md` + `pay-xrpfi-roundtrip.md`). |
| **16** | Pham | 4 | Author 4 skill chains (`rlusd-corridor`, `iusd-corridor`, `asset-router`, `xrpfi-roundtrip`) + `release-cycle.md`. |
| **17** | Pham | 4 | Eval rubrics + skill registry + `tools/REGISTRY.md`. |
| **18** | Pham | 3 | Migrate `n-payment/docs/PRD-*` and `docs/RUNBOOK-*` → `n-payment/_brain/decisions/` + `_brain/releases/<vN>/`. |
| **19** | Pham | 4 | Capture cron live (Vercel) — wire 4 sources: GitHub, npm, Substack, Wormhole/RippleX/XRPLF feeds. |
| **20** | Pham | 1 | Capture-yield audit (24-hr inbox). Tune triggers. |
| **21** | Pham | 3 | Curate cron live + 4 trigger chains wired (`release-notes-draft`, `issue-triage`, `competitor-mention-watch`, `grant-deadline-watch`). First autonomous PR — agent writes v0.23.1 patch notes. **n-payment is at autonomy level 3 → 4.** |

**Day-21 anchor:** n-payment has 8 skills + 4 chains + `_brain/` + capture+curate cron live. First autonomous patch notes shipped. The CL-LP self-funding-loop chain authored (deploys with v0.24 sprint Jul 6, ride-along).

### Week 4 — Kinetic upgrade + Substack #5 (Days 22-30)

| Day | Owner | Hours | Deliverable |
|---|---|---|---|
| **22** | Pham | 5 | Author 11 Kinetic skills (5 content + 6 debate). |
| **23** | Pham | 5 | Author 5 Kinetic skill chains. |
| **24** | Pham | 4 | Eval rubrics for 11 skills + 5 chains. |
| **25** | Pham | 4 | `signal/_brain/` live; migrate `docs/PRD-*` → `_brain/decisions/`. Split `product_context.md` (34 KB) into per-mode mds. |
| **26** | Pham | 5 | Capture cron live — 4 sources (swipes, paid-calls, GitHub, sosovalue). |
| **27** | Pham | 1 | Capture-yield audit. |
| **28** | Pham | 4 | Curate cron live + 4 trigger chains wired (`card-postmortem`, `customer-followup`, `competitor-mention-watch`, `v2-release-cycle`). |
| **29** | Pham | 4 | First card postmortem chain auto-fires (BTC 7-day accuracy below threshold). Pham reviews. |
| **30 (Mon Jul 13)** | Pham | 5 | Substack #5 publishes: *"How we made our 4-product solo-operator stack AI-native in 30 days."* All 4 surfaces public on GitHub. **Tag commits `<surface>-ai-native-v1.0` across 4 repos.** |

**Day-30 anchor: complete state.**

## Day-30 deliverable checklist

A Day-30 deliverable is *complete* when these line up:

### bd-team

- [ ] `bd-team/_brain/{inbox,customers,decisions,traces,operators,tools}/` exists with seed READMEs
- [ ] 13 skills authored in `bd-team/_skills/`
- [ ] 6 chains authored in `bd-team/_skill-chains/`
- [ ] EVAL.md beside every skill + chain
- [ ] Capture cron running on Vercel (capturing GitHub + Substack + Notion + Gmail)
- [ ] Curate cron (`librarian.md`) running hourly
- [ ] First autonomous research session shipped without manual editing of more than 2 lines
- [ ] At least 3 `customers/<wallet>/` files seeded with prior partner notes

### n-payment

- [ ] `n-payment/_brain/{customers,decisions,integrations,inbox,traces,releases,operators,tools}/` exists
- [ ] 8 skills authored in `n-payment/_skills/`
- [ ] 4 skill chains authored in `n-payment/_skill-chains/`
- [ ] Capture cron running (GitHub + npm + Substack + ecosystem feeds)
- [ ] Curate cron running with 4 trigger chains wired
- [ ] First autonomous patch-notes PR shipped (agent wrote, Pham reviewed)
- [ ] CL-LP self-funding-loop skill chain authored (deploys post-v0.24, scheduled Jul 6)
- [ ] All `docs/PRD-*` migrated to `_brain/decisions/`

### OpenX

- [ ] `fhe-ai-context/_brain/{customers,sellers,decisions,inbox,traces,integrations,markets,operators}/` exists
- [ ] 8 skills authored in `fhe-ai-context/_skills/`
- [ ] 5 chains authored in `fhe-ai-context/_skill-chains/`
- [ ] Marketplace surface renders chain markdown on `/marketplace/workflow/<slug>`
- [ ] Fork-and-publish flow live + 5/95 royalty split implemented
- [ ] At least 9 reference forkable workflow listings live (5 Kinetic + 4 n-payment ride-along)
- [ ] Capture cron running (paid_calls + agents/brains + GitHub + ecosystem feeds + competitor-rank scan)
- [ ] Curate cron with 4 trigger chains
- [ ] First fork-and-publish event ($X seller revenue + $X*0.05 ride-along to original author)

### Kinetic

- [ ] `signal/_brain/{cards,customers,decisions,inbox,traces,integrations,operators}/` exists
- [ ] 11 skills authored in `signal/_skills/`
- [ ] 5 chains authored in `signal/_skill-chains/`
- [ ] Capture cron running (swipes + paid-calls + GitHub + sosovalue)
- [ ] Curate cron with 4 trigger chains
- [ ] First card postmortem chain ran autonomously
- [ ] `somnia-native-card-gen` chain authored (deploys post-v2 sprint, Jul 3)
- [ ] All `docs/PRD-*` migrated to `_brain/decisions/`

### Cross-product

- [ ] 5 cross-product chains authored in respective repos: `cross-product-customer-note`, `kinetic-content-card-from-n-payment-release`, `n-payment-treasury-rebalance-from-kinetic-verdict`, `openx-agent-publish-from-substack-draft`, `bd-team-grant-application-cycle`
- [ ] At least 1 cross-product chain has fired in production (e.g., `cross-product-customer-note`)

### Public proof

- [ ] Substack #5 published: *"How we made our 4-product solo-operator stack AI-native in 30 days"*
- [ ] All 4 `_brain/` folders public on GitHub
- [ ] `git tag` on each repo: `bd-team-ai-native-v1.0`, `n-payment-ai-native-v1.0`, `openx-ai-native-v1.0`, `kinetic-ai-native-v1.0`
- [ ] Tweet-thread + Telegram announce + LinkedIn announce
- [ ] Updated bd-team workspace + topic READMEs (this session linked from top of Recent sessions table)

## Day-60 milestones (Mon Aug 12)

- **First paying customer of an OpenX skill chain** — $5K MRR target. Source: 5 reference Kinetic chains × ~30 forks × $20 fork-fee = $3K initial + $2K/mo recurring per-execution = $5K within 30 days.
- **First autonomous n-payment minor release** — v0.25 ships entirely from the brain. Pham reviews the PR, doesn't write it. Patch notes auto-drafted. Grant draft auto-prepared. ~80% effort reduction vs prior releases.
- **First Kinetic content card produced end-to-end without human review** — debate runs autonomously, eval ≥ 0.85, card mints, swipe traffic flows. The validator-consensus AI demo on Somnia mainnet is live.
- **OpenX has 25+ forkable skill chains** — 5 reference + 5 Kinetic + 4 n-payment + 11 user-published forks
- **bd-team writes ≥1 Substack draft/week via the brain** — Pham reviews + posts; quality maintained at Substack #1-#4 level (hand-edited check)
- **Cross-product `cross-product-customer-note` chain has fired ≥ 100 times** — provable cross-product compounding
- **Tier 1 BD service ($2K cohort) launches** — first 5 paying solo-founder customers; ~$10K one-time revenue

## Day-90 milestones (Mon Sep 11)

- **bd-team writes ≥3 Substack drafts/week via the brain** (Pham reviews + posts)
- **OpenX has 50+ forkable skill chains** with combined recurring revenue $15K MRR
- **n-payment v0.26+ ships from a fully autonomous loop** (CL-LP-self-funding loop active for 60+ days, demonstrably profitable)
- **Kinetic accuracy stable at ≥ 65%** (vs 60.8 % baseline; +4 pts attributable to brain-fed debate)
- **bd-team Tier 2 white-glove service ($15-25K) launches** — 2-3 enterprise customers
- **Foundation grant signed (Tier 3 enterprise)** — XRPLF / Initia / Sui / Stellar / Flare provides $50-100K to install AI-native shape across 5 portfolio companies. **First "AI-native installer" foundation deal**.
- **Substack #6 publishes** — Day-90 retro: *"60 days of compounded brain-driven growth — what works, what doesn't."* Substack #7 publishes Mon Sep 22: *"The Theo-Taba thesis at 90 days — receipts."*
- **18-month-window narrative confirmed** — by Day 90 we have 90 days of compounded signal vs competitors who are still on Day 0 of their AI-native pivot. Lead extends.

## Risks + escape hatches

| Risk | Probability | Mitigation |
|---|---|---|
| Pham over-engineers skill markdown (4-hr per skill instead of 30 min) | Medium | Time-box. Day 1 ships v0.1 of 4 skills in 4 hrs total = 1 hr each. Iterate Day 5+8+15+22 with eval-driven edits. |
| Capture cron pulls 100× more than useful | Medium | Day 14/18/19/26 audits + librarian IGNORE precision targets ≥ 0.85. |
| Cross-product chains stall on data-format mismatch | Low | Each cross-product chain ships an *interface contract* (markdown spec). Read-only access via brain folder; no runtime coupling. |
| Day 30 deliverable slips | Medium | If Week-1 (bd-team) slips by ≥2 days, Week-4 Kinetic upgrade defers to Week 5. Day 30 anchor moves to Day 35. Day 60 / Day 90 anchors move proportionally. |
| Substack #5 doesn't land | Low | Substack #4 (the BD-ops 30-day retro) already drafted in the 2026-06-07 ai-as-employee session. Substack #5 is a write-up of the 30-day-shipped stack — easy if the shipping happens. |
| OpenX fork-fee economics misprice | Medium | Day 14 launch with $5 floor + $50 ceiling; observe; Day 30 weekly-retro chain output drives adjustment. |
| n-payment XLS-547 amendment doesn't activate by Day 30 (cl-lp loop blocked) | Low-medium | Demo against XRPL devnet; the autonomy claim still lands. Mainnet activation is upside, not gating. |
| Kinetic Somnia-native validator-consensus demo blocked by Somnia mainnet 5031 timing | Low-medium | Ship against testnet 50312; the autonomy claim still lands. Mainnet is upside. |

## What ships *because* this session ships (the meta-effect)

This session itself runs the upgrade loop:

1. brain-skill ingested the Theo Taba YouTube → `bd-team/_ingest/2026-06-09-www-youtube-com-watch/`
2. The 9 markdown files (this session) populate `bd-team/_brain/decisions/2026-06-09-ai-native-thesis-locked.md` and friends
3. Cross-references make this session navigable from `bd-team/README.md`, `cross-product/README.md`, and each product's session table
4. The Day-1 deliverable (bd-team brain seed) is *literally* this session's `_brain/decisions/` content moved into place

So Day-1 isn't a cold start — it's a hot start. By the time Pham logs in tomorrow morning, the seed is already there.

## Cross-references

- **Predecessor session (strategic frame):** [`../2026-06-07-ai-as-employee-business-frame/`](../2026-06-07-ai-as-employee-business-frame/) — the *why* (Dan Martell, 18-month window). This session is the *how*.
- **Gstack frame source:** [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Per-product context:** see `02-current-product-context.md`
- **Per-product upgrade plans:** [`05`](./05-n-payment-ai-native-upgrade.md), [`06`](./06-kinetic-ai-native-upgrade.md), [`07`](./07-openx-ai-native-upgrade.md)
- **YouTube source ingest:** [`../../../_ingest/2026-06-09-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-06-09-www-youtube-com-watch/chunk-001.md)

## How this session was produced (reproducibility note)

```
brain-skill ingest YouTube  →  bd-team/_ingest/2026-06-09-www-youtube-com-watch/chunk-001.md
   ↓
read transcript (56 260 chars, 1 chunk)
   ↓
synthesize Theo's framework  →  01-source-of-ai-native-thesis.md
   ↓
read product source-code  →  02-current-product-context.md
   ↓
score readiness            →  03-ai-native-readiness-scoring.md
   ↓
apply Gstack 15 frames     →  04-gstack-15-frame-applied.md
   ↓
brainstorm per product     →  05/06/07 (n-payment, Kinetic, OpenX)
   ↓
brainstorm cross-product   →  08-cross-product-and-bd-team-meta.md
   ↓
30/60/90 plan              →  09-30-60-90-action-plan.md (this file)
   ↓
update workspace + topic READMEs (separately)
```

10 files. ~2 000 lines of dense, source-grounded synthesis. Zero new code. The code starts shipping Day 1 inside the products.
