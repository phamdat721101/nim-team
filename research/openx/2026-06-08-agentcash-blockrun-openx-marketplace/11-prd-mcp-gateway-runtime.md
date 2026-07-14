# 11 — PRD-11 · MCP Gateway + Verifiable Receipts + Memory Wiring

> **Owner:** PRD-MASTER · §7.1 + §7.2
> **Depends on:** PRD-09 (registry) — must land first
> **Ships in:** Day 0–30 (marketplace v1 GA)
> **What we do NOT build:** a new MCP server (extend existing `packages/openx-mcp`); a new TEE attestation (reuse Phala / Fhenix CoFHE); a new memory layer (reuse cognitive memory + MemWal from prior session)

## 1. Summary

Layer the marketplace above the existing OpenX MCP server. Add 5 new tools (`openx_marketplace_search`, `openx_agent_invoke`, `openx_workflow_run`, `openx_concierge_match`, `openx_receipt_get`). Every paid execution emits a **verifiable receipt** — a JSON document with input hash + output hash + TEE attestation hash + payment tx hash + timestamp + listing manifest hash + buyer + seller, signed with OpenX's platform key, optionally Sui Move object minted via `marketplace::receipt`. Memory wiring: every execution attaches to the listing's L1→L5 memory namespace per the manifest, with PII redaction enforced at the L2 consolidation boundary.

## 2. Background

OpenX `packages/openx-mcp` already serves 7 brain-only tools at both stdio (`npx -y @openx/mcp`) and HTTP (`https://api.openx.so/mcp`). PRD-11 extends to marketplace listings (skills/agents/workflows) without touching the brain tools.

The verifiable execution receipt is **the trust differentiator** for regulated buyers (finance, legal, healthcare). AgentCash returns `{tx_hash, network}` for the *payment* but says nothing about *what was computed*. BlockRun likewise. OpenX's TEE chat path already returns an attestation hash — PRD-11 packages it into a buyer-readable receipt across all three product types.

## 3. The 5 new MCP tools

| Tool | Paid? | Purpose |
|---|:-:|---|
| `openx_marketplace_search` | free | Search listings by NL query (calls concierge from PRD-08) |
| `openx_concierge_match` | free | Same as above with full ranking explanation + 3 matches |
| `openx_agent_invoke` | **paid** | Invoke a single agent or skill with input; returns output + receipt id |
| `openx_workflow_run` | **paid** | Execute a workflow DAG; returns final output + receipt id (DAG receipt aggregates step receipts) |
| `openx_receipt_get` | free | Fetch a receipt by id; returns full attestation chain |

The 7 existing brain tools (search/remember/recall/ask/publish/cost/restore) stay green and reachable.

### 3.1 The paid-tool 402 contract

When called without payment, paid tools return JSON-RPC error -32402 with an x402 `paymentRequired` envelope (carries `pricing_rails` from listing). Hosts that handle x402 (AgentCash, Claude Cowork, Cursor) pay then retry.

```jsonc
// JSON-RPC error envelope
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32402,
    "message": "Payment required",
    "data": {
      "type": "x-payment-info",
      "price": { "mode": "fixed", "currency": "USD", "amount": "0.200000" },
      "protocols": [
        { "x402": { "network": "base", "asset": "usdc" } },
        { "x402": { "network": "solana", "asset": "usdc" } },
        { "mpp": { "method": "...", "intent": "...", "currency": "USDC" } },
        { "rlusd": { "chains": ["xrpl","ethereum","base","optimism","ink","unichain"] } }
      ],
      "siwx_challenge": "..."
    }
  }
}
```

This is **the same envelope AgentCash + BlockRun both use**. Hosts already speak it. Compatibility = free.

## 4. The verifiable execution receipt format

