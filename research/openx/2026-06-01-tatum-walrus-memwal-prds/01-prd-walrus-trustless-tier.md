# 01 — PRD: Walrus Trustless Tier

**PRD ID:** OPENX-WALRUS-2026-06-01
**Status:** Draft → execution Day 1-2 of sprint
**Owner:** Pham
**Depends on:** none (foundational)
**Blocks:** PRDs 02, 03, 04, 05
**Methodology:** `gstack create-prd` 8-section template

---

## §1. Problem

OpenX's V3 architecture locked the Trustless tier on **Sui + Walrus + SEAL + Phala TEE** but every dependency is currently mocked. The mock interfaces are correct (`SealKeyClient`, `WalrusBlobStore`) and have a documented "1-day swap per dep" path, but the swap hasn't happened. The result:

1. **Encrypted brain chunks live in Postgres**, not on Walrus. No verifiability, no decentralization, no Mysten alignment.
2. **The `seal_approve_brain_query` Move function is stubbed** in `packages/sui-contracts/sources/*.move`. Without it, SEAL is not enforcing anything; it's a stub returning `true`.
3. **No Quilt batching.** Without Quilt, Walrus is uneconomical for OpenX's typical 5-10KB encrypted chunks (100×-400× more expensive per write).
4. **No sovereignty proof endpoint.** Sellers cannot independently verify the existence of their encrypted chunks on Walrus without OpenX's database. This breaks the institutional-trust narrative.

This PRD removes those four gaps.

---

## §2. Objectives

**Primary.** Replace mocked Walrus + SEAL with production implementations on **Sui mainnet** (chain ID 1) by Day 2 of sprint. Storing/retrieving brain chunks must work end-to-end through real Walrus blobs.

**Secondary.**
- Quilt batching active for chunks ≤ 10KB; cost target ≤ $0.05/brain/year.
- `seal_approve_brain_query` Move function deployed on Sui mainnet, gating on (brain ownership, payment receipt, KYA attestation).
- Sovereignty-proof endpoint `/v3/brains/:id/sovereignty-proof` rebuilds the chunk index from Walrus alone.

**Non-objectives.**
- ❌ Walrus Sites (`<seller>.wal.app/brain/<id>`) — separate post-hackathon initiative.
- ❌ MemWal namespace mirroring — covered by PRD 03.
- ❌ Tatum RPC integration — covered by PRD 02 (this PRD uses direct Sui RPC by default; PRD 02 swaps it).

---

## §3. Segments / personas

### P1 — Solo dev with brains in Postgres today

Wants the Trustless tier as the default for new brains. Doesn't want to migrate existing Postgres-stored brains in this sprint (deferred). Cares about: cost-per-brain quote on the seller dashboard.

### P2 — Mysten DevRel + Walrus team (hackathon judges + future BD partner)

Will check: (a) is Walrus called as the substrate, not bolt-on? (b) is SEAL access policy real Move code, not stub? (c) is Quilt being used? They will inspect the GitHub repo line by line. **Hostility to fake integrations is high.**

### P3 — Institutional buyer (post-hackathon)

Wants the **sovereignty proof** to demonstrate auditability. "We can verify our company's research brain is on Walrus without OpenX in the trust path."

---

## §4. Value propositions

| Persona | Pain | Value |
|---|---|---|
| Solo dev | Storage tier is Postgres only; can't pitch institutional buyers | Real Walrus + SEAL → institutional pitch unlocked, $0.028/brain/year cost (5× cheaper than Postgres) |
| Mysten DevRel | OpenX has been talking about Walrus integration for weeks; want to see it ship | Live mainnet integration with Quilt + SEAL Move policy + audit-trail sovereignty proof |
| Institutional buyer | Auditors require independent verification of data location and access policy | `seal_approve_brain_query` is on-chain Move code (auditable); sovereignty proof rebuilds from Walrus alone |

---

## §5. Solution

