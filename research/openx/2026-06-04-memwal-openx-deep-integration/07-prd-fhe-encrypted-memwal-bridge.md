# 07 — PRD: FHE × MemWal envelope (CoFHE × MemWalManual)

> **Owner:** Pham · **Priority:** P1 (premium tier, gated) · **Build days:** 4 (with 2-day FHE-Walrus interop buffer)
> **Lives in:** `packages/sdk/src/memwal/fheEnvelope.ts` + `packages/api/src/routes/v3.ts` (new `/v3/memory/fhe/*` handlers)
> **Frames driven:** 7 (burden-of-proof), 8 (tail optionality), 14 (contrarian-defensible)
> **Use case:** #1 in `04-innovative-use-cases.md`
> **Gate:** `FHE_MEMWAL_ENABLE=false` by default; ship without if interop blocks

## 1. Problem

Default-tier MemWal exposes plaintext to the relayer (it must, to embed + LLM-analyze). For privacy-conscious enterprise — legal, healthcare, finance — that's a non-starter. MemWal already ships `MemWalManual` (client-side Seal encryption, relayer never sees plaintext) and Nautilus TEE deployment as escape hatches. **OpenX adds a fourth: FHE encryption *before* Seal**, so even a hostile-but-curious relayer (or a compromised one) sees only doubly-encrypted ciphertext.

## 2. Goal

Ship a `FheEnvelope` interface implementation that:
1. Encrypts plaintext with **CoFHE** (Fhenix) bound to a per-namespace FHE keypair before MemWalManual.
2. Computes a **blinded vector** that supports approximate search without plaintext recall.
3. Stores FHE-ciphertext as Walrus blob via MemWalManual.
4. On recall: fetches FHE-blob → runs CoFHE compute (relevance score, summarization) without decryption → returns FHE-ciphertext to caller.
5. Final decryption happens **only** on the buyer's wallet via FHE permit.

## 3. What we do NOT build

- New FHE primitives — reuse existing `packages/sdk/src/client/cofheClient.ts`
- A new Walrus pathway — go through MemWalManual
- Bypass for the operator pool — adapter still routes through pool
- A vector index that supports "exact search over ciphertext" — that's PhD-thesis territory; we use **blinded vectors** that support approximate search with bounded error

## 4. The blinded-vector trick

### 4.1 Why we need it

MemWal's pgvector index needs *some* vector to do approximate-nearest-neighbor search. If we store the raw embedding alongside FHE-ciphertext, the relayer can attack via vector-inversion (decode the embedding back to the plaintext). So we need a **blinded vector** that's similar enough to the true embedding for ANN search, but cryptographically opaque for inversion.

### 4.2 How we make one

1. Compute the true 1536-dim embedding `v` from plaintext.
2. Generate a random orthogonal matrix `R` per-namespace (stored encrypted in `BrainKeyVaultV2`).
3. Store `v' = R · v` as the blinded vector. ANN distance is preserved (orthogonal matrix preserves cosine distance up to a sign flip we handle in the query layer).
4. To recall: client computes `q' = R · q` and sends to MemWal recall.
5. Top-k results come back blinded (ciphertext + blinded vector) — client decrypts with FHE permit.

### 4.3 Security argument

- Adversary sees `v' = R · v` only. Without `R`, they cannot invert to `v`.
- `R` is FHE-wrapped in CoFHE and only the namespace owner + delegated buyers can decrypt it (same trust set as the data itself).
- Cosine distance preservation is exact for orthogonal matrices: `cos(R·u, R·v) = cos(u, v)`.
- The adversary's best attack is brute-forcing `R` over `O(1536²)` parameters — infeasible.

### 4.4 What we trust to be honest

- The CoFHE coprocessor on Arbitrum (Fhenix-attested).
- The `BrainKeyVaultV2` smart contract (already deployed, audited in v2).
- The Sui `seal_approve` gate (already audited by MemWal team).

## 5. Public API additions

### 5.1 `FheEnvelope` interface (in adapter)

