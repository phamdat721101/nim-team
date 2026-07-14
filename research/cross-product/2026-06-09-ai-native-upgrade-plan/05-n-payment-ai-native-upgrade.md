# 05 — n-payment AI-Native Upgrade

**Per-product upgrade plan for n-payment SDK v0.23.0+. Goal: install all 5 AI-native capabilities by Day 21. Gstack 43/45.**

## What we're doing in one sentence

Convert n-payment from *"a multi-protocol payment SDK with bash skills"* to *"the first agentic-payment SDK whose 19+ chains are agent-callable as named markdown skills, whose corridor logic runs as auditable skill chains, and whose treasury operates at autonomy level 4 (self-funding loop)."*

## What ships

### A. Skills library (`n-payment/_skills/`) — 8 skills, ~3 hrs author time

```
n-payment/_skills/
├── README.md                         (catalog index, the "tools registry" Theo described)
├── pay-flare-x402.md                 (was skills/pay-flare-x402.sh)
├── pay-goat-x402.md                  (was skills/pay-goat-x402.sh)
├── pay-morph-x402.md                 (was skills/pay-morph-x402.sh)
├── pay-rlusd-multichain.md           (was skills/pay-rlusd-multichain.sh)
├── pay-spacerouter.md                (was skills/pay-spacerouter.sh)
├── pay-stellar-mgusd.md              (was skills/pay-stellar-mgusd.sh)
├── pay-xrpl-rlusd-vault.md           (NEW — wraps the XRPL surface from the 2026-06-09 DevRel session)
└── pay-xrpfi-roundtrip.md            (NEW — wraps src/payrouter/corridor.ts for XRP↔FXRP↔RLUSD)
```

Every `SKILL.md` follows this template (matches `~/.kiro/skills/<name>/SKILL.md` convention):

```markdown
---
name: pay-rlusd-multichain
description: Pay any 402 endpoint requiring RLUSD on XRPL native + Ethereum + Base + Optimism + Ink + Unichain. Auto-routes through Wormhole NTT cross-chain bridge if buyer holds RLUSD on a different chain.
triggers:
  - pay rlusd on (xrpl|ethereum|base|optimism|ink|unichain)
  - bridge rlusd from (chain) to (chain)
  - rlusd cross-chain
allowed-tools:
  - Bash (the wrapped script, kept in `skills/pay-rlusd-multichain.sh`)
  - Read
inputs:
  - url: 402-paywalled URL
  - amount: decimal RLUSD (≤6 places)
  - source-chain: optional override
  - dest-chain: optional override
outputs:
  - tx-hash: settled tx hash
  - chain: which chain settled
  - corridor: 'direct' | 'ntt-bridge' | 'xrpfi-redeem-then-swap'
eval:
  - settled tx hash present?
  - tx confirmed on dest-chain explorer within 90s?
  - amount transferred matches request ±0.01 RLUSD?
  - x-payment-tx header echoed by merchant retry?
---

# pay-rlusd-multichain

(15-line walkthrough of the steps + escape hatches)
```

### B. Skill chains (`n-payment/_skill-chains/`) — 4 chains, ~4 hrs author time

```
n-payment/_skill-chains/
├── rlusd-corridor.md          (selectRlusdCorridor decision tree as named skill chain)
├── iusd-corridor.md           (selectIusdCorridor — Cosmos / Initia)
├── asset-router.md            (selectAsset — multi-stable on Stellar)
├── xrpfi-roundtrip.md         (XRP → FXRP → XRP → RLUSD-XRPL composition)
└── release-cycle.md           (the autonomous release chain — see Section D below)
```

Each chain is a 30-50 line markdown describing:

1. **Trigger phrases** — what activates the chain
2. **Inputs** — typed contract
3. **Step list** — which skills fire, in what order
4. **Branching** — where decisions happen (e.g., "if `buyerHoldings` empty → fall to X")
5. **Trace format** — what each step writes to `_brain/traces/`
6. **Escape hatches** — what happens on partial failure
7. **Eval** — pass criteria for the whole chain (not just per-skill)

### C. Brain (`n-payment/_brain/`) — Day 7 deliverable, ~6 hrs

```
n-payment/_brain/
├── README.md
├── customers/                       (per-wallet folder for each top-100 caller)
│   ├── README.md
│   └── 0xAbC.../
│       ├── overview.md
│       ├── interactions.md           (auto-curated from paid-call telemetry)
│       └── decisions.md              (manual notes on partner relationship)
├── decisions/                       (PRDs and big calls move here)
│   ├── README.md
│   ├── 2026-04-29-source-code-analysis.md   (already exists in docs/01-source-code-analysis.md)
│   ├── ...                                  (every existing docs/PRD-* moves here)
│   └── 2026-06-09-ai-native-upgrade.md      (this session's PRD)
├── integrations/                    (per-chain notes, lifecycle status)
│   ├── README.md
│   ├── xrpl/{state, decisions, customers, traces}/
│   ├── flare/{...}/
│   └── ...one folder per chain in src/
├── inbox/                           (raw capture, librarian-curated hourly)
│   └── README.md
├── traces/                          (cutting-room-floor: ideas considered + dropped)
│   ├── README.md
│   └── 2026-06-08-amm-v3-curve-considered.md   (example)
├── releases/                        (release runbooks, CHANGELOG drift)
│   ├── README.md
│   └── v0.23.0/                     (one folder per minor)
│       ├── runbook.md
│       ├── grant-applications.md
│       └── retro.md
├── operators/
│   └── pham/{voice-and-style, current-priorities, calendar}.md
└── tools/
    └── REGISTRY.md                  (every MCP server, every skill, every shell tool)
```

