# 04 — End-to-End Implementation & Verification Plan

> **Session**: `research/openx-research/2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution`  
> **Topic**: [openx-research](../README.md)  
> **Target Subsystems**: OpenX Gateway Sidecar (`:7411`), `portal/`, `nim-skill` Test Suites

---

## 1. Phased Implementation Roadmap

```mermaid
gantt
    title OpenX Portal Dream Cycle Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Gateway Sidecar
    Implement DreamCycleManager & DeviceAuthVault      :active, 2026-08-26, 2d
    Implement /v1/agent/:id/dream/* routes & SSE      :2026-08-27, 2d
    section Phase 2: x402 Settlement
    Wire PaymentSettlementBridge (XRPL RLUSD memo)    :2026-08-28, 2d
    Add quote parsing & retry-with-proof logic        :2026-08-29, 1d
    section Phase 3: Portal UI
    Build DreamTriggerModal & Preset Selector         :2026-08-30, 2d
    Build LiveDreamStepper & WakeIntelligenceCard     :2026-08-31, 2d
    Integrate into Studio Hub /studio/[agentId]       :2026-09-01, 1d
    section Phase 4: Verification
    Run E2E Smoke Tests & Harness Verification        :2026-09-02, 2d
```

---

## 2. Step-by-Step Task Breakdown

### Phase 1: Gateway Sidecar Endpoints & Orchestrator
| Task ID | Component | File Target | Description | Estimate |
| :--- | :--- | :--- | :--- | :--- |
| **GW-01** | Device Auth | `gateway/src/services/DeviceAuthVault.ts` | Wrap RFC-8628 headless auth with local persistence in `.nim/hypermove-auth.json` and 401 auto-refresh. | 2h |
| **GW-02** | Manager | `gateway/src/services/DreamCycleManager.ts` | Implement `start_dream`, `get_dream_stats`, `get_wake_context`, and `query_dream` JSON-RPC dispatchers. | 3h |
| **GW-03** | Route Handler | `gateway/src/routes/dreamRoutes.ts` | Mount `POST /v1/agent/:id/dream/trigger`, `GET /v1/agent/:id/dream/stream`, `GET /v1/agent/:id/wake`. | 2h |

---

### Phase 2: Automated x402 XRPL Settlement
| Task ID | Component | File Target | Description | Estimate |
| :--- | :--- | :--- | :--- | :--- |
| **PAY-01** | XRPL Bridge | `gateway/src/services/PaymentSettlementBridge.ts` | Build memo-bound Payment tx encoder using `xrpl.js` (MemoType `x402/nonce`, MemoData `hex(nonce)`). | 3h |
| **PAY-02** | Proof Headers | `gateway/src/services/DreamCycleManager.ts` | Attach `X-Payment`, `X-Payment-Quote-Id`, `X-Payment-Chain`, `X-Payment-Asset` on challenge retry. | 2h |
| **PAY-03** | Fallback | `gateway/src/routes/dreamRoutes.ts` | If `XRPL_SEED` is absent, return 402 with structured quote for client-side wallet signing. | 1.5h |

---

### Phase 3: Portal Frontend Components
| Task ID | Component | File Target | Description | Estimate |
| :--- | :--- | :--- | :--- | :--- |
| **UI-01** | Trigger Modal | `portal/src/components/dream-cycle/DreamTriggerModal.tsx` | Build preset selector (Frugal/Balanced/Thorough), spending cap, and trigger CTA. | 3h |
| **UI-02** | Live Stepper | `portal/src/components/dream-cycle/LiveDreamStepper.tsx` | Real-time 7-stage progress indicator connected to Gateway SSE stream. | 3h |
| **UI-03** | Wake Card | `portal/src/components/dream-cycle/WakeIntelligenceCard.tsx` | Render categorized active constraints table and one-click copyable prompt injection snippet. | 2.5h |
| **UI-04** | Hub View | `portal/src/app/studio/[agentId]/page.tsx` | Wire live state into the existing `/studio/[agentId]` Dream Cycle tab. | 2h |

---

## 3. Pre-Mortem: Failure Modes & Structural Mitigations

| Failure Mode | Risk Level | Root Cause | Structural Mitigation |
| :--- | :---: | :--- | :--- |
| **1. Missing / Unfunded XRPL Seed** | Medium | Gateway environment lacks `XRPL_SEED` or has insufficient RLUSD balance. | Gracefully return `402 Payment Required` with full quote payload (`quoteId`, `merchant`, `amount`, `nonce`) allowing operator to settle via web wallet. |
| **2. Upstream LLM Timeout (`upstream_error`)** | High | Remote LLM latency during Stage 3 extraction cluster processing. | Handled inside HyperMove's multi-provider fallback router; Gateway reports `clusters_failed` honestly without failing the entire run. |
| **3. Stale Wake Context in UI** | Low | UI caches previous day's constraints after completion. | Invalidate React Query / SWR cache on `dream_complete` SSE event and trigger an immediate `/v1/agent/:id/wake` re-fetch. |
| **4. SSE Stream Drop** | Medium | Intermittent network disconnects during long consolidation runs. | Portal SSE client automatically reconnects with exponential backoff and reconciles run state via `/v1/agent/:id/dream/status`. |

---

## 4. Verification Suite & Acceptance Gates

### Automated Smoke Tests (`gateway/tests/`)
1. `smoke-gateway-auth.ts`: Verifies RFC-8628 headless authentication and token persistence.
2. `smoke-dream-trigger.ts`: Verifies `/v1/agent/:id/dream/trigger` dispatches `start_dream` and handles quotes.
3. `smoke-x402-settlement.ts`: Verifies signed XRPL testnet RLUSD payment with valid `x402/nonce` memo.
4. `smoke-wake-context.ts`: Verifies `/v1/agent/:id/wake` returns all 5 active constraints and prompt snippet.

### Acceptance Criteria
- [ ] Operator can trigger Dream Cycle from OpenX Portal UI in under 2 clicks.
- [ ] x402 quote is automatically settled via agent wallet when configured.
- [ ] Portal dashboard displays real-time 7-stage consolidation progress.
- [ ] Active constraints and prompt injection snippets update live upon completion.
- [ ] 100% of all test suites pass with zero manual token handling.
