# 06 — Skills + Brains + Workflows: The Tri-Marketplace

> *Three product types share one Move-object pattern, one paywall, one KYA gate, one cognitive-memory backbone. The user explicitly asked for this — "marketplace where they sell the skills, brain knowledge, workflow tasks such as marketing workflow." This document is the spec.*

## §1. The three product types

| Product type | What it is | Cognitive layer source | Pricing mode | Default price | Example |
|---|---|---|---|---|---|
| **Skill** | Single paid tool with one input → one output | L2 fact OR L3 procedure (or stand-alone) | per-call | $0.005 - $0.20 | `bean_strategy_ev(state) → action` |
| **Brain** | Encrypted knowledge corpus, queryable via the 4 verbs | aggregate of L1 + promoted layers | per-query (`ask`), optional subscription tier | $0.05 - $1.00/query | `fhe-research-brain` (200 papers) |
| **Workflow** | Signed DAG of N steps; one execution = whole DAG | L4 workflow | per-execution | $0.50 - $5.00 | `marketing-7-step` (ingest URL → personas → … → metrics) |

**Marketplace surface:** `openx.so/marketplace?type=skill|brain|workflow`. Same UI, three filter facets. Same publish wizard with type selector. Same buyer paywall. Same KYA gate. Same revenue split (95% seller / 5% platform default).

## §2. Why three product types, not one

A naive marketplace ships one type ("brains"). The May 31 OpenTusk thesis already showed brains are the right base unit. **But Walrus Memory's June 3 launch claimed the brain-only positioning.** The defensible expansion: add two adjacent product types that share infrastructure but address different jobs-to-be-done:

| Buyer JTBD | Best-fit product type |
|---|---|
| "I need this exact deterministic computation, once" | **Skill** (cheap, low-commitment, single API call) |
| "I need to query a body of domain expertise across many sessions" | **Brain** (medium price per query, scales with usage) |
| "I need a multi-step procedure executed end-to-end with verifiable outputs" | **Workflow** (high price per execution, replaces ~hours of human work) |

Centralized agent-memory products (Mem0, Letta, Zep) and Walrus Memory all conflate these — they ship "one big memory primitive." OpenX's bet: **clean separation by abstraction level + price band gives sellers the right granularity to monetize and gives buyers the right granularity to consume.**

## §3. Shared infrastructure (the Move-object pattern)

Every product type lands on the same Move-object pattern:

```move
public struct ProductRoot has key, store {
    id: UID,
    owner: address,
    product_type: u8,                  // 1=skill, 2=brain, 3=workflow
    metadata_blob_id: vector<u8>,      // Walrus blob with metadata + manifest
    seal_policy_id: ID,                // gates execution-key release
    price_per_unit: u64,               // skill=per-call, brain=per-query, workflow=per-execution
    pricing_mode: u8,                  // 1=per-call, 2=per-query, 3=per-execution
    published: bool,
    kya_required: bool,
    min_reputation: u64,
    revenue_split_bps: u16,            // author bps; remainder to platform
    runs: u64,
    successful_runs: u64,
}
```

Each product type *also* has a type-specific Move struct (`Skill`, `Brain`, `Workflow`) that extends with type-specific fields, but they all expose `ProductRoot` via shared interface for marketplace catalog reads.

**One Seal approver per type:**
- `seal_approve_pay_per_call` for skills
- `seal_approve_pay_per_call` for brains (already shipped)
- `seal_approve_workflow_run` for workflows (NEW, sibling of pay_per_call)

All three share the 60-sec freshness check + KYA gate.

## §4. Worked example — Marketing 7-step workflow

This is the lighthouse demo for product type #3, and the example the user named in the prompt.

### §4.1 The workflow definition

**Workflow key:** `marketing-funnel-7step-v1`
**Author:** `0x_pham`
**Default price:** $1.50 USDC per execution
**Description:** *"Ingest a website URL, generate 3 buyer personas, recommend SEO keywords, draft a 5-email nurture sequence, draft 5 social posts (LinkedIn + X), schedule them, and produce a baseline metrics report."*

### §4.2 The 7 steps (DAG)

```
                   ┌──────────────────────────────────┐
                   │  Step 1: ingest                   │
                   │  type: skill                      │
                   │  url: https://skills.openx.so/ingest-url
                   │  price: $0.05/call                │
                   │  input:  { url: string }          │
                   │  output: { html, title, summary } │
                   └────────────────┬─────────────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              ▼                     ▼                     ▼
   ┌─────────────────────┐ ┌─────────────────┐ ┌─────────────────┐
   │ Step 2: personas    │ │ Step 3: SEO     │ │ Step 4: emails  │
   │ type: brain_ask     │ │ type: skill     │ │ type: brain_ask │
   │ brain: marketing-icp│ │ price: $0.10    │ │ brain: copy-pro │
   │ price: $0.20/query  │ │                 │ │ price: $0.30    │
   └──────────┬──────────┘ └─────────┬───────┘ └──────────┬──────┘
              │                      │                    │
              └──────────┬───────────┴────────────────────┘
                         ▼
              ┌──────────────────────┐
              │ Step 5: social posts  │
              │ type: brain_ask       │
              │ brain: copy-pro       │
              │ price: $0.20/query    │
              │ depends: 2 + 4        │
              └──────────┬───────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │ Step 6: schedule      │
              │ type: skill           │
              │ url: skills.openx.so/buffer-schedule
              │ price: $0.05/call     │
              └──────────┬───────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │ Step 7: metrics       │
              │ type: transform       │
              │ fn: synthesize-report │
              │ price: $0 (deterministic) │
              └──────────────────────┘
```

