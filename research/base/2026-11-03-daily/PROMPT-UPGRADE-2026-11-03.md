# Base Network Prompt Upgrade v1.05 -> v1.06 — 2026-11-03

> AutoResearch prompt upgrade codifying Rule #08 (Flashblocks 200ms Preconfirmation & Denim Upgrade RPC Migration Invariant) and expanding monitoring surfaces #24–#26.

---

## 1. Upgrade Summary

- **From Version:** `v1.05` (2026-11-01)
- **To Version:** `v1.06` (2026-11-03)
- **Rule Added:** **Rule #08** (Flashblocks 200ms Preconfirmation & Denim Upgrade RPC Migration Invariant)
- **Total Rules:** 8 rules
- **Total Monitoring Surfaces:** 26 surfaces (added #24: Base Mainnet Denim Upgrade L1 Gas Derivation RPC; #25: Flashblocks 200ms WebSocket Sub-Block Stream; #26: Superchain Native Interop Cross-L2 Message Relayer)

---

## 2. Rationale & Empirical Justification

1. **Denim Upgrade Mainnet Readiness:**
   - With the Denim upgrade targeting Base mainnet deployment in November 2026, autonomous agent monitoring nodes, event listeners, and transaction dispatchers must account for changes in canonical L1 data fee derivations and Superchain cross-L2 message inclusion proofs.
2. **Flashblocks Sub-Second Stream Synchronization:**
   - Flashblocks splits standard 2-second L2 blocks into 200ms sub-blocks. Autonomous agents trading on DEXs or monitoring liquidation thresholds must subscribe to WebSocket sub-block streams rather than relying on 2-second block polling, mitigating micro-latency arbitrage against faster actors.

---

## 3. Specification of Rule #08

### Rule #08 (Flashblocks 200ms Preconfirmation & Denim Upgrade RPC Migration Invariant)
1. **Sub-Block Stream Subscription:**
   - Autonomous agent execution daemons requiring real-time pricing or debt liquidation monitoring on Base must establish authenticated connections to the Flashblocks 200ms WebSocket feed (`sub_block_created` events). Polling standard 2-second RPC blocks is quarantined to secondary reconciliation only.
2. **Denim Upgrade RPC Derivation Compatibility:**
   - All Base L2 client adapters must verify compatibility with the Denim upgrade's updated RPC methods for gas estimation and state proofs before the November 2026 activation block. Gas calculators must account for OP Stack updated L1 data gas calculation coefficients.
3. **Sub-Second Nonce Sequencing:**
   - When dispatching consecutive agent transactions across 200ms sub-blocks, the client must manage account nonces locally with optimistic increments, verifying final inclusion upon 2-second canonical block completion.
