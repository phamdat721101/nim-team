# 0G Decentralized Storage Integration Design

**Session**: `2026-09-02-0g-storage-rem-memory-and-dashboard-prd`  
**Focus**: 0G Storage SDK integration, Merkle tree construction, outbox pattern, and encryption architecture  

---

## 1. 0G Storage Mechanics & Data Flow

0G Storage is a decentralized data availability and storage network that splits data into segments, calculates a cryptographic Merkle root tree, and distributes erasure-coded fragments across decentralized storage nodes.

```mermaid
sequenceDiagram
    autonumber
    participant GW as OpenX Gateway
    participant Outbox as 0G Outbox Worker
    participant SDK as @0gfoundation/0g-storage-ts-sdk
    participant Node as 0G Storage Nodes (Galileo)
    participant Contract as 0G Flow Contract

    GW->>Outbox: Enqueue Lesson (state=PROMOTED_CONSTRAINT)
    Outbox->>Outbox: Canonicalize JSON & Calculate SHA-256 Hash
    Outbox->>Outbox: Encrypt Payload (AES-256-GCM)
    Outbox->>SDK: Indexer.upload(MemData)
    SDK->>Node: Stream Segments & Build Merkle Tree
    SDK->>Contract: Submit Flow Transaction (with Merkle Root)
    Contract-->>SDK: Transaction Confirmed (txHash)
    SDK-->>Outbox: Returns { rootHash, txHash }
    Outbox->>GW: Persist 0G Provenance to SQLite
```

---

## 2. Canonical JSON Envelope Schema (`0g-dream-memory/v1`)

```json
{
  "$schema": "https://openx.ai/schemas/0g-dream-memory-v1.json",
  "version": "0g-dream-memory/v1",
  "agent_id": "62526b14-9611-421a-bcea-80cb7f07a7e4",
  "lesson_id": "ca421a89-6a90-4619-bbc2-6f5bd70ff0c3",
  "run_id": "0c7296e6-5447-4c15-9142-d8230f7ae0ea",
  "state": "PROMOTED_CONSTRAINT",
  "content": "[Nim-Skill Token Thrift] Clamp verbose tool and subprocess outputs using nim-logcompact errors-only and enforce TrajectoryGate step ceilings to reduce input token overhead by 80%+.",
  "source": "dream_cycle",
  "created_at": "2026-09-02T07:06:19.000Z",
  "evidence_proof": {
    "xrpl_payment_tx": "CA8AD07D4CD800A91A6E9CE42480AC76EF2F94AA1B26DA40AEFA5F6588F57F2C",
    "mcp_settle_session_id": "9271dff8-08c3-4ff9-b74b-d9917894e280",
    "settlement_rail": "x402-xrpl-rlusd"
  }
}
```

---

## 3. TypeScript Implementation: `ZeroGStorageArchiveService`

```ts
import { Indexer, MemData } from '@0gfoundation/0g-storage-ts-sdk';
import { ethers } from 'ethers';
import { createCipheriv, randomBytes, createHash } from 'node:crypto';

export class ZeroGStorageArchiveService {
  private indexer: Indexer;
  private signer: ethers.Wallet;

  constructor() {
    const rpcUrl = process.env.ZEROG_STORAGE_RPC_URL || 'https://rpc-storage-testnet.0g.ai';
    const indexerUrl = process.env.ZEROG_STORAGE_INDEXER_RPC_URL || 'https://indexer-storage-testnet.0g.ai';
    const privateKey = process.env.ZEROG_STORAGE_PRIVATE_KEY!;
    
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    this.signer = new ethers.Wallet(privateKey, provider);
    this.indexer = new Indexer(indexerUrl);
  }

  async archiveLessonMemory(payload: Record<string, unknown>): Promise<{ rootHash: string; txHash: string }> {
    const canonicalJson = JSON.stringify(payload, Object.keys(payload).sort());
    const contentHash = createHash('sha256').update(canonicalJson).digest('hex');

    // Encrypt canonical payload
    const iv = randomBytes(12);
    const key = Buffer.from(process.env.OPENX_DREAM_TOKEN_ENCRYPTION_KEY!, 'base64');
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(canonicalJson, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();

    const envelope = Buffer.concat([iv, tag, encrypted]);
    const memData = new MemData(envelope);

    // Upload to 0G Indexer
    const [tree, err] = await memData.buildTree();
    if (err || !tree) throw new Error('Failed to build Merkle tree for 0G storage');

    const rootHash = tree.rootHash();
    const [txHash, uploadErr] = await this.indexer.upload(memData, 0, this.signer);
    if (uploadErr) throw new Error(`0G Storage upload failed: ${uploadErr}`);

    return { rootHash, txHash };
  }
}
```
