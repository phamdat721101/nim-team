# XRPL Prompt Upgrade v4.73 -> v4.74 — 2026-11-10

> AutoResearch prompt upgrade codifying Rule #93 (XLS-75 Scoped Delegation with CAIP-2 OWS Key Isolation & Atomic Multi-Transactor RLUSD Settlement Invariant) and expanding monitoring surfaces from 148 to 151.

---

## 1. Upgrade Summary

- **From Version:** `v4.73` (2026-11-06)
- **To Version:** `v4.74` (2026-11-10)
- **Rule Added:** **Rule #93** (XLS-75 Scoped Delegation with CAIP-2 OWS Key Isolation & Atomic Multi-Transactor RLUSD Settlement Invariant)
- **Total Rules:** 93 rules
- **Total Monitoring Surfaces:** 151 surfaces (added #149: XLS-75 Scoped Operational Key Programmatic Revocation Tracker; #150: RLUSD Gateway Balance Dynamic Liquidity Sizing & Pathfinding Depth Index; #151: XRPL EVM Sidechain Axelar / Multi-Bridge Cross-Consensus Settlement Feed)

---

## 2. Rationale & Empirical Justification

1. **XLS-75 Operational Key Enforcement:**
   - With `PermissionDelegationV1_1` active on Mainnet since Oct 8, 2026, autonomous agent pipelines must never be provisioned with master private keys. Operational sub-keys scoped strictly to necessary transaction types (`Payment`) must be enforced at the runtime policy layer.
2. **`BatchV1_1` Atomic Settlement Safety:**
   - `BatchV1_1` (activated Oct 9) enables 2-8 inner transactions. All multi-step DvP settlements and debt unwinds must specify `Flags: tfAllOrNothing` (65536) to prevent partial execution state corruption.

---

## 3. Specification of Rule #93

### Rule #93 (XLS-75 Scoped Delegation with CAIP-2 OWS Key Isolation & Atomic Multi-Transactor RLUSD Settlement Invariant)
1. **Master Key Zero-Provisioning Invariant:**
   - Autonomous AI agents and automated microservices interacting with XRPL Mainnet must authenticate strictly via XLS-75 delegated signer keys. Ingesting master private keys or master seeds into agent execution contexts is strictly prohibited.
2. **Mandatory `tfAllOrNothing` Default:**
   - When constructing `Batch` transactions containing financial value movement (payments, escrow fulfillment, trustline adjustments), the outer envelope must set `Flags: BatchFlags.tfAllOrNothing` (65536). Envelopes specifying partial execution modes (`UNTILFAILURE`, `INDEPENDENT`) are quarantined from financial pipelines.
3. **RLUSD Pathfinding Slip Limit:**
   - When pathfinding liquidity across RLUSD/XRP order books, agents must assert `DeliverMin` or `SendMax` parameters to constrain maximum price slippage to <= 10 bps when issuer balances exceed $900M.
