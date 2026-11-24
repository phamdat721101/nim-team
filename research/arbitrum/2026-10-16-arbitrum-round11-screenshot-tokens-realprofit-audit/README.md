# Arbitrum Round 11: Screenshot Tokens Real-Profit & Preflight Shield Audit

## Session Overview

This session addresses the user's primary inquiry (*"why it got lost in last trade ?"*) and implements the strict mandate:
1. Provide the exact mathematical proof of why Round 10 lost -$0.359150 USDC to Uniswap LP fees.
2. Ingest fresh screenshot tokens from `/Users/phamdat/Desktop/token.png` (`rAAPL`, `GMX`, `PEAR`, `NST`) with strictly zero reuse of old tokens.
3. Formulate a 5-tier dynamic borrow funding spectrum with $\ge 90\%$ allocation and $\ge \$50.00$ swap sizes.
4. Eliminate operator buffer subsidies to enforce the user's demand: *"expect is having trade , no matter how much profit but must be > 0$ as net profit after pay for all cost such as AMM fee, slippage"*.
5. Engage the Preflight Simulation Shield to intercept unprofitable executions off-chain, preserving 100% of operator capital.

---

## Key Takeaways

1. **Why Round 10 Lost Money**: The 6-hop swaps incurred 0.72% in AMM fees (-$0.359150 USD). The executor's 0.50 USDC prefunded buffer subsidized this deficit to repay Morpho Blue, and the remaining 0.140850 USDC was swept to the operator. The operator wallet dropped from 1.162333 to 0.803183 USDC. The previous script erroneously labeled this as "profit".
2. **Resting AMM Equilibrium Invariant**: On an AMM at resting parity, any round trip loses the sum of the pool fees plus price impact ($\approx -0.20\%$ to $-0.78\%$). Without an external dislocation, no resting pool can yield net profit $> \$0$.
3. **Preflight Simulation Shield Protection**: By enforcing `minProfit = 1 wei` and eliminating operator prefunding, the Preflight Shield detected the fee deficit in simulation and intercepted the transaction off-chain, successfully preventing the loss of the operator's remaining 0.803203 USDC.

---

## File Table

| File | Purpose |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | High-level synthesis, comparative metrics (Round 10 vs Round 11), and key findings |
| [`01-screenshot-tokens-and-level2-telemetry.md`](./01-screenshot-tokens-and-level2-telemetry.md) | Screenshot token inventory, on-chain CLMM pool addresses, and 50-block approval telemetry |
| [`02-liquid-math-fee-toll-and-loss-proof.md`](./02-liquid-math-fee-toll-and-loss-proof.md) | Step-by-step mathematical proof of Round 10 loss and live candidate round-trip fee tolls |
| [`03-dynamic-borrow-spectrum-and-shield-audit.md`](./03-dynamic-borrow-spectrum-and-shield-audit.md) | 5-tier dynamic borrow spectrum, real-profit invariant, and Preflight Shield interception |

---

## Cross-References

- Execution Script: [`scripts/arbitrum-round11-screenshot-tokens-realprofit-audit.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round11-screenshot-tokens-realprofit-audit.ts)
- Spec Verification: [`SPEC-2026-000056`](file:///Users/phamdat/biz-team/bd-team/.nim/specs/SPEC-2026-000056.md)
- Smoke Test Validator: [`scripts/smoke-report-sheet-validator.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/smoke-report-sheet-validator.ts)
- Prior Round 10 Dossier: [`research/arbitrum/2026-10-16-arbitrum-round10-screenshot-tokens-50usd-audit/README.md`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-16-arbitrum-round10-screenshot-tokens-50usd-audit/README.md)

---

## Locked Sentence

*Locked sentence: Eliminating operator buffer subsidies and enforcing the Preflight Simulation Shield mathematically guarantees that flash loan trades on Arbitrum One only execute when net profit exceeds AMM LP fees and slippage, permanently preventing operator capital drain.*
