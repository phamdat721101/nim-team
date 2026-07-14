# 01 — OpenX engineering state on 2026-06-09 (refresh from PROJECT_CONTEXT.md + live source)

> **Source of truth:** `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` (last engineering refresh 2026-06-08 13:13 UTC, 18,345 bytes).
> **Reading method this session:** Full read of PROJECT_CONTEXT, full read of `smoke-marketing-workflow.ts`, full read of `smoke-marketplace-seller-flow.ts`, directory listings of `packages/sui-contracts/sources/` (11 .move files), `packages/sdk/src/` (15 modules), `packages/api/src/` (routes/, services/, middleware/), targeted KB searches on `02916669-eef6-4252-b50f-fcca8e390ccb`.

This file is the engineering snapshot the new sub-PRDs (14, 15, 16) build on. It states what is shipped, what is stubbed, and exactly which files we touch.

---

## 1. Architecture at a glance (post 2026-06-08 ship)

```
                    ┌──────────── Frontend (Next.js 14) ────────────┐
                    │  /  /brain  /marketplace  /studio  /chat       │
                    │  /seller/onboard  /seller/dashboard  /docs     │
                    │  Privy embedded wallet · MetaMask · wagmi      │
                    └───────────────┬────────────────┬───────────────┘
                                    │                │
                  encrypted ingest  │                │  paid query (x402 USDC)
                                    ▼                ▼
            ┌──────────── API (Express @ :3001) ──────────────────┐
            │  /api/v1/<slug>       → public x402 + FHERC20 paid  │
            │  /v2/*                → opaque brain CRUD           │
            │  /v3/*                → agentic-marketplace internal│
            │  /v3/marketplace/*    → seller-first marketplace v1 │
            │  /v3/workflows/*      → workflow runner (ALREADY UP)│
            │  /v3/skills/*         → skill marketplace           │
            │  /v3/memory/*         → cognitive memory L1→L5      │
            │  /v3/identity/*       → ERC-8004 KYA proxy          │
            │  /v3/tatum/*          → multi-chain RPC adapter     │
            │  /v3/reflective/*     → L5 reflective skills        │
            │  /v4/* (private-pay)  → freemium + FHE paid (gated) │
            │  Pino logs · Prom /metrics · /health probes         │
            └────────┬─────────────────────┬──────────────────────┘
                     │                     │
            BrainKeyVaultV2          Phala TEE inference
            (Arbitrum Sepolia,       (Confidential AI,
             Fhenix CoFHE)            attestation hash returned)
                     │                     │
                     ▼                     ▼
            Sui Move @ mainnet       MemWal + Walrus
            workflow.move +          (Seal IBE + threshold
            skill.move +             key servers + L1→L5
            reflective.move +        cognitive memory)
            openx_memwal_*.move
```

The marketplace v1 surfaces (shipped 2026-06-08) sit on top of this without adding any new package. PRD-14/15/16 in this session reuse the same surfaces; they only modify migrations, services, and the `/seller/onboard` wizard.

## 2. Lifecycle table — surfaces relevant to this session

### 2.1 Already shipped (we extend, not replace)

| Surface | Path | Stage | What we change |
|---|---|---|---|
| Marketplace listings (public) | `routes/v3-marketplace.ts` GET `/v3/marketplace/listings` | shipped | add `?seller_id=` filter; add `?type=workflow|api|skill` filter |
| Marketplace publish (auth) | `routes/v3-marketplace.ts` POST `/v3/marketplace/seller/publish` | shipped | extends body to accept `agent.kind = 'api'|'workflow'`; reads connected network from request |
| sellerPublishService | `services/sellerPublishService.ts` | shipped | replaces atomic 1-row insert with seller→agent FK insert; handles workflow row insert when kind=workflow |
| Seller onboarding wizard | `app/seller/onboard/page.tsx` | shipped | extends from 3-step single-agent to 5-step seller-first + N-agent (PRD-14 §4) |
| WorkflowRunner | `services/workflowRunner.ts` | shipped | unchanged; receipts already per-step |
| `/v3/workflows/*` routes | `routes/v3-workflows.ts` (11KB) | shipped | unchanged |
| Sui workflow object | `sui-contracts/sources/workflow.move` | shipped | unchanged |
| Sui skill object | `sui-contracts/sources/skill.move` | shipped | unchanged |
| MemWal adapter | `sdk/src/memwal/adapter.ts` | shipped | unchanged |
| Seal IBE key client | `sui-sdk/src/seal/sealKeyClient.ts` | shipped (Mock + Http) | unchanged |
| WalrusMemoryBridge | `sdk/src/walrusMemoryBridge.ts` | shipped | unchanged |
| Fhenix CoFHE client | `sdk/src/client/cofheClient.ts` | shipped | unchanged |
| `BrainKeyVaultV2` (FHE-wrapped key vault) | Arbitrum Sepolia `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156` | shipped | unchanged |
| `KnowledgeBaseRegistryV2` | Arbitrum Sepolia | shipped | unchanged |
| ChainTierPicker | `ui/src/molecules/ChainTierPicker` | shipped (component exists; not network-aware) | wired to the new PrivacyModeRouter (PRD-16) |
| ERC-8004 KYA client | `sdk/src/agent/kyaClient.ts` | shipped (Mock + HttpKyaClient stub) | unchanged |
| Discovery service (LLM concierge) | `services/discoveryService.ts` (10.5KB) | shipped | corpus extended to include workflows |
| paymentGate middleware | `middleware/paymentGate.ts` (7KB) | shipped | unchanged; supports 8 rails |
| paidCallLedger | `services/paidCallLedger.ts` | shipped | unchanged; multi-author splits already supported |
| MCP tools | `sdk/src/mcp/tools.ts` | shipped (`openx_marketplace_search` + `openx_agent_invoke`) | add `openx_workflow_run` (PRD-15) |
| smoke-marketplace-seller-flow | `scripts/smoke-marketplace-seller-flow.ts` | shipped | extend with seller→2-agent → publish-workflow assertion (PRD-14 §11) |
| smoke-marketing-workflow | `scripts/smoke-marketing-workflow.ts` | shipped | unchanged; remains the lighthouse |

