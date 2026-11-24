# bd-team `_brain/` — operating-mind for the BD shop

> Theo Taba's locked frame: **People manage Agents that read/write a Brain.** This folder is the brain. It is read every morning and written every evening.
>
> Installed 2026-06-14 as Anchor B-4 of the [seller-hosted marketplace + $1000/day session](../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/).

## Folder structure

```
_brain/
├── README.md                            ← you are here
├── nim-memory-harness.md                ← nim-skill primitives wired in nim.json + recall discipline
├── product-state.md                     ← live product monorepo state (auto-regen; read every session)
├── cadence/
│   ├── daily-routine.md                 ← the hour-by-hour weekly routine (read every Mon)
│   ├── mon-ship-day.md                  ← every Friday locks one Mon ship commit
│   ├── cash-arrival-log.md              ← weekly cash + MRR
│   └── tech-pulse-cadence.md            ← weekly web3+AI research check (read every Mon)
├── sales/
│   └── lighthouse-pipeline.md           ← 5 named lighthouse sellers + status
├── product/                             ← (Week 5+) agent personas + skill chains
└── federation/                          ← (Week 5+) cross-product L6 trace ingest
```

## What goes here

- **Persistent context an agent (or Pham) reads to do its job.** Not research notes, not session deliverables — those live in `bd-team/research/`.
- Seven categories: `nim-memory-harness.md` (which nim-skill primitives are wired + recall discipline), `product-state.md` (product ↔ workspace mirror; auto-regen by `/product-sync`), `cadence/` (the rhythm), `sales/` (the pipeline), `product/` (agent personas, Week 5+), `federation/` (cross-product brain ingest, Week 5+), `prompts/` (canonical prompts, ad-hoc as needed).

## What does NOT go here

- ❌ Research session output (lives in `research/<topic>/<date>/`)
- ❌ Templates (lives in `_templates/`)
- ❌ Brain-skill ingests (lives in `_ingest/`)
- ❌ Per-product brain (lives in each product monorepo's own `_brain/`)

## Read-order on Monday morning

1. **`product-state.md`** — refresh via `bash scripts/product-status.sh` first; check for drift
2. `cadence/daily-routine.md` — the rhythm
3. `cadence/mon-ship-day.md` — what locked last Friday for today
4. `sales/lighthouse-pipeline.md` — what to follow up on
5. `cadence/cash-arrival-log.md` — last week's actuals
6. `cadence/tech-pulse-cadence.md` — weekly check: is this the week to run Tech Pulse (web3 + AI frontier research)?

## Read-order on Friday afternoon (cash-gate retro)

1. **`product-state.md`** — refresh via `/cash-gate` Phase 0.a; flag any shipped commits since last Friday
2. `cadence/cash-arrival-log.md` — fill in this week's row
3. `sales/lighthouse-pipeline.md` — update conversion status (products that shipped this week may bump probabilities)
4. `cadence/mon-ship-day.md` — lock next Monday's commit
5. Append the cash-gate footer to today's research session

## When to update

- **Every session (auto):** `product-state.md` — refreshed pre-session by `/product-sync` at daily-research Phase 0.a and cash-gate Phase 0.a
- **Daily:** the lighthouse-pipeline status column (after each DM/Loom)
- **Friday:** cash-arrival-log + mon-ship-day + cash-gate session footer
- **Monthly:** archive the previous month and roll forward

## Cross-references

- Product-sync skill: [`../.claude/skills/product-sync/SKILL.md`](../.claude/skills/product-sync/SKILL.md)
- Product-state script: [`../scripts/product-status.sh`](../scripts/product-status.sh)
- Workflow upgrades source: [`../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/02-workflow-review.md`](../research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/02-workflow-review.md)
- AI-native install plan: [`../research/cross-product/2026-06-09-ai-native-upgrade-plan/`](../research/cross-product/2026-06-09-ai-native-upgrade-plan/)
- Theo Taba primitives: skills + skill-chains + brain (this folder is the brain primitive)
