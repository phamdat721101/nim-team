# Current update — Sui R18–R20 receipt audit

This update extends the earlier 27-receipt report to **30 unique flashloan receipts: 19 Arbitrum and 11 Sui**. Earlier files remain the baseline as of their collection. Three newer Sui transactions were found in the working log, then queried read-only from canonical Sui GraphQL with complete balance-change and event pages. No transaction was sent by this audit.

## Performance: all three native balances declined

One SUI is 1,000,000,000 MIST. Each receipt has one sender balance-change row, in native SUI. The actual router-cycle output minus input reconciles exactly to the sender's SUI delta plus net gas. The native sender delta already includes gas: do not subtract gas twice.

| Round | Receipt checkpoint | Actual swap surplus MIST | Net gas MIST | Sender economic delta MIST | Swap legs / distinct pools |
|---|---:|---:|---:|---:|---|
| SUI-R18 | 335415158 | +120543 | 332821 | **−212278** | 6 / 6 |
| SUI-R19 | 335421839 | +54510 | 469121 | **−414611** | 10 / 8 |
| SUI-R20 | 335436090 | +319742 | 407990 | **−88248** | 10 / 10 |
| Total | — | +494795 | 1209932 | **−715137** | 26 swaps |

Sources: [R18 raw](./evidence/sui-r18-native-raw.json), [R19 raw](./evidence/sui-r19-native-raw.json), [R20 raw](./evidence/sui-r20-native-raw.json); [decoded summary](./evidence/sui-round18-20-summary.json). All three receipts succeeded and emitted a 50,000 SUI DeepBook borrow event. Successful inclusion and positive swap surplus did not establish positive economic profit.

The three sender deltas total **−0.000715137 SUI**. The earlier eight Sui records separately total **−0.009213 USDC** with **0.014204 SUI gas**. Those older records do not contain native sender deltas, so no complete lifetime SUI economic P&L is inferred. Arbitrum's prior checked totals remain unchanged. [Updated metrics](./evidence/metrics-through-sui20.json)

## What changed from the working narrative

| Claim in round findings | Receipt-based correction |
|---|---|
| R18 surplus 121584 MIST; scan checkpoint 335415138 | Actual swap surplus 120543; inclusion checkpoint 335415158 |
| R19 surplus 113017 MIST; scan checkpoint 335421823 | Actual swap surplus 54510; inclusion checkpoint 335421839 |
| R20 surplus 319742 MIST; checkpoint 335436074 | Surplus matches before gas; inclusion is 335436090 and sender economic delta is negative |
| R18 described as a two-venue pair | Six actual pool swaps through multiple intermediates |
| R19 described as four swaps / two pools | Ten pool swaps, eight distinct pools, two cycles sharing a prefix |
| R20 described as six swaps | Ten swaps: four-hop JACKSON cycle plus six-hop TURBOS cycle |
| Verified net profit / zero operator capital erosion | All three sender native balances declined |

The inspected R19 and R20 scripts label `expectedTotalProfit` from **pre-send quotes** as “Realized Profit” and return it as `netProfitMist`. They do not compute that field from effects balance changes. Both use `slippage: 0.05`; the canonical router confirmation events show quote-versus-output and minimum-output data. Actual R18/R19 gains drifted from the quoted figures. Checkpoint heads read before construction are not transaction inclusion checkpoints. Source: [R19 script](../../round19-sui-level2-scan/round19-sui-scan-and-preflight.ts), [R20 script](../../round20-sui-level2-scan/round20-sui-scan-and-preflight.ts).

## Actual strategy and why hop count increased

| Round | Actual cycles, in event order | Strategy and selection rationale |
|---|---|---|
| R18 | SUI → COIN@5d4b3025 → TURBOS → FUD → CETUS → NBDY → SUI | Fresh FUD scan target; aggregator uses reachable liquidity through hub/intermediate assets |
| R19 A | SUI → TETHER_USDT_SUI → USDC → BLUB → TURBOS → BRICS → SUI | Fresh BLUB target; cross-provider outward and return routes expand into six pool legs |
| R19 B | SUI → TETHER_USDT_SUI → USDC → LOFI → SUI | Fresh LOFI target; four-leg cycle shares the first two pools with BLUB |
| R20 A | SUI → NEOM → AIMOVORO → JACKSON → SUI | Four-leg router cycle, despite two high-level router calls |
| R20 B | SUI → XAUM → CETUS → TURBOS → KW → COIN@c0600061 → SUI | Six-leg cycle, despite a high-level “pair” description |

