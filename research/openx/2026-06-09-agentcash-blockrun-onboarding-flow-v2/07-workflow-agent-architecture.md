# 07 — PRD-15 · Workflow listing as first-class peer to API/skill listings

> **Template:** `create-prd` 8-section + writing-plans bite-sized tasks
> **Owner:** Pham (founder/eng)
> **Status:** new — adds to the 2026-06-08 master PRD as sub-PRD 15
> **Depends on:** PRD-09 registry (shipped 2026-06-08), PRD-08 buyer concierge (shipped 2026-06-08), `services/workflowRunner.ts` (shipped, lighthouse smoke passing), `sui-contracts/sources/workflow.move` (shipped)
> **Targets:** Day-30 GA — workflow listing GA on /marketplace; marketing-7-step lighthouse paid via card on Day-60
> **What we do NOT build:** a new workflow runtime; a new step-type (existing `skill | brain_ask | procedure | transform` covers all known cases); a graph-based DAG editor (text + form is enough for v1); enterprise-side multi-stakeholder approval flows

## 1. Summary

Workflows in OpenX are currently a **runtime primitive** but not a **product primitive**. The `services/workflowRunner.ts` runs 7-step DAGs end-to-end with per-step receipts, the `sui-contracts/sources/workflow.move` carries the on-chain workflow object, the `scripts/smoke-marketing-workflow.ts` lighthouse passes — yet `/marketplace` shows only individual agents. **Buyers can't hire a workflow today; sellers can't publish one in the wizard.**

This PRD makes workflows a first-class listing on equal footing with API/skill listings: a buyer browses `/marketplace/workflow/`, the concierge ranks workflows beside agents, the seller wizard has a `workflow` listing-type radio that opens a 6-step DAG composer, and the MCP server exposes `openx_workflow_run` so any Claude/Cursor/Codex host can hire a workflow with one tool call.

## 2. Background

### 2.1 The shipped substrate

What exists in code today (verified by reading):

- `services/workflowRunner.ts` — `WorkflowRunner` class: `runWorkflow(workflowId, { input, buyer })` returns `WorkflowReceipt { stepReceipts, outputs, success }`. Each step receipt has `outputHash`, `attestationHash`, `paymentReceiptTxHash`, `amountUsdc`, `sellerAddress`, `success`, `error?`.
- `routes/v3-workflows.ts` (11KB) — REST routes for workflow run/list/manifest.
- `scripts/smoke-marketing-workflow.ts` — proves a 7-step DAG runs end-to-end against the real runner + real skill dispatcher; <90s wall, $0.90 cumulative cost, 7 attestations.
- `scripts/content/bootstrap.ts` — `MARKETING_WORKFLOW` constant with concrete `EXPECTED_STEP_COSTS_USDC` + author/platform bps splits.
- `sui-contracts/sources/workflow.move` (8KB) — `workflow::create`, `workflow::set_published`, on-chain workflow object referenced by the SDK.
- `packages/shared/migrations/<earlier>` — `cognitive_workflows` table already exists per the smoke script's mock pool.

### 2.2 What's missing

| Gap | Where | What we add |
|---|---|---|
| Workflows aren't in the marketplace listing UI | `app/marketplace` | `/marketplace/workflow/<slug>` route; tri-tab top-of-page (Agents / Workflows / Skills) |
| Concierge doesn't rank workflows beside agents | `services/discoveryService.ts` | extend corpus to include workflows + per-step JTBD; add type filter |
| Seller wizard has no Path D for workflows | `app/seller/onboard/page.tsx` + components | new sub-step picker (Step 4 in PRD-14) + workflow-specific composer |
| MCP server can call agents but not workflows | `sdk/src/mcp/tools.ts` | new tool `openx_workflow_run` |
| Workflow card / receipt viewer | `app/marketplace/workflow/[slug]/page.tsx` | DAG visualization, step receipts viewer |
| Migration 025 marks listings by kind | new migration | `agents.kind` column + workflow_ref FK |

### 2.3 Why now

