# Prompt Upgrade — v4.51 → v4.52 (2026-09-15)

**Date:** 2026-09-15 (Tuesday — in-cadence primary daily)  
**Topic:** [XRPL](../README.md)  
**Status:** Live & Enforced  
**Upgrade Magnitude:** Moderate (adds Rule #67; incorporates `fixCleanup3_3_0` mainnet activation baseline; adds XLS-68 Sponsored Fees and Reserves governance tracking; expands node compatibility requirements)  

---

## 1. Upgrade Summary

- **Prior Version:** `v4.51` (66 rules, 82 surfaces)
- **New Version:** `v4.52` (**67 rules, 84 surfaces**)
- **Key Additions:**
  - **Rule #67 (Sponsored Account & Fee Abstraction Invariant — XLS-68 Sponsor & fixCleanup3_3_0 Post-Activation Baseline):**
    1. **fixCleanup3_3_0 Mainnet Post-Activation Baseline:** Treat `fixCleanup3_3_0` as an active consensus rule on XRPL mainnet (validated ledger 106,911,489+, activated September 11, 2026). All test fixtures, RPC clients, and transaction monitors must enforce an `xrpld >= 3.3.0` node baseline. Verify that error decoders recognize `tecAMM_FAILED` (graceful divide-by-zero handling in `AMMWithdraw`), `temMALFORMED` (preflight rejection of zero `CheckID`), and unified pseudo-account freeze states for Single Asset Vaults and Loan Brokers.
    2. **XLS-68 Sponsor Governance & Separation:** Differentiate **in-voting proposals** like XLS-68 (Sponsored Fees and Reserves, ~17% validator consensus) from active ledger features. Autonomous agents must never assume zero-XRP account creation or fee subsidization on live mainnet until 80% validator consensus is sustained for 14 consecutive days.
    3. **Dual Sponsorship Modeling:** When preparing client architectures for XLS-68, support both (a) **Per-Transaction Co-signing** (sponsor co-signs fee/reserve) and (b) **Pre-funded Sponsorship Pools** (on-ledger allowance pool). Preserve sovereign key custody for sponsee agent wallets.
    4. **Deterministic Preflight Verification:** Always run deterministic client-side schema and parameter checks before ledger submission, avoiding unnecessary fee burns on malformed transaction payloads.
  - **Surfaces Added (82 to 84):**
    - Surface #83: `XLS-68 Sponsored Fees and Reserves` specification and validator voting tracking (`xrpl.org/docs/concepts/accounts/sponsorship` and XRPL Standards discussions).
    - Surface #84: `fixCleanup3_3_0` mainnet ledger state verification fixture (`validated_ledger >= 106911489`, `xrpld 3.3.0+` RPC test baseline).

---

## 2. Rule #67 Full Text

```markdown
### Rule #67 (Sponsored Account & Fee Abstraction Invariant — XLS-68 Sponsor & fixCleanup3_3_0 Post-Activation Baseline)
1. **fixCleanup3_3_0 Activated Consensus Baseline:** Any node running xrpld < 3.3.0 is amendment-blocked on mainnet. All integration tests and RPC clients must target xrpld >= 3.3.0 / Clio >= 2.8.0, expecting tecAMM_FAILED on AMMWithdraw zero-liquidity boundaries, temMALFORMED on all-zero CheckIDs, and unified pseudo-account freeze enforcement across Vaults and LoanBrokers.
2. **XLS-68 Sponsor Governance Separation:** Label XLS-68 Sponsored Fees and Reserves as "in UNL voting (~17% consensus); NOT active on mainnet". Never assume zero-XRP account creation or fee subsidization is live on mainnet. Map XLS-68 strictly to feature flags, schema prototypes, and testnet experiments.
3. **Sponsorship Architecture Decoupling:** Model sponsorship via two distinct interfaces: (1) Co-signed transactions where the sponsor account covers fees/reserves without holding the sponsee's private key, and (2) Pre-funded sponsorship pools.
4. **Deterministic Preflight Validation:** Client libraries must validate transaction parameters locally before broadcasting to prevent avoidable fee consumption and handle errors deterministically.
```

---

## 3. Mandatory Query Added

For every XRPL transaction, protocol upgrade, or account creation task:  
*“Does this client implementation verify that the target node is running xrpld >= 3.3.0 with fixCleanup3_3_0 enabled, and does it treat XLS-68 fee sponsorship as a feature-flagged capability rather than live mainnet functionality?”*

---

## 4. Why This Upgrade

The mainnet activation of `fixCleanup3_3_0` on September 11, 2026 establishes a hardened baseline for transaction processing, while XLS-68 introduces the official standard for fee and reserve sponsorship. Rule #67 integrates both milestones into the prompt discipline, ensuring that our agent stack builds on verified protocol mechanics while strictly observing governance gates.
