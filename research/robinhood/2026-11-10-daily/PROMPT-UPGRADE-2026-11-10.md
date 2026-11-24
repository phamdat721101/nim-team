# Robinhood Chain Prompt Upgrade v1.08 -> v1.09 — 2026-11-10

> AutoResearch prompt upgrade codifying Rule #11 (Robinhood Orbit L2/L3 Gas Settlement & USDG Reserve Yield Pass-Through Invariant) and expanding monitoring surfaces from 32 to 35.

---

## 1. Upgrade Summary

- **From Version:** `v1.08` (2026-11-06)
- **To Version:** `v1.09` (2026-11-10)
- **Rule Added:** **Rule #11** (Robinhood Orbit L2/L3 Gas Settlement & USDG Reserve Yield Pass-Through Invariant)
- **Total Rules:** 11 rules
- **Total Monitoring Surfaces:** 35 surfaces (added #33: Robinhood Stock Token 24/5 Overnight Trading Volume & Spread Tracker; #34: Robinhood Connect Web3 SDK Onramp Fee & CAIP-2 Identity Bridge; #35: Global Dollar Network USDG Institutional Reserve Yield Distribution Ledger)

---

## 2. Rationale & Empirical Justification

1. **Orbit L2 Settlement & 0-Fee Solvency:**
   - Robinhood Chain's Orbit architecture provides sub-second sequencer execution. When executing flash operations on Morpho Blue (`0x9D53...`), zero borrowing fees must be enforced while maintaining full principal solvency (`balanceAfter >= principal`).
2. **Global Dollar Network Reserve Yield Modeling:**
   - Autonomous agents managing treasury or liquidity balances on Robinhood Chain must treat USDG as a yield-distributing asset, incorporating reserve yields into APR projections.

---

## 3. Specification of Rule #11

### Rule #11 (Robinhood Orbit L2/L3 Gas Settlement & USDG Reserve Yield Pass-Through Invariant)
1. **0-Fee Flashloan Hurdle Exemption:**
   - When executing uncollateralized flash operations on Robinhood Chain via Morpho Blue (`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`), the borrowing fee hurdle must be set to exactly 0 bps. Agents must not apply standard EVM 5 bps or 9 bps fee deductions to projected profitability.
2. **Transient Storage Gas Optimization:**
   - Multi-hop swaps executed on Uniswap v4 singleton (`PoolManager` at `0x8366a39cc670b4001a1121b8f6a443a643e40951`) must utilize `unlock` transient accounting to settle net token balances, strictly avoiding intermediate ERC-20 transfers between pool legs.
3. **Non-Borrowable RWA Collateral Separation:**
   - When evaluating network lending TVL, research agents must explicitly segregate tokenized equity collateral ($0.00 borrow demand) from productive cash-equivalent borrowing (USDG/USDe) to prevent distorted market utilization signals.
