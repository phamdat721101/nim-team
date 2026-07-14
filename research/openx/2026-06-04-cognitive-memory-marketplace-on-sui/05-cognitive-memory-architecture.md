# 05 — Cognitive Memory Architecture: L1 → L5 on Sui

> *Specification for the cognitive memory layer that turns OpenX from "marketplace" into "economic engine for agent learning." Extends the existing L1/L2/L3 consolidator (`packages/sdk/src/cognitive/consolidator.ts`) with two new layers (L4 workflow, L5 reflective) and binds every layer to a Sui Move object + Walrus blob + Seal-wrapped key + price.*

## §1. Why a cognitive memory layer (not just "memory")

Walrus Memory ships **flat memory**: `Remember(text)` stores; `Recall(query)` retrieves; `Analyze(text)` extracts facts; `Ask(query)` answers. There is no promotion, no compounding, no economic value distinguishing one memory from another.

OpenX's bet: **memory becomes valuable when it's been promoted through layers of abstraction with cite-to-extend lineage.** A raw episode is worth $0. An atomic fact derived from 3+ episodes is worth a few cents. A procedural bundle proven across 5+ facts is worth tens of cents. A workflow that has executed successfully 3+ times is worth dollars. A reflective trace showing "what works" across 10+ workflow runs is worth a license fee.

**The cognitive consolidator is OpenX's economic engine.** Every promotion creates a new product type at a higher price point.

## §2. The 5-layer architecture

```
Layer  Type                Source             Promotion threshold        Price band
─────  ──────────────────  ─────────────────  ─────────────────────────  ──────────────
L1     Episode             agent interaction  N/A (raw input)            free
L2     Semantic Fact       L1 episodes        ≥3 episodes share          $0.005-$0.05
                                              (topic, top_phrase)         per-recall
L3     Procedural Bundle   L2 facts           ≥5 facts share              $0.05-$0.50
                                              procedureKey                per-execution
L4     Workflow            L3 bundles         ≥3 procedures form a        $0.50-$3.00
   (NEW)                   + external skills  signed DAG with declared    per-execution
                                              input/output schemas
L5     Reflective Trace    L4 workflow runs   ≥3 successful executions    $5-$50
   (NEW)                                      with provenance of "what    per-license
                                              worked / what didn't"
```

**Each layer is:**
- a **Move object** on Sui (ownership, transferability, capability semantics)
- a **Walrus blob** (verifiable persistence of the underlying data)
- a **Seal-wrapped key** (access gated by a Move policy)
- a **price + a paywall** (sellable product at that abstraction level)

**Promotion is deterministic, signed, and cite-to-extend** — every higher-layer object carries the IDs of the lower-layer objects it was derived from. Auditors can walk the citation tree.

## §3. L1 — Episode (existing — Phase 1 shipped)

**Type contract** (verbatim from `packages/sdk/src/cognitive/types.ts`):

```ts
export interface Episode {
  body: string;          // free-text body
  topic: string;         // 16-hex topic hash
  agentId: Hex;          // address that triggered the episode
  brainId: number;       // brain association
  sessionId: string;     // groups consecutive turns
  createdAt: number;     // unix ms
}
```

**Storage:** `cognitive_episodes` Postgres table, encrypted at rest with brain's AES key. **TTL:** 7 days (`L1_TTL_SEC = 60 * 60 * 24 * 7`). **No Move object** — episodes are raw input, ephemeral. **No price** — free.

**Move-side mirroring (NEW for Trustless tier):** episodes optionally written to Walrus blobs, indexed under `Brain.episodes_blob_id` with Quilt batching (50 episodes per Quilt blob). Only mainnet-graduated brains get this. TTL on Walrus = 8 weeks (renewable).

## §4. L2 — Semantic Fact (existing — Phase 1 shipped)

**Type contract:**

```ts
export interface SemanticFact {
  fact: string;
  factType: 'fact' | 'preference' | 'relation' | 'profile' | 'event';
  topic: string;
  confidence: number;              // 0-100
  derivedFrom: string[];           // L1 episode ids (≥3)
  procedureKey?: string;           // grouping key for L3 promotion
  signer: Hex;
  signature: Hex;                  // EIP-191 over canonicalized body
  derivedAt: number;
}
```

**Storage:** `cognitive_facts` Postgres table with `UNIQUE INDEX cognitive_facts_owner_hash_uniq(owner, fact_hash)`. **TTL:** 30 days. **Move object (NEW for Trustless tier):** `Fact has key, store { id: UID, brain: ID, signer: address, fact_hash: vector<u8>, walrus_blob_id: vector<u8>, price: u64 }`. **Price:** $0.005-$0.05 per `recall` (default $0.01).

