# Base Prompt Upgrade v1.09 -> v1.10 — 2026-11-10

> AutoResearch prompt upgrade codifying Rule #12 (Post-Denim 200ms Canonical Sub-Second Stream & Flashblocks Endpoint Sunset Quarantine Gate) and expanding monitoring surfaces from 33 to 36.

---

## 1. Upgrade Summary

- **From Version:** `v1.09` (2026-11-06)
- **To Version:** `v1.10` (2026-11-10)
- **Rule Added:** **Rule #12** (Post-Denim 200ms Canonical Sub-Second Stream & Flashblocks Endpoint Sunset Quarantine Gate)
- **Total Rules:** 12 rules
- **Total Monitoring Surfaces:** 36 surfaces (added #34: Base Denim Native 200ms Canonical Block Ingestion Stream; #35: Aerodrome Slipstream CLMM vs Uniswap v3 5-Block/Sec Volatility Arb Radar; #36: CDP AgentKit v0.2.x Action Provider Latency & Gasless Paymaster Quota Daemon)

---

## 2. Rationale & Empirical Justification

1. **Denim 200ms Canonical Block Transition:**
   - Base activated Denim on Mainnet on November 5, 2026, transitioning to 5 canonical blocks per second. Flashblocks sub-block preconfirmations were officially decommissioned. Autonomous agents must not poll retired endpoints.
2. **High-Frequency Ingestion Throttling:**
   - At 5 blocks/second, state indexing and event listeners can saturate JavaScript single-threaded event loops if not batched. Agents must throttle state reconciliation to 1-second intervals (5 blocks) while maintaining sub-second execution triggers.

---

## 3. Specification of Rule #12

### Rule #12 (Post-Denim 200ms Canonical Sub-Second Stream & Flashblocks Endpoint Sunset Quarantine Gate)
1. **Flashblocks Endpoint Quarantine:**
   - Production daemons, arbitrage triggers, and indexing scripts must disconnect all subscriptions to `newFlashblocks` and `pendingLogs`. Connecting to deprecated Flashblocks feeds produces silent no-op failures.
2. **Canonical Stream Subscription:**
   - Real-time event listeners must consume standard `newHeads` and `logs` WebSocket streams, parsing block headers at the 5 blocks/sec cadence.
3. **Execution Batching & UI Decoupling:**
   - High-frequency event ingestion must decouple block ingestion from UI rendering. State snapshots must update at maximum 1 Hz (every 5 blocks) to prevent DOM starvation.