```jsonc
// GET /v3/marketplace/receipts/:id  (public)
{
  "id": "exec_01J9YQZ...",
  "version": "1.0",
  "listing": {
    "id": "listing-uuid",
    "slug": "marketing-7-step",
    "type": "workflow",
    "manifest_hash": "0x4a7b...",
    "verification_tier": "tee_attested"
  },
  "buyer": {
    "wallet_address": "0x123...",
    "siwx_proof": "0x...",
    "kya_header": null
  },
  "seller": {
    "wallet_address": "0xPHAM...",
    "display_name": "OpenX Studios"
  },
  "input": {
    "hash": "sha256:abc...",
    "schema_ref": "...",
    "size_bytes": 1234
  },
  "output": {
    "hash": "sha256:xyz...",
    "schema_ref": "...",
    "size_bytes": 56789
  },
  "execution": {
    "started_at": "2026-06-08T14:23:45Z",
    "ended_at": "2026-06-08T14:24:32Z",
    "duration_ms": 47120,
    "step_count": 7,
    "step_receipts": ["step1_receipt_id", "step2_receipt_id", ...]
  },
  "attestation": {
    "providers": ["phala-tee-v1", "fhenix-cofhe"],
    "phala": {
      "attestation_hash": "0x...",
      "tee_pubkey": "0x...",
      "image_hash": "0x..."
    },
    "fhenix_cofhe": {
      "ciphertext_hash": "0x...",
      "decrypt_proof": "0x..."
    }
  },
  "payment": {
    "rail": "stripe_connect",
    "amount_usdc": "1.500000",
    "tx_hash": "pi_3O...",                           // Stripe payment intent id
    "settled_at": "2026-06-08T14:24:33Z",
    "splits": [
      { "role": "platform_fee", "to": "0xOPENX", "amount_usdc": "0.075000" },
      { "role": "stripe_fee", "to": "stripe", "amount_usdc": "0.072000" },
      { "role": "workflow_author", "to": "0xPHAM", "amount_usdc": "0.555000" },
      { "role": "skill_seller", "skill": "ingest-url", "to": "0x...", "amount_usdc": "0.050000" },
      { "role": "agent_seller", "agent": "marketing-icp", "to": "0x...", "amount_usdc": "0.200000" },
      { "role": "skill_seller", "skill": "seo-keywords", "to": "0x...", "amount_usdc": "0.100000" },
      { "role": "agent_seller", "agent": "copy-pro-x2", "to": "0x...", "amount_usdc": "0.500000" },
      { "role": "skill_seller", "skill": "buffer-schedule", "to": "0x...", "amount_usdc": "0.050000" }
    ]
  },
  "memory": {
    "tier": "l3",
    "namespace": "marketing-7-step-shared",
    "wrote_episode": true,
    "consolidate_pending": false,
    "pii_redaction_applied": true
  },
  "platform_signature": "0x4a7b...",                  // OpenX platform key signs the entire receipt
  "sui_object_id": "0x...",                           // optional — only for trustless tier
  "explorer_links": {
    "openx_receipt": "https://13-229-63-192.sslip.io/receipts/exec_01J9YQZ...",
    "stripe": "https://dashboard.stripe.com/payments/pi_3O...",
    "phala_attestation": "https://attestation.phala.network/...",
    "sui_object": "https://suiscan.xyz/object/0x..."
  }
}
```

### 4.1 Receipt minting flow

```
Execution finishes (success branch)
   ↓
[1] Compute input_hash + output_hash (sha256 of canonical-json)
   ↓
[2] Pull TEE attestation from chat service (Phala) and/or FHE decrypt-proof (Fhenix CoFHE) per listing.attestation_providers
   ↓
[3] Pull payment receipt from PRD-10 (paid_call_id + splits)
   ↓
[4] Pull memory write log (PRD-11 §5)
   ↓
[5] Compose receipt JSON (per §4 above)
   ↓
[6] Sign with OpenX platform key (ed25519, key id rotated quarterly)
   ↓
[7] Insert into receipts(id PK, listing_id, buyer_wallet, seller_wallet, payload jsonb, signature, sui_object_id, created_at)
   ↓
[8] If listing.verification_tier == 'tee_attested', also mint Sui Move object via marketplace::receipt::mint_receipt
   ↓
[9] Return receipt id to MCP caller / web UI
```

### 4.2 Receipt verification (third party)

`POST /v3/marketplace/receipts/verify` with body = receipt JSON. Server:
- Verifies platform_signature against published OpenX public key (also published as `https://openx.so/.well-known/jwks.json` for cross-tool ingestion)
- Checks attestation_hash against Phala / Fhenix attestation chain
- Checks payment_tx_hash against rail's chain explorer
- Returns `{valid: true|false, reasons: [...]}`

Auditors can replay any execution by re-running the same input hash through the same listing manifest (deterministic outputs for stateless skills; for stateful agents with memory, the receipt records the memory state hash at execution time so replay is reproducible).

## 5. Memory wiring (L1→L5 against listing namespace)

### 5.1 Per-execution memory writes

After a paid execution succeeds:

```
For each (input, output, step_outputs) in execution:
  ↓
[L1] Episodic capture: write to episodes(buyer_wallet, listing_id, input_hash_redacted, output_hash, ts)
  ↓
[L2] PII redact (email, phone, name, SSN regex per privacy/metadataFilter.ts)
  ↓
[L2] Semantic consolidation (deferred to nightly batch in cognitiveMemoryService)
   - if 3+ episodes share procedureKey, promote to atomic claim
   - claim namespace = listing.memory_namespace
  ↓
[L3-L5] Bundle / workflow / reflective promotion (already shipped in cognitive/consolidator.ts)
  ↓
[Sui Move write — only for trustless tier listings] memory hash committed to listing.memory_namespace MemWal account
```

### 5.2 Privacy: opt-in cross-buyer consolidation

`manifest.memory.consolidate_across_buyers = false` (default) means an agent's memory is **per-buyer**. Buyer A's episodes don't surface in Buyer B's executions.