**Promotion rule** (`consolidate(input)` in `consolidator.ts`):
- Group L1 episodes by `topic`.
- For each group with ≥3 episodes: tokenize bodies, find top-1 phrase appearing in ≥3 distinct episodes (bigrams preferred over unigrams).
- Synthesize fact = shortest body containing the phrase.
- Classify factType via verb heuristics.
- Compute `procedureKey` via verb-object pattern detection.
- Confidence = `min(95, 70 + 5 * N)`.
- Dedup via `fact_hash = sha256(topic::phrase)` against existing facts.

**Already shipped, deterministic, no LLM.**

## §5. L3 — Procedural Bundle (existing — Phase 1 shipped)

**Type contract:**

```ts
export interface ProceduralBundle {
  procedureKey: string;
  manifest: {
    steps: Array<{ name: string; description: string }>;
    inputSchema: Record<string, unknown>;
    outputSchema: Record<string, unknown>;
  };
  derivedFrom: string[];           // L2 fact ids (≥5)
  defaultPriceUsdc: string;        // e.g. "0.05"
  signer: Hex;
  signature: Hex;
  createdAt: number;
}
```

**Storage:** `cognitive_bundles` table. **TTL:** 90 days. **Move object (NEW):** `Procedure has key, store { id: UID, brain: ID, signer: address, manifest_blob_id: vector<u8>, price: u64 }`. **Price:** $0.05-$0.50 per execution.

**Promotion rule** (`promoteToProcedural(input)`):
- Group L2 facts by `procedureKey` (skip facts without one).
- For each group with ≥5 facts not already minted: emit `PromotionCandidate` with manifest.steps = first 5 facts as steps.
- Default price $0.05 USDC.

**Already shipped.** Currently bundles do not run — they are documentation. **L4 makes them runnable.**

## §6. L4 — Workflow (NEW — this session's spec)

A **runnable, signed DAG of steps**, where each step is one of:
- An OpenX L3 procedural bundle (internal),
- An external paid `skill` (single-tool MCP/x402 endpoint),
- An OpenX brain `ask` call (paid query).

This is the unit the user specifically requested ("workflow tasks such as marketing workflow").

**Type contract (new):**

```ts
export interface WorkflowStep {
  id: string;                      // unique in the DAG
  name: string;                    // human-readable
  type: 'procedure' | 'skill' | 'brain_ask' | 'transform';
  // For 'procedure': reference to L3 bundle
  procedureRef?: { brainId: number; procedureKey: string };
  // For 'skill': reference to an external paid endpoint
  skillRef?: { url: string; pricingMode: 'per-call'; priceUsdc: string };
  // For 'brain_ask': reference to a published OpenX brain
  brainAskRef?: { brainId: number; queryTemplate: string; priceUsdc: string };
  // For 'transform': pure deterministic step (e.g. extract, filter)
  transform?: { fn: 'extract' | 'filter' | 'merge' | 'split'; args: Record<string, unknown> };
  // DAG wiring: which steps must complete before this one
  dependsOn: string[];
  // Input/output schemas
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
}

export interface Workflow {
  workflowKey: string;             // stable identifier; kebab-case
  name: string;
  description: string;
  steps: WorkflowStep[];           // DAG (validated topologically)
  derivedFrom: string[];           // L3 procedure ids (≥3) OR explicit author manifest
  defaultPriceUsdc: string;        // total per-execution price
  // Revenue split — OpenX collects 5% platform fee; remainder split per-step
  // by called sellers (skill/brain owners) and the workflow author
  revenueSplit: { authorBps: number; platformBps: number };
  signer: Hex;                     // workflow author
  signature: Hex;
  createdAt: number;
}
```

**Storage:** new `cognitive_workflows` Postgres table + Walrus blob with the full DAG manifest. **TTL:** 180 days (renewable). **Move object (NEW):**

```move
public struct Workflow has key, store {
    id: UID,
    author: address,
    workflow_key: vector<u8>,
    manifest_blob_id: vector<u8>,    // Walrus blob holding full DAG
    seal_policy_id: ID,              // gates execution-key release
    default_price: u64,
    author_bps: u16,                 // 9500 = 95% to author + sellers
    platform_bps: u16,               // 500 = 5% to OpenX
    published: bool,
    kya_required: bool,
    min_reputation: u64,
    runs: u64,                       // success counter; Day 14 input to L5
    successful_runs: u64,
}
```

