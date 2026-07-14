# 03 — AI-Native Readiness Scoring (per product, per capability)

> Scoring matrix locking the **gap between today and AI-native** for each of the 4 surfaces. Score 0-3 per cell. Total score sets priority order. Treat this as the punch-list for the 30-day rollout.

## The 5 capabilities × 4 surfaces matrix

Capabilities (from [`01-source-of-ai-native-thesis.md`](./01-source-of-ai-native-thesis.md)):

| # | Capability | What it means in plain text |
|---|---|---|
| C1 | **Skills library** | one md file per named skill; trigger phrases + I/O + steps + tools + eval rubric |
| C2 | **Skill chains** | named markdown that fires multiple skills sequentially; auditable trace per run |
| C3 | **Brain folder** | agent-readable folder tree with `inbox/`, `customers/`, `skills/`, `decisions/`, `traces/` |
| C4 | **Capture cron** | hourly job that pulls signal from external surfaces (Slack/email/GitHub/Linear/Substack) into `inbox/` |
| C5 | **Curate cron** | librarian skill that decides file/ignore/trigger on every inbox item, runs after capture |

Score: 0 = absent · 1 = partial / implicit · 2 = exists, manually run · 3 = production, agent-callable, on cron.

| Surface | C1 Skills | C2 Chains | C3 Brain | C4 Capture | C5 Curate | Total /15 | Autonomy now (/4) | Autonomy target |
|---|---|---|---|---|---|---|---|---|
| **n-payment** | 1 | 1 | 0 | 0 | 0 | **2** | 2-3 | 4 (self-funding loop) |
| **Kinetic** | 1 | 1 | 0 | 1 | 0 | **3** | 2-3 | 4 (validator-consensus AI) |
| **OpenX** | 1 | **2** | 1 | 0 | 0 | **4** | 3 | 4 (workflow-of-workflows) |
| **bd-team** | 0 | 0 | **2** | 0 | 0 | **2** | 2 | 3 (auto-edits on for routine PRDs) |
| **Cross-product (sum)** | 3 | 4 | 3 | 1 | 0 | **11/60** | — | — |

The whole workspace scores **11 out of a possible 60** on AI-nativeness today. Target: **45/60 by Day 30** (3-of-3 across the 5 capabilities for at least 3 of the 4 surfaces).

## Detailed scoring per cell (with evidence + the specific Day-N task to close it)

### n-payment

- **C1 Skills (1/3)** — *Partial.* Have 5 bash skills under `skills/pay-*.sh`. They're agent-callable but not markdown, no trigger phrases, no eval rubric. **Closing task:** Day 1 — convert the 5 bash skills to `n-payment/_skills/{pay-flare-x402, pay-goat-x402, pay-morph-x402, pay-rlusd-multichain, pay-spacerouter, pay-stellar-mgusd}.md` with frontmatter (name, triggers, args, tools, eval). Add 2 more: `pay-xrpl-rlusd-vault.md` + `pay-xrpfi-roundtrip.md`.
- **C2 Skill chains (1/3)** — *Implicit.* `selectRlusdCorridor` + `selectIusdCorridor` + `selectAsset` are skill chains in TypeScript. **Closing task:** Day 4 — author `n-payment/_skill-chains/{rlusd-corridor, iusd-corridor, asset-router, xrpfi-roundtrip}.md`. Each is a 30-line doc that names the skills, their order, the inputs/outputs of each step, and the trace format.
- **C3 Brain (0/3)** — *Absent.* No `n-payment/brain/` folder. Closest thing is `docs/` which is unstructured. **Closing task:** Day 7 — create `n-payment/_brain/{customers, decisions, traces, releases, integrations}/` with seed READMEs.
- **C4 Capture (0/3)** — *Absent.* **Closing task:** Day 14 — Vercel Cron capturing GitHub commits + npm download stats + Substack drafts + relevant XRPL/Stellar/Wormhole news → `n-payment/_brain/inbox/<source>/<timestamp>-<slug>.md`.
- **C5 Curate (0/3)** — *Absent.* **Closing task:** Day 16 — `n-payment/_skills/librarian.md` runs every hour, files inbox into `_brain/`, triggers `release-notes-draft` skill chain when `CHANGELOG.md` updates.

### Kinetic (signal)

