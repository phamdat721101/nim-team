# On-chain Level-2 performance, entry range and next-state evidence

Level 2 means pool depth and flow analysis here, distinct from rollup classification. No fresh RPC state was acquired. The strongest historical signal capture had 20 pool frames and 40 allowance snapshots at block 516238713: all WINDOW_WARMUP, three ASK_HEAVY and two depth-incomplete. The October 20 capture had 211 swaps across 1,200 blocks in three pools; 36 directed size cases split into 13 nonpositive and 23 coverage-blocked, with zero gross-positive. Coverage failures are unknown economics. Source: [prior Level-2 report](../2026-10-23/02-level2-liquidity-ticks-and-approvals.md).

## New pool evidence and liquidity patterns

Base R62, saved block 53073960:

| Asset | Saved Uniswap tick | Active raw liquidity | Evidence state |
|---|---:|---:|---|
| AIXBT | 117469 | 3173575443016528947 | SPOT_ONLY |
| CLANKER | -52150 | 140059285648581021235 | SPOT_ONLY |
| ANON | -177023 | 216978456746372664 | SPOT_ONLY |
| LUNA | 133163 | 94727312067773452 | SPOT_ONLY |
| AEROBUD | 79019 | 0 | ZERO_ACTIVE_LIQUIDITY |

[Source CSV](./07-observed-pools.csv). The Aerodrome CLANKER address is zero. AEROBUD has zero active Uniswap liquidity; liquidity beyond the current tick is unknown without initialized ticks. Raw reserves use token units and lack sufficient ordering/decimal context for normalized USD depth. One saved snapshot does not detect persistent accumulation, a liquidity withdrawal pattern or a calibrated imbalance signal.

Arbitrum R18 reports USDe/WETH ticks −78,215 versus USDe/USDC −276,331 as a 198,116-bps raw gap. Different quote assets make that subtraction invalid. Even identical ordered pairs require exponential tick conversion; for comparable quotes the relative price change is (1.0001^deltaTick − 1) × 10,000 bps, with orientation and decimals handled. Cross-asset prices require a common quote conversion at the same state. Consequently the derived net edge and optimal-size values in these rows are unvalidated. See [machine finding](./evidence/audit-findings.json) and the source in the manifest.

Sui R20 saves seven pool object IDs/types/versions/digests at checkpoint 337986949. Those records do not contain initialized ticks/liquidityNet or CLOB bids/asks. The best saved two-hop return is −$264.22, a reported model value. The 1-ms summary timestamp span cannot establish ingestion-to-decision latency across all network reads. Robinhood R54's PoolManager balances are token custody across pools, not pool-specific executable reserves; V4 needs pool ID/key, hooks, fee, tick state and settlement capability.

## Tick map and entry range

A spot tick is not an entry interval. Base R62 lacks token0/token1/decimals, full sqrt price, tickSpacing, bitmap words, initialized ticks/liquidityNet, directional coverage and amount-aware replay. No justified numeric entry range or S_min can be reconstructed. Entry-low/high remain null in the pool CSV. For a confirmed V3 ordered pair, human token1/token0 price = 1.0001^tick × 10^(decimals0−decimals1); reversing the quote requires inversion. A spacing cell is not evidence of executable depth.

The next-round proposed packet captures each bitmap word and initialized-tick transition, requested and available bounds, liquidity crossings, exact per-leg input/output and state hash. A quote reaching the horizon is coverage-blocked. Replay events in block/transaction/log order (or checkpoint/object sequence), apply all prior legs and shared-pool updates, then simulate exact calldata/PTB. Saved R62 labels of 3.0–3.7 bps spread against 80–140 bps fees support only their stated scenario arithmetic until their provenance is verified.

## Approval events and estimating the next state

An ERC-20 allowance snapshot, an Approval log and a later swap are three separate observations. Approval grants spending capacity and does not itself move AMM reserves. After verifying balance and allowance, min(balance, allowance) is a permission/balance bound, not a predicted swap amount. Unlimited approvals, routers, revocations and unrelated spending create false positives; permit/Permit2 flows may need separate decoding. Sui uses objects/PTBs rather than ERC-20 approvals, so this column is NOT_APPLICABLE there.

No newly decoded approval-event cohort, attributed follow-up trade labels or held-out metrics are present in this report. Proposed forecasting rows capture owner/token/spender/value, raw log identity, ordered state, time horizon, confidence, subsequently attributed swap and realized price movement. Compare approval-only, flow-only and combined forecasts against a no-signal baseline using precision, recall, false-positive rate, Brier score/calibration and realized net edge at fixed horizons. Denominators and unknown labels remain explicit. This is a draft experiment requiring owner approval before procedural activation.

## Performance limits

No new simulation success rate, end-to-end latency, forecast hit rate or realized strategy return is established. A file called preflight-simulation-receipt.json contains model fields and failed-case rows but is not a canonical receipt. A revert means the candidate failed that call; it does not establish market impossibility or realized profit=0. Anti-honeypot booleans do not prove buy/sell/tax behavior at the proposed amount; short bytecode records also need implementation/proxy resolution and exact transfer behavior evidence.

## Locked sentence

Evidence provenance determines what the next agent can safely conclude.