### 2.2 Stubbed / not yet shipped (the actual delta this session adds)

| Surface | Path (new) | Owning sub-PRD |
|---|---|---|
| Migration 024 — `sellers` table + `agents.seller_id` FK | `packages/shared/migrations/024_sellers_and_agent_fk.sql` | PRD-14 §3 |
| Migration 025 — workflow listing fields on `agents` | `packages/shared/migrations/025_agent_kind_and_workflow_ref.sql` | PRD-15 §3 |
| Migration 026 — privacy_mode column + auto-detect log | `packages/shared/migrations/026_agent_privacy_mode.sql` | PRD-16 §3 |
| sellerService (seller CRUD, multi-agent rollup) | `packages/api/src/services/sellerService.ts` | PRD-14 §5 |
| privacyModeRouter | `packages/sdk/src/privacy/privacyModeRouter.ts` | PRD-16 §5 |
| privacyModeRouter (api side) | `packages/api/src/services/privacyModeRouter.ts` | PRD-16 §5 |
| networkDetect util | `packages/sdk/src/privacy/networkDetect.ts` | PRD-16 §6 |
| `/v3/marketplace/seller/agents` POST/PATCH/DELETE | `packages/api/src/routes/v3-marketplace-seller.ts` (new file) | PRD-14 §6 |
| `/v3/marketplace/workflows` GET (public) + per-slug | `packages/api/src/routes/v3-marketplace-workflows.ts` (new file) | PRD-15 §6 |
| `/marketplace/workflow/[slug]` page | `packages/frontend/src/app/marketplace/workflow/[slug]/page.tsx` | PRD-15 §7 |
| `/seller/agents/new` wizard step | `packages/frontend/src/app/seller/agents/new/page.tsx` | PRD-14 §4 |
| `/seller/dashboard` rolled-up earnings | `packages/frontend/src/app/seller/dashboard/page.tsx` (extend existing if present) | PRD-14 §7 |
| `useConnectedPrivacyMode` hook | `packages/frontend/src/hooks/useConnectedPrivacyMode.ts` | PRD-16 §7 |
| smoke-seller-multi-agent-flow | `scripts/smoke-seller-multi-agent-flow.ts` | PRD-14 §11 |
| smoke-workflow-marketplace-listing | `scripts/smoke-workflow-marketplace-listing.ts` | PRD-15 §10 |
| smoke-privacy-mode-router | `scripts/smoke-privacy-mode-router.ts` | PRD-16 §10 |

## 3. The four primitives we lean on hardest

### 3.1 WorkflowRunner (the killer that BlockRun and AgentCash do not have)

`packages/api/src/services/workflowRunner.ts` exposes `WorkflowRunner` with:

- `payStep: (step, resolvedInput) => Promise<{ output, amountUsdc, sellerAddress, txHash }>`
- `attestStep: (step) => Promise<string>` (returns Phala attestation hash)
- `recordPaidCall: (...)` (idempotent on `(network, tx_hash)` via existing `paidCallLedger.ts`)

Step types are `skill | brain_ask | procedure | transform`. Receipts include `outputHash`, `attestationHash`, `paymentReceiptTxHash` per step. `runWorkflow` returns a `WorkflowReceipt { stepReceipts[], outputs{}, success, ... }`.

The `smoke-marketing-workflow.ts` script proves this works end-to-end against **the real WorkflowRunner**, **the real skill dispatcher**, with a 7-step DAG (ingest → competitor research → ICP → SEO → email copy → social copy → schedule → metrics merge), <90s wall time, $0.90 cumulative cost. **This is the primitive we expose to buyers in PRD-15 as a `/marketplace/workflow/<slug>` listing.**

### 3.2 ChainTierPicker UI primitive

`packages/ui/src/molecules/ChainTierPicker` is a radio-group with two fully-described tiers:

```ts
const TIER_DETAIL = {
  standard: {
    headline: 'Standard',
    sub: 'Encrypted keys, plaintext inference',
    bullets: ['Best when you trust the platform a little'],
  },
  trustless: {
    headline: 'Trustless',
    sub: 'Mainnet · Threshold · TEE-attested',
    bullets: [
      'Seal IBE + threshold key servers on Sui',
      'Walrus encrypted blob storage',
      'Phala TEE inference with attestation',
    ],
  },
};
```