When `consolidate_across_buyers = true`, only PII-redacted L2+ claims are visible to other buyers. L1 episodic data stays private. The seller's agent profile shows the L2 facts as "what this agent has learned" (PRD-08 §3.3).

### 5.3 Memory rights at archival

When a listing is archived (seller takes it down), L1-L3 memory belongs to the **seller** (per manifest declaration); L4-L5 can be retained by OpenX for catalog quality unless the seller objects. Buyer's per-execution episodes belong to the **buyer** and are exportable from `/buyer/dashboard/memory`.

## 6. Files to create / modify

### 6.1 New files

| File | Purpose |
|---|---|
| `packages/openx-mcp/src/tools/marketplace.ts` | The 5 new MCP tools |
| `packages/api/src/routes/v3-marketplace/invoke.ts` | `POST /listings/:id/invoke` (single agent/skill) |
| `packages/api/src/routes/v3-marketplace/workflow.ts` | `POST /workflows/:id/run` (DAG executor wrapper) |
| `packages/api/src/routes/v3-marketplace/receipts.ts` | `GET /receipts/:id`, `POST /receipts/verify` |
| `packages/api/src/services/receiptService.ts` | Receipt mint flow (the 9-step pipeline) |
| `packages/api/src/services/teeAttestationCollector.ts` | Pulls Phala / Fhenix CoFHE attestation chains |
| `packages/api/src/services/memoryWriter.ts` | Per-execution L1 write + L2 schedule |
| `packages/sui-contracts/sources/marketplace_receipt.move` | Sui Move receipt object (already in PRD-09 stub; PRD-11 implements mint) |
| `packages/shared/migrations/027_marketplace_receipts.sql` | `receipts` table |
| `packages/shared/migrations/028_marketplace_episodes.sql` | Per-execution L1 capture |
| `scripts/smoke-marketplace-mcp-gateway.ts` | End-to-end MCP smoke |
| `scripts/smoke-marketplace-receipt-flow.ts` | Receipt mint + verify smoke |

### 6.2 Modified files

| File | Change |
|---|---|
| `packages/openx-mcp/src/bin.ts` | Register the 5 new tools alongside existing 7 |
| `packages/openx-mcp/README.md` | Document new tools |
| `packages/api/src/services/workflowRunner.ts` | Emit `WorkflowCompleted` event with step receipts |
| `packages/api/src/services/cognitiveMemoryService.ts` | Use `listing.memory_namespace` (PRD-09 §4.1) for routing |
| `packages/api/src/services/chat.ts` | Surface attestation_hash in response metadata (already does — PRD-11 just consumes) |
| `packages/sdk/src/index.ts` | Export receipt types |
| `docs/PROJECT_CONTEXT.md` | Add new routes, services, tables |
| `scripts/run-all-smokes.sh` | Add the 2 new smokes |

## 7. KPIs

| KR | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Receipts minted (sum of paid executions) | 200 | 1,300 | 4,300 |
| TEE-attested receipts | 50 | 400 | 1,500 |
| Sui Move receipt objects (trustless tier) | 50 | 400 | 1,500 |
| Receipt-verify API calls (third-party validation) | 5 | 30 | 100 |
| MCP-tool invocations / week | 100 | 500 | 2,000 |
| Memory-wired listings | 10 | 30 | 70 |
| L2 consolidation cycles run | 30 (nightly) | 30 | 30 |

## 8. Assumptions

1. **Phala TEE attestation API stays stable.** Validated via existing `services/chat.ts` integration.
2. **Fhenix CoFHE attestation can be incorporated as a second provider.** Already validated in `audits/FHENIX_FLOW_VERIFICATION.md` (April 2026, 23KB).
3. **Receipt JSON canonical-form serialization is deterministic.** Use a canonical-json library (RFC 8785).
4. **Sui Move receipt mint cost is sub-cent.** True at testnet rates; mainnet TBD but well under $0.005 marginal cost cap.

## 9. Open questions

- Do we publish receipts to a public chain by default (vs only Sui for trustless tier)? Decision: **default Postgres-only**; `verification_tier=tee_attested` triggers Sui mint; buyer can opt to mint a copy via `/v3/marketplace/receipts/:id/mint`.
- Receipts as NFTs (ERC-721 with the receipt JSON as URI)? Decision: **defer to v1.1**; not a Day-90 priority.
- Receipt bulk export for accounting (CSV/PDF)? Decision: **yes** — `/buyer/dashboard/receipts/export` ships Day 30.
- Receipt encryption (so buyer's outputs aren't readable by anyone with the receipt id)? Decision: **partial** — output_hash is public; output body is in encrypted blob storage (Walrus) keyed by buyer's wallet permit.

## 10. Tasks pointer

See `14-implementation-tasks.md` Section 11 for the bite-sized engineering breakdown of this PRD (~24 tasks, ~5 days).
