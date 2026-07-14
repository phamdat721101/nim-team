# 07 — OpenX (fhe-ai-context) AI-Native Upgrade

**Per-product upgrade plan for OpenX. Goal: install all 5 capabilities by Day 14. Gstack 44/45 — highest-scoring per-product upgrade in the workspace.**

## What we're doing in one sentence

OpenX already has most of the AI-native shape — `workflowRunner.ts` runs DAG skill chains in production, `cognitiveMemoryService.ts` is a buyer-facing brain, MemWal is per-agent brain, the v3-marketplace already lists workflow-as-product. The 14-day upgrade adds the **operator-facing brain** + authors `SKILL.md` per workflow + ships the **first marketplace where every listing is a Theo-Taba-shaped skill chain**.

## Why OpenX is highest-priority and easiest

OpenX's readiness score is **4/15** today (vs 2-3 for the others) because:

- Skills marketplace v1+v2 already shipped — sellers publish workflow manifests in YAML
- `workflowRunner.ts` runs 7-step skill chains autonomously ($0.90/run, 7 attestations, <90 s)
- `cognitiveMemoryService.ts` consolidates L1→L2→L3 memory autonomously
- MemWal namespaces are per-agent brain, already production
- `openx-mcp` package ships 5 MCP tools

The gap = (a) human-readable `.md` per skill, (b) operator-facing brain (the team's own context), (c) capture/curate cron for *operator* signal (not buyer signal which already exists). All three are 14-day moves.

## What ships

### A. Skills library (`fhe-ai-context/_skills/`) — 8 skills, ~3 hrs

```
fhe-ai-context/_skills/
├── README.md
├── marketplace-search.md             (LLM concierge skill)
├── agent-invoke.md                   (paid 402 invocation)
├── workflow-run.md                   (paid 402 workflow execution)
├── brain-search.md                   (cognitive memory L1-L3 search)
├── brain-publish.md                  (write to MemWal namespace)
├── seller-onboard.md                 (5-step seller wizard as skill)
├── buyer-discover.md                 (concierge search + ranking)
└── escrow-attest.md                  (TEE attestation + on-chain receipt)
```

These mirror the 5 MCP tools in `packages/openx-mcp/src/index.ts` plus 3 new ones for the `seller-onboard`, `buyer-discover`, `escrow-attest` flows that exist in code but aren't yet skills.

### B. Skill chains (`fhe-ai-context/_skill-chains/`) — 5 chains, ~4 hrs

```
fhe-ai-context/_skill-chains/
├── marketing-workflow.md             (the 7-step workflow already running in smoke-marketing-workflow.ts)
├── sales-prep-workflow.md            (research → competitor-deep-dive → custom-pitch → email-template)
├── weekly-research.md                (autoresearch → synthesize → publish-to-marketplace)
├── daily-content.md                  (Substack-draft skill chain — runs daily on Vercel cron)
└── customer-onboarding.md            (signup → first-call → activation → upsell-trigger)
```

Each chain is *the markdown shape* of an existing TypeScript workflow. No code rewrite. The chain `.md` is the **canonical declaration** that gets read by both humans and agents; the TypeScript `workflowRunner.ts` is the **executor**.

The killer move: **once authored as `.md`, every chain becomes a marketplace listing**. Sellers can fork a chain (copy + edit), publish their fork as a paid product. **OpenX becomes the first marketplace where every product is a fork-able skill chain.**

### C. Brain (`fhe-ai-context/_brain/`) — Day 9 deliverable, ~5 hrs

```
fhe-ai-context/_brain/
├── README.md
├── customers/                        (per-buyer-wallet folder)
│   └── 0xAbC.../
│       ├── purchases.md              (auto-curated from paid_calls table)
│       ├── memory-summary.md         (cognitiveMemory L2 distillation)
│       └── notes.md                  (manual partner notes)
├── sellers/                          (per-seller-wallet folder)
│   └── 0xDeF.../
│       ├── agents.md                 (their published agents from agents table)
│       ├── earnings.md               (curated paid_calls summed)
│       └── retention-signals.md
├── decisions/                        (PRDs migrate here from docs/)
│   ├── 2026-06-01-marketplace-v1.md
│   ├── 2026-06-08-agentcash-blockrun-marketplace-master.md
│   ├── 2026-06-09-seller-first-onboarding-v2.md
│   └── 2026-06-09-ai-native-upgrade.md (this plan)
├── inbox/                            (raw capture)
├── traces/                           (cutting-room-floor; AgentCash + BlockRun + AGNT8X teardowns NOT picked)
├── integrations/                     (per-rail: stripe-connect, x402-base, x402-solana, mpp-tempo, sui-usdc, rlusd, iusd, mgusd)
├── markets/                          (the 8 sub-marketplaces: agents, workflows, skills, brains, ...)
└── operators/pham/...
```

Migration: every `docs/prd/*` and `docs/pitch/*` and `docs/design/*` moves into `_brain/decisions/`. Plus `docs/PROJECT_CONTEXT.md` (25 KB) splits one md per top-level subsection into `_brain/integrations/<rail>/` and `_brain/markets/<sub-market>/`.

### D. Capture cron — Day 18 deliverable, ~3 hrs

`vercel/cron/capture/openx.ts` runs hourly. Sources:

| Source | Captured artefact | Why |
|---|---|---|
| **`paid_calls` table** (every paid 402) | One md per call → `_brain/customers/<wallet>/calls/<ts>.md` | Highest signal — the customer-experience-feedback Theo describes |
| **`agents` + `brains` tables** (new publishes) | One md per new listing → `_brain/sellers/<wallet>/agents/<id>.md` | High |
| **GitHub commits to phamdat/fhe-ai-context** | One md per commit | Medium |
| **Sui / Fhenix / Walrus / MemWal news** | Per-source feed | Medium |
| **Substack mentions of OpenX** | New posts | Medium |
| **AgentCash / BlockRun / x402scan ranking changes** | Daily competitor-pricing scan | Medium-high |

The killer signal here is **paid-call telemetry** — every 402 settles a piece of customer signal that the next concierge query can use to rank better.

### E. Curate cron — Day 20 deliverable, ~3 hrs

`fhe-ai-context/_skills/librarian.md` runs hourly:

```
inbox item → classify → decide:
   ├─ FILE paid-call → /_brain/customers/<wallet>/calls/<ts>.md (auto-summarize)
   ├─ FILE seller-publish → /_brain/sellers/<wallet>/agents/<id>.md
   ├─ FILE GitHub commit → /_brain/decisions/<sha>.md
   ├─ IGNORE (sui mainnet random rebalance, not relevant to OpenX)
   └─ TRIGGER:
        ├─ "seller-followup" (when buyer hits 5+ paid calls on one agent)
        ├─ "competitor-mention-watch" (AgentCash / BlockRun listings change)
        ├─ "concierge-quality-eval" (when concierge picks something below median)
        └─ "v2-marketplace-release-cycle" (CHANGELOG drift)
```

### F. The killer first-of-its-kind: Theo-Taba-shaped skills marketplace

This is the *narrative unlock* for OpenX:

> **"OpenX is the first AI agent marketplace where every product is a Theo-Taba-shaped skill chain — a markdown file you can read before paying, fork after paying, eval against your own data, and republish as your own listing."**

Every workflow listing on `/marketplace/workflow/<slug>` shows:
- The full `.md` of the chain
- Every skill it composes
- Every step's eval rubric
- Past run results (anonymised)
- Average runtime, average cost, average eval score

This is **fork-able skills as commerce**. AgentCash sells access to USDC payments. BlockRun sells API keys. **OpenX sells the actual cognitive workflow** — the markdown that knows how to do the job.

By Day 14, the marketplace surface ships:
- 5 reference skill chains (the 5 in section B above), authored by Pham
- "Fork this chain" button — clones the markdown to seller's account
- "Publish my fork" flow — markdown + new pricing + new attestation

**Revenue model:**
- Fork fee — $5-50 one-time per fork (= "buy the recipe")
- Per-execution fee — $0.50-5 (= "run my recipe on your data")
- Every fork's runtime executions split: 5 % to original author + 95 % to seller (ride-along monetization for original authors who write the canonical 5)

**The composition unlock:** at Day 14, every Kinetic skill chain (5 of them — see [`06`](./06-kinetic-ai-native-upgrade.md)) and every n-payment skill chain (4 of them — see [`05`](./05-n-payment-ai-native-upgrade.md)) automatically ships as 9 reference listings on the OpenX marketplace. Day 30 = 19 reference listings live, all forkable.

## Day-by-day OpenX rollout (Days 8-14 of the cross-product sprint, plus capture/curate at Days 18-20)

| Day | Deliverable | Hours |
|---|---|---|
| 8 | Author 8 `_skills/*.md` files | 3 |
| 9 | `_brain/` folder live; migrate `docs/{prd,pitch,design}/` → `_brain/decisions/` | 5 |
| 10 | Author 5 `_skill-chains/*.md` files (matching the existing TS workflows) | 4 |
| 11 | Eval rubrics for 8 skills + 5 chains; update `workflowRunner.ts` to load chain manifests from `.md` (not just YAML) | 4 |
| 12 | Marketplace surface — render chain `.md` on `/marketplace/workflow/<slug>` (the "fork-able" UI) | 6 |
| 13 | Fork-and-publish flow + fork-fee + 5/95 split contract logic | 5 |
| 14 | First fork-and-publish e2e test; Substack #4.5 announcement of forkable skill chains | 3 |
| 18 | Capture cron deployed (Vercel) | 3 |
| 19 | Capture-yield audit + tuning | 1 |
| 20 | Curate cron + 4 trigger chains wired | 3 |

**Total Pham hours: ~37 hrs over 13 days (avg ~3 hrs/day).** OpenX is the lowest-risk product to upgrade — most of the infrastructure is already there.

## What this changes for users

**Before:** sellers publish workflow manifests in YAML; buyers see a card and a price; no idea what runs underneath.

**After:** every workflow is a public markdown chain you can read; every step has an eval rubric; every past run shows attestation hashes; **every product is fork-able**.

The marketing line: *"On other agent marketplaces you buy a black box. On OpenX you buy the recipe — and the recipe is markdown you can read, fork, and improve."*

## What this changes for the OpenX revenue model

Day 0 revenue model:
- 5 % platform fee on x402 paid calls
- Stripe Connect 5 % platform fee on credit-card buyer flows

Day 14 revenue model adds:
- **Fork fee** — 5-50 USD per fork × N forks/month
- **Original-author royalty** — 5 % of all fork-runtime revenue back to canonical chain author
- **Skill-chain marketplace listing fee** — $X per chain, $Y per execution

Day 30 target: 10 fork-able chains × 50 forks/month average × $20 fork fee = $10K/mo new revenue stream just from forking, plus per-execution recurring.

## What this changes for grants / BD

- **Sui Overflow 2026 Walrus track** — OpenX submission can show *every brain query is markdown-attested with Walrus storage of the chain manifest*. Strongest entry in the cohort.
- **Tatum × Walrus hackathon** — already won; the Day 14 markdown-as-listing surface is the natural follow-up demo.
- **AgentCash + BlockRun co-launch** — OpenX has the human-buyer surface they don't. Day 14 fork-able chains are *the* hook for an AgentCash blog co-post. Lighthouse-seller program activates here.
- **Substack #4.5** — 800-word announcement: "We just made every OpenX listing fork-able. The skill chain is the product." Drops Mon Jul 13.

## Risks + mitigations

| Risk | Mitigation |
|---|---|
| Sellers don't fork — they just buy executions | Bootstrap with the 9 reference chains (5 Kinetic + 4 n-payment) authored by Pham. Each gets seeded with 1 paid execution to demo the UX. |
| Fork-fee economics misprice | Day 14 launch with $5 fork-fee floor + $50 ceiling per chain; observe; adjust Day 30 with retro skill chain output. |
| Markdown chains overlap with existing YAML manifests | Day 11 migration path: `workflowRunner.ts` reads BOTH `.md` (preferred) and YAML (legacy). Auto-converts on first load. Drop YAML support Day 60. |
| Concierge can't rank fork-able chains well | Concierge already ranks via TF-IDF + LLM compact projection. Add `kind: 'forkable-chain'` filter; weight 1.5× for new sellers (boost discovery). |
| Eval rubric authoring eats time | Steal eval format from Theo's reference. Each rubric = 5 yes/no questions. Author by Claude Opus 4.8 from the chain `.md` itself; Pham reviews + edits. ~5 min per rubric. |

## Connection to cross-product

- Every n-payment skill chain (Day 21) ships as a free reference listing on OpenX (Day 21 ride-along).
- Every Kinetic skill chain (Day 30) ships as a free reference listing on OpenX (Day 30 ride-along). 
- **Cross-product chain** — `daily-research-substack` chain composes: bd-team's `autoresearch-8-segment` skill → bd-team's `gstack-15-frame` skill → bd-team's `draft-substack` skill. Sells on OpenX for $X/exec.
- **Operator's brain → product brain bridge** — paid-call telemetry on OpenX writes to both `fhe-ai-context/_brain/customers/<wallet>/` AND `bd-team/_brain/customers/<wallet>/`. One customer, three products, one unified memory.

After Day 14, OpenX is no longer "an AI agent marketplace." It's the first **Theo-Taba-shaped skills marketplace** — every product is markdown, every product is fork-able, every product compounds in value as the brain grows.

## What pre-existing OpenX work this DOESN'T change

- The Fhenix CoFHE encryption layer is unchanged (`BrainKeyVaultV2` + `WrappedStablecoin` stays)
- The Sui Move contracts are unchanged
- The Seal IBE / Walrus / MemWal substrate is unchanged
- The 23 API routes stay; new routes are *additive* (`POST /v3/marketplace/workflow/:slug/fork`, `POST /v3/marketplace/workflow/:slug/publish-fork`)
- The seller-first PRD-14/15/16 from 2026-06-09 stays; the 5-step wizard already supports kind=workflow

The AI-native upgrade is **purely additive**. Byte-identical rollback is preserved via `FEATURE_AINATIVE_FORK_PUBLISH=false`. Daily smoke tests stay green throughout.
