# Dream Cycle Dashboard UI Visualization Specification

**Session**: `2026-09-02-0g-storage-rem-memory-and-dashboard-prd`  
**Focus**: Frontend components, mockups, state handling, and interactive cryptographic proof inspector  

---

## 1. UI Layout & Component Hierarchy

The Dream Cycle Dashboard (`portal/src/app/[agentId]/dream-cycle/page.tsx`) is upgraded with the **`ZeroGMemoryVaultView`**:

```mermaid
flowchart TD
    Page["/[agentId]/dream-cycle/page.tsx"]
    
    Page --> C1["1. DreamTelemetry.tsx (Real-time REM state, quotas, XRPL tx ref)"]
    Page --> C2["2. ZeroGMemoryVaultView.tsx (Decentralized pinned memory stream)"]
    Page --> C3["3. SkillifyBoardView.tsx (Autonomous Skillify synthesis candidates)"]
    Page --> C4["4. LearningQueueView.tsx (Active task replay chains)"]

    C2 --> Pill["OnChainProvenanceBadge.tsx (Merkle Root Pill + 0G Scan Link)"]
    C2 --> Modal["ProofViewerModal.tsx (Interactive Merkle Proof & JSON Inspector)"]
```

---

## 2. Component Design & Interactions

### Component: `ZeroGMemoryVaultView.tsx`
- **Header Summary Card**:
  - **Shield Status**: Visual verification badge (`All 3 active constraints verified on 0G Galileo`).
  - **Storage Node Health**: `Replicated across 8 nodes | Redundancy: 100%`.
- **Decentralized Memory Table**:
  - Columns: `Status & ID`, `Constraint / SOP Rule`, `0G Merkle Root`, `XRPL Micropayment Linkage`, `Verification Action`.
  - **Hover Tooltip**: Shows full Merkle root and block timestamp.
  - **Click Action**: Opens `ProofViewerModal.tsx`.

### Component: `ProofViewerModal.tsx`
Provides auditors and developers with cryptographic transparency:
- **Left Panel (JSON Envelope Inspector)**: Displays the raw canonical JSON submitted to 0G.
- **Right Panel (Merkle Proof Tree)**: Visualizes the Merkle leaf hash, intermediate branches, and on-chain root hash matching the 0G Flow contract.
- **Settlement Anchor Link**: Clickable link to XRPL testnet ledger explorer for the associated RLUSD payment.

---

## 3. Mock Data & Telemetry Integration (`portal/src/lib/types.ts`)

```ts
export interface ZeroGProvenanceMetadata {
  status: 'pending' | 'uploading' | 'uploaded' | 'retrying' | 'failed' | 'disabled';
  root_hash?: string;
  tx_hash?: string;
  explorer_url?: string;
  uploaded_at?: string;
  replication_nodes?: number;
  evidence_ref?: {
    xrpl_tx_hash?: string;
    settlement_rail?: string;
  };
}

export interface DreamCycleStateWithZeroG extends DreamCycleState {
  zerog_vault: {
    total_pinned_memories: number;
    active_replications: number;
    last_archive_time?: string;
    vault_status: 'healthy' | 'syncing' | 'offline';
  };
}
```
