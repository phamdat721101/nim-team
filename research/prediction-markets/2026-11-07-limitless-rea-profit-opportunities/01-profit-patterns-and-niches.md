# Profit patterns, methods and niches

This map covers36 useful families, not every imaginable strategy. No family guarantees profit. The distinction is between payoff identities, uncertain forecasting edge, inventory-based liquidity revenue and customer/distribution income.

| # | Pattern | Mechanism / niche | Net-positive condition | Required evidence / main failure |
|---|---|---|---|---|
| 1 | Calibrated outcome forecasting | Estimate q from information not yet fully reflected in executable prices | q × net payout − full acquisition cost >0 | Out-of-sample calibration, fees, selection bias |
| 2 | Domain-specific research | Elections, regulation, weather or esports expertise in a narrow contract family | Better likelihood estimates than market after costs | Resolution wording; specialist data quality |
| 3 | Scheduled-event models | Model releases, earnings or official statistics before disclosure | Conditional price change exceeds spread and fees | Competition and leakage; no evidence measured here |
| 4 | Live sports modelling | Update probabilities from legitimate public match feeds | Fill-conditioned edge after delays | Feed latency, suspensions, cancellations and settlement rules |
| 5 | Language/time-zone niche | Interpret local official information and calendar definitions accurately | Mispricing persists after verification and trade costs | ET/UTC/DST errors can reverse the contract interpretation |
| 6 | TWAP-aware crypto forecasting | Forecast the remaining contribution to the exact closing TWAP | q for the actual averaging window beats all-in price | Same public feed may already be priced;250ms sampled taker delay |
| 7 | Barrier/touch probability | Model whether a named exchange candle ever crosses a level | Path-dependent probability advantage | Touch/high/close/terminal outcomes are different contracts |
| 8 | Digital-option relative value | Compare binary price with a defensible option-implied probability | Probability mismatch exceeds hedge and venue costs | Model/basis risk; discontinuous payoff |
| 9 | Momentum/mean reversion | Fit a market-specific conditional model | Net walk-forward expectancy positive | Candlestick pattern alone is not evidence of prediction edge |
| 10 | Public-news reaction | Translate confirmed releases into the exact resolution condition | Trade only on information and executable data available then | Adverse selection and asymmetric stale quotes |
| 11 | Logical implication trades | Exploit inconsistent related-event probabilities | Construct a payoff matrix with nonnegative worst-case payout | Requires exact legal/semantic implication |
| 12 | Cross-venue arbitrage | Buy complementary claims with truly identical settlement | Guaranteed payout exceeds both legs plus all costs | Rules, oracle, deadlines, collateral and venue access must match |
| 13 | Binary buy-and-merge | Buy YES+NO below collateral value and merge | 1 − askYES − askNO − fees − gas >0 | Merged YES/NO book normally makes this negative |
| 14 | Split-and-sell | Split own collateral and sell both outcomes above1 | bidYES + bidNO −1 − costs >0 | Both executable legs required; partial fills leave inventory |
| 15 | NegRisk YES basket | Buy a complete exclusive/exhaustive set of YES outcomes | 1 − sum(all-in asks) >0 | Must include every on-chain question and settlement edge case |
| 16 | NegRisk NO basket | Buy all NO outcomes and use validated conversion | (n−1) × net conversion amount − total cost >0 | Conversion fee, group completeness and underlying collateral |
| 17 | NegRisk route selection | Compare NO conversion with direct acquisition of remaining YES | Same payoff acquired cheaper after conversion and costs | Position IDs, market ID, feeBips and approvals must be right |
| 18 | Monotone price ladders | Trade contradictions between nested thresholds | Use dominance payoff, not sum-to-one logic | Overlapping touch thresholds are not NegRisk partitions |
| 19 | Combinatorial payoff optimisation | Solve a finite payoff matrix for related contracts | Worst-case payout minus executable cost positive | Payout-state enumeration and invalid/cancel branches |
| 20 | Two-sided market making | Quote genuine resting liquidity and manage inventory | Spread/rebates exceed fill-conditioned adverse selection | Both sides may not fill; cancellations are not instantaneous |
| 21 | Maker rebates | Earn eligible credit on real maker fills | Realised rebates exceed inventory/hedging losses | Pro-rata payouts, deductions, funding and reconciliation |
| 22 | Resting LP incentives | Earn qualifying minute-weighted liquidity rewards | Expected reward minus selection/inventory/capital costs >0 | minSize is reward threshold; sampled effectiveDailyReward was0 |
| 23 | Reward-window allocation | Allocate real liquidity to productive ET reward windows | Marginal expected net revenue per unit capital improves | Dynamic schedules and daily caps; no guaranteed APY |
| 24 | Inventory-efficient execution | Use merge/split/conversion and legitimate hedges to reduce cost | Same target risk reached at lower total cost | This improves a strategy; it does not create forecasting alpha |
| 25 | Settlement carry | Acquire high-confidence claims before trading closes | Expected payout less price/fees/time/risk premium positive | No buying after guaranteed outcome without an executable quote |
| 26 | Redemption/claim service | Aggregate own or explicitly authorised clients’ eligible claims | Service fee or saved gas exceeds operating cost | A public resolve/claim function has no inherent keeper bounty |
| 27 | Oracle/rules analytics | Sell feed provenance, boundary/tolerance and rule-diff alerts | Customer revenue exceeds data and service cost | Data entitlement, accuracy and actual willingness to pay |
| 28 | Execution/fee reconciliation SaaS | Reconcile order acknowledgement, fills, fees and Base receipts | Subscription/usage fee for reliable accounting | Private APIs require client authority; no assumed demand |
| 29 | CLOB market creation | Distribute a useful user-generated market and earn fee share | Genuine external fee volume × frozen creator rate − costs | Demand, capacity caps and platform settlement rules |
| 30 | Custom AMM market creation | Fund a pool, distribute its link and earn pool fees | Fee revenue exceeds LP adverse-selection and outcome exposure | Creator resolves it; trust/reputation and inventory dominate |
| 31 | Referral distribution | Refer real traders who opt into the venue | Finalised eligible fees × referral share − acquisition cost | UGM exclusion, pending earnings and payout threshold |
| 32 | Embeds and specialist communities | Bundle markets with useful research and support | Distribution/service revenue with retention | Audience acquisition and eligibility; no invented partner rates |
| 33 | Data capture/replay product | Provide historical full-depth tapes unavailable from REST | Data customer revenue or measurable research advantage | Historical prices alone cannot reconstruct queues/books |
| 34 | SDK/integration consulting | Fix migration and receipt-accounting failures for integrators | Paid integration/support contracts | Existing runtime already handles several issues; confirm actual gap |
| 35 | Authorised security rewards | Report a reproducible defect under an actual published programme | Programme payout exceeds research cost | No verified Limitless bounty payout/scope found in this work |
| 36 | Token/points exposure | Treat incentive tokens as a separate speculative asset | Expected liquid value after vesting/dilution exceeds total cost | Not equivalent to USDC income; no payout assumed here |

