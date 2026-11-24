# Daily XRPL Research Prompt Upgrade (v4.57 -> v4.58)

> **Date:** 2026-09-30 (Wednesday)  
> **Topic:** [XRPL](../README.md) | **Session:** `2026-09-30-daily`  
> **Target File:** [`research/xrpl/00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
> **New Rules:** Adds **Rule #73** (Total: 73 rules)  
> **New Monitoring Surfaces:** Adds **Surfaces #100–#102** (Total: 102 surfaces)  

---

## 1. Upgrade Rationale & Architectural Motivation

The events of late September 2026 have produced two critical developments requiring explicit encoding into the canonical research prompt:

1. **The 14-Day Consensus Reset Dynamic**:
   When `BatchV1_1` encountered a temporary validator consensus dip below 80% due to an edge-case sequence dependency in batch execution, the protocol behaved exactly as designed: the 14-day countdown immediately reset to Day 0. The rapid release of `xrpld v3.4.1` with `fixBatchV1_2` restored validator consensus above 80%, establishing a refreshed activation target of **October 9, 2026**. Client SDKs and research agents must never assume a countdown is monotonic; they must continuously poll real-time validator consensus and gracefully update activation block estimates.

2. **Active Corporate Treasury (Nasdaq: XRPN) vs. Passive ETF Dichotomy**:
   Today's shareholder vote on the Armada Acquisition Corp. II / Evernorth Holdings merger (Nasdaq: `XRPN`) marks the transition of XRP institutional adoption from purely passive custody (spot ETFs) to an actively managed corporate treasury of ~473M XRP. Research agents must differentiate between passive custodial sinks and active on-chain capital that participates in XLS-65 lending vaults, AMMs, and validator operations.

---

## 2. Text of Rule #73 (To be appended to Canonical Prompt)

### Rule #73: Validator Consensus Reset & Active Corporate Treasury (XRPN) Invariant
```
1. Non-Monotonic Consensus Clock & Real-Time Activation Gating:
   - Automated research agents and client SDK preflight checkers must treat all 14-day amendment countdowns as non-monotonic state machines.
   - If trusted UNL validator support falls below 80% (28 of 35 validators) for even a single validation cycle, the activation timer resets to Day 0.
   - For BatchV1_1 (following the release of xrpld v3.4.1 and fixBatchV1_2), the active countdown targets October 9, 2026. Mainnet quarantine logic must be parameterized dynamically from the validated RPC response rather than static target timestamps.

2. Passive ETF vs. Active Corporate Treasury Distinction:
   - Research models and risk analytics must strictly categorize institutional XRP capital into:
     a) Passive Custodial Sinks: Spot ETFs (1933 Act Grantor Trusts, e.g., Bitwise, Canary, Franklin Templeton) holding physical XRP in 1:1 cold storage with zero on-chain yield deployment.
     b) Active Operating Treasuries: Publicly listed operating companies (e.g., Evernorth Nasdaq: XRPN, ~473M XRP) authorized to deploy balance sheet assets into native XLS-65 Single Asset Vaults, XLS-30d liquidity pools, and network infrastructure.

3. Scoped Key Life-Cycle & Daily RLUSD Quota Enforcement:
   - In accordance with PermissionDelegationV1_1 (XLS-75, activating October 5, 2026), automated agent keys must remain strictly segregated from master accounts, masked to operational transaction types (ttPAYMENT, ttVAULT_DEPOSIT), and constrained to finite rolling 24-hour spending quotas (default: <= $500 RLUSD).
```

---

## 3. New Monitoring Surfaces (#100 to #102)

- **Surface #100 (`xrpl.amendments.batch.v341_reset`):** Real-time UNL validator node adoption for `xrpld v3.4.1`, tracking `BatchV1_1` and `fixBatchV1_2` post-reset countdown progression toward October 9, 2026.
- **Surface #101 (`xrpl.treasury.evernorth_xrpn`):** Nasdaq: XRPN shareholder vote results, SEC Form 8-K filings, corporate treasury XRP balance (~473M XRP), and on-chain yield allocation telemetry.
- **Surface #102 (`xrpl.etf.institutional_inflow_streak`):** Weekly net inflow velocity and cumulative NAV across the U.S. spot XRP ETF complex (tracking the 11-week streak and $1.79B–$1.82B cumulative inflow baseline).
