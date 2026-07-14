# 07 · 30-day cross-product sprint plan (Jul 3 — Aug 1, 2026)

## Constraints

- **Pham time budget:** ~55 hours over 30 days = **~1.8 h/day average** — well within 60h/week cap
- **Existing sprints continuing in parallel:**
  - n-payment v0.30 marketplace federator (Jul 1 — Sep 21, ~17h/wk)
  - OpenX PRD-K K1+K2+K3+K4 (already shipped Jun 29)
  - HyperMove Sprint 1 launch (Aug 1, ~12h)
  - APAC community leverage (~10h/wk)
- **Sunday rest mandatory** — no scheduled work Sundays
- **Substack #21 publishes Wed Jul 22** (~mid-sprint, drives adoption during Week 4)
- **Vietnamese tutorial ships Fri Jul 24** (paired with Substack)

## Week 1 (Thu Jul 2 — Sat Jul 12) — Foundation

Ship the audit skill FIRST so it can gate everything downstream.

| Day | Task | Effort | Deliverable |
|---|---|---|---|
| Thu Jul 2 | Session package (this folder) | ~4h | ✓ complete |
| Fri Jul 3 | Ship `writing-great-skills` in-tree skill + git pre-commit hook | ~3h | `_templates/writing-great-skills/SKILL.md` + `.githooks/pre-commit` |
| Sat Jul 4 | Add `brain-skill audit <skill-dir>` CLI subcommand | ~4h | New file `openx/brain-skill/packages/cli/src/commands/audit.ts` |
| Sun Jul 5 | REST | 0h | — |
| Mon Jul 6 | Add 5 `AGENTS.md` files (G1) | ~1.5h | 5 files across n-payment/OpenX/sui-memory/HyperMove/Kinetic |
| Tue Jul 7 | Write new root `n-payment/SKILL.md` (~80 lines) + reference dir | ~3h | `payment/n-payment/SKILL.md` + `payment/n-payment/skills/reference/` |
| Wed Jul 8 | Split payment-skill part 1 — `n-payment-pay` + `n-payment-paywall` (2 sub-skills) | ~4h | `payment/payment-skill/skills/n-payment-pay/SKILL.md` + `.../n-payment-paywall/SKILL.md` |
| Thu Jul 9 | Split part 2 — `n-payment-bazaar` + `n-payment-offramp` | ~4h | 2 more sub-skills |
| Fri Jul 10 | Split part 3 — `n-payment-xrpfi` (biggest, ~150 lines) | ~4h | 1 sub-skill |
| Sat Jul 11 | Split part 4 — `n-payment-lending` + `n-payment-initia` + `n-payment-identity` | ~4h | 3 sub-skills |
| **W1 total** | | **~27h** | **1 audit skill + 5 AGENTS.md + 1 root + 8 sub-skills = 15 files** |

Sat Jul 11 ship gate:
- Run `brain-skill audit` on all 15 files → must pass Pocock's 4 pillars each
- Deploy audit skill dogfooded on itself → must pass
- Deprecation notice added to old `payment-skill/SKILL.md`

## Week 2 (Sun Jul 12 — Sat Jul 18) — New skills for currently-Skill-less products

| Day | Task | Effort | Deliverable |
|---|---|---|---|
| Sun Jul 12 | REST | 0h | — |
| Mon Jul 13 | `openx-marketplace` SKILL.md + reference files | ~4h | 1 new skill in openx repo |
| Tue Jul 14 | `sui-memory-recall` SKILL.md + reference files (ships Jun 27 v0.1 plan) | ~3h | 1 new skill in sui-memory repo |
| Wed Jul 15 | `agent-payment` in-place upgrade (leading word `paidTool` + trim to 200 lines + externalize ClawUp docker) | ~3h | Updated file in agent-payment repo |
| Thu Jul 16 | `hypermove-webmcp` SKILL.md + reference files | ~4h | 1 new skill in hypermove-app repo |
| Fri Jul 17 | Kinetic MCP wrapper — new `packages/kinetic-mcp` with 3 tools | ~4h | New package in signal repo |
| Sat Jul 18 | `kinetic-prophecy-cards` SKILL.md + reference files | ~3h | 1 new skill in signal repo |
| **W2 total** | | **~21h** | **5 new skills + 1 in-place upgrade + 1 MCP wrapper = 6 skills + 1 package** |

Sat Jul 18 ship gate:
- Run `brain-skill audit` on all 6 new skills → must pass
- Full cross-skill install test on macOS + Linux via `npx web3-agent-skills setup` (dry-run since meta-skill not yet shipped)

