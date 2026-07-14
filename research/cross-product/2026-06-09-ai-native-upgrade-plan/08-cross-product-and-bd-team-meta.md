# 08 — Cross-Product Composition + bd-team as Lighthouse AI-Native Org

> The piece that makes the 30-day upgrade compound. Each product brain is one node; the cross-product loops are the edges; bd-team is the central hub. Without this file, the per-product upgrades are 3 × independent gains. With it, they're 1 × compounding gain.

## The cross-product brain graph

```
                    ┌────────────────────────────────┐
                    │   bd-team/_brain/              │
                    │   (the operator brain)         │
                    │                                │
                    │   customers/<wallet>/          │ ← shared customer view
                    │   decisions/                   │ ← capital allocation calls
                    │   _skills/                     │ ← BD ops + research skills
                    │   _skill-chains/               │ ← grant cycle, Substack cycle
                    │   inbox/                       │ ← capture from all 4 surfaces
                    │   curated-by: librarian        │ ← hourly cron
                    └────────┬───────────────────────┘
                             │
        ┌────────────────────┼─────────────────────────────┐
        │                    │                             │
        ▼                    ▼                             ▼
 ┌────────────────┐  ┌────────────────────┐  ┌──────────────────────┐
 │ n-payment/     │  │ signal/            │  │ fhe-ai-context/      │
 │ _brain/        │  │ _brain/            │  │ _brain/              │
 │ + _skills/     │  │ + _skills/         │  │ + _skills/           │
 │ + _skill-chains│  │ + _skill-chains    │  │ + _skill-chains      │
 │                │  │                    │  │                      │
 │ customer view: │  │ customer view:     │  │ customer view:       │
 │  paid-call     │  │  swipe-history +   │  │  paid-call +         │
 │  telemetry     │  │  trade-pnl         │  │  agent-publish       │
 └───────┬────────┘  └──────────┬─────────┘  └──────────┬───────────┘
         │                      │                       │
         └──────────────────────┼───────────────────────┘
                                ▼
                  shared customers/<wallet>/ folder
                  written-to by all 3 product
                  capture crons; read by all 3
                  product skill chains.
```

**The unification rule:** every customer-facing event (paid call, swipe, agent-publish, trade) writes a brain note under both:
- `<product>/_brain/customers/<wallet>/calls/<ts>.md` — product-local detail
- `bd-team/_brain/customers/<wallet>/<product>-<ts>.md` — cross-product summary

The next interaction with that wallet, *on any product*, reads the unified summary. Three products feel like one to the customer.

## Cross-product skill chains (the composability primitives)

5 chains worth authoring. Each is a 1-day implementation once the per-product pieces from [`05-07`](./05-n-payment-ai-native-upgrade.md) are in place.

### Chain 1: `cross-product-customer-note`

**Trigger:** any product's capture cron emits a customer event (paid call / swipe / agent-publish / trade).
**Steps:**
1. Read product-local event from `<product>/_brain/inbox/`
2. Lookup wallet in `bd-team/_brain/customers/<wallet>/index.md`
3. Compose unified note: `<wallet>-<ts>-<product>-<event-summary>.md`
4. Append to `bd-team/_brain/customers/<wallet>/`
5. If wallet hits a milestone (5+ events / $500+ trade-volume / 3+ products active), trigger `customer-followup-pham`

**Eval:** wallet → unified note time ≤ 60 s.

### Chain 2: `kinetic-content-card-from-n-payment-release`

**Trigger:** n-payment ships v0.X.0 (CHANGELOG drift on `chore: release`).
**Steps:**
1. Read CHANGELOG diff via n-payment capture cron
2. Identify which chains/protocols changed
3. For each changed chain, query Kinetic's pool/token universe via `lp_advisory.py` for relevant LP positions
4. Run Kinetic's `lp-recipe` skill chain with the new SDK-supported chain
5. Mint a Kinetic LP card on the appropriate token + write to `signal/_brain/cards/<token>/`
6. Card surfaces in the Tinder feed within 5 minutes of n-payment release

**Eval:** % of n-payment minor releases that produce ≥1 new Kinetic card (target: ≥ 70%).

### Chain 3: `n-payment-treasury-rebalance-from-kinetic-verdict`

**Trigger:** Kinetic verdict resolves with eval-score ≥ 0.85 (high-confidence APE/FADE).
**Steps:**
1. Read resolved verdict from `signal/_brain/cards/<token>/verdicts/`
2. Lookup n-payment treasury state in `n-payment/_brain/customers/<self-wallet>/treasury.md`
3. If verdict is APE on token + treasury holds ≥ $X idle stables, swap a position-sized amount via `pay-rlusd-multichain` skill
4. Write trade record to both `n-payment/_brain/traces/` and `signal/_brain/customers/<self-wallet>/trade-pnl.md`
5. After 24h, read resolution and update both records

**Eval:** % of high-confidence verdicts that produce a treasury action (target: ≥ 30%; conservative — most verdicts will be on non-treasury-relevant tokens).