**`seal_approve_workflow_run`** Move function (sibling to `seal_approve_pay_per_call`): three checks — (1) workflow ID matches IBE identity, (2) payment receipt fresh ≤60 sec covering `default_price`, (3) optional KYA claim ≥ `min_reputation`. On approval, Seal releases the execution key that lets `WorkflowRunner` decrypt step prompts and execute.

**Promotion rule (`promoteToWorkflow`):** trigger when ≥3 L3 procedural bundles share a `workflowGroupKey` (a tag set by the brain owner OR detected via verb-object overlap). Emit `WorkflowCandidate` with steps = the L3 bundles in dependency order. Default price = sum of L3 prices × 1.5 (markup for orchestration value).

**Execution path** (new `services/workflowRunner.ts`):
1. Buyer fetches workflow manifest from Walrus.
2. Buyer calls `/v3/workflows/:id/execute` with input payload.
3. Server constructs Sui PTB: pay `default_price` USDC → `seal_approve_workflow_run` → release execution key.
4. `WorkflowRunner` topologically sorts steps, executes each in order:
   - For `procedure`: invoke L3 bundle (existing logic).
   - For `skill`: HTTP call to skill URL, paying via PayRouter.
   - For `brain_ask`: call the referenced brain's `/v3/agents/:id` endpoint, paying via PayRouter.
   - For `transform`: pure-function execution.
5. Outputs of upstream steps feed into downstream step inputs (via JSONPath substitution).
6. Final output emitted with **execution receipt**: list of (step_id, output_hash, payment_receipt) signed by Phala TEE attestation.
7. Revenue split: `default_price - platform_fee` distributed per-step to sellers; remainder to author. Recorded in `paid_call_ledger`.

**Pricing modes per step:** per-call (most common), per-output-byte (for data-heavy skills), per-output-truth-rating (for verifier skills).

## §7. L5 — Reflective Trace (NEW — this session's spec)

The agent's metacognition: *"I ran this workflow 12 times; here are the 9 successes and the 3 failures, and here's what consistently distinguished them."* Reflective traces are sellable as **licenses** — a buyer who licenses a reflective trace gets the rules-of-thumb that turn a so-so workflow into a high-success workflow.

**Type contract (new):**

```ts
export interface ReflectiveTrace {
  traceKey: string;                // stable id
  workflowKey: string;             // the L4 workflow this reflects on
  observations: Array<{
    runId: string;
    success: boolean;              // boolean per-step OR overall
    failureMode?: string;          // e.g. "step 3 returned empty list"
    inputFingerprint: string;      // hash of inputs that distinguishes runs
    outputQualityScore: number;    // 0-100 from Phala TEE judge or human eval
  }>;
  derivedRules: Array<{
    rule: string;                  // e.g. "if input.region == 'EU', use brand_voice 'formal'"
    confidence: number;
    evidenceRunIds: string[];
  }>;
  derivedFrom: string[];           // L4 run ids (≥3 successful, ≥1 failed)
  defaultLicensePriceUsdc: string; // e.g. "5.00"
  signer: Hex;
  signature: Hex;
  createdAt: number;
}
```

**Move object (NEW):**

```move
public struct ReflectiveTrace has key, store {
    id: UID,
    author: address,
    trace_key: vector<u8>,
    workflow_id: ID,                  // refers to L4 Workflow
    rules_blob_id: vector<u8>,        // Walrus blob with derived rules
    seal_policy_id: ID,
    license_price: u64,
    licensed_to: vector<address>,     // buyers who hold a license
    runs_observed: u64,
}
```

**Promotion rule (`promoteToReflective`):** when an L4 workflow has ≥3 successful runs AND ≥1 failed run, run a **rule-induction** pass that compares input fingerprints between success and failure cohorts. For input dimensions where success/failure correlate strongly (>0.7 absolute correlation): emit a `derivedRule`. The pass is **deterministic** — same input runs produce same output rules. **Optional LLM-assist** for rule phrasing (the *content* of the rule string; the *correlation logic* is deterministic).