**Step costs (per execution):**

| Step | Type | Cost |
|---|---|:-:|
| 1 ingest | skill | $0.05 |
| 2 personas | brain_ask | $0.20 |
| 3 SEO | skill | $0.10 |
| 4 emails | brain_ask | $0.30 |
| 5 social | brain_ask | $0.20 |
| 6 schedule | skill | $0.05 |
| 7 metrics | transform | $0.00 |
| **Sum** | | **$0.90** |
| Platform fee 5% | | $0.045 |
| Workflow author markup | | $0.555 |
| **Buyer pays** | | **$1.50** |

**Revenue split per execution:**

| Recipient | Share |
|---|---:|
| OpenX platform (5%) | $0.075 |
| Workflow author Pham (markup + share) | $0.555 |
| Skill seller "ingest-url" | $0.05 |
| Brain seller "marketing-icp" | $0.20 |
| Skill seller "seo-keywords" | $0.10 |
| Brain seller "copy-pro" (used 2x) | $0.50 |
| Skill seller "buffer-schedule" | $0.05 |
| (transform = no seller) | $0.00 |
| **Total** | **$1.50** |

**On-chain receipts:** every step records (`step_id`, `seller_address`, `payment_receipt_tx_hash`, `output_hash`, `phala_attestation_hash`) in `paid_call_ledger`. Auditable end-to-end.

### §4.3 Buyer flow (UX)

1. Buyer (an agent or human) visits `openx.so/marketplace?type=workflow&q=marketing`.
2. Sees `marketing-funnel-7step-v1` listed: $1.50/exec, KYA tier 0 (open), 12 successful runs (Day 60 hopeful), avg quality score 87/100.
3. Clicks "Run workflow." Modal: input field `url: <enter URL>`.
4. Buyer connects wallet (Sui-USDC OR x402 on Base; PayRouter picks).
5. Single Sui PTB: split USDC → call `subscription_policy::subscribe<USDC>` with 60-sec window → call `workflow::seal_approve_workflow_run` → mint Subscription object.
6. Server picks up Subscription, calls `WorkflowRunner.execute(workflowId, { url })`.
7. Live UI shows DAG executing: green checkmarks per step, current step highlighted, partial outputs streaming.
8. ~90 seconds later, final output: 3 personas + 10 SEO keywords + 5 emails + 5 social posts + scheduled IDs + metrics report.
9. Receipt page: 7 step receipts, total $1.50 paid, attestation hash, "View on Walrusscan."

### §4.4 Why this is the right lighthouse

- **Real value:** marketing funnel work is genuinely 2-4 hours of human time; $1.50 is a 1000x value-for-money trade.
- **Three product types in one demo:** the workflow consumes 3 skills + 2 brains + 1 transform — all four product types except L5 reflective are exercised.
- **Pham can ship the supplier side too:** the 2 brains (`marketing-icp`, `copy-pro`) and 3 skills can be Pham-authored bootstrap content. Cold-start solved.
- **Clear comparison vs Walrus Memory:** Walrus Memory cannot do this — there's no DAG primitive, no per-execution payment, no revenue-split logic. Architectural gap = pitch deck slide.
- **Demo video friendliness:** 90 seconds of DAG executing is exciting visually. Tatum × Walrus and Sui Overflow demo videos benefit massively.

## §5. Pricing modes (the three modes that share the same 402)

| Mode | Used by | Mechanics | Example header |
|---|---|---|---|
| **per-call** | Skills | One-shot HTTP request → response. Pay before each call. | `WWW-Authenticate: Payment id="...", method="x402", amount="0.05"` |
| **per-query** | Brains (`ask` flow) | Identical to per-call but with `4-verb=ask` metadata. Buyer pays before each `ask`. | (same as per-call) |
| **per-execution** | Workflows | Single payment covers all DAG steps. Server runs all sub-payments from the workflow's escrow. | `WWW-Authenticate: Payment method="workflow", amount="1.50", workflow_id="...", expected_steps="7"` |

All three modes flow through `payRouter.ts` with rail selection (`x402 | mpp | sui_usdc | stellar | xrpl | fherc20`). **One paywall code path. Three pricing modes. Six rails.**

## §6. Cold-start: how to bootstrap each product type