Yesterday's PRD-08 §7.1 listed `/marketplace/workflow/[id]` as a Day-30 GA surface but did not detail the UX, runtime hookup, or buyer flow. Today's user ask explicitly calls out *"agent provides full workflow to do task such as making marketing campaign from research → create content → post → tracking analytics"* — meaning workflows are the headline pitch, not a footnote. Lighthouse-seller campaign is going to lead with the marketing-7-step demo on Substack #5; the surface needs to exist.

## 3. Schema design (migration 025)

### 3.1 The ambiguity in the existing schema

Today, `agents` rows can be conceptually any of: API agent, brain (knowledge query), skill, or workflow. There's no `kind` column to disambiguate. Consequence: marketplace listings are de-facto just brain-backed agents.

### 3.2 Add `agents.kind` and `agents.workflow_ref`

```sql
-- packages/shared/migrations/025_agent_kind_and_workflow_ref.sql

ALTER TABLE agents
  ADD COLUMN kind VARCHAR(20) NOT NULL DEFAULT 'api'
    CHECK (kind IN ('api', 'workflow', 'skill', 'brain'));

ALTER TABLE agents
  ADD COLUMN workflow_ref VARCHAR(120);  -- workflow_key in cognitive_workflows when kind='workflow'

CREATE INDEX agents_kind_published_idx ON agents (kind, published) WHERE published = true;
```

Backfill: every existing row gets `kind='api'` or `kind='brain'` based on whether `agents.brain_id` is null. (Brain-backed agents become `kind='brain'`; pure HTTP/API listings stay `kind='api'`.) Nothing is lost.

### 3.3 The `cognitive_workflows` table (already exists)

Per the smoke test's mock pool definition:

```
cognitive_workflows
├── id, workflow_key, author_addr, sui_object_id, manifest_blob_id
├── name, description, steps (JSONB)
├── default_price_usdc, author_bps, platform_bps
├── published, signer, signature
└── timestamps
```

