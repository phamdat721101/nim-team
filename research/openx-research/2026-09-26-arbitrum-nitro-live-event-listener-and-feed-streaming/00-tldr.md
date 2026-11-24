# 00 — TL;DR: Arbitrum Nitro Live Event Listener & Feed Streaming

**Session:** `2026-09-26-arbitrum-nitro-live-event-listener-and-feed-streaming`  
**Topic:** `research/openx-research`  
**Product Target:** `openx-rollover` (`../../openx/openx-rollover`)  
**Specification Version:** v1.1.0  
**Implementation Commit:** [`4919637`](file:///Users/phamdat/openx/openx-rollover)  

---

## 1. Executive Summary

Static portfolio viewers and periodic batch pollers fail in volatile DeFi debt markets. On Arbitrum One (Chain ID 42161), block times average ~250ms, and rapid asset price fluctuations can compress borrower Health Factors from safe thresholds ($HF \ge 1.30$) to critical liquidation thresholds ($HF < 1.05$) within a few seconds.

This research session architects, formalizes, and verifies the **Arbitrum Nitro Live Event Listener & Feed Streaming Engine** for `openx-rollover`. The engine ingests on-chain `Borrow`, `Repay`, `Supply`, `Withdraw`, and `Liquidation` events across **Morpho Blue**, **Aave v3**, **Dolomite Margin**, and **Silo v2**, computes updated risk and carry run-rates in real time, and streams live updates directly to the browser Explore Dashboard via **Server-Sent Events (SSE)**.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      THE LIVE STREAMING PIPELINE                        │
│                                                                         │
│  [Arbitrum Nitro Node]          [The Graph Subgraph]                    │
│   (eth_getLogs / WS)             (GraphQL Entity Poller)                │
│           │                               │                             │
│           └───────────────┬───────────────┘                             │
│                           ▼                                             │
│             [LendingEventListener Engine]                               │
│       - 5,000-entry txHash:logIndex LRU Dedup                           │
│       - 2-block confirmation depth for re-org safety                    │
│       - Optimistic PositionSnapshot synthesis                           │
│                           │                                             │
│                           ▼                                             │
│                [Repository & Public Index]                              │
│       - Fast in-memory / PostgreSQL UPSERT                              │
│       - Circular buffer (50 most recent events)                         │
│                           │                                             │
│                           ▼                                             │
│            [SSE Route: /api/explore/stream]                             │
│       - text/event-stream chunks                                        │
│       - 15s Heartbeat ping to prevent gateway timeout                   │
│                           │                                             │
│                           ▼                                             │
│               [Explore Dashboard Frontend]                              │
│       - Pulsing Live Nitro Beacon                                       │
│       - Real-time Event Ticker                                          │
│       - Optimistic Matrix Card Re-ranking without reload                │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Ingestion Mechanisms: Comparative Trade-Off Matrix

| Metric / Feature | Arbitrum Nitro Sequencer Feed | Node RPC Filter Logs (`eth_getLogs`) | The Graph Subgraphs | Fixture In-Memory Stream |
| :--- | :--- | :--- | :--- | :--- |
| **Ingestion Latency** | ~50–100ms (pre-execution) | ~250–500ms (1 block) | ~2–10s (indexing delay) | < 1ms (deterministic) |
| **Infrastructure Overhead** | High (Relay client required) | Low (Standard JSON-RPC) | Medium (API keys / query fee) | Zero (Pure in-memory) |
| **Data Completeness** | Raw state transitions | Decoded event logs | Rich historical relationships | Configured test fixtures |
| **Re-org Resilience** | Low (pre-consensus soft state) | High (2-block confirmation lag) | High (handled by indexer) | N/A (immutable) |
| **Cost Profile** | Node compute bandwidth | Standard RPC credits | Query fee per million queries | $0.00 |
| **Primary Role in System** | Ultra-low latency MEV triggers | **Primary Production Listener** | **Enrichment & Historical Fallback** | **CI/CD, E2E Tests, Offline Demo** |

---

## 3. Key Technical Innovations

1. **Dual-Mode Hybrid Engine**:
   - In production with `ARBITRUM_RPC_URL` or `SUBGRAPH_URL`, the engine uses `LiveArbitrumNitroListener` to monitor real-time block events.
   - When running in local dev, offline environments, or CI/CD pipelines, it seamlessly switches to `FixtureArbitrumNitroListener`, generating realistic borrow/repay/liquidation events with zero external network dependencies.
2. **Re-org Safe Confirmation Lag**:
   - Arbitrum Nitro transactions achieve near-instant sequencer finality, but L1 batch posting delays and occasional micro-reorgs can shift log indexes. Enforcing a conservative **2-block confirmation depth** eliminates false-positive liquidation alerts.
3. **Bounded Deduplication Window**:
   - To guard against duplicate event processing caused by RPC retries, log polling overlap, or Subgraph query intervals, a 5,000-entry LRU cache tracks `${txHash}:${logIndex}` pairs, discarding duplicates in $O(1)$ time.
4. **Optimistic Cash-Flow Recalculation**:
   - When a borrower incurs new debt or repays principal, the engine instantly recalculates:
     $$\text{Current LTV} = \frac{\text{Debt USD}}{\text{Collateral USD}}$$
     $$\text{Health Factor} = \frac{\text{Liquidation LTV}}{\text{Current LTV}}$$
     $$\text{Net Carry Spread} = \text{Collateral APY} - \text{Borrow APY} \times \text{Current LTV}$$
     $$\text{Monthly Net Cash Flow} = \frac{\text{Annual Carry USD}}{12}$$
5. **Zero-Overhead Server-Sent Events (SSE)**:
   - Avoids WebSocket connection handshake bloat and stateful proxy termination issues. Standard HTTP/2 SSE (`text/event-stream`) streams live events directly to the Next.js 15 client with automatic 15-second heartbeat keep-alives.

---

## 4. Verification & Testing Evidence

- **Unit & Integration Tests**: 15 tests across 5 test suites (`tests/listener.test.ts`, `tests/service.test.ts`, `tests/opportunity.test.ts`, `tests/request-guard.test.ts`, `tests/domain.test.ts`) executed via Vitest and passed **100% green in 1.21s**.
- **Type Safety**: `tsc --noEmit` exited **0 errors** under strict TypeScript mode.
- **SSE Stream Headers**: GET `/api/explore/stream` verified returning `Content-Type: text/event-stream; charset=utf-8` and streaming `HEARTBEAT` and `EVENT` payloads.