Full coin types, pool IDs, venue ordering and raw amounts are in the [actual route sheet](./08-sui-actual-routes-and-pool-sheet.md). Generic `COIN` names remain tied to their type prefix; no unverified ticker is invented.

Source code and findings show **novelty constraints and positive aggregator quotes** drove the target-asset selection. They do not establish a measured independent price edge after gas. The large loan was mostly idle: R18/R19 deployed 0.003 SUI and R20 0.010 SUI out of 50,000 borrowed SUI, respectively 0.000006% and 0.00002% utilization.

More hops can reduce impact by reaching deeper connected liquidity, including for volatile assets. This sample does **not** contain a matched direct-route counterfactual, so it cannot prove that the extra hops reduced slippage or improved net P&L. It proves the aggregator selected multi-hop connectivity and that actual proceeds failed to cover gas. Compare exact-size direct/hub/split alternatives at the same pinned state before drawing a causal conclusion.

R19 reused two pools in the same direction across separate branches. This is shared route state, not automatically a same-pool reversal. A blanket `distinct_pools < swap_legs` rejection would misclassify it. The relevant test is directional pool reuse and joint, ordered simulation of shared state; independently quoted branches can affect one another.

## Level-2 liquidity, ticks and entry ranges

The raw events provide execution-time price movement. For example, R18 Turbos pool `0xc45173f2…` moved tick **−69081 → −69380**, with reported active liquidity **6283474**. R19 Turbos pool `0x18bfa70e…` moved **−161940 → −162054**. These are observed tick movements from a small swap, consistent with price sensitivity on those legs; raw L is not comparable dollar depth across different coin types.

The [pool event sheet](./evidence/sui-round18-20-pool-events.json) captures signed ticks, available before/after sqrt values, reported liquidity and fees for 26 swaps. Cetus emits `SwapEvent`; FlowX emits `Swap`; router wrappers and FlowX `Pay` events are not counted as additional swaps. This distinction reconciles protocol and router-leg counts.

These event snapshots are **not a complete initialized tick map**. They do not provide all boundary ticks, liquidity-net changes, tick-table pagination, human-unit price ranges or a fresh entry interval. The R19/R20 scripts read a chain checkpoint and request router quotes; those operations do not prove tick-map ingestion. No new profitable entry range is established. Protocol-specific sqrt scaling, coin order and decimals must be verified before converting to human prices; the EVM Q96 formula cannot be copied indiscriminately to Sui adapters.

## Approvals and next state

ERC-20 Approval monitoring is not an applicable permission model for these Sui native-coin PTBs. Record Sui ownership, coin/object versions, capabilities and any delegated authority instead. No approval event, checkpoint snapshot or successful borrow predicts the next pool state. Conditional projections need direction, amount, complete tick coverage and ordered effects, particularly for shared pools. No predictive accuracy was measured in this refresh.

## Next-round sheet additions

Use the [existing fillable worksheet](./04-next-round-agent-sheet.md) and add the following fields:

| Field | Fill next round |
|---|---|
| settlement_coin_type / gas_coin_type / gas_payer | |
| sender_delta_raw / gas_raw / output-minus-input per cycle | |
| expected_quote_profit_raw / actual_swap_profit_raw / drift_raw | |
| scan_checkpoint / quote_checkpoint / inclusion_checkpoint | |
| high_level_router_calls / actual_pool_swaps / wrapper_event_count | |
| full_coin_type per hop / pool ID / direction / quote group | |
| shared_pool_branches / ordered_joint_simulation | |
| tick encoding / sqrt scaling / decimals source / coverage | |
| permission_model: ERC20_ALLOWANCE / SUI_OBJECT_CAPABILITY | |
| direct versus hub versus split counterfactual at same state | |

## Changed-state handoff and provisional learning

Added three canonical Sui raw responses, full route and pool-event decoding, and an extended 30-receipt ledger. The previously latest ARB-R18 is no longer the latest local run. All three new Sui transactions lost native value after gas; R18/R19 quote gains also differed from realized swap surplus. Their actual hop counts exceed the narrative descriptions.

Reusable lesson proposed: distinguish router calls from pool hops, quote profit from receipt profit, and settlement-native deltas from USDC-only verifier output. Shared-pool splits require state-aware analysis. These observations support review of a gas-adjusted reporting control; procedures and execution-rule changes remain subject to owner approval. Retrieval can improve the next report's accounting now; improved trade profitability remains unproven until tested prospectively.

## Locked sentence

Sui R18–R20 succeeded on-chain but lost a combined 715137 MIST after gas, while actual router paths revealed 26 swaps and shared-pool state absent from their headline descriptions.
