# Robinhood Chain Prompt Upgrade v1.03 -> v1.04 — 2026-11-05

> AutoResearch prompt upgrade codifying Rule #08 (Global Dollar Network USDG Yield Settlement & Uniswap v4 Transient Lock Accounting Invariant) and expanding monitoring surfaces from 25 to 28.

---

## 1. Upgrade Summary

- **From Version:** `v1.03` (2026-11-03)
- **To Version:** `v1.04` (2026-11-05)
- **Rule Added:** **Rule #08** (Global Dollar Network USDG Yield Settlement & Uniswap v4 Transient Lock Accounting Invariant)
- **Total Rules:** 8 rules
- **Total Monitoring Surfaces:** 28 surfaces (added #26: Global Dollar Network USDG Institutional Yield Reconciler; #27: Uniswap v4 Transient Lock Accounting Invariant Checker; #28: Tokenized Equity Active Debt Watchtower)

---

## 2. Rationale & Empirical Justification

1. **Global Dollar Network USDG Settlement:**
   - USDG is expanding across institutional partners (Paxos, Robinhood, Kraken, Galaxy). Autonomous agents executing debt rollover or flashloans must verify that reserve yield pass-through reconciles with custodian accounts.
2. **Uniswap v4 Flash Accounting:**
   - Single-contract pool execution requires strict compliance with EIP-1153 transient storage (`unlock()` callback) to ensure all debits and credits are settled before transaction completion.

---

## 3. Specification of Rule #08

### Rule #08 (Global Dollar Network USDG Yield Settlement & Uniswap v4 Transient Lock Accounting Invariant)
1. **USDG Zero-Fee Flashloan Invariant:**
   - When routing uncollateralized loans on Robinhood Chain, autonomous agents must prioritize Morpho Blue's USDG zero-fee credit facility (`0x9D53...`) to minimize fee drag compared to fee-bearing pools.
2. **Uniswap v4 Lock Accounting Conformance:**
   - All multi-hop operations interacting with Uniswap v4 `PoolManager` (`0x8366...`) must settle all token balances within the scope of the `unlock` callback. Unsettled deltas will cause the transaction to revert with `PoolManager.BalanceNotZero`.
3. **Tokenized Stock Collateral Scoping:**
   - Agents must never assume tokenized stock collateral (TSLA, AAPL, NVDA) can be borrowed or shorted directly. Collateral valuation must be marked independently from active debt capacity.
