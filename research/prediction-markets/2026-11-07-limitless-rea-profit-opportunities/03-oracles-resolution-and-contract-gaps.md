# Oracle and settlement analysis

## Market data source is different from settlement authority

The [resolution guide](https://docs.limitless.exchange/user-guide/market-resolution) covers Pyth, Chainlink TWAP, sports providers, external-venue parity, creator settlement and manual events. The chosen market's own description defines its rules. A platform-wide “all markets use60s TWAP” claim is false.

For captured5m crypto markets, metadata and descriptions name Chainlink60s TWAP, opening baseline,18-decimal price precision and5-second observation tolerance. A generic spot candle does not reproduce that payoff. A sensible forecasting model must estimate the remaining rolling average against the exact baseline, retain the feed report timestamp and handle missing observations. This investigation did not acquire entitled Chainlink reports or measure a calibrated forecast edge.

A sampled BTC daily ladder instead refers to Binance1-minute candle highs during an ET calendar window. Its children overlap, and its venue adapter is null. Multiple thresholds can resolve YES. Group UI structure is therefore insufficient to apply NegRisk sum-to-one equations.

## An actual NegRisk sports path, pinned on-chain

Two captured football groups expose NegRisk market IDs and the v3 adapter. For each, pinned getters returned questionCount3, feeBips0 and oracle0xB7D463037836cFf84FA9ddC25c1136756B4b5F61, the documented NegRiskOperator. These reads agree with the three returned children; broader grouping/completeness remains a per-market obligation.

The operator's `oracle()` returned0x32e52896663de88a65c2d94917b006404415a89f and `DELAY_PERIOD()` returned0. The configured oracle has Safe proxy runtime code, slot0 points to0xfb1bffC9d739B8D520DaF37dF666da4C687191EA, and `getThreshold()` returned2 at the same pinned block. Explorer metadata identifies that implementation as GnosisSafeL2. Safe modules, guards, owners and off-chain signing automation were not fully enumerated; threshold2 does not prove every action needs two manual humans.

In inspected operator source, `reportPayouts` is restricted to that oracle and validates a binary payout. `resolveQuestion` is externally callable after a report and its configured delay, subject to flag state. Admins can flag/unflag and use the separate emergency resolution path. Permissionless finalisation does not provide a protocol bounty or permit choosing an outcome. The underlying sports-provider worker and its reporting logic remain private/unverified.

This sports path must not be assigned to the sampled binary crypto conditions. A bounded CTF ConditionPreparation log lookup returned no matching event via a fallback provider; the primary provider rejected the log request. That does not identify the crypto oracle or prove no preparation event exists.

## Gaps worth solving

| Gap | Evidence | Legitimate monetisation hypothesis | Unverified part |
|---|---|---|---|
| Feed/contract semantic mismatch | TWAP crypto vs overlapping Binance-high ladder vs sports events | Rules compiler and oracle provenance API | Customer demand and forecast uplift |
| API resolution ahead of payout readiness | Resolution guide explicitly separates them | Receipt-backed claim/settlement monitor | Latency distribution and fees users will pay |
| Fee programme vs on-chain cap | Documented500bps curve; both module getters1000bps cap | Quote-to-receipt fee auditor and routing checks | No overcharge measured; no public bypass established |
| Group label vs NegRisk identity | Both null-adapter ladder and real adapter groups observed | Payoff classifier preventing false arbitrage | Exhaustive classification over full catalogue |
| Operator/multisig dependency | Source role gates and actual Safe-backed sports oracle | Status/authority monitoring and integrations | Liveness, module policy and private worker internals |
| Conversion economics omitted from screenshots | Adapter source deducts feeBips; two sampled values0 | Net conversion/path quoting service | Other groups may have nonzero conversion fee |

No vulnerability exploitation or claim to unauthorised contracts/fees is proposed. Potential security reports require a verified defect and an actual published disclosure/reward scope; neither was established here.
