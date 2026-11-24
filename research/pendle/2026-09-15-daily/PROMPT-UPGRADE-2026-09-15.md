# Prompt Upgrade — v1.00 → v1.01 (2026-09-15)

**Date:** 2026-09-15 (Tuesday — inaugural daily research session)  
**Topic:** [Pendle](../README.md)  
**Status:** Live & Enforced  
**Upgrade Magnitude:** Inaugural Milestone (formalizes v1.01 daily research prompt; adds Rule #01 and Rule #02; establishes 12 canonical monitoring surfaces)  

---

## 1. Upgrade Summary

- **Prior Version:** `v1.00` (Baseline prompt scaffold in `00-daily-research-prompt.md`)
- **New Version:** `v1.01` (**2 rules, 12 surfaces**)
- **Key Additions:**
  - **Rule #01 (Deterministic Fixed-Yield Allocation Invariant):**
    1. **Decouple Fixed Yield Math from LLM Prompting:** An agent must never estimate PT implied yield or maturity discount inside probabilistic LLM reasoning. Offload exact math to deterministic state engines using standard zero-coupon bond formulas:
       $$\text{Implied APY} = \left( \frac{1}{\text{PT Price}} \right)^{\frac{365}{\text{Days to Maturity}}} - 1$$
    2. **Maturity Liquidity Management:** Enforce a hard constraint that an autonomous agent treasury may never lock more than 50% of available operating reserves into PTs with maturities exceeding 60 days.
    3. **Verified Metric Rigor:** Maintain strict TVL reporting boundaries (~$1.22B–$1.25B in mid-September 2026). Reject historical multi-billion 2025 points-farming peaks as current facts.
  - **Rule #02 (Boros Funding Rate Hedging Discipline & Margin Safety):**
    1. **Strict Hedging vs Speculative Separation:** Autonomous agents are strictly barred from taking speculative, unhedged leveraged positions on Boros. Boros Yield Units (YU) may only be utilized to hedge variable funding fee exposure on underlying delta-neutral or market-making positions.
    2. **Margin Health Buffer:** Require a minimum maintenance margin buffer of 2.0x (margin equity to maintenance requirement) on any on-chain CLOB margin position.
  - **Canonical Surfaces Established (12 surfaces):**
    1. `pendle.finance` — core app and market discovery.
    2. `docs.pendle.finance` — technical documentation and EIP-5115 specs.
    3. `boros.pendle.finance` — on-chain interest rate swap platform.
    4. `defillama.com/protocol/pendle` — multi-chain TVL, volume, and fee analytics.
    5. `x.com/pendle_fi` — official protocol announcements.
    6. `x.com/tn_pendle` — core founder insights and roadmap releases.
    7. `etherscan.io` & `arbiscan.io` — Pendle Router V2 and Market contract telemetry.
    8. `Robinhood Chain Explorer` — `sNET`, `NVDA`, and `PFE` dividend market activity.
    9. `Robinhood Crypto` updates — retail fee-stream yield market monitoring.
    10. `Institutional Whitelist Pilot` — permissioned KYC pool tracker.
    11. `CoinGecko` (id: `pendle`) — live token price, market cap, and trading volume.
    12. `Protocol Buyback Treasury` — on-chain fee allocation and PENDLE buyback tracking.

---

## 2. Rules Full Text

```markdown
### Rule #01 (Deterministic Fixed-Yield Allocation Invariant)
1. **Deterministic Calculation:** Offload all PT discount pricing, implied fixed APY, and days-to-maturity calculations to deterministic math modules. Never compute compound rates inside probabilistic LLM context windows.
2. **Liquidity & Maturity Cap:** Operating treasuries must limit long-duration locks. Allocate no more than 50% of available agent capital into PT maturities beyond 60 days, ensuring liquid reserves for task execution and gas fees.
3. **Evidence-Grounded Metrics:** Report current multi-chain TVL (~$1.22B–$1.25B) and distinguish between live pools and upcoming consumer/institutional rollouts.

### Rule #02 (Boros Funding Rate Hedging Discipline & Margin Safety)
1. **Hedging-Only Mandate:** Autonomous agents may only trade Boros Yield Units (YU) to hedge variable funding rates from existing spot/perp positions. Speculative or unhedged leverage is prohibited.
2. **Margin Buffer:** Maintain an equity-to-maintenance margin ratio >= 2.0x on all Boros orderbook positions.
```

---

## 3. Mandatory Query Added

For every Pendle or Boros capital allocation task:  
*“Does this allocation decouple deterministic PT yield math from probabilistic reasoning, conform to the 60-day maturity liquidity cap, and restrict any Boros transaction to non-speculative funding-rate hedging?”*

---

## 4. Why This Upgrade

As the workspace incorporates Pendle into its active research and execution stack alongside XRPL, OpenX, and HyperMove, establishing clear mathematical guardrails for fixed yield (PT) and interest rate swaps (Boros) protects agent capital while enabling deterministic yield generation.