It's already imported in `/seller/onboard` but defaults to whatever the seller picks — there is no auto-pick from the connected wallet. PRD-16 §7 wires it.

### 3.3 MemWal adapter + FHE envelope

`packages/sdk/src/memwal/adapter.ts` (19KB) is the working adapter with:
- `MemWalAdapter.write({ namespace, key, value, fheEnvelope, walrusBlobId })`
- `MemWalAdapter.read({ namespace, key, identity, kyaProof })`
- `MemWalAdapter.batchWrite(...)` for L2 consolidation

Plus `memwal/fheEnvelope.ts` (8.5KB) for sealing the symmetric key with Fhenix CoFHE before MemWal stores it on Walrus. Plus `memwal/rateLimitGuard.ts` for the operator-side abuse defense. The adapter already supports both **Standard tier** writes (FHE envelope) and **Trustless tier** writes (Seal IBE wrap via `sealKeyClient.encryptKey`). PRD-16 §5 just adds the *router* that picks one at write-time.

### 3.4 Privacy types (the type we extend in PRD-16)

`packages/sdk/src/privacy/types.ts` currently:

```ts
export type PrivacyMode = 'fhe' | 'metadata-only' | 'off';
export interface PrivacyConfig {
  mode: PrivacyMode;
  metadataFilter?: boolean;
  contextEncryption?: boolean;
}
```

PRD-16 §5 extends to:

```ts
export type PrivacyMode = 'fhe' | 'seal_walrus' | 'metadata-only' | 'off';
export type PrivacyTier = 'standard' | 'trustless';
export interface PrivacyConfig {
  mode: PrivacyMode;
  tier: PrivacyTier;          // NEW: derived from mode
  source: 'auto' | 'manual';  // NEW: did the user override?
  metadataFilter?: boolean;
  contextEncryption?: boolean;
}
```

The migration path is byte-identical for existing rows: any record with `mode = 'fhe'` lands as `tier = 'standard'`; we backfill 0 rows because the marketplace v1 is fresh.

## 4. The migrations table grows from 023 to 026

| Migration | Date | Adds |
|---|---|---|
| 020 | 2026-06-04 | first marketplace tables (per PRD-09 §4.1) |
| 021 | 2026-06-04 | manifest YAML storage + hash |
| 022 | 2026-06-08 | reputation tables (PRD-12 §3) |
| 023 | 2026-06-08 | `agents.domain` + `agents.short_description` + `agents.verification_tier` + `agents.manifest_yaml` + `agents.manifest_hash` + `agents_domain_published_idx` |
| **024** | **2026-06-09 (this session)** | `sellers` table; `agents.seller_id` FK |
| **025** | **2026-06-09 (this session)** | `agents.kind` (`api` / `workflow` / `skill`); `agents.workflow_ref` (FK to existing `cognitive_workflows`) |
| **026** | **2026-06-09 (this session)** | `agents.privacy_mode` (`fhe` / `seal_walrus` / `metadata-only` / `off`); `agents.privacy_source` (`auto` / `manual`); `agents.connected_chain_id` (numeric, last seen at publish time) |

Migration 027+ are reserved for credit-card payouts (Stripe Connect) per PRD-10 — out of scope for this session.

## 5. Substack reference & continuity

This session aligns with the writing cadence carried forward from the 2026-06-07 AI-as-employee retro (see `cross-product/2026-06-07-ai-as-employee-business-frame/`):

- Substack #5 (week of 2026-06-15): **"How a marketing director hires an AI agent in 60 seconds"** — anchor demo is the `marketing-7-step` workflow listing.
- Substack #6 (week of 2026-06-22): **"Why we picked the network you connect to as the privacy boundary"** — anchor demo is the network-aware switch.
- Substack #7 (week of 2026-06-29): **"BlockRun + AgentCash + OpenX — the three-layer agent economy"** — co-launch piece (BlockRun and AgentCash teams reviewing draft).

## 6. Open questions surfaced in this read-through (parked for PRD-14/15/16)

1. **Seller deletion** — what happens to live agents when a seller archives their account? PRD-14 §9.
2. **Agent transfer** — can an agent move to a different seller? PRD-14 §9 (parked: not for v1; agent stays bound to creator-seller).
3. **Privacy migration** — can a seller switch an agent from Standard to Trustless after publish? PRD-16 §9 (yes, but with explicit re-encryption + buyer notification — same flow as the existing `MigrationStepper` UI molecule).
4. **Workflow refunds** — if step 5/7 fails, what's the refund policy? PRD-15 §8 (manifest declares `refund_policy: outcome_attested`; runner pauses on first failure; receipts are reusable proof).

## 7. Bottom line

Everything we need is in the repo. This session does not add a new package, a new RPC, a new VM. It adds three migrations, two new service files, one new SDK module, four new routes, and two new pages. The scope-of-effort estimate is one builder × ten work days, and that lands inside the Day-30 GA buffer set yesterday.