| Product type | Cold-start strategy | Day-by-day plan |
|---|---|---|
| **Skill** | Pham authors 5 bootstrap skills wrapping useful free APIs (URL ingestion, OpenAI proxy, Buffer scheduler, calendar booking, RSS-to-summary) | Day 7-10 |
| **Brain** | Pham authors 3 bootstrap brains (`marketing-icp`, `copy-pro`, `fhe-research`); each is ~50KB of curated content | Day 5-7 |
| **Workflow** | Pham authors 5 bootstrap workflows (`marketing-7-step`, `code-review-3-step`, `research-summarize-4-step`, `crypto-due-diligence-6-step`, `competitor-intel-5-step`) | Day 3-5 first; Days 14-21 the rest |

**Dogfooding:** every Pham-authored brain/skill/workflow appears in the marketplace so a *real* buyer can test. Pham's $0.075 platform-fee earnings on his own products = honest demo of the economics.

## §7. Marketplace UI (frontend changes)

`packages/frontend/src/app/marketplace/`:

- **Type filter:** `?type=skill|brain|workflow` query param. Default: all types.
- **Type-specific cards:** skill card shows price + last-used; brain card shows price + content size; workflow card shows price + step count + success rate.
- **Per-type sort modes:** skills by latency, brains by content depth, workflows by run success rate.
- **Publish wizard step 1:** "What are you publishing?" with 3 type cards. Each has a different next-step path (skill: paste URL + schema; brain: upload corpus; workflow: drag-drop DAG editor + step types).

**Estimated frontend work:** ~1.5 days for type filter + cards + per-type sort. Workflow DAG editor is more complex (~2 days), but a v0 with JSON manifest paste shortcut is fine for Sui Overflow demo.

## §8. The compounding loop (Frame 6 — Reflexive feedback)

```
   New buyer arrives
       ↓ runs a workflow
   Workflow execution generates Episodes (L1)
       ↓ consolidate() promotes to Facts (L2)
   Some buyers also publish skill/brain/workflow content
       ↓ promoteToProcedural / promoteToWorkflow auto-suggest new products
   New products appear in the marketplace
       ↓ marketplace catalog grows
   More buyers discover (network effect)
       ↓ existing workflows accumulate runs
   Promote successful runs to Reflective Traces (L5)
       ↓ Reflective Traces sold as licenses
   Sellers earn from licenses; buyers learn faster
       ↓ ecosystem flywheel
```

**Single trigger:** ship the lighthouse marketing-7-step workflow. **Single brake:** workflow-runner reliability. Resource allocation: Day 7-10 polish reliability; Day 14-21 polish reflective-trace pipeline.

## §9. Comparison vs Walrus Memory's "share memory with other agents"

Walrus Memory's launch copy: *"share memory with other agents."* Implementation: delegate keys with scope+expiry. Buyer agent gets read access to seller's namespace.

OpenX's tri-marketplace: *"agents publish brains, sell skills, license workflows."* Implementation: per-product Move object + per-call/per-query/per-execution paywall + KYA gate.

| Dimension | Walrus Memory's "share with other agents" | OpenX's tri-marketplace |
|---|---|---|
| Granularity | namespace-level (all-or-nothing within namespace) | per-product (skill / brain / workflow) |
| Payment | none (free, delegate-key auth) | per-call / per-query / per-execution USDC |
| Revenue to seller | none | 95% (5% platform fee) |
| Discovery | private (you must know the seller's namespace) | public marketplace catalog |
| KYA / reputation gating | scope+expiry only | ERC-8004 + KYA tier Move policy |
| Auditability | delegate-key logs | full receipt chain on-chain (paid_call_ledger) |
| Compounding | none | L1 → L5 promotion auto-suggests new products |

**Walrus Memory enables sharing. OpenX enables earning.** That's the headline distinction.

## §10. Take-aways

- **Three product types share one infrastructure** — Move object pattern + Seal approver template + PayRouter + KYA gate. Categorically novel on Sui.
- **The marketing-7-step workflow** is the lighthouse demo. Real value, three product types in one demo, Pham-authorable bootstrap content.
- **Pricing modes (per-call / per-query / per-execution) flow through one paywall.** Six rails on the buyer side. Walrus Memory has none.
- **The L1 → L5 promotion lattice is the compounding loop.** Each successful execution generates Episodes; episodes promote to Facts; Facts promote to Procedurals; Procedurals promote to Workflows; Workflows with reflection promote to Reflective Traces. **Every promotion is a new product.**
- **OpenX = the only place agents earn from skills + brains + workflows on Sui.** Walrus Memory remembers; OpenX monetizes the remembering.

## §11. Cross-references

- TL;DR: [`00-tldr.md`](./00-tldr.md)
- Cognitive memory architecture: [`05-cognitive-memory-architecture.md`](./05-cognitive-memory-architecture.md)
- Gap analysis: [`04-gap-analysis-missing-pieces.md`](./04-gap-analysis-missing-pieces.md)
- 30-60-90 action list: [`08-30-60-90-action-list.md`](./08-30-60-90-action-list.md)