### Chain 4: `openx-agent-publish-from-substack-draft`

**Trigger:** Pham finishes a Substack draft mentioning a workflow that doesn't exist on OpenX yet.
**Steps:**
1. bd-team capture cron picks up Substack draft → `bd-team/_brain/inbox/substack/<slug>.md`
2. Librarian decides "trigger" if draft contains a complete skill chain
3. Extract skill chain from draft
4. Author a `_skill-chains/<chain-slug>.md` (canonical markdown)
5. Mint as forkable workflow listing on OpenX via `seller-publish` skill
6. Auto-promote on Substack post via "Available on OpenX" footer

**Eval:** new Substack post → OpenX listing time ≤ 60 min after Pham hits "publish."

### Chain 5: `bd-team-grant-application-cycle`

**Trigger:** grant-deadline-watch detects an upcoming deadline (e.g., XRPL Grants Wave 9, Sui Overflow, Initia VIP).
**Steps:**
1. Identify which product the grant is for (`grant.target = 'n-payment' | 'kinetic' | 'openx'`)
2. Pull the most recent product `_brain/decisions/` doc
3. Run Theo's proposal skill chain (`build_proposal_microsite → copy_skill → qa_skill`) tailored to the grant's rubric
4. Generate a 5-page application draft + supporting links from the product brain
5. File draft into `bd-team/_brain/decisions/<grant>-<product>-<date>.md`
6. Slack/Telegram ping Pham for review + submission

**Eval:** new grant draft within 24 hr of deadline detection. Grant submission win-rate ≥ 60% over 90 days (current: ~50%).

## bd-team as lighthouse AI-native org

Theo: *"There's no AI-native org without AI-native people."* — Pham is the operator. The single biggest leverage point in the entire workspace is **Pham going from autonomy level 2 to level 3** on routine BD work.

### What bd-team looks like at Day 30

**Before:**
- Every research session = approve-approve-approve
- Every PRD = hand-typed by Pham
- Every Substack draft = 4-6 hours of writing per post
- Every grant application = research → draft → review → submit, 8+ hours per grant
- Every BD cold email = bespoke

**After:**
- Every research session = `/new-session <topic>` skill chain runs ingest-and-synthesize, drafts the README + 00-tldr + content files, Pham edits 1-2 things
- Every PRD = `/draft-prd <feature>` skill chain reads the relevant brain folders + drafts the PRD; Pham reviews
- Every Substack draft = `/draft-substack <topic>` reads recent inbox + decisions + traces, drafts; Pham edits
- Every grant application = `bd-team-grant-application-cycle` chain runs autonomously
- Every BD cold email = `/draft-email <prospect>` reads `customers/<prospect>/` if exists, drafts personalized

**Time savings (per the 2026-06-07 ai-as-employee session, with Day-30 brain installed):** ~20-25 hrs/week reclaimed = ~$15K-$30K/mo shadow-labor cost.

### bd-team skills + chains (Day 1-7)

| Skill / Chain | Replaces | First customer |
|---|---|---|
| `_skills/ingest-and-synthesize.md` | Manual `~/.brain-skill/bin/brain-skill ingest <url>` + reading | Every new YouTube/PDF/URL Pham consumes |
| `_skills/draft-prd.md` | Pham hand-typing PRDs in `payment/n-payment/docs/` | Next n-payment PRD (likely v0.25) |
| `_skills/draft-substack.md` | Pham writing Substack from scratch | Substack #5 (the AI-native upgrade post) |
| `_skills/market-scan.md` | Manual autoresearch | Weekly competitor watch (every Mon) |
| `_skills/competitive-teardown.md` | Manual teardown of new competitor | Next AgentCash / BlockRun / x402scan release |
| `_skills/grant-application.md` | Manual grant-app writing | Next grant deadline (XRPL Grants Wave 9 expected July) |
| `_skills/weekly-retro.md` | Sunday-night Pham reflection | Every Sunday |
| `_skills/gstack-15-frame.md` | Manual frame application | Every new BD play |
| `_skills/autoresearch-8-segment.md` | Manual market scan | Every product release cycle |
| `_skills/brainstorm-plays.md` | Manual brainstorm pre-PRD | Every new feature consideration |
| `_skills/write-pitch-deck.md` | Manual deck assembly | Next investor / hackathon deck |
| `_skills/write-cold-email.md` | Manual email draft | Every BD outreach |
| `_skills/write-tweet-thread.md` | Manual Twitter posting | Daily growth thread |
| `_skill-chains/new-session.md` | Manual workflow described in `_templates/session-README.md` | Every research session from Day 7 onward |
| `_skill-chains/daily-cycle.md` | Pham's daily morning ritual | Every weekday |
| `_skill-chains/weekly-cycle.md` | Pham's Sunday-night planning | Every Sunday |
| `_skill-chains/grant-submission.md` | Wraps `grant-application` skill | Every grant deadline |
| `_skill-chains/hackathon-submission.md` | Wraps the hackathon prep cycle | Every hackathon Pham enters |
| `_skill-chains/substack-cycle.md` | Wraps idea → draft → publish → cross-post | Every Substack post |

