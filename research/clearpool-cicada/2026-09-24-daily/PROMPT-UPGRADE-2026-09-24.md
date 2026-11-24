# Prompt Upgrade — v1.00 → v1.01 (2026-09-24)

**Date:** 2026-09-24 (Thursday — inaugural topic upgrade)  
**Topic:** [Clearpool / Cicada Partners](../README.md)  
**Status:** Live & Enforced  
**Upgrade Magnitude:** Inaugural Baseline (establishes Rule #01 & Rule #02; registers 14 canonical credit surfaces; sets baseline metrics for CPOOL → CLEAR token migration and Ripple RLUSD institutional credit fund)  

---

## 1. Upgrade Summary

- **Prior Version:** `v1.00` (Base prompt)
- **New Version:** `v1.01` (**2 rules, 14 surfaces**)
- **Key Additions:**
  - **Rule #01 (CPOOL → CLEAR Token Migration Governance & Snapshot Invariant):**
    1. **Snapshot Vote Tracking:** Track the Clearpool Snapshot vote running from **September 25, 2026 (00:00 UTC) through October 2, 2026**, covering the 1:1 token migration from CPOOL to CLEAR.
    2. **Ticker & Contract Coexistence:** During the transition window, client SDKs and dashboards must support dual-ticker resolution (`CPOOL` on Ethereum/Polygon/Mantle and `CLEAR` on XRPL/Ozean), preventing broken token lookups or pricing misattributions.
    3. **1:1 Exchange Parity:** Enforce 1:1 token migration balance invariants across all accounting models; reject any speculative or adjusted conversion ratios.
  - **Rule #02 (Uncollateralized Credit Cash-Basis Accounting & Phase-Locked Vault Invariant):**
    1. **Cash-Basis Interest Enforcement:** All autonomous credit statement engines (OpenX) and SDK clients (n-payment) monitoring Clearpool pools and Cicada facilities must record loan interest as earned income exclusively upon confirmed on-chain repayment receipt. Accrued but uncollected interest must never be recognized as distributable yield or portfolio NAV expansion.
    2. **Closed-Ended Vault State Gating:** In accordance with `LendingProtocolV1_1` on XRPL, model curated credit vaults across three discrete phases: `Subscription`, `Investment`, and `Redemption`. Block automated deposit and redemption calls during locked `Investment` windows.
    3. **Three-Party Risk Responsibility Boundary:** Maintain strict demarcation of responsibilities in reports: Clearpool = protocol infrastructure; Cicada Partners = GP credit underwriter & covenant monitor; Ripple = parity LP (not a guarantor).
  - **Surfaces Registered (14):**
    - Surface #1: `clearpool.finance` / `docs.clearpool.finance` (core protocol)
    - Surface #2: `gov.clearpool.finance` (governance forum & Snapshot)
    - Surface #3: `cicadapartners.com` (underwriter diligence portal)
    - Surface #4: Clearpool DefiLlama analytics (`defillama.com/protocol/clearpool`)
    - Surface #5: CPOOL CoinGecko terminal (`coingecko.com/en/coins/clearpool`)
    - Surface #6: Clearpool Prime institutional portal
    - Surface #7: Ozean Layer 2 developer documentation (`ozean.xyz`)
    - Surface #8: Ripple Institutional RLUSD Credit Fund announcement & devnet repo
    - Surface #9: XRPL `LendingProtocolV1_1` specification (`xrpl.org`)
    - Surface #10: XRPL XLS-65 Single Asset Vaults draft specification
    - Surface #11: Mantle Clearpool liquidity pools
    - Surface #12: Flare Clearpool institutional integration
    - Surface #13: Etherscan CPOOL contract (`0x66761fa41377003622aee3c7675fc7b5c1c2fac5`)
    - Surface #14: Cicada Partners credit policy & covenant disclosure whitepaper

---

## 2. Rules Full Text

```markdown
### Rule #01 (CPOOL → CLEAR Token Migration Governance & Snapshot Invariant)
1. **Migration Vote Tracking:** Record the Snapshot voting window (Sep 25 – Oct 2, 2026) for the 1:1 token migration from CPOOL to CLEAR. All reporting must specify the migration state as "in governance voting" until confirmed on-chain.
2. **Dual-Ticker Resolution:** Client software and price-feed adapters must handle both CPOOL (legacy ERC-20) and CLEAR (migrated XRPL/Ozean token) without cross-chain collision or stale quote caching.
3. **Strict 1:1 Parity:** Token exchange mechanics must adhere strictly to the 1:1 migration ratio.

### Rule #02 (Uncollateralized Credit Cash-Basis Accounting & Phase-Locked Vault Invariant)
1. **Cash-Basis Revenue Accounting:** Autonomous accounting agents and portfolio auditors must enforce cash-basis income recognition for all Clearpool/Cicada lending facilities. Yield is recognized only upon on-ledger settlement of borrower interest payments. Synthetic accrued yield is strictly prohibited.
2. **Three-Phase Vault Lifecycle:** Model XRPL RLUSD credit vaults through three deterministic phases: Subscription (open capital formation), Investment (locked capital deployment; deposits and withdrawals rejected), and Redemption (capital recovery).
3. **Risk Responsibility Attribution:** Attribute credit responsibilities accurately across the tripartite structure: Clearpool (smart contract & pool infrastructure), Cicada Partners (borrower underwriting, spreads, covenant enforcement), and Ripple (equal-terms institutional LP).
```

---

## 3. Mandatory Query Added

For every Clearpool / Cicada credit analysis or smart contract interaction task:  
*"Does this client implementation distinguish CPOOL from CLEAR during the migration window, enforce cash-basis interest accounting on borrower repayments, and respect closed-ended vault lifecycle phases before dispatching capital?"*

---

## 4. Why This Upgrade

As Clearpool undertakes the most transformative pivot in its history—migrating its token to CLEAR and partnering with Cicada Partners and Ripple to anchor the uncollateralized credit layer of the XRP Ledger—our research and SDK tooling must enforce strict token migration tracking, accurate three-party risk attribution, and rigorous cash-basis yield verification.