- **C1 Skills (1/3)** — *Partial.* The 5-stage `content_engine.py` pipeline is implicit: harvest, analyze, narrate, visual, assemble. **Closing task:** Day 2 — convert each stage to `signal/_skills/{harvest-tokens, analyze-conviction, narrate-card, visual-card, assemble-card}.md`. Add `agent_engine.py` as `signal/_skills/{argue-bull, argue-bear, argue-macro, argue-flow, argue-tech, judge-debate}.md` (5 advocate roles + 1 judge). Total 11 skills.
- **C2 Skill chains (1/3)** — *Implicit.* `agent_runner.py` per-user 10-min cron is a skill chain. **Closing task:** Day 5 — author `signal/_skill-chains/{generate-card, run-debate, autonomous-swiper, lp-recipe, vault-allocation}.md`. The `generate-card` chain is the most consequential: it ties the 11 atomic skills into the production card pipeline.
- **C3 Brain (0/3)** — *Absent.* All product context lives in one 34 KB `product_context.md`. **Closing task:** Day 8 — split into `signal/_brain/{cards, customers, decisions, traces, contracts}/` with the existing PRDs migrating into `_brain/decisions/`.
- **C4 Capture (1/3)** — *Partial.* `news_aggregator.py` + `sosovalue_client.py` capture *external* market data into the cards table. None capture *operator* signal. **Closing task:** Day 15 — extend the capture to include GitHub commits to `phamdat/signal`, Substack drafts mentioning Kinetic, and (the killer move) **swipe outcomes** — every APE/FADE that resolves becomes a brain note on what worked/didn't.
- **C5 Curate (0/3)** — *Absent.* **Closing task:** Day 17 — librarian routes `inbox/swipes/` outcomes into `_brain/cards/<token>/<date>-resolution.md` so the next card on that token can read its own history.

### OpenX (fhe-ai-context) — closest to AI-native already