```ts
// packages/sdk/src/memwal/fheEnvelope.ts

export interface FheEnvelope {
  /** Per-namespace key derivation; idempotent */
  ensureNamespaceKey(namespace: string): Promise<{ keypairId: string; orthogonalMatrixHash: string }>

  /** Encrypt plaintext + return blinded vector for indexing */
  wrap(text: string, namespace: string): Promise<{
    ciphertext: Uint8Array
    blindedVector: number[]  // 1536-dim
    cofheAttestation: string // tx hash on Arbitrum
  }>

  /** Decrypt FHE-ciphertext with the buyer's wallet permit */
  unwrap(ciphertext: Uint8Array, namespace: string, buyerPermit: string): Promise<string>

  /** Compute blinded query vector locally for recall */
  blindQuery(query: string, namespace: string): Promise<number[]>

  /** Generate the buyer's FHE permit after they pay */
  issuePermit(namespace: string, buyerWallet: `0x${string}`, expirySeconds: number): Promise<string>
}
```

### 5.2 New API routes (`packages/api/src/routes/v3.ts`)

| Route | Auth | Body | Returns |
|---|---|---|---|
| `POST /v3/memory/fhe/namespace/init` | wallet | `{ namespace }` | `{ keypairId, matrixHash }` |
| `POST /v3/memory/fhe/remember` | wallet | `{ text, namespace }` | `{ blob_id, blinded_vector_hash }` |
| `POST /v3/memory/fhe/recall` | wallet + payment | `{ query, namespace, limit }` | `{ ciphertexts: Uint8Array[], distances: number[] }` |
| `POST /v3/memory/fhe/permit/issue` | wallet (buyer + seller cosigned) | `{ namespace, buyer, expiry }` | `{ permit }` |

## 6. End-to-end flow — paid FHE recall

```
Buyer wallet B pays 0.50 USDC for a recall against seller S's namespace `medical-research`.

1. Frontend POST /v3/memory/fhe/recall
   { query: "treatment for Ex-X", namespace: "medical-research", limit: 5 }
   x-wallet-address: B
   x-payment-voucher: <x402-voucher>

2. paymentGate validates x402 voucher (existing); paidCallLedger inserts row.

3. OpenXMemWalAdapter.recall() with fheEnvelope set:
   a. fheEnvelope.blindQuery(query, namespace) → q' (1536-dim) — runs locally
   b. memwalManual.recallManual using q' → ciphertexts + distances
   c. Return ciphertexts + distances to frontend

4. Frontend calls fhe permit on Fhenix:
   POST /v3/memory/fhe/permit/issue { namespace, buyer: B, expiry: 600 }
   - Seller's wallet auto-cosigns via OpenX delegate (configured by seller in /account/memwal/billing)
   - Returns permit signature

5. Frontend calls fheEnvelope.unwrap(ciphertext, namespace, permit) for each result:
   - CoFHE decrypts under the permit
   - Returns plaintext to buyer

6. Buyer sees decrypted text. Seller sees revenue split (PRD-11). OpenX sees fee.
```

## 7. Files

- `packages/sdk/src/memwal/fheEnvelope.ts` — interface + factory
- `packages/sdk/src/memwal/fheEnvelope.cofhe.ts` — CoFHE implementation
- `packages/sdk/src/memwal/blindedVector.ts` — orthogonal-matrix utilities
- `packages/api/src/routes/v3.ts` — new `/v3/memory/fhe/*` handlers (4 routes)
- `packages/api/src/services/fheEnvelopeService.ts` — service layer
- `scripts/smoke-fhe-memwal-envelope.ts` — see §9
- `packages/shared/migrations/019_memwal_fhe_envelope_logs.sql` — audit log
- `packages/sdk/src/memwal/types.ts` — extend with `FheEnvelopeConfig`

## 8. Database additions

`memwal_fhe_envelope_logs` (migration 019):
```sql
CREATE TABLE memwal_fhe_envelope_logs (
  id BIGSERIAL PRIMARY KEY,
  owner VARCHAR(66) NOT NULL,           -- Sui address
  namespace VARCHAR(128) NOT NULL,
  blob_id VARCHAR(128) NOT NULL,
  fhe_keypair_id VARCHAR(128) NOT NULL, -- CoFHE keypair object
  cofhe_tx_hash VARCHAR(66) NOT NULL,   -- Fhenix attestation
  blinded_vector_hash VARCHAR(64),      -- sha256 of blinded vector for audit
  op VARCHAR(16) NOT NULL,              -- 'wrap' | 'unwrap' | 'blindQuery'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_memwal_fhe_logs_owner_ns ON memwal_fhe_envelope_logs (owner, namespace, created_at);
```

