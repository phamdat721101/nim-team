# Arbitrum Prompt Upgrade v1.06 -> v1.07 — 2026-11-03

> AutoResearch prompt upgrade codifying Rule #08 (Stylus Activation Contract Governance Gate & Trail of Bits Security Verification Invariant) and expanding monitoring surfaces #31–#33.

---

## 1. Upgrade Summary

- **From Version:** `v1.06` (2026-11-01)
- **To Version:** `v1.07` (2026-11-03)
- **Rule Added:** **Rule #08** (Stylus Activation Contract Governance Gate & Trail of Bits Security Verification Invariant)
- **Total Rules:** 8 rules
- **Total Monitoring Surfaces:** 33 surfaces (added #31: ArbitrumDAO Governance Forum Stylus Activation Contract Snapshot Tracker; #32: Trail of Bits Stylus Network Liveness Security Audit Log; #33: BoLD Multi-Party Dispute Assertion Watchtower)

---

## 2. Rationale & Empirical Justification

1. **Stylus Activation Reopening Governance:**
   - As the ArbitrumDAO advances `[Constitutional] AIP: Stylus Activation Contract`, autonomous agent workflows intending to deploy or update Stylus smart contracts must explicitly check the proposal's voting and implementation status.
   - Code must be formatted for submission to the Arbitrum Security Program, and deployment plans must account for the required Trail of Bits audit gate and Foundation multisig authorization before execution.
2. **BoLD Multi-Party Dispute Assertion Safeguards:**
   - Autonomous agents managing cross-L2 liquidity or bridging capital to Ethereum must monitor BoLD assertions. If conflicting assertions arise, the pause trigger could halt withdrawal finality, requiring agents to maintain dynamic liquidity reserves on L1.

---

## 3. Specification of Rule #08

### Rule #08 (Stylus Activation Contract Governance Gate & Trail of Bits Security Verification Invariant)
1. **Stylus Deployment Pause Verification:**
   - Autonomous agent pipelines must verify the status of `ArbOwner.setWasmActivationGas` before attempting any Stylus deployment. While gas remains at `2^64 - 1`, new contract deployments on Mainnet or Testnet are strictly blocked.
2. **Security Program Audit Prerequisite:**
   - Following ratification of the Stylus Activation Contract AIP, all new Stylus contracts must undergo independent audit review by Trail of Bits via the Arbitrum Security Program. The agent must verify that the compiled bytecode matches the audited source and possesses a valid Foundation signature before broadcasting the activation transaction.
3. **Keepalive Renewal Autonomy:**
   - Contracts that are already active on Arbitrum One are unaffected by the activation pause. Maintenance daemons must monitor expiration timestamps and invoke `codehashKeepalive` permissionlessly to ensure uninterrupted contract availability.
