# Arbitrum Prompt Upgrade v1.07 -> v1.08 — 2026-11-05

> AutoResearch prompt upgrade codifying Rule #09 (Stylus ArbOS 61 Activation Gate Governance & Timeboost Fee Bidding Invariant) and expanding monitoring surfaces from 33 to 36.

---

## 1. Upgrade Summary

- **From Version:** `v1.07` (2026-11-03)
- **To Version:** `v1.08` (2026-11-05)
- **Rule Added:** **Rule #09** (Stylus ArbOS 61 Activation Gate Governance & Timeboost Fee Bidding Invariant)
- **Total Rules:** 9 rules
- **Total Monitoring Surfaces:** 36 surfaces (added #34: `[Constitutional] AIP: Stylus Activation Contract` Forum Tracker; #35: Fast Feed Sub-50ms Liquidation Event Stream; #36: Timeboost 97% DAO Revenue Distribution Sentinel)

---

## 2. Rationale & Empirical Justification

1. **Stylus Activation Gate Progress:**
   - Governance discussion surrounding the Trail of Bits-audited activation contract in ArbOS 61 is progressing. Agents planning Stylus Rust deployments must maintain automated tracking of forum proposals and multisig signing events.
2. **Timeboost Priority Fee Discipline:**
   - High competition in Timeboost priority gas auctions requires strict bounding of priority fee bids to prevent negative net EV on arbitrage and liquidation captures.

---

## 3. Specification of Rule #09

### Rule #09 (Stylus ArbOS 61 Activation Gate Governance & Timeboost Fee Bidding Invariant)
1. **Stylus Governance Gating:**
   - Automated deployment scripts targeting Stylus must verify that `ArbOwner.setWasmActivationGas` has been restored to standard values or query the Stylus Activation Gate contract before broadcasting deployment transactions.
2. **Timeboost Priority Fee Bounding:**
   - For financial execution (liquidations and arbitrage), priority gas bids submitted to the Arbitrum sequencer must not exceed 25% of the projected gross profit, taking into account that priority fees are non-refundable.
3. **2-Block Soft-Reorg Protection:**
   - All state mutations triggered by Fast Feed events must confirm that the triggering block has achieved at least 2 confirmations before dispatching high-capital transactions.