### bd-team brain seed (Day 1)

The brain folder already exists in shape. The Day 1 move is **labelling and seeding**:

```bash
# Day 1, ~30 min
mkdir -p bd-team/_brain/{inbox,customers,decisions,traces,operators/pham,tools}
mkdir -p bd-team/_skills bd-team/_skill-chains
ln -s ../_ingest bd-team/_brain/inbox/_raw       # the existing _ingest folder is the raw inbox

# Move existing research-session strategic decisions into _brain/decisions:
# (copy first; remove original after Day 30 once link integrity is checked)
# Examples (selected highest-leverage):
cp research/cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/01-15-frames.md \
   bd-team/_brain/decisions/2026-06-03-15-frames-locked.md
cp research/cross-product/2026-06-07-ai-as-employee-business-frame/01-thesis.md \
   bd-team/_brain/decisions/2026-06-07-ai-as-employee-thesis.md
cp research/cross-product/2026-06-09-ai-native-upgrade-plan/01-source-of-ai-native-thesis.md \
   bd-team/_brain/decisions/2026-06-09-ai-native-thesis-locked.md
```

The point of seeding is the brain is *already useful Day 2*. The librarian can curate from a non-empty starting state.

## The startup-idea-framework lens (Theo's outro applied to bd-team)

Theo: *"Niche × high-frequency = killer cell. Niching axes: industry × function × company size."*

Applied to bd-team's BD service offering:

| Axis | Pham's natural niche |
|---|---|
| **Industry** | Web3 / agentic-AI / agent-economy |
| **Function** | BD / DevRel / grant-strategy / hackathon-prep |
| **Company size** | solo founders + ≤10-person teams (the AI-acceleration sweet spot) |

The killer-cell offering: **"AI-acceleration for solo web3 founders — install your skills + skill chains + brain in 14 days. Flat fee."** Because Pham is *already* the customer (bd-team itself is the lighthouse), the offering is hyper-credible.

This is **the BD play the 30-day upgrade unlocks**:

| Tier | Target | Price | Deliverable |
|---|---|---|---|
| Tier 0 — Free | Solo web3 founders | $0 | Public bd-team brain on GitHub; Substack #5 walks them through DIY install. |
| Tier 1 — DIY guided | Solo founders, $20K-100K MRR | $2K one-time | 4-week async cohort; Pham reviews their brain weekly; 1 office-hour call/week |
| Tier 2 — White-glove | $100K+ MRR teams | $15K-25K one-time + $1K/mo | Pham installs the brain + 12 skills + 5 chains + capture/curate cron. Ongoing librarian-as-a-service. |
| Tier 3 — Enterprise | Foundation grants ($XRPLF / Initia / Sui / Stellar) | $50K-100K | Foundation funds Pham to install AI-native shape across 5 portfolio companies. |

Substack #5 doubles as the lead-gen channel for tiers 1-3.

## What to NOT do (anti-patterns within the cross-product upgrade)

- **Do NOT** centralise brains. Each product owns its own `_brain/`. The cross-product unification is *via shared customer files*, not via merging brains.
- **Do NOT** write skill chains that span product code-bases at runtime. Cross-product chains run *over the brains* (read brain A → decide → write brain B → trigger product B's skill chain). They never call into product B's TypeScript / Python directly.
- **Do NOT** ship without eval rubrics. Every skill + chain ships an `EVAL.md`. No exceptions.
- **Do NOT** use proprietary AI-ops tooling (Glean, Notion AI's auto-functions, Linear AI) for the brain. Markdown + cron + GitHub. Theo's rule.
- **Do NOT** pivot product roadmaps to "fit" the AI-native upgrade. The upgrade is *additive*; if a product PRD doesn't naturally compose with brain folder, that PRD wasn't AI-native ready.
- **Do NOT** scale headcount. The whole point is one operator runs four products at autonomy level 4. Hiring before Day 90 dilutes the proof.

## What this proves at Day 30

- **bd-team is the public lighthouse** — every BD email Pham sends Day 30+ links to the public brain on GitHub. Prospects see the receipts.
- **OpenX is the first marketplace where every listing is a fork-able skill chain** — competitive moat against AgentCash + BlockRun + x402scan + Olas + Theoriq + Virtuals.
- **n-payment runs at autonomy level 4** — the self-funding CL-LP loop demos publicly.
- **Kinetic verdicts get smarter every week** — accuracy compounds via brain-fed debate.
- **5 cross-product chains compose** — every product is more valuable because the other three exist. F12 composability locked.

## What ships next: [`09-30-60-90-action-plan.md`](./09-30-60-90-action-plan.md)

The day-by-day rollout — sequencing, dependencies, hour-budgets, and the Day-30 / Day-60 / Day-90 anchor points.