- **C1 Skills (1/3)** — *Partial.* `packages/openx-mcp/src/index.ts` has 5 MCP tools but no human-readable `SKILL.md`. The marketplace *sells* skill manifests but they're YAML, not Theo-shaped markdown. **Closing task:** Day 3 — author `fhe-ai-context/_skills/{marketplace-search, agent-invoke, workflow-run, brain-search, brain-publish, seller-onboard, buyer-discover, escrow-attest}.md`. Plus convert the 5 marketplace-listed skill manifests to full `SKILL.md`s — turn OpenX into the *first marketplace where sellers ship Theo-Taba-shape skills*.
- **C2 Skill chains (2/3)** — **Best in workspace.** `services/workflowRunner.ts` runs DAG workflows; `smoke-marketing-workflow.ts` is a 7-step skill chain in production. Missing: human-readable `_skill-chains/*.md`. **Closing task:** Day 6 — author `fhe-ai-context/_skill-chains/{marketing-workflow, sales-prep-workflow, weekly-research, daily-content, customer-onboarding}.md`. Each one *describes* the workflow that workflowRunner.ts already runs.
- **C3 Brain (1/3)** — *Partial.* `cognitiveMemoryService.ts` is per-buyer brain (L1/L2/L3). MemWal namespaces are per-agent brain. **Operator brain (the team's own context) is missing.** **Closing task:** Day 9 — create `fhe-ai-context/_brain/` with the same shape as bd-team's. The PRDs in `docs/prd/` move into `_brain/decisions/`.
- **C4 Capture (0/3)** — *Absent.* **Closing task:** Day 18 — capture GitHub commits, Sui/Fhenix/Walrus/MemWal news, Substack mentions, marketplace seller signups. Crucially capture **paid-call telemetry** from `paid_calls` table → `_brain/inbox/paid-calls/` (this is the operator-facing customer signal the brain feeds on).
- **C5 Curate (0/3)** — *Absent.* **Closing task:** Day 20 — librarian routes paid-call outcomes into `_brain/customers/<wallet>/`; trigger `seller-followup` skill chain when a buyer hits 5+ paid calls.

### bd-team (the BD ops shop)

- **C1 Skills (0/3)** — *Absent for bd-team specifically* (Pham's `~/.kiro/skills/` global catalog has 100+, but none scoped to bd-team). **Closing task:** Day 1 — author `bd-team/_skills/{ingest-and-synthesize, draft-prd, draft-substack, market-scan, competitive-teardown, grant-application, weekly-retro, gstack-15-frame, autoresearch-8-segment, brainstorm-plays, write-pitch-deck, write-cold-email, write-tweet-thread}.md`. ~12 skills, ~3 hours total to author.
- **C2 Skill chains (0/3)** — *Absent.* But every research session is implicitly a skill chain. **Closing task:** Day 4 — author `bd-team/_skill-chains/{new-session, daily-cycle, weekly-cycle, grant-submission, hackathon-submission, substack-cycle}.md`. The `new-session` chain mirrors Theo's proposal-from-prospect demo.
- **C3 Brain (2/3)** — *Production-grade*, just not labelled. The whole `research/<topic>/<date>-<slug>/` tree IS the brain. **Closing task:** Day 1 — rename / add: `bd-team/_brain/inbox/` (= `_ingest/`), `bd-team/_brain/customers/` (= existing `research/<topic>/` for partner topics), `bd-team/_brain/decisions/` (a new top-level for capital allocation calls), `bd-team/_brain/traces/` (the cutting-room-floor of past research sessions that didn't ship).
- **C4 Capture (0/3)** — *Absent.* Pham manually runs `~/.brain-skill/bin/brain-skill ingest <url>` per source. **Closing task:** Day 13 — Vercel Cron + Notion-watch + Gmail-label-watch trigger brain-skill ingest into `bd-team/_brain/inbox/<source>/`. Plus an iOS Shortcut for voice-memo capture (deferred to Day 25).
- **C5 Curate (0/3)** — *Absent.* Pham IS the librarian. **Closing task:** Day 19 — `bd-team/_skills/librarian.md` runs hourly, files into the right `_brain/<topic>/` folder, triggers `new-session` skill chain when an inbox item meets the "potential research topic" eval rubric.

## Priority order (highest leverage first)

Compute = (total readiness gap) × (autonomy upside) × (cross-product compounding).

| Rank | Surface | Why first |
|---|---|---|
| **1** | **bd-team** | Lowest readiness (2/15) but **highest leverage** — every other product's brain is shaped after bd-team's. Brain is already 2/3 just unlabelled. Skill+chain authoring is fastest here (Pham's tacit knowledge is dense). 3 days of work compounds across all 3 products. |
| **2** | **OpenX** | Best baseline (4/15). The workflowRunner + cognitiveMemory is already production. Adding the operator brain + skills library + capture cron makes OpenX the first marketplace where sellers ship Theo-Taba-shaped skills — *first-mover claim is permanent.* |
| **3** | **n-payment** | Lowest readiness (2/15) but highest revenue-attached upside (765 weekly downloads, 36 versions, agent-payment market). The v0.24 self-funding-loop already in design IS autonomy level 4 — pairing it with skills + brain compounds. |
| **4** | **Kinetic** | Middle readiness (3/15). Highest narrative density (Tinder swipe + agent debate). The v2 Somnia-native sprint is already scheduled and its validator-consensus AI is itself a level-4 primitive. Adding skills + brain after that sprint is cleanest. |

**Rollout order in [`09-30-60-90-action-plan.md`](./09-30-60-90-action-plan.md):**

```
Days 1-7:    bd-team brain + skills + skill-chains  (foundational)
Days 8-14:   OpenX brain + 8 skills + 5 skill chains (most-leveraged product)
Days 15-21:  n-payment brain + 8 skills + 4 skill chains + capture cron (revenue-attached)
Days 22-30:  Kinetic brain + 11 skills + 5 skill chains + swipe-outcome capture (narrative)
```

## What "AI-native" looks like at the end of Day 30

```
              ┌──── bd-team/_brain/ ────┐
              │  inbox/  customers/      │
              │  decisions/  traces/     │   ← capture cron + librarian curate cron
              │  _skills/  _skill-chains │     run hourly. Pham edits 1-2 things/day
              └──────────────┬───────────┘     (level 3 autonomy).
                             │
       ┌─────────────────────┼─────────────────────┐
       ▼                     ▼                     ▼
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│ n-payment/   │      │  signal/     │      │  fhe-ai-     │
│ _brain/      │      │  _brain/     │      │  context/    │
│ + 8 skills   │      │  + 11 skills │      │  _brain/     │
│ + 4 chains   │      │  + 5 chains  │      │  + 8 skills  │
│ + capture cron      │  + capture     │  + 5 chains  │
│   (XRPL +    │      │   (swipes)   │      │  + capture   │
│    GitHub +  │      │              │      │   (paid-call │
│    Substack) │      │              │      │   telemetry) │
└──────────────┘      └──────────────┘      └──────────────┘
       │                     │                     │
       └─────────────────────┼─────────────────────┘
                             ▼
                  Customers experience output
                             │
                             ▼
                Signal flows back into each brain
                  + cross-pollinates via shared
                  bd-team/_brain/customers/<wallet>/
                  (one customer, three products,
                   one brain note about them)
```

The cross-pollination point in the diagram is the *single biggest cross-product unlock*: a paying OpenX buyer who also runs a Kinetic agent who also calls n-payment paid endpoints generates **three signals into one brain note**, which makes the next interaction across all three products *richer*.

## What the readiness score predicts about the Gstack score

The 11/60 today vs 45/60 at Day 30 readiness gap maps directly to:

- F1 (cash flow > narrative) goes 1 → 3 because brain compounds for free on top of existing infra
- F3 (only-X) goes 2 → 3 because *no other agentic operator* in our segment runs all 5 capabilities across all 4 surfaces
- F6 (reflexive loop) goes 1 → 3 because that diagram above IS the reflexive loop made concrete
- F11 (convenience moat) goes 2 → 3 because the chat-message-to-skill-chain UX is the convenience moat
- F12 (composability) goes 1 → 3 because the cross-pollination point is the composability primitive

Detail in [`04-gstack-15-frame-applied.md`](./04-gstack-15-frame-applied.md).