No FHE plaintext is ever logged. Only object IDs + hashes.

## 9. Smoke test — `scripts/smoke-fhe-memwal-envelope.ts`

Skipped if `FHE_MEMWAL_ENABLE=false`. Otherwise covers:

1. `ensureNamespaceKey('test-fhe')` returns deterministic `keypairId`.
2. `wrap('Pham prefers ProseMirror', 'test-fhe')` returns ciphertext + 1536-dim blinded vector + valid `cofheAttestation`.
3. The blinded vector cosine distance to itself = 0.0; to a random vector = ~1.0.
4. `blindQuery('editor preference', 'test-fhe')` returns vector with cosine distance < 0.4 to wrap result's blinded vector.
5. `issuePermit` for an authorized buyer returns valid signature; for unauthorized returns 403.
6. `unwrap(ciphertext, 'test-fhe', validPermit)` returns the original plaintext.
7. `unwrap` with expired permit fails closed.
8. Round-trip: wrap → MemWalManual upload → recallManual with blinded query → unwrap → equals original plaintext.
9. Adversary path: trying to invert blinded vector without `R` yields error >= 0.5 cosine — proving security argument.
10. `FHE_MEMWAL_ENABLE=false` makes adapter skip envelope path byte-identical to PRD-06 default.

## 10. Acceptance criteria

A.C. 1 — Standard tier (Fhenix-only, no MemWal) untouched; smoke-fhenix-onboard.ts still green.
A.C. 2 — FHE × MemWal round-trip smoke green when `FHE_MEMWAL_ENABLE=true`.
A.C. 3 — Blinded-vector recall returns top-5 results within 5% of plaintext-recall accuracy on a 100-doc test corpus.
A.C. 4 — `cofheAttestation` is verifiable on Arbiscan (Fhenix CoFHE contract emits event).
A.C. 5 — Permit revocation: setting `expiry: 0` on `issuePermit` makes subsequent `unwrap` fail.
A.C. 6 — Audit log `memwal_fhe_envelope_logs` populates for every wrap/unwrap; query plaintext is NEVER in any log.
A.C. 7 — Frontend `/account/memwal/billing` shows "FHE-encrypted" badge on namespaces using this tier.
A.C. 8 — `FHE_MEMWAL_ENABLE=false` → byte-identical to v3 baseline (regression).

## 11. Risks specific to this PRD

| Risk | Mitigation |
|---|---|
| CoFHE compute too slow for ANN search at scale | Blinded vector is computed once on write; recall is unchanged perf |
| FHE keypair management UX too complex | `ensureNamespaceKey` is idempotent + invisible; user never types keys |
| Orthogonal matrix derivation deterministic and reproducible | Use HKDF(seed = brain owner Sui address || namespace) so user can re-derive after wipe |
| Buyer permit forgery | CoFHE permit is signed by Fhenix circuit, on-chain verifiable; cannot be forged offline |
| FHE × Walrus interop unproven | 2-day buffer in master plan; ship without if blocked, defer to Phase 2 |
| CoFHE coprocessor downtime on Arbitrum | Adapter falls back to MemWalManual without envelope when `FHE_MEMWAL_ENABLE=false` |

## 12. Pitch / positioning

**Headline:** *"Memory the operator can compute over. Memory the operator can never read."*

**Sub-line for Substack:** *"OpenX runs relevance scoring on memory it cannot decrypt — the first time anyone has done this on a portable agent-memory product."*

**For Sui Overflow demo:** show a 30-second clip of the buyer paying, the relayer logs printing only ciphertext, and the wallet finally decrypting the answer.

## 13. Cross-references

- 04 §1 (FHE × MemWal as #1 use case)
- 05 §3.1, §6 (master scope), §11 (top-3 risk: FHE × Walrus interop)
- 06 §6.6 (FHE envelope hook)
- `packages/sdk/src/client/cofheClient.ts` (canonical CoFHE singleton)
- `packages/contracts/contracts/BrainKeyVaultV2.sol` (FHE keypair vault, deployed to Arbitrum Sepolia at `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156`)
- 01 §4.4 (relayer trust boundary)
- 01 §5.2 (`MemWalManual` zero-trust client flow)
