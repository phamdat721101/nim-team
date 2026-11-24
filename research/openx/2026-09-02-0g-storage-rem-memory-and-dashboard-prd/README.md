# 0G Decentralized Memory Storage & Dream Cycle Dashboard Visualization PRD

**Date**: 2026-09-02  
**Topic**: `openx`  
**Slug**: `2026-09-02-0g-storage-rem-memory-and-dashboard-prd`  

---

## Takeaways

1. **Current OpenX REM Memory Model**:
   - `DreamStateStore` in Gateway manages lessons and runs in local SQLite.
   - Promoted constraints are merged into `effective_constraints` and injected into `GET /v1/agents/:id/wake` in <1ms.

2. **0G Storage Upgrade**:
   - Outbox worker packages promoted constraints as canonicalized `0g-dream-memory/v1` envelopes, encrypts them via AES-256-GCM, and uploads to 0G Galileo storage nodes.
   - Links agent constraints directly to on-chain XRPL RLUSD x402 settlement proofs.

3. **Dashboard UI Visualization**:
   - Adds `ZeroGMemoryVaultView.tsx` and `ProofViewerModal.tsx` to `portal/src/app/[agentId]/dream-cycle/`.
   - Displays live Merkle root pills, 0G Scan links, and interactive cryptographic proof verification.

4. **Gstack Verification**:
   - Verified async isolation, zero SDK client leakage, secret custody, and fail-safe fallback behavior.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/openx/2026-09-02-0g-storage-rem-memory-and-dashboard-prd/00-tldr.md) | High-level summary, architecture diagram, and core takeaways. |
| [`01-openx-portal-rem-memory-storage-architecture.md`](file:///Users/phamdat/biz-team/bd-team/research/openx/2026-09-02-0g-storage-rem-memory-and-dashboard-prd/01-openx-portal-rem-memory-storage-architecture.md) | Comprehensive audit of OpenX Gateway's `DreamStateStore`, lesson lifecycles, and wake prompt injection. |
| [`02-0g-decentralized-storage-integration-design.md`](file:///Users/phamdat/biz-team/bd-team/research/openx/2026-09-02-0g-storage-rem-memory-and-dashboard-prd/02-0g-decentralized-storage-integration-design.md) | 0G Storage SDK integration, canonical envelope schema, and `ZeroGStorageArchiveService` code. |
| [`03-dream-cycle-dashboard-ui-visualization-spec.md`](file:///Users/phamdat/biz-team/bd-team/research/openx/2026-09-02-0g-storage-rem-memory-and-dashboard-prd/03-dream-cycle-dashboard-ui-visualization-spec.md) | UI layout, component blueprints (`ZeroGMemoryVaultView`, `ProofViewerModal`), and mock telemetry types. |
| [`04-gstack-verification-and-delivery-contract.md`](file:///Users/phamdat/biz-team/bd-team/research/openx/2026-09-02-0g-storage-rem-memory-and-dashboard-prd/04-gstack-verification-and-delivery-contract.md) | Gstack engineering audit, failure modes, and delivery verification contract. |

---

## Cross-References

- OpenX PRD 009: [`openx-portal/docs/prd/009-0g-storage-rem-memory-and-dashboard-visualization.md`](file:///Users/phamdat/openx/openx-portal/docs/prd/009-0g-storage-rem-memory-and-dashboard-visualization.md)
- OpenX Feature Map: [`openx-portal/docs/features/0g-rem-memory-dashboard-visualization-map.md`](file:///Users/phamdat/openx/openx-portal/docs/features/0g-rem-memory-dashboard-visualization-map.md)
- OpenX Dream Gateway: [`openx-portal/gateway/src/services/dreamGateway.ts`](file:///Users/phamdat/openx/openx-portal/gateway/src/services/dreamGateway.ts)
- OpenX Gateway Server: [`openx-portal/gateway/src/server.ts`](file:///Users/phamdat/openx/openx-portal/gateway/src/server.ts)

---

## Locked Sentence

> **Locked Sentence**: Anchoring OpenX Portal's promoted REM memory to 0G Storage Network provides autonomous agents with tamper-proof, decentralized constraint provenance while maintaining sub-millisecond local wake retrieval and transparent dashboard visualization.
