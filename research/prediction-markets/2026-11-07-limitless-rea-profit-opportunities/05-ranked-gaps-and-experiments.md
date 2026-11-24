# Ranked opportunities and evidence needed

Ranking is provisional, based on observed integration friction and testability, not demonstrated revenue or risk-adjusted returns.

| Priority | Candidate | Why it is plausible | Smallest useful experiment | Kill condition |
|---|---|---|---|---|
|1 | Read-only fee/rules/settlement screener | Actual fee-version boundary, broad cap, group misclassification and status differences | Replay captured books; label all costs, authorities and unknowns; show excluded false edges to a prospective user | No paying/user-validated need, or its output cannot beat existing SDK information |
|2 | Selective maker execution with rebate accounting | Documented maker programme and observable per-market settings | Record public full-depth events and own authorised fills; evaluate fill-conditioned adverse selection and actual payouts | Gross spread/rebates do not exceed inventory and adverse-selection costs |
|3 | NegRisk and ladder payoff compiler | Real group types differ and require different payoff equations | Compile validated3-outcome sports groups and nested-threshold ladders separately; replay equal-size baskets | Missing rules, question IDs, fees or full set; no positive robust margin |
|4 | Oracle-aware forecasting research | Exact TWAP and barrier semantics differ from generic spot signals | Acquire permitted source reports; purged walk-forward test with actual event-time feature availability | Lower confidence bound of net expectancy fails after costs or edge vanishes under latency |
|5 | Receipt-backed redemption/operations service | API payout readiness differs from settlement; reconciliation is operational work | Read-only eligible-claim dashboard; measure saved time/cost with an authorised prospective client | Gas/service cost exceeds recoverable value or nobody pays |
|6 | Creator/referral distribution business | Documented fee-sharing mechanisms independent of directional forecasting | Validate a real audience and eligible finalised external fee flow | Acquisition cost exceeds realised USDC revenue or incentives alone drive activity |

## Use current products without duplicating execution authority

The installed flashloan skill already has an independent Limitless prediction runtime. Targeted source reads confirm venue-specific fee handling, mirrored orderbook units, paper/live separation, role/contract pins and receipt accounting. Its public market discovery method reads a bounded first20 entries and silently skips unsupported/invalid normalisations. That is a useful discovery-coverage improvement candidate: return explicit exclusions and pagination/cursor coverage, rather than infer no opportunities from the shortlist. No product code was changed.

The local runtime's `collateralFeeRaw` agrees with the documented standard formula and10-raw rounding. Its conservative fee reserve is different from actual charged fees; a profit screener should display both. The provider's current supported types exclude group parent orders, while child NegRisk markets can be handled explicitly. Packs/AMM/custom-pool execution requires separate adapters; source documentation is not implementation support.

HyperMove can expose the **read-only** screener, OpenX can package a paid research/operations task, n-payment can invoice for that task, and UI products can show costs and authority boundaries. These are proposed integrations; no product deployment, customer demand or payment flow was verified here. Flashloan funding remains separate from long-lived prediction positions. Existing prior live-trading grants are not reused by this research task.

## Research acceptance before any trading proposal

1. Preserve an event-time tape with exact market/child IDs, venue and fee module, rules hash, oracle feed/window, depth, completeness and receive timestamps. REST historical prices cannot reconstruct historical books.
2. Separate ex-ante selection, paper fills and actual mined fills. Do not count own mirrored liquidity twice or use post-resolution information as a feature.
3. Use multiple testing controls and purged/embargoed walk-forward splits. For a directional model, report sample size, calibration, Brier/log loss, confidence interval on net expectancy and drawdown. For makers, measure queue/fill assumptions and adverse selection separately.
4. Stress fees at the actual programme and observed contract cap, missed legs, oracle/rule mismatch, settlement delay and Base publication/operator charges. Profit must survive at a usable size, not only a midpoint print.
5. Keep a candidate rejected when data/capability is missing. Only a separately authorised execution task may load trade credentials, sign grants or place orders.

These are proposed research criteria, not activated procedures. Internal Gstack calibration of the broader screener business is conservative: F1=1,F2=2,F3=0,F4=0,F5=1,F6=1,F7=0,F8=2,F9=1,F10=1,F11=2,F12=0,F13=N/A,F14=0,F15=1, total12/42. Demand, moat and measured convenience are unproven, so no product sprint is greenlit.