## A disciplined payoff model

For a binary buy held to resolution, expected PnL is `q × payoutPerNetShare × netShares − totalCashCost`. With new collateral fees, shares are unchanged and fee is extra USDC; with legacy BUY fees, shares can be reduced. A single expected-value number must retain its fee model, confidence interval, timing, size and resolution condition.

For a complete-set strategy, compute **all settlement states**, including cancellation/50-50 branches when permitted. A numerical inequality is useful only when its legs are available at the same required size and its payoff identity is established. No flashloan funds a claim whose payoff arrives minutes or days after the loan must be repaid. A fully atomic split/swap/merge route is a distinct case that would need supported contracts, liquidity, exact simulation and authority; none was demonstrated.

For market making, use `E[value | filled] − quoted cost + realised eligible rebates − hedging/holding cost`, not the unconditional fair probability. Toxic flow selects stale quotes. Spread capture and rewards cannot be added as guaranteed income.

For revenue products, replace assumed trading profit with observable customer demand: a paying user, a measurable saved error/cost, retention and a realistic operating budget. Do not manufacture incentive volume. This investigation did not validate a paying customer or a repeatable forecasting model.

## Where each family fits Limitless

Documented primitives support merge/split, NegRisk conversion, market making, rebates, reward scoring, referrals and user-created markets. See [mechanics](https://docs.limitless.exchange/user-guide/merge-split), [conversion](https://docs.limitless.exchange/user-guide/converting-shares), [rebates](https://docs.limitless.exchange/user-guide/maker-rebates), [LP rewards](https://docs.limitless.exchange/user-guide/lp-rewards), [creator markets](https://docs.limitless.exchange/user-guide/user-generated-markets), [custom pools](https://docs.limitless.exchange/user-guide/custom-markets) and [referrals](https://docs.limitless.exchange/user-guide/referral-program). Eligibility and rates vary. This is not evidence every sample pays incentives or every adapter supports these operations.
