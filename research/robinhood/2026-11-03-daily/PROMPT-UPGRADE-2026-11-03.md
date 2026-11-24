# Robinhood Chain Prompt Upgrade v1.02 -> v1.03 — 2026-11-03

> AutoResearch prompt upgrade codifying Rule #07 (Global Dollar Network USDG Partner Yield Distribution & Morpho Solvency Invariant) and expanding monitoring surfaces #23–#25.

---

## 1. Upgrade Summary

- **From Version:** `v1.02` (2026-11-01)
- **To Version:** `v1.03` (2026-11-03)
- **Rule Added:** **Rule #07** (Global Dollar Network USDG Partner Yield Distribution & Morpho Solvency Invariant)
- **Total Rules:** 7 rules
- **Total Monitoring Surfaces:** 25 surfaces (added #23: Paxos MAS Global Dollar USDG Reserve Attestation Feed; #24: Robinhood Earn USDG-Morpho Blue Yield Vault Contract; #25: Bitstamp-Robinhood Chain Cross-Venue Liquidity Bridge)

---

## 2. Rationale & Empirical Justification

1. **Global Dollar Network Consortium Economics:**
   - As Robinhood, Kraken, and Paxos expand the Global Dollar Network (USDG), autonomous treasury and yield agents must track the revenue-sharing model where reserve yield is distributed back to participating platforms.
   - Agents evaluating USDG lending yields on Morpho Blue must disentangle organic protocol borrow APR from platform reserve-yield subsidies.
2. **0-Fee Flashloan Solvency Enforcement:**
   - With Morpho Blue USDG flash capacity reaching $56.2M at 0 bps fee, multi-split execution engines must maintain mathematical verification that all legs clear repayment obligations and the $10 profit floor before transaction broadcast.

---

## 3. Specification of Rule #07

### Rule #07 (Global Dollar Network USDG Partner Yield Distribution & Morpho Solvency Invariant)
1. **Partner Yield Disentanglement:**
   - When evaluating USDG lending markets on Robinhood Chain, autonomous sentinels must separate the organic borrower interest rate from the Paxos reserve-derived partner incentive distribution. Never treat promotional partner yield pass-throughs as permanent protocol baseline APY.
2. **0-Fee Facility Repayment Invariant:**
   - For all flash loans dispatched through the Morpho Blue facility (`0x9D53...1010`), the execution callback must assert `balanceAfter >= principal + fee` prior to control termination. Any transaction failing the net profit hurdle (> $10 USD) or returning negative spot gaps must be intercepted and rejected off-chain, regardless of force-execution directives.
3. **Uniswap v4 Dynamic Hook Gas Budget:**
   - Operations routing through Uniswap v4 pools with custom dynamic fee hooks must allocate a maximum gas overhead ceiling of 150,000 gas units for hook logic execution, reverting off-chain if hook execution gas exceeds budget.
