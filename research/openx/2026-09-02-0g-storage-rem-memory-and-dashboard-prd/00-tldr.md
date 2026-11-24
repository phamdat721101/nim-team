# TL;DR — 0G Decentralized Memory Storage & Dream Cycle Dashboard Visualization

**Date**: 2026-09-02  
**Topic**: `openx`  
**Slug**: `2026-09-02-0g-storage-rem-memory-and-dashboard-prd`  

---

## Executive Summary

This research formalizes the storage architecture of agent memory after REM learning in **OpenX Portal**, defines the integration blueprint for **0G Decentralized Storage Network**, and details the **Dream Cycle Dashboard UI Visualization** verified against the **Gstack engineering standard**.

```mermaid
flowchart LR
    A["REM Learning (HyperMove / Manual)"] --> B["OpenX Gateway SQLite (Fast Path <1ms)"]
    B --> C["GET /wake Prompt Injection"]
    B -->|Async Outbox| D["0G Memory Archiver Service"]
    D -->|@0gfoundation/0g-storage-ts-sdk| E["0G Storage Network (Merkle Root)"]
    E -->|rootHash + txHash| F["OpenX Portal Dashboard (ZeroGMemoryVaultView)"]
```

---

## Key Breakthroughs & Architecture

1. **How REM Memory is Stored in OpenX Portal Today**:
   - `DreamStateStore` manages in SQLite / JSON: `links`, `runs`, `lessons`, and `credentials` (AES-256-GCM).
   - Lessons undergo human/auditor review lifecycle (`UNREVIEWED` -> `IN_REVIEW` -> `PROMOTED_CONSTRAINT` -> `QUARANTINED` -> `REJECTED`).
   - `GET /v1/agents/:id/wake` merges upstream HyperMove wake context with local `PROMOTED_CONSTRAINT` records into `effective_constraints`.

2. **0G Decentralized Storage Integration**:
   - Asynchronous outbox worker pins promoted constraints and Dream runs as canonicalized `0g-dream-memory/v1` JSON envelopes.
   - Computes local Merkle tree, uploads to 0G Indexer, and stores the immutable `rootHash` and `txHash` on 0G Galileo testnet.
   - Provides cryptographic proof linking the agent's learned rules directly to the underlying XRPL RLUSD x402 micropayment settlement.

3. **Dream Cycle Dashboard UI Visualization**:
   - Added **`ZeroGMemoryVaultView`** in `portal/src/components/dream-cycle/`.
   - Displays live pinned memory count, Merkle root pills with 1-click 0G Scan links, and an interactive **`ProofViewerModal`** for one-click Merkle verification.

4. **Locked Sentence**:
   > **Locked Sentence**: Anchoring OpenX Portal's promoted REM memory to 0G Storage Network provides autonomous agents with tamper-proof, decentralized constraint provenance while maintaining sub-millisecond local wake retrieval and transparent dashboard visualization.