## Week 3 (Sun Jul 19 — Sat Jul 25) — Meta-skill + documentation

| Day | Task | Effort | Deliverable |
|---|---|---|---|
| Sun Jul 19 | REST | 0h | — |
| Mon Jul 20 | `web3-agent-skills` meta-skill + `setup` installer script | ~5h | 1 new skill + shell installer that clones 15 folders |
| Tue Jul 21 | End-to-end install test on fresh macOS + Ubuntu VMs | ~2h | Docs updated, CI added |
| Wed Jul 22 | **Substack #21 publish**: *"The missing manual, applied — how we cut our 800-line skill into 8 and shipped 15 more"* — English | ~4h | Live Substack post at phamnim.substack.com |
| Thu Jul 23 | 3-tweet Twitter thread tagging `@mattpocockuk` + LinkedIn cross-post | ~1h | Live thread |
| Fri Jul 24 | Vietnamese tutorial on phamnim.substack.com — companion post | ~3h | Live tutorial |
| Sat Jul 25 | 8 named outbound DMs (Matt Pocock + Anthropic Skills team + Cursor MCP DevRel + Kiro DevRel + Cloudflare AI Labs + Cline + LobeHub + skillsmp.com maintainer) | ~2h | 8 DMs sent |
| **W3 total** | | **~17h** | **1 meta-skill + Substack #21 + Vietnamese tutorial + 8 DMs** |

Sat Jul 25 ship gate:
- Substack #21 published with ≥ 500 views by end of day
- ≥ 1 reply from an outbound DM
- End-to-end install works cleanly on 2 fresh VMs

## Week 4 (Sun Jul 26 — Fri Aug 1) — skillsmp.com submissions + retro

| Day | Task | Effort | Deliverable |
|---|---|---|---|
| Sun Jul 26 | REST | 0h | — |
| Mon Jul 27 | skillsmp.com API test with 1 skill (`n-payment-pay`) | ~1h | 1 skill live on marketplace |
| Tue Jul 28 | Submit remaining 15 skills to skillsmp.com | ~2h | All 16 skills live on skillsmp.com |
| Wed Jul 29 | Anthropic Skills Catalog submission (PR to `anthropics/skills` if applicable) + Cursor MCP directory submission + LobeHub submission | ~2h | 3 additional catalog submissions |
| Thu Jul 30 | Day-30 KPI verification + retro doc | ~2h | Retro at `research/cross-product/2026-08-01-agent-skills-retro/` |
| Fri Aug 1 | Sprint retro Substack #22 + Vietnamese tutorial + close-out DMs | ~3h | Live retro post + tutorial |
| **W4 total** | | **~10h** | **16 skillsmp submissions + 3 catalog listings + retro Substack #22** |

Fri Aug 1 ship gate = **Day-30 gate**:
- 16 skills live on skillsmp.com (target 100%)
- ≥ 3 skills appear on skillsmp.com search first-page for their leading-word query (`fetchWithPayment`, `paidTool`, `hire an agent`)
- ≥ 500 aggregate installs across all 16 skills
- Substack #21 + #22 aggregate views ≥ 2 000
- 2 Vietnamese tutorials published
- ≥ 2 replies from outbound DMs

## Total effort

| Week | Hours | Deliverables |
|---|---:|---|
| W1 | 27 | 1 audit skill + 5 AGENTS.md + 1 root skill + 8 sub-skills |
| W2 | 21 | 5 new skills + 1 in-place upgrade + 1 MCP package |
| W3 | 17 | 1 meta-skill + Substack #21 + Vietnamese tutorial + 8 DMs |
| W4 | 10 | 16 skillsmp submissions + 3 catalog listings + retro |
| **Total** | **75** | **16 skills + 5 AGENTS.md + 1 MCP package + 2 Substacks + 2 tutorials + 11 DMs + 20 catalog surfaces** |

Wait — that's 75h, not the 55h claimed in the TL;DR. Let me reconcile:

- The TL;DR quoted the raw skill-writing effort (~53h from `04-gap-matrix.md` gap analysis)
- The Sprint plan adds Substack + tutorials + DMs + retro = +22h
- Actual Pham time is **~75h over 30 days = ~2.5 h/day** (still well within 60h/week cap)

The TL;DR should be updated: `~75h total, ~2.5h/day` not `~55h`.

## Day-30 KPIs (verified Fri Aug 1)