Migration: every existing `n-payment/docs/PRD-*` and `docs/RUNBOOK-*` and `docs/guide-*` moves into `_brain/decisions/` or `_brain/releases/<vN>/` per a Day-7 migration script.

### D. Capture cron — Day 14 deliverable, ~4 hrs

`vercel/cron/capture/n-payment.ts` — runs `*/60 * * * *` (every hour):

| Source | What we capture | Why |
|---|---|---|
| GitHub `phamdat721101/n-payment` commits | Every commit message + diff summary | Drives `_brain/inbox/github/<sha>.md`; triggers `release-notes-draft` chain on `chore: release` commits |
| GitHub `phamdat721101/n-payment` issues | Every new issue + comment | Triggers `triage` chain (decide: bug / feature-req / question / spam) |
| npm n-payment download stats | Daily download count + top-100 referrers | Drives `_brain/inbox/npm/<date>.md`; triggers `growth-retro` skill weekly |
| Substack `phamnim` | New posts mentioning n-payment / agent-payment / x402 | Drives `_brain/inbox/substack/<slug>.md` |
| XRPL Foundation X (XRPLF, RippleX) | New tweets relevant to RLUSD / AMM / FXRP | Drives `_brain/inbox/external/<source>/<id>.md` |
| Wormhole / Stellar / Initia / Flare news | Relevant ecosystem updates | Same |

Implementation: 5 capture scripts × 1 cron orchestrator = 6 files, ~150 LOC each.

### E. Curate cron — Day 16 deliverable, ~3 hrs

`n-payment/_skills/librarian.md` runs every hour after capture, examines the last hour's `_brain/inbox/`:

```
inbox item → read → classify → decide:
   ├─ FILE → move to /_brain/<path>/  (with cross-references)
   ├─ IGNORE → move to /_brain/inbox/.archive/
   └─ TRIGGER → fire skill chain:
        ├─ "release-notes-draft" (on CHANGELOG diff)
        ├─ "issue-triage" (on new GitHub issue)
        ├─ "competitor-mention-watch" (on x402.org / agentic.market / Olas mentions)
        ├─ "grant-deadline-watch" (on XRPLF / Wormhole / Stellar / Initia grants pages)
        └─ "release-cycle" (on `chore: release v0.X.0` commit landing)
```

### F. The killer autonomy-level-4 demo: self-funding agent CL-LP loop

This is the *evidence* skill chain — the public demo that *"n-payment runs at autonomy level 4."*

**Source:** PRD-cl-lp-self-funding-treasury (drafted in `2026-06-08-xrpl-amm-v2-xrpfi-integration/04-prd-outline-v024-amm-v2-xrpfi.md`).

**Skill chain (lives in `n-payment/_skill-chains/cl-lp-self-funding.md`):**

```
trigger: hourly cron OR balance-threshold event
   ↓
skill: read-treasury-state          (reads RLUSD balance + open CL position + tick exits)
   ↓
skill: deploy-or-rebalance-cl-lp    (auto-rebalances or opens fresh range based on volatility)
   ↓
skill: collect-fees                 (debounced 24-hr collect; writes to brain trace)
   ↓
skill: pay-api-from-fees            (idle RLUSD funds the next 100 paid-API calls)
   ↓
skill: report-apr                   (writes weekly APR + IL + spent to _brain/customers/<self>/)
```

This single chain is the **proof** that n-payment is AI-native:
- Goal — clear (sustain ≥0% net cost on 1000 paid-API calls / 42 days)
- Skills — 5 named markdown
- Tools — XRPL AMM v2 SDK + DIA Oracle + on-chain trace
- Context — the brain folder; treasury history; volatility regime

Eval criteria (eval lives next to the chain):
- Net cost over 42 days ≤ 0 USD (target: $0.05 negative, i.e., agent earns)
- Tick-exit rebalances complete within 30s
- IL never exceeds collected-fee ratio
- All actions audit-traceable in `_brain/traces/cl-lp-<date>.md`

When this demo ships (~Day 25), every Substack #5 reader can verify autonomy 4 on-chain.

## Day-by-day rollout for n-payment (in 21 days)