### 5.1 Replace mocked `WalrusBlobStore` with real `walrus-client`

**Today** (`packages/sdk/src/cognitive/walrusStore.mock.ts`):
```typescript
export class WalrusBlobStoreMock implements WalrusBlobStore {
  async put(blob: Uint8Array): Promise<string> { /* in-memory */ }
  async get(blobId: string): Promise<Uint8Array> { /* in-memory */ }
}
```

**Replacement** (`packages/sdk/src/cognitive/walrusStore.ts`):
```typescript
import { WalrusClient } from '@mysten/walrus';
import { SuiClient } from '@mysten/sui/client';

export class WalrusBlobStore {
  private walrus: WalrusClient;
  constructor(suiClient: SuiClient) {
    this.walrus = new WalrusClient({ network: 'mainnet', suiClient });
  }

  async put(blob: Uint8Array): Promise<string> {
    const result = await this.walrus.writeBlob({
      blob,
      epochs: 5,                  // store for 5 Walrus epochs (~10 weeks)
      deletable: false,           // immutable; we re-write rather than mutate
    });
    return result.blobId;
  }

  async get(blobId: string): Promise<Uint8Array> {
    return await this.walrus.readBlob({ blobId });
  }
}
```

### 5.2 Quilt batching for small chunks

A new `WalrusQuiltBatcher` accumulates up to 100 chunks (or 1MB total) before flushing to Walrus as one Quilt blob.

```typescript
export class WalrusQuiltBatcher {
  private buffer: Array<{ id: string; data: Uint8Array }> = [];
  private bufferBytes = 0;
  private readonly MAX_FILES = 100;
  private readonly MAX_BYTES = 1_000_000;

  async add(chunkId: string, data: Uint8Array): Promise<{ quiltId: string; fileId: string } | null> {
    this.buffer.push({ id: chunkId, data });
    this.bufferBytes += data.length;
    if (this.buffer.length >= this.MAX_FILES || this.bufferBytes >= this.MAX_BYTES) {
      return this.flush();
    }
    return null;
  }

  async flush(): Promise<{ quiltId: string; fileId: string }[]> {
    if (this.buffer.length === 0) return [];
    const quiltId = await this.walrus.quilt.create({ files: this.buffer });
    const result = this.buffer.map(f => ({ quiltId, fileId: f.id }));
    this.buffer = [];
    this.bufferBytes = 0;
    return result;
  }
}
```

The `(brain_id, chunk_id) → (quilt_id, file_id)` mapping is persisted in the on-chain brain metadata (cheap; 64 bytes per chunk) — so reading a chunk requires Sui object lookup, not OpenX database.

### 5.3 SEAL access policy (Sui Move)

Replace the stub in `packages/sui-contracts/sources/brain_seal.move`:

```move
module openx::brain_seal {
    use sui::object::{Self, UID, ID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;

    public struct BrainCap has key, store {
        id: UID,
        brain_id: ID,
        owner: address,
    }

    public struct PaymentReceipt has key, store {
        id: UID,
        brain_id: ID,
        buyer: address,
        amount: u64,
        timestamp_ms: u64,
        nonce: vector<u8>,
    }

    public struct KyaAttestation has key, store {
        id: UID,
        agent_address: address,
        kya_tier: u8,
        erc8004_root: vector<u8>,
        valid_until_ms: u64,
    }

    /// SEAL key servers call this to verify whether a buyer can decrypt.
    /// Three checks: brain ownership exists, payment is recent, KYA tier ≥ minimum.
    public fun seal_approve_brain_query(
        brain_id: ID,
        cap: &BrainCap,
        receipt: &PaymentReceipt,
        kya: &KyaAttestation,
        min_kya_tier: u8,
        ctx: &TxContext,
    ): bool {
        // 1. Brain ownership matches
        assert!(cap.brain_id == brain_id, EBrainMismatch);
        assert!(receipt.brain_id == brain_id, EReceiptMismatch);

        // 2. Payment is fresh (within 60 seconds)
        let now = tx_context::epoch_timestamp_ms(ctx);
        assert!(now - receipt.timestamp_ms < 60_000, EPaymentExpired);

        // 3. KYA tier sufficient + valid
        assert!(kya.agent_address == receipt.buyer, EKyaMismatch);
        assert!(kya.kya_tier >= min_kya_tier, EKyaTierTooLow);
        assert!(now < kya.valid_until_ms, EKyaExpired);

        true
    }

    const EBrainMismatch: u64 = 1;
    const EReceiptMismatch: u64 = 2;
    const EPaymentExpired: u64 = 3;
    const EKyaMismatch: u64 = 4;
    const EKyaTierTooLow: u64 = 5;
    const EKyaExpired: u64 = 6;
}
```