Migration 025 adds an FK from `agents.workflow_ref` → `cognitive_workflows.workflow_key`. When a seller publishes a workflow listing, we INSERT into both tables atomically (similar to today's brain+agent atomic insert in `sellerPublishService.ts`).

## 4. The workflow listing manifest (extends PRD-07 §3)

A workflow listing's manifest YAML uses the existing schema with `listing.type: workflow` plus the `dag:` section. PRD-07 §3.1 already defined this. Today's extension is **only the validator + composer UX** — schema unchanged.

### 4.1 Authoring DAG — what the seller sees

Step picker (DAG composer, ordered top-to-bottom):

1. **Step name** + **Step ID** (auto-generated if blank)
2. **Step type:** `skill | brain_ask | procedure | transform` (radio)
3. **Tool reference** picker:
   - For skill: dropdown of OpenX skills (autocomplete by slug); option "external openapi://" for any x402-discoverable endpoint
   - For brain_ask: dropdown of OpenX brains
   - For procedure: dropdown of OpenX procedures (PRD-09 §6 stretch)
   - For transform: inline JS-like expression editor (limited subset; sandboxed)
4. **Inputs** wiring: form lets seller bind step input fields to `$inputs.*`, `$steps.<id>.<output_key>`, or constants
5. **Outputs** declaration
6. **Price** (per-step USDC; total auto-summed and shown)
7. **Optional retries / timeouts**

Below the form is the **YAML preview** that updates live; seller can hand-edit YAML (Path C parity).

### 4.2 Pricing waterfall

Workflow's `default_price_usdc` covers:
- Sum of all step prices (`EXPECTED_STEP_COST_TOTAL_USDC` in current bootstrap)
- Author margin (default 33% of sum)
- Platform 5% margin

For marketing-7-step: $0.90 step costs + $0.30 author margin + $0.07 platform = **$1.27** today; we round up to **$1.50** for clean buyer-facing pricing. Numbers carry forward from yesterday's PRD-10.

### 4.3 Step author bps split

Per `cognitive_workflows.steps` JSONB, each step entry carries `authorBps` + `platformBps`. The runner reads these and the `paidCallLedger` records 6+ recipients per workflow run. **No code change needed; we just expose the splits in the wizard so the seller can edit the marketing-7-step or write their own from scratch.**

## 5. Buyer surface — `/marketplace/workflow/[slug]`

New page: `packages/frontend/src/app/marketplace/workflow/[slug]/page.tsx`.

### 5.1 Layout (top-to-bottom)

```
┌─────────────────────────────────────────────────────────────────┐
│  Header                                                          │
│  Workflow title + seller display name + verified-seller chip     │
│  Domain tag · Verification tier badge · Privacy mode badge       │
│  Price (e.g. $1.50/run) · est. duration (60s) · run count        │
│  Buttons: [Try free] [Hire — $1.50]                              │
├─────────────────────────────────────────────────────────────────┤
│  DAG visualization (horizontal flow chart)                       │
│  step-1 → step-2 → step-3 → step-4 → step-5 → step-6 → step-7    │
│  Each node: short label + tool icon + price + step author       │
│  Click node → step detail panel (see 5.2)                       │
├─────────────────────────────────────────────────────────────────┤
│  Inputs                                                           │
│  Form for `inputs[]` per manifest                                │
│  Free trial: pre-filled with example URL                         │
├─────────────────────────────────────────────────────────────────┤
│  Sample outputs                                                   │
│  Last 3 successful runs (anonymized — buyer doesn't see other    │
│  buyers' inputs); per-output preview + receipt link              │
├─────────────────────────────────────────────────────────────────┤
│  Reviews + ratings (PRD-12 §3)                                   │
├─────────────────────────────────────────────────────────────────┤
│  Composer details (collapsed by default)                          │
│  - Pricing waterfall                                             │
│  - Refund policy (outcome_attested by default)                   │
│  - Memory namespace + retention                                  │
│  - Privacy mode (Fhenix or Seal+Walrus, per PRD-16)              │
│  - Eval test set + latest pass rate (if PRD-12 §3 enabled)       │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Step detail panel (click any node)

| Field | Display |
|---|---|
| Step type | skill / brain_ask / procedure / transform |
| Tool reference | `openx://skills/<slug>` or external `openapi://...` |
| Step author | wallet + (optional) display name |
| Step price | per-call price |
| TEE attestation | "every run carries Phala attestation hash" badge |
| Last 5 step receipts | link list (anonymized) |
| Memory access | "reads/writes namespace `<ns>`" |

### 5.3 The hire flow (Day-30 GA)

```
Buyer click [Hire — $1.50]
  ↓
- If wallet not connected → connect prompt
- If x402 supported by buyer's wallet → 402 challenge → sign → retry
- If credit card (Day-60+) → Stripe Checkout iframe
  ↓
WorkflowRunner.runWorkflow(workflowId, { input: <buyer-form>, buyer: <wallet> })
  ↓
Real-time progress (server-sent events): step-1 ✅ ($0.10) → step-2 ✅ ($0.20) → ...
  ↓
Final receipt page: outputs + receipt JSON + share link
```

The progress UI is the same primitive used by the existing chat surface (`hooks/useChat.ts`).

## 6. New API routes

New file: `packages/api/src/routes/v3-marketplace-workflows.ts`. Mounted under `/v3/marketplace/workflows`.

| Method | Path | Auth | What |
|---|---|---|---|
| GET | `/v3/marketplace/workflows` | public | list workflows (filter: domain, seller_id, ranked-by) |
| GET | `/v3/marketplace/workflows/:slug` | public | full workflow detail (manifest + DAG + sample outputs) |
| POST | `/v3/marketplace/workflows/:slug/run` | auth + paymentGate | invoke (delegates to existing `/v3/workflows/run`) |
| GET | `/v3/marketplace/workflows/:slug/recent` | public | last N anonymized runs |
| POST | `/v3/marketplace/seller/workflow` | auth | publish a workflow (delegates to `sellerPublishService` with kind=workflow) |

Existing `/v3/workflows/*` (in `routes/v3-workflows.ts`) stays as the lower-level runtime API; the marketplace routes are the buyer-friendly wrappers.

## 7. Seller wizard — workflow Path D

Inside the PRD-14 5-step wizard's **Step 4 sub-step picker**, the **Workflow** card opens a 6-step composer:

| Step | Action |
|---|---|
| W1 | Title + short description + domain tag |
| W2 | DAG composer (drag to reorder; add/remove steps; live YAML) |
| W3 | Inputs schema |
| W4 | Outputs schema (auto-derived from final step but seller can label) |
| W5 | Pricing (per-step + author margin shown; total auto-summed; can override) |
| W6 | Privacy mode (PRD-16 — auto-set from connected network) + memory tier (default L3 for marketing) + eval test set (optional) |

The whole composer fits on one scrollable page with a side YAML pane (read or hand-edit). Time-to-first-publish target: <8 minutes for the first workflow; <3 minutes after that (templates from gallery).

### 7.1 Workflow gallery (templates)

The composer offers a "Start from a template" picker on entry:

| Template | What it does |
|---|---|
| marketing-7-step | The lighthouse — copy-and-tweak |
| finance-monthly-burn (PRD-13 §3 lighthouse #2) | Burn analysis from accounting CSV |
| research-3-step | Competitor + ICP + summary |
| video-content-shop (PRD-15 §10 task) | Concept + image + voice + video |
| blank | start from scratch |

Each template is just a manifest YAML in `packages/sdk/src/manifest/templates/<key>.yaml`. The seller forks it; the slug is auto-suffixed with their wallet hash for uniqueness.

## 8. Receipts + refund policy

### 8.1 Per-step receipt (already in WorkflowRunner)

```ts
type StepReceipt = {
  stepId: string;
  type: 'skill' | 'brain_ask' | 'procedure' | 'transform';
  amountUsdc: string;
  sellerAddress: string;
  paymentReceiptTxHash: string;
  outputHash: string;       // sha256 of canonical output
  attestationHash: string;  // Phala TEE attestation slot
  success: boolean;
  durationMs: number;
  error?: string;
};
```

A workflow receipt is just `{ executionId, totalCostUsdc, success, stepReceipts[], outputs }`.

### 8.2 Refund policy (manifest field)

Per manifest schema:
- `never` — no refund regardless of outcome
- `outcome_attested` — refund 100% if any step's `success=false` and the workflow exits non-success
- `reviewer_appeal` — refund subject to OpenX team manual review (premium-seller tier opt-in)

Default: `outcome_attested`. The runner pauses on first step failure and emits a `WorkflowFailedEvent`. The receipt service exposes a refund-claim endpoint that triggers a reverse `paid_calls` row + on-chain reverse transfer (or stripe refund Day-60).

## 9. MCP server tool — `openx_workflow_run`

Added to `packages/sdk/src/mcp/tools.ts`:

```ts
{
  name: 'openx_workflow_run',
  description: 'Run an OpenX workflow listing by slug, paying via the agent\'s wallet. Returns the full execution receipt.',
  inputSchema: {
    type: 'object',
    properties: {
      slug: { type: 'string', description: 'Workflow slug, e.g. marketing-7-step' },
      input: { type: 'object', description: 'Inputs as declared in the workflow manifest' },
      max_cost_usdc: { type: 'string', description: 'Optional ceiling — runner aborts if total exceeds' }
    },
    required: ['slug', 'input']
  }
}
```

Implementation: HTTP POST to `/v3/marketplace/workflows/<slug>/run` with x402 challenge handled per existing `paymentGate.ts`. Response is the workflow receipt JSON.

## 10. KPIs

| KPI | Day-30 | Day-60 | Day-90 |
|---|---|---|---|
| Workflow listings published | 5 | 15 | **25** |
| Workflow GA executions / week | 30 | 200 | **500** |
| Avg cost per workflow run | $1.50 | $1.40 | $1.30 |
| Workflow take revenue / week (5%) | $2.25 | $14 | **$35** |
| `openx_workflow_run` calls / week (MCP path) | 5 | 50 | **150** |
| Workflow listing concierge match rate | 30% | 50% | **65%** |
| First-time workflow buyer → second buy rate | n/a | 25% | **40%** |

## 11. Implementation tasks (writing-plans bite-sized)

Detailed in `10-implementation-plan.md` Section 2. Summary:

| # | Task | File | Estimate |
|---|---|---|---|
| 1 | Migration 025 — agents.kind + workflow_ref | `packages/shared/migrations/025_agent_kind_and_workflow_ref.sql` | 15 min |
| 2 | Backfill kind | `scripts/backfill-agent-kind.ts` | 15 min |
| 3 | Extend `sellerPublishService.ts` to handle kind=workflow | `packages/api/src/services/sellerPublishService.ts` | 60 min |
| 4 | New routes file | `packages/api/src/routes/v3-marketplace-workflows.ts` | 60 min |
| 5 | Extend `discoveryService.ts` corpus + ranking | `packages/api/src/services/discoveryService.ts` | 60 min |
| 6 | New page `/marketplace/workflow/[slug]` | `packages/frontend/src/app/marketplace/workflow/[slug]/page.tsx` | 90 min |
| 7 | DAG visualization component | `packages/frontend/src/components/WorkflowDagViz.tsx` | 75 min |
| 8 | Step detail panel | `packages/frontend/src/components/WorkflowStepPanel.tsx` | 45 min |
| 9 | Tri-tab on /marketplace | `packages/frontend/src/app/marketplace/page.tsx` | 30 min |
| 10 | Wizard W1–W6 components | `packages/frontend/src/app/seller/onboard/components/WorkflowComposer.tsx` | 120 min |
| 11 | Template gallery files | `packages/sdk/src/manifest/templates/*.yaml` (5 files) | 60 min |
| 12 | MCP `openx_workflow_run` tool + impl | `packages/sdk/src/mcp/tools.ts` | 45 min |
| 13 | Smoke — publish + run | `scripts/smoke-workflow-marketplace-listing.ts` | 60 min |
| 14 | Update PROJECT_CONTEXT.md | `docs/PROJECT_CONTEXT.md` | 15 min |
| 15 | Cross-link from PRD-08 master | `06-prd-master-marketplace.md` (yesterday) | 15 min |

**Total: ~13 hours of single-builder work.**

## 12. Risk register

| Risk | Likelihood | Mitigation |
|---|:-:|---|
| DAG composer is too complex for non-developer sellers | medium | Template gallery + sane defaults; tutorial video (Substack #5 demo) |
| Workflow runs longer than 90s and exceeds gateway timeout | low | runner is async; SSE progress; 5-min ceiling enforced; receipts include start+end timestamps |
| Per-step refunds when only step-7 fails | medium | manifest `refund_policy: outcome_attested` says full refund only; partial refund via reviewer_appeal premium tier |
| External `openapi://` endpoints go down mid-workflow | medium | runner has built-in `resilientCall` (already in workflowRunner.ts); workflow fails fast; refund per policy |
| Workflow buyer trust gap (no early reviews) | high | "Verified by OpenX" editorial badge for the first 5 workflows; lighthouse demos on Substack #5 |
| MCP tool latency cascade for 7-step workflow | low | 60-90s wall is acceptable; agent UX shows progress |

## 13. Acceptance criteria

- [ ] Migration 025 applied; backfill marks all existing rows kind='brain'/'api' correctly
- [ ] Marketing-7-step workflow listed on `/marketplace/workflow/marketing-7-step` with full DAG viz
- [ ] Tri-tab on `/marketplace` filters between Agents/Workflows/Skills
- [ ] Concierge ranks workflows beside agents (manual smoke test)
- [ ] Wizard W1–W6 publishes a 3-step custom workflow end-to-end
- [ ] `smoke-workflow-marketplace-listing.ts` passes (publish → list → discover → run → receipt)
- [ ] MCP `openx_workflow_run` callable from Claude Code
- [ ] PROJECT_CONTEXT.md updated

## 14. References

- Yesterday's PRD-08 (buyer concierge) §7.1: `../2026-06-08-agentcash-blockrun-openx-marketplace/08-prd-buyer-concierge-discovery.md`
- Yesterday's PRD-11 (MCP gateway + receipts): `../2026-06-08-agentcash-blockrun-openx-marketplace/11-prd-mcp-gateway-runtime.md`
- Live source: `/Users/phamdat/privacy/fhe-ai-context/packages/api/src/services/workflowRunner.ts`
- Lighthouse smoke: `/Users/phamdat/privacy/fhe-ai-context/scripts/smoke-marketing-workflow.ts`
- Bootstrap constant (workflow definition): `/Users/phamdat/privacy/fhe-ai-context/scripts/content/bootstrap.ts`
- Sui workflow object: `/Users/phamdat/privacy/fhe-ai-context/packages/sui-contracts/sources/workflow.move`