| Day | Deliverable | Owner | Hours |
|---|---|---|---|
| 1 | Author 8 `_skills/*.md` files | Pham | 3 |
| 2 | Author 4 `_skill-chains/*.md` files | Pham | 4 |
| 3 | Eval rubrics for all 8 skills + 4 chains | Pham + Claude | 4 |
| 4 | Skill registry `_skills/README.md` + tools/REGISTRY.md | Pham | 1 |
| 5 | Migrate existing `docs/` → `_brain/decisions/` + `_brain/releases/<vN>/` | Pham | 3 |
| 6 | Seed `_brain/customers/<top10-callers>/overview.md` | Pham + paid-call telemetry | 2 |
| 7 | Brain folder live; first integration sketch (XRPL) populated | Pham | 4 |
| 8-13 | (work on OpenX brain — see [`07`](./07-openx-ai-native-upgrade.md)) | | |
| 14 | Capture cron deployed (Vercel); 6 sources wired | Pham | 4 |
| 15 | Capture-yield audit (Day 14 + 24hrs of inbox); tune triggers | Pham | 1 |
| 16 | Curate cron (`librarian` skill) deployed | Pham | 3 |
| 17 | Trigger-chain wiring (`release-notes-draft`, `issue-triage`, `competitor-mention-watch`) | Pham | 3 |
| 18 | First autonomous PR — agent writes v0.23.1 patch notes from CHANGELOG diff | Pham reviews; agent writes | 1 (review) |
| 19-20 | v0.24 sprint (XLS-547 AMM v2) — runs *inside* the new brain | Pham | (already scheduled) |
| 21 | CL-LP self-funding-loop skill chain deployed; weekly APR report writing autonomously | Pham | 3 |

**Total Pham hours over 21 days: ~36 hrs (~2 hrs/day).** Most of the work is authoring markdown, which Pham already does for every PRD; the marginal cost is *labelling* it correctly.

## What this changes for users (the customer-facing impact)

Before:
- Reading SDK + integration takes ≥1 hour for a new chain
- Every chain has its own bash skill, slightly different shape

After:
- Every chain has the same `SKILL.md` shape; reading the catalog is 5 minutes
- Every chain composes via the same 4-skill-chain primitive (rlusd-corridor / iusd-corridor / asset-router / xrpfi)
- The CL-LP self-funding loop is a public demo of autonomy 4 anyone can fork

## What this changes for grants / DevRel (the BD impact)

- **XRPL Grants Wave 9** application can link to `_brain/decisions/<this-prd>` + the published skills + the autonomous CL-LP loop demo. Grant odds estimate: 65% → 80%.
- **Ripple Ventures intro pitch** has a concrete autonomy-4 demo. Pitch deck shrinks from 12 slides to 5 (one slide = one capability).
- **Wormhole Foundation grant** can show the cross-chain corridor as a named skill chain — reusable as a Wormhole reference implementation.
- **Substack #5** ("How we made 4 products AI-native in 30 days") leads with the n-payment cl-lp loop as the headline demo.

## What this changes for the SDK roadmap

After Day 21, every future n-payment release ships:
- New skills as new `_skills/<name>.md` (no Python / TS files needed for the agent-callable surface — only when the skill calls into the SDK)
- New skill chains as new `_skill-chains/<name>.md` 
- New chain support cleanly stamped: `_skills/pay-<chain>-<protocol>.md` + `_brain/integrations/<chain>/`

n-payment becomes *self-documenting from the agent's POV*. Reading the SDK = reading 8 markdown files. The TypeScript is the *engine*; the markdown is the *interface*.

## Risks + mitigations

| Risk | Mitigation |
|---|---|
| Skills authoring takes longer than 3 hrs (Pham over-edits) | Time-box Day 1 to 3 hrs; ship "v0.1" of every skill. Iterate Day 7 + Day 14 + Day 21 with eval-score-driven edits. |
| Capture cron pulls noise (10× more inbox items than useful signal) | Day 15 audit + 1-hr tuning. The librarian skill's IGNORE branch is the safety valve. |
| Librarian over-files / over-triggers | Eval rubric: `librarian-action-precision`. Aim for ≥0.85 precision (≤15% false-positive). |
| The cl-lp loop demo doesn't hit autonomy 4 by Day 21 (XRPL AMM v2 amendment slips) | Ship the demo against XRPL devnet (`dangell7/amm-curves` branch); the autonomy claim still lands. |
| Customers don't notice the AI-native upgrade | Substack #5 + tweet thread + Pham appears on a podcast (Greg Eisenberg, the Rollup, or Capital Flows) — the upgrade IS the marketing. |

## Connection to other product upgrades

- The `release-cycle` skill chain on n-payment is the *template* the Kinetic + OpenX brains adopt for their own releases.
- The `customers/<wallet>/` folder shape on n-payment is the *template* OpenX uses for buyers and Kinetic uses for swipers.
- The capture cron implementation on Day 14 is *forked* into Kinetic Day 22 and OpenX Day 18 (60% code reuse).
- Every n-payment release after Day 21 mints new content cards in Kinetic (via `kinetic-content-card-from-n-payment-release` cross-product chain) and new agents in OpenX (via `openx-agent-publish` cross-product chain) — see [`08`](./08-cross-product-and-bd-team-meta.md).

After Day 21, n-payment is no longer "an SDK with bash skills." It's a self-evolving payment substrate whose surface is markdown, whose decisions are auditable, and whose treasury runs profitably overnight.