**Pricing:** flat license fee, $5-$50. Buyer holds the license object; can run the L4 workflow with the rules applied (rules become an extra step in the DAG, prepended to the buyer's runs).

## §8. The full promotion lattice

```
session of 30 paid agent interactions
   ↓ each = 1 Episode (L1)
~30 Episodes
   ↓ consolidate() — group by topic, find top phrases
~5 SemanticFacts (L2)        ← sellable as "skills" in marketplace
   ↓ promoteToProcedural() — group by procedureKey
~1 ProceduralBundle (L3)     ← sellable as "skills" — runnable single-tool
   ↓ promoteToWorkflow() — group ≥3 procedures by workflowGroupKey
~1 Workflow (L4)             ← sellable as "workflow" — multi-step DAG
   ↓ run successfully ≥3 times, fail ≥1 time
   ↓ promoteToReflective() — induce rules from success/failure correlation
~1 ReflectiveTrace (L5)      ← sellable as "rule license" — meta-product
```

**Each promotion creates value.** Each promotion creates a new sellable asset. Each promotion is signed and cite-to-extend, so buyers can audit the lineage.

## §9. Decay + cite-to-extend (the Darwinian layer)

Beyond promotion, the system needs **decay** — old objects whose Walrus TTL is approaching renewal must be either renewed (cost) or extended via citation (free). Citation creates "cite-to-extend" semantics:

- Every L2+L5 object has a `cited_by: Set<ID>` field (in Move).
- When a higher-layer object is created from a lower-layer object, the lower-layer's `cited_by` is updated.
- An object whose `cited_by` is non-empty has its Walrus TTL **automatically extended** at renewal time (the system pays from a small renewal fund funded by the citing buyer's purchase price).
- An object whose `cited_by` is empty AND has not been recalled in 30 days is **eligible for archive** — the Walrus blob is deleted, the Move object marked `archived = true`. Archive is reversible if a new citation arrives within 7 days.

This is the **Darwinian decay** the May 31 thesis named. It rewards memories that compound into workflows; lets ephemeral ones expire; keeps storage cost flat.

## §10. SDK extensions

`packages/sdk/src/openx.ts` (the 4-verb facade) extends with two new verbs:

```ts
client.workflow.publish(workflow, opts?)        → WorkflowId
client.workflow.execute(workflowId, input)      → WorkflowRunResult     (paid)
client.workflow.list(filter?)                   → Workflow[]
client.skill.publish(skillManifest, opts?)      → SkillId
client.skill.invoke(skillId, input)             → SkillResult           (paid)
client.reflective.license(traceId)              → LicenseReceipt        (paid)
```

These compose with existing `remember/recall/analyze/ask/restore` — no breaking changes.

## §11. Move target table (post-upgrade)

| Move target | Purpose | Status |
|---|---|---|
| `brain_registry::seal_approve_pay_per_call` | per-query brain access | shipped |
| `brain_registry::seal_approve_subscription` | tier-based access (week/month/quarter) | shipped (`seal_approve`) |
| `workflow::seal_approve_workflow_run` | per-execution workflow access | NEW |
| `skill::seal_approve_skill_call` | per-call skill access | NEW |
| `reflective::seal_approve_license_unlock` | one-time license unlock | NEW |

All five share the same 60-sec freshness pattern. New Move targets are ~50 LOC each (extends existing `seal_approve_pay_per_call` template).

## §12. Take-aways

- **L1 → L5 turns OpenX from a marketplace into an economic engine for agent learning.** Each layer is more abstract, more compounding, more valuable.
- **L4 workflow is the unit the user named** ("marketing workflow"). It's the **single most important new primitive** in this upgrade plan.
- **L5 reflective is the moat-deepening primitive.** Once a workflow has accumulated reflective traces, switching costs become real (the trace knowledge does not transfer to a competing platform).
- **Promotion is deterministic + signed + cite-to-extend.** Provenance is auditable. Buyers can walk the citation tree.
- **The cognitive consolidator is the asset Walrus Memory does not have.** It is what turns OpenX from "marketplace" into "learning economy."

## §13. Cross-references

- Tri-marketplace specification: [`06-skills-brains-workflows-marketplace.md`](./06-skills-brains-workflows-marketplace.md)
- Existing consolidator code: `/Users/phamdat/privacy/fhe-ai-context/packages/sdk/src/cognitive/consolidator.ts`
- Existing types contract: `/Users/phamdat/privacy/fhe-ai-context/packages/sdk/src/cognitive/types.ts`
- Existing service: `/Users/phamdat/privacy/fhe-ai-context/packages/api/src/services/cognitiveMemoryService.ts`
- Existing Move policy: `/Users/phamdat/privacy/fhe-ai-context/packages/sui-contracts/sources/brain_registry.move`
