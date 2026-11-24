# 01 — 0G Compute & Google Tech Stack Synergy Architecture

> **Session**: `research/openx-research/2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal`  
> **Topic**: [openx-research](../README.md)  
> **Dependencies**: `@0gfoundation/0g-compute-ts-sdk`, `@0gfoundation/0g-storage-ts-sdk`, Google ADK / Gemini 3.5/3.7, `gws`

---

## 1. The Dual-Engine Thesis: Speed & Collaboration Meets Decentralized Verification & Permanence

Managing autonomous agent lessons requires two complementary superpowers that no single platform provides alone:

```
┌──────────────────────────────────────────────┐  ┌──────────────────────────────────────────────┐
│          GOOGLE TECH STACK SUPERPOWERS       │  │          0G LABS DECENTRALIZED STACK         │
├──────────────────────────────────────────────┤  ├──────────────────────────────────────────────┤
│ • Ultra-low latency & 1M+ context window     │  │ • Cryptographic TEE-verified compute         │
│ • Rich structured JSON schema generation     │  │ • Unbiased multi-model consensus (DeepSeek)  │
│ • Google Workspace collaborative docs (`gws`)│  │ • Immutable Merkle DAG storage (Turbo DA)    │
│ • Native Google ADK orchestrator integration │  │ • Autonomous x402 on-chain payment rail      │
└──────────────────────────────────────────────┘  └──────────────────────────────────────────────┘
```

By combining both in the OpenX Gateway Sidecar (`:7411`), OpenX Portal delivers an enterprise-grade, trustless cognitive management loop:

```mermaid
flowchart TD
    subgraph Ingest["1. Lesson Ingestion"]
        TR["Agent Traces & Failures"] --> NL[".nim/lessons.jsonl"]
        DC["HyperMove Dream Cycle"] --> NL
    end

    subgraph DualEngine["2. Dual-Engine Evaluation Pipeline"]
        NL --> GW["Gateway Sidecar (:7411)"]
        
        GW -->|Step 2A: Fast Semantic Breakdown| GEM["Google Gemini 3.5 / 3.7 Flash Pro"]
        GEM -->|Structured Root-Cause & Action| SEM["Semantic Evaluation Envelope"]
        
        GW -->|Step 2B: Decentralized TEE Audit| ZGC["0G Compute TS SDK (Router / TEE)"]
        ZGC -->|Independent Confidence & Consensus| VER["Decentralized Verification Envelope"]
        
        SEM & VER --> DUAL["Dual-Engine Evaluation Result"]
    end

    subgraph Review["3. OpenX Portal Review Studio"]
        DUAL --> PORTAL["OpenX Portal UI (/studio/[agentId]/lessons)"]
        PORTAL -->|Human Approval / Override| APPR["Approved Lesson"]
    end

    subgraph Distribution["4. Permanence & Enforcement"]
        APPR -->|Upload Merkle Tree| ZGS["0G Storage Turbo Indexer"]
        ZGS -->|Merkle Root Hash| HASH["0G Storage Proof"]
        
        APPR -->|Sync Organization Playbook| GWS["Google Workspace CLI (gws docs/sheets)"]
        GWS --> GDOC["Google Docs / Team Playbook"]
        
        APPR -->|Promote to Active Constraints| HMC["HyperMove get_wake_context"]
        APPR -->|Compile into SOP| SKILL["Matt-Pocock SKILL.md"]
    end
```

---

## 2. Google Tech Stack Integration Blueprint

### 2.1. Gemini 3.5 / 3.7 Flash via Google ADK
The Google ADK agent (`agent/main.py`) dispatches semantic root-cause analysis using Google's newest lightweight reasoning models:
- **Role in Lesson Lifecycle**:
  - Ingests raw error stack traces, terminal logs, and agent intent.
  - Extracts the exact `triggerShape` (`toolName`, `pathGlob`, `contentSignal`).
  - Synthesizes `whatWentWrong` and the forward-looking `correctPattern`.
  - Enforces strict JSON output conforming to `LessonEvaluationSchema`.

### 2.2. Google Workspace CLI (`@googleworkspace/cli` / `gws`)
Enables automated team collaboration and compliance auditing:
```bash
# Automated export of verified agent lessons into the organization's central Google Doc playbook
gws docs create --title "OpenX Fleet Lessons Playbook (2026-08-25)"
gws docs append --doc-id "<doc_id>" --markdown-file ".nim/verified-lessons-digest.md"
```

---

## 3. 0G Compute Integration Blueprint