| # | Metric | Target | Method |
|---:|---|---:|---|
| K1 | Skills with ≤ 200 lines in `SKILL.md` body | 15 of 16 | `wc -l */SKILL.md` |
| K2 | Skills with ≤ 5 triggers | 12 of 16 | count `triggers:` block lines |
| K3 | Skills with ≥ 1 leading word repeated ≥ 3× | 16 of 16 | grep leading word per skill |
| K4 | Skills with explicit `disable-model-invocation` flag | 16 of 16 | grep frontmatter |
| K5 | Skills passing `brain-skill audit` | 16 of 16 | run audit command |
| K6 | Skills on skillsmp.com | 16 | curl skillsmp.com/api/skills |
| K7 | AGENTS.md files across 5 monorepos | 5 | `ls AGENTS.md` per repo |
| K8 | Substack posts published | 2 (#21 + #22) | check phamnim.substack.com |
| K9 | Vietnamese tutorials | 2 | check bilingual variants |
| K10 | Outbound DMs sent | 8 | tracked in `_ingest/dm-log.md` |
| K11 | payment-skill npm downloads/week | ≥ 700 | npm stats |
| K12 | Aggregate skill installs (skillsmp.com + host installers) | ≥ 500 | skillsmp.com + payment-skill install telemetry |
| K13 | GitHub stars on n-payment repo | +50 vs Jul 2 baseline | github.com/phamdat721701/n-payment |
| K14 | Reply from Matt Pocock / Anthropic Skills team | ≥ 1 | DM inbox |
| K15 | External PR against any of our skills | ≥ 1 | github notifications |

## Day-90 KPIs (target Fri Oct 30)

| # | Metric | Target | Rationale |
|---:|---|---:|---|
| K16 | Aggregate skill installs | ≥ 5 000 | 1% of `frontend-design`'s 277K install ceiling |
| K17 | Top skill (candidate: `n-payment-pay`) installs | ≥ 1 000 | Enough for skillsmp.com featured placement candidacy |
| K18 | External contributors | ≥ 2 (PRs merged) | Distribution flywheel starting |
| K19 | Anthropic Skills Catalog acceptance | ≥ 1 skill | `web3-agent-skills` or `n-payment` root |
| K20 | Enterprise pilot conversation from skillsmp.com lead | ≥ 1 | $5-25K/mo target |
| K21 | Payment-skill fork family npm downloads/week | ≥ 2 000 | 8-skill split multiplies discovery |
| K22 | skillsmp.com featured placement | ≥ 1 skill featured | driven by top-skill install count |

## Cross-product dependencies

Sprints running in parallel that these skills interact with:

1. **n-payment v0.30 marketplace federator** (ships Sep 21) — the `n-payment-paywall` skill will document the new `paidTool({}).publishTo([])` primitive once shipped. Timeline safe: our sprint ships Aug 1, federator ships Sep 21, we update the skill in v0.31.

2. **OpenX PRD-K** (shipped Jun 29) — `openx-marketplace` skill wraps the K1 Coinflow topup + K4 "Hire" verb changes. Timeline safe: PRD-K is live.

3. **HyperMove Sprint 1** (launches Aug 1) — `hypermove-webmcp` skill ships alongside the Sprint 1 launch. Timeline synergistic.

4. **v0.27 OWS overhaul** (Sep 22-28) — no direct dependency; wallet primitives don't change agent-skill surface.

5. **bd-team agent-OS upgrade** (Jun 16 — Jul 15) — the audit skill from G2 becomes the enforced quality gate for the bd-team skills already being written. Perfect timing.

## Substack #21 outline (Wed Jul 22 draft)

**Title:** *"The missing manual, applied — how we cut our 800-line agent skill into 8 and shipped 15 more"*

Sections:
1. Hook — Matt Pocock's quote about skill hell + the meta-observation that our own payment-skill was skill hell
2. What we found when we ran Pocock's rubric against our workspace (the 8-question audit table from `02-video-deep-dive.md`)
3. The split diagram — one 800-line file → 8 sub-skills + 8 new peer skills
4. The 30-day sprint plan
5. Free downloads: 16 SKILL.md files + writing-great-skills audit
6. Call to action: `npx web3-agent-skills setup`

Target: 2 000+ views, 3+ Substack subscribers, 1+ downstream partnership DM.

## The single ship-gate

**Fri Jul 11 (end of Week 1)** — if fewer than 3 of these 5 criteria are met:

1. `brain-skill audit` command runs and prints pass/fail per pillar
2. ≥ 8 payment-skill sub-skills exist as files under `payment/payment-skill/skills/`
3. Each sub-skill passes audit
4. Old monolithic SKILL.md has deprecation notice
5. 5 AGENTS.md files exist

...then freeze W2 W3 W4 scope, publish a 1-page retro on why W1 slipped, and re-scope around the weakest criterion. **This is the single decision point of the sprint.**
