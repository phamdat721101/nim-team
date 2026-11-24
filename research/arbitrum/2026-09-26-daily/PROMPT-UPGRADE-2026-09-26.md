# Prompt Upgrade -- v1.01 -> v1.02 (2026-09-26)

**Date:** 2026-09-26 (Saturday -- in-cadence secondary sweep)  
**Topic:** [Arbitrum](../README.md)  
**Status:** Live & Enforced  
**Upgrade Magnitude:** Minor Milestone (formalizes v1.02 daily research prompt; adds Rule #03; establishes 17 canonical monitoring surfaces; links all 13 workspace products)  

---

## 1. Upgrade Summary

- **Prior Version:** `v1.01` (2 rules, 14 surfaces, formalizing PGA and Stylus 96 KB)
- **New Version:** `v1.02` (**3 rules, 17 surfaces, 13 products**)
- **Key Additions:**
  - **Rule #03 (Nitro Multi-Protocol Event Ingestion & Re-org Safety Invariant):**
    1. **2-Block Re-org Safety Boundary:** For any state-mutating keeper action (debt rollover, collateral top-up, liquidation defense) based on Arbitrum Nitro sequencer events, agents must enforce a 2-block confirmation depth (`currentBlock >= eventBlock + 2`). Optimistic UI displays may render sub-block events immediately, but execution logic must never execute on unconfirmed block state.
    2. **5,000-Key LRU Deduplication:** Systems combining push-based feeds (Fast Feed WebSocket, SSE stream) and pull-based pollers (JSON-RPC `eth_getLogs`, The Graph) must maintain an in-memory or persisted LRU cache of `${txHash}:${logIndex}` with a minimum capacity of 5,000 entries to prevent double-processing.
    3. **Canonical Event Envelope Normalization:** Ingested events across heterogeneous protocol ABIs (Aave v3, Morpho Blue, Dolomite Margin, Silo v2) must normalize into a typed `LendingTransitionEvent` envelope specifying protocol ID, borrower address, raw asset, decimals, USD delta, and pre/post health factors.
  - **Canonical Surfaces Expanded (14 -> 17 surfaces):**
    - *Surface #15:* Arbitrum Nitro JSON-RPC `eth_getLogs` & Sequencer Filter Interface (`arb1.arbitrum.io/rpc`).
    - *Surface #16:* `openx-rollover` Live Nitro Stream API & SSE Endpoint (`/api/explore/stream`).
    - *Surface #17:* Arbitrum BoLD Testnet & Dispute Monitor (L2BEAT Stage 2 Decentralization Tracker).
  - **13 Workspace Products Formally Tracked:**
    - Synchronized with `_brain/product-state.md` to track `n-payment`, `HyperMove`, `OpenX`, `openx-rollover`, `payment-skill`, `agent-payment`, `test-payment`, `OverGuild Page`, `OpenX-S`, `Kinetic`, `openx-deep-research-analyst`, `brain-skill`, and `openx-builder-skill`.

---

## 2. Rules Full Text (v1.02)

```markdown
### Rule #01 (PGA & Fast Feed Execution Invariant)
1. **Dynamic Priority Fee Bidding:** For all transaction execution on Arbitrum One post-Sep 24 2026, agents must query `eth_maxPriorityFeePerGas` or recent block fee percentiles. Never submit transactions with zero or static priority fees when executing time-sensitive or financial operations (e.g. debt repayment, liquidation prevention, collateral top-ups).
2. **Sub-Block Event Monitoring:** Production monitoring daemons must connect to the Arbitrum Fast Feed websocket for sub-second sequencer feedback (<50ms). Public RPC polling is acceptable only as a cold-start fallback.
3. **PGA Economic Discipline:** Account for the 97% DAO treasury revenue split when evaluating priority fee economics. Priority gas bids are non-refundable sequencer queue auctions.

### Rule #02 (Stylus WASM 96 KB Bytecode Constraint & Fixed-Point Math Invariant)
1. **Bytecode Verification:** All Stylus Rust contracts must be compiled and validated against the 96 KB limit using `cargo stylus check`. Modularize or strip debug symbols if uncompressed bytecode exceeds 96 KB.
2. **Deterministic Computation:** Offload all lending interest accrual, APY compounding, and health factor math to deterministic smart contract logic. Never perform financial arithmetic inside LLM generative context.
3. **Cross-VM Interoperability:** Validate ABI signature hashes and storage layout when calling Solidity contracts from Stylus or vice versa.

### Rule #03 (Nitro Multi-Protocol Event Ingestion & Re-org Safety Invariant)
1. **2-Block Confirmation Depth:** All automated agents executing state mutations (flash loan rollovers, debt repayments, collateral liquidations) triggered by Arbitrum Nitro events must assert `currentBlock >= eventBlock + 2` before broadcasting transactions, preventing execution reverts or phantom state changes during soft-sequencer micro-reorgs.
2. **LRU Event Deduplication:** Systems ingesting on-chain lending logs from dual sources (Fast Feed / Nitro RPC logs and Subgraph pollers) must maintain an LRU cache of `${txHash}:${logIndex}` with capacity >= 5,000 entries to guarantee idempotent processing.
3. **Normalized Event Envelope:** Disparate lending protocol events (Aave v3, Morpho Blue, Dolomite Margin, Silo v2) must be normalized into standard `LendingTransitionEvent` structures with validated decimal scaling before risk evaluation.
```

---

## 3. Mandatory Query Added

For every Arbitrum transaction submission, event ingestion, or contract architecture task:  
*"Does this pipeline enforce a 2-block confirmation depth on execution triggers with 5,000-key LRU deduplication, query live PGA priority fee percentiles, and verify Stylus contracts within the 96 KB bytecode limit using deterministic fixed-point math?"*

---

## 4. Why This Upgrade

The production deployment of `openx-rollover`'s `LiveArbitrumNitroListener` and `/api/explore/stream` SSE route on September 26, 2026 demands a rigorous operational rule for event ingestion. Codifying Rule #03 alongside Rule #01 (PGA) and Rule #02 (Stylus 96 KB) completes the technical triad required for safe, high-speed autonomous agent finance on Arbitrum One.
