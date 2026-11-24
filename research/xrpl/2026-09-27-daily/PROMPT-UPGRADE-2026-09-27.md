# Daily XRPL Research Prompt Upgrade (v4.56 -> v4.57)

> **Date:** 2026-09-27 (Sunday)  
> **Topic:** [XRPL](../README.md) | **Session:** `2026-09-27-daily`  
> **Target File:** [`research/xrpl/00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
> **New Rules:** Adds **Rule #72** (Total: 72 rules)  
> **New Monitoring Surfaces:** Adds **Surfaces #97–#99** (Total: 99 surfaces)  

---

## 1. Upgrade Rationale & Architectural Motivation

With the `BatchV1_1` amendment entering its final 48-hour activation window (Day 12 of 14, scheduled for September 29, 2026, at ~14:06:41 UTC), autonomous AI agents and client SDKs must transition from theoretical design to strict pre-flight quarantine. 

Premature broadcast of batch transactions on mainnet before activation height will result in fatal `temUNKNOWN` transaction errors. Furthermore, financial transactions must enforce atomic `ALLORNOTHING` execution to avoid partial-settlement capital leakage.

---

## 2. Text of Rule #72 (To be appended to Canonical Prompt)

### Rule #72: Native Batch Invariant & 48-Hour Mainnet Pre-Flight Quarantine
```
1. Mainnet Activation Quarantine:
   - All client SDKs (including n-payment XrplBatchClient, payment-skill, and HyperMove WebMCP tools) must feature-gate the broadcast of TransactionType: 'Batch' on mainnet until the validated ledger sequence exceeds the BatchV1_1 activation height on September 29, 2026 (~14:06:41 UTC).
   - Any mainnet batch transaction dispatched prior to activation must be intercepted by client-side preflight checks and rejected with a descriptive PreActivationQuarantineError.

2. Mandatory ALLORNOTHING Default for Financial Operations:
   - For all autonomous machine payments (x402), loan settlements, collateral swaps, and delivery-versus-payment (DvP) transactions, the BatchMode parameter MUST strictly default to ALLORNOTHING (0x00000001).
   - Non-atomic modes (ONLYONE, UNTILFAILURE, INDEPENDENT) are strictly restricted to non-critical telemetry logging, multi-account health probes, or bulk metadata indexing.

3. Static Dry-Run Simulation & Sequence Integrity:
   - Every batch manifest must undergo an offline sequence-integrity audit ensuring zero sequence number collisions across sub-transactions.
   - Total escrowed fee must equal exactly (BaseFee * SubTransactionCount) without fee leakage.
```

---

## 3. New Monitoring Surfaces (#97 to #99)

- **Surface #97 (`xrpl.amendments.batch.countdown`):** Real-time ledger index tracking toward `BatchV1_1` mainnet activation (~14:06:41 UTC on September 29, 2026).
- **Surface #98 (`xrpl.governance.clearpool_snapshot`):** Quorum and voter participation telemetry for the Clearpool & Cicada RLUSD Institutional Credit Fund Snapshot proposal (Sep 25 – Oct 2).
- **Surface #99 (`xrpl.etf.institutional_flow_ratio`):** Ratio of aggregate U.S. spot XRP ETF net inflows ($1.812B NAV) relative to CME Micro XRP Futures open interest.