Deployment: `sui client publish --gas-budget 100000000`. Capture the package ID; pin it in `packages/sdk/src/client/sui.ts` as `OPENX_BRAIN_SEAL_PKG`.

### 5.4 SEAL client integration (TypeScript)

Replace `SealKeyClientMock` with real `@mysten/seal`:

```typescript
import { SealClient } from '@mysten/seal';

export class SealKeyClient {
  constructor(private suiClient: SuiClient, private network: 'mainnet' | 'testnet') {}

  async encrypt(plaintext: Uint8Array, brainId: string): Promise<{ ciphertext: Uint8Array; sessionKey: Uint8Array }> {
    const seal = new SealClient({ suiClient: this.suiClient, network: this.network });
    return await seal.encrypt({
      data: plaintext,
      identity: brainId,                            // SEAL identity = brain ID
      threshold: 1,                                 // 1-of-1 for hackathon; raise to 2-of-3 post-launch
      keyServerUrls: SEAL_KEY_SERVER_URLS_MAINNET,  // canonical Mysten key servers
    });
  }

  async requestDecryption(ciphertext: Uint8Array, brainId: string, capObjectId: string, receiptObjectId: string, kyaObjectId: string): Promise<Uint8Array> {
    const seal = new SealClient({ suiClient: this.suiClient, network: this.network });
    return await seal.decrypt({
      ciphertext,
      identity: brainId,
      sealApproveCall: {
        package: OPENX_BRAIN_SEAL_PKG,
        module: 'brain_seal',
        function: 'seal_approve_brain_query',
        arguments: [brainId, capObjectId, receiptObjectId, kyaObjectId, 1],  // min_kya_tier = 1
      },
    });
  }
}
```

### 5.5 Sovereignty proof endpoint

`GET /v3/brains/:id/sovereignty-proof` rebuilds the chunk index from Walrus + Sui alone, with OpenX's database disabled:

```typescript
// packages/api/src/routes/v3-sovereignty.ts
router.get('/v3/brains/:id/sovereignty-proof', async (req, res) => {
  const brainId = req.params.id;

  // 1. Read Sui object for this brain — chunk index lives here
  const brainObject = await suiClient.getObject({
    id: brainId,
    options: { showContent: true },
  });
  const chunkRefs = brainObject.data.content.fields.chunk_refs;  // [{quiltId, fileId, encrypted}]

  // 2. Fetch each chunk directly from Walrus
  const chunks = await Promise.all(
    chunkRefs.map(async (ref) => {
      const quiltBlob = await walrusClient.readBlob({ blobId: ref.quiltId });
      const ciphertext = await walrusClient.quilt.fetch(ref.quiltId, ref.fileId);
      return { quiltId: ref.quiltId, fileId: ref.fileId, sizeBytes: ciphertext.length, hash: sha256(ciphertext) };
    }),
  );

  // 3. Return manifest — proves data exists outside OpenX
  res.json({
    brainId,
    chunkCount: chunks.length,
    totalBytes: chunks.reduce((s, c) => s + c.sizeBytes, 0),
    chunks,
    walrusNetwork: 'mainnet',
    suiObjectId: brainObject.data.objectId,
    timestamp: Date.now(),
  });
});
```