### 3.1. `@0gfoundation/0g-compute-ts-sdk` Configuration
The Gateway sidecar integrates the official 0G Compute SDK (v0.8.0+) to dispatch independent decentralized evaluations:

```typescript
import { createZGServingNetworkBroker } from '@0gfoundation/0g-compute-ts-sdk';
import { ethers } from 'ethers';

export class ZeroGComputeService {
  private broker: any;

  async init(privateKey: string) {
    const provider = new ethers.JsonRpcProvider('https://evmrpc-testnet.0g.ai');
    const signer = new ethers.Wallet(privateKey, provider);
    
    // Initialize 0G Serving Network Broker
    this.broker = await createZGServingNetworkBroker(signer);
  }

  async verifyLesson(lesson: { whatWentWrong: string; correctPattern: string }) {
    // Select verified TEE inference provider running DeepSeek-V3 / Llama-3.3-70B
    const serviceName = 'deepseek-ai/DeepSeek-V3';
    const providerAddress = await this.broker.getServiceEndpoint(serviceName);

    const prompt = `You are an independent decentralized code and agent reliability auditor.
Evaluate the following proposed agent lesson:
WHAT WENT WRONG: ${lesson.whatWentWrong}
CORRECT PATTERN: ${lesson.correctPattern}

Score validity from 0.0 to 1.0, detect potential contradictions, and return JSON:
{"validity_score": number, "consensus_decision": "APPROVE" | "REJECT" | "FLAG_CONTRADICTION", "reasoning": string}`;

    const response = await this.broker.inference(serviceName, providerAddress, {
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    });

    return JSON.parse(response.choices[0].message.content);
  }
}
```

### 3.2. Direct Path vs Router Path
- **Router Path (`https://compute-router.0g.ai/v1`)**: Used for high-throughput batch evaluation across multiple decentralized inference providers with unified billing.
- **Direct Path (On-Chain TEE)**: Used for high-stakes governance lessons (`severity: critical`), requiring cryptographic hardware attestation proofs from confidential TEE worker enclaves.

---

## 4. 0G Storage Integration Blueprint

### 4.1. Immutable Merkle DAG Storage via `@0gfoundation/0g-storage-ts-sdk`
Verified lessons are serialized, Merkle-hashed, and pinned to 0G Storage:

```typescript
import { Indexer, ZgFile } from '@0gfoundation/0g-storage-ts-sdk';
import { ethers } from 'ethers';

export class ZeroGStorageService {
  private indexer: Indexer;
  private signer: ethers.Signer;

  constructor(privateKey: string) {
    const provider = new ethers.JsonRpcProvider('https://evmrpc-testnet.0g.ai');
    this.signer = new ethers.Wallet(privateKey, provider);
    this.indexer = new Indexer('https://indexer-storage-testnet-turbo.0g.ai');
  }

  async pinLessonPackage(agentId: string, lessons: Array<any>) {
    const payload = JSON.stringify({
      agent_id: agentId,
      pinned_at: new Date().toISOString(),
      lessons_count: lessons.length,
      lessons: lessons,
    }, null, 2);

    // 1. Create ZgFile and compute local Merkle Tree
    const zgFile = await ZgFile.fromBuffer(Buffer.from(payload), 'lessons.json');
    const [tree, treeErr] = await zgFile.merkleTree();
    if (treeErr) throw new Error(`Merkle tree error: ${treeErr}`);

    const rootHash = tree.rootHash();

    // 2. Upload to 0G Turbo Storage Indexer
    const [txHash, uploadErr] = await this.indexer.upload(zgFile, 0, this.signer);
    if (uploadErr) throw new Error(`0G Storage upload failed: ${uploadErr}`);

    return {
      rootHash,
      txHash,
      downloadUrl: `https://turbo-storage.0g.ai/download/${rootHash}`,
      explorerUrl: `https://scan-testnet.0g.ai/tx/${txHash}`
    };
  }
}
```

---

## 5. Architectural Invariants & Anti-Failure Rules

1. **Never Silently Auto-Promote**: Raw lessons must pass either dual-engine consensus (`validity_score >= 0.85`) or explicit human operator review before being injected into `active_constraints`.
2. **Deterministic Fallback**: If 0G Compute is unreachable or out of credits, the system falls back to Google Gemini with a visible `UNVERIFIED_SINGLE_ENGINE` warning tag.
3. **Immutability by Construction**: Pinned lesson Merkle root hashes are stored in the agent's on-chain metadata, allowing any third party to verify that an agent's memory has not been secretly rewritten.