### 5.6 Cost dashboard endpoint

`GET /v3/brains/:id/cost` returns a verifiable cost breakdown:

```json
{
  "brainId": "0xabc...",
  "chunkCount": 47,
  "totalBytes": 245000,
  "quiltBlobCount": 1,
  "annualCostUsd": 0.028,
  "annualCostWal": 0.35,
  "walPriceUsd": 0.08,
  "breakdown": {
    "storage": 0.0056,
    "writes": 0.0001,
    "reads": "metered, ~$0.000001/read"
  }
}
```

This becomes the *"$0.028/year forever"* marketing line, programmatically.

---

## §6. Acceptance criteria

- [ ] `WalrusBlobStore.put()` writes a real blob to Walrus mainnet; the returned blob ID is queryable via `walrusscan.app`.
- [ ] `WalrusQuiltBatcher` batches 47 5KB chunks into 1 Quilt blob; total Walrus cost ≤ $0.05/year.
- [ ] `seal_approve_brain_query` Move function deployed on Sui mainnet; package ID recorded in env config.
- [ ] Calling `seal_approve_brain_query` with mismatched payment receipt aborts (test on testnet first).
- [ ] `SealKeyClient.encrypt(...).then(decrypt)` round-trips through real SEAL key servers on mainnet.
- [ ] `/v3/brains/:id/sovereignty-proof` returns a verifiable manifest when OpenX's Postgres DB is paused (Docker stop).
- [ ] `/v3/brains/:id/cost` returns the $0.028/year figure for a sample 100MB brain.

---

## §7. Release plan

| Day | Task | Acceptance |
|---|---|---|
| Day 1 (Mon Jun 2) | Replace `WalrusBlobStoreMock` with real `walrus-client`; smoke test on Walrus mainnet | One brain chunk written + read back |
| Day 1 PM | Implement `WalrusQuiltBatcher`; integrate into `cognitiveMemoryService.ts` | 50 chunks batched into 1 Quilt blob |
| Day 2 AM | Write `brain_seal.move`; test on Sui testnet; deploy to mainnet; pin package ID | Move function deployed, package ID captured |
| Day 2 PM | Replace `SealKeyClientMock` with real `@mysten/seal`; round-trip test | Encrypt/decrypt works through mainnet SEAL |
| Day 2 EOD | Add `/v3/brains/:id/sovereignty-proof` + `/v3/brains/:id/cost` endpoints | Both endpoints live and tested |

Buffer: Day 3 reserved for fixes if any of the above slip.

---

## §8. Open questions

| # | Question | Resolution |
|---|---|---|
| 1 | What's the actual Walrus epoch length on mainnet? | Verify on Day 1; adjust `epochs: 5` if needed |
| 2 | Does Quilt support deterministic file IDs (so we can reference by chunk_id)? | Confirmed yes per Walrus docs; verify in actual SDK |
| 3 | SEAL key server cost per decryption? | Free for hackathon load; track for production scale |
| 4 | Should cost endpoint show storage cost in WAL or USD by default? | Show both; default tab USD (pegged); WAL link below |
| 5 | If Walrus epoch expires (5-week TTL), does the brain go offline? | Out of scope for hackathon; ship with 5-epoch buffer; future PR adds renewal cron |

## §9. Cross-references

- Master PRD: [`00-master-prd.md`](./00-master-prd.md)
- Tatum integration (uses this PRD's outputs): [`02-prd-tatum-integration.md`](./02-prd-tatum-integration.md)
- MemWal compose layer (sits on top): [`03-prd-memwal-compose.md`](./03-prd-memwal-compose.md)
- Walrus deep dive (May 31 session): [`../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md`](../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md)
- Source: `/Users/phamdat/privacy/fhe-ai-context/packages/sdk/src/cognitive/`, `/packages/sui-contracts/sources/`
