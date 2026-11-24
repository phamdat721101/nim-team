# Base flashloan scan and execution report

**Outcome:** research verified; requested profitable flashloan trade **not achieved**. No swap, flash loan or liquidation was signed or submitted. Realized trade profit is $0 because no trade occurred.

## State and execution identity

| Field | Observed value |
|---|---|
| Chain | Base mainnet, 8453 |
| Pinned block | [52940780](https://basescan.org/block/52940780) |
| Block hash | `0xf7be65705e6d1dd2c65458007c6f7eabed7d2f83e70d20cd82277d9fcba56208` |
| Original capture | 2026-10-22T12:08:26.518Z through 2026-10-22T12:12:14.079Z |
| Operator | `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` |
| Wallet before / after original scan | 0.002380254017374707 / 0.002380254017374707 ETH |
| ETH/USD oracle | $2,397.78; age 804 seconds |
| USDC/USD oracle | 0.99984864; age 83786 seconds |
| Lender custody WETH | 84,125.716767 WETH |
| Lender custody USDC | 242,016,114.015506 USDC |

The Morpho address matches the [official contract-address registry](https://docs.morpho.org/developers/contracts/addresses/), checked through gstack browse. Lender custody balances are on-chain observations, not proof of executable loan admission. Prices are pinned research valuations. The USDC feed was almost 24 hours old; a production run must apply its reviewed heartbeat and depeg policy and refresh valuation near send time.

Fresh code and ownership checks matched all four saved Base deployments. The portable split executor is `0x0cd3a077aec94f51d32e8d55120cf90d5db7841c`; the multi-venue executor is `0xa27873424e74037d93dcf05d3a40556d07c2cfa8`. This proves runtime/owner matching at the pinned block, not route capability or production admission. [Identity and funding evidence](./evidence/identity-and-funding.json).

## Candidate universe and coverage

The last Base round used ezETH, weETH, COMP and LINK. This round rotated candidate assets into cbBTC, AERO, VIRTUAL and DEGEN. WETH and USDC remain funding/settlement assets. These candidates were used in older historical rounds, so this is last-round rotation, not an all-history zero-reuse claim.

The original scan queried 40 Uniswap V3 pair/fee combinations: each candidate against WETH and USDC, plus AERO/VIRTUAL and DEGEN/AERO, at 100/500/3000/10000 fee pips. It found 29 pools with active liquidity. Four WETH/USDC hub pools were then captured at exactly the same block, producing **33 captured pools and 5,527 initialized ticks**. Each pool has its own runtime pin and three bitmap words surrounding the current tick. Tokens and decimals were read on chain.

The installed Level-2 registry has no Base ordered-flow adapter. This run uses its Base-capable canonical RPC snapshot and exact CLMM analytics modules. It does not claim a Base mempool, an ordered-flow signal, or validated future-market prediction. Aerodrome, V4, other factories and the entire Base market were not scanned in this round. [Discovery](./evidence/discovery.json), [pool reserves and depth](./evidence/pool-reserves-and-depth.json), [hub snapshot](./evidence/hub-snapshot.json).

Representative custody balances and tick coverage:

| Pool tokens | Fee | Custody balances, token0 / token1 | Current tick | Captured initialized ticks |
|---|---|---|---|---|
| WETH/cbBTC | 0.05% | 5,078.9034 / 49.7759 | -265552 | 540 |
| USDC/cbBTC | 0.05% | 5,157,730.4136 / 52.0120 | -67059 | 666 |
| USDC/AERO | 0.30% | 2,551.4574 / 3,022.4930 | 278430 | 54 |
| VIRTUAL/WETH | 0.05% | 568,763.6991 / 57.6221 | -81978 | 302 |
| VIRTUAL/USDC | 0.05% | 349.0308 / 565.6751 | -280460 | 22 |
| WETH/DEGEN | 0.30% | 53.8538 / 145,385,862.0943 | 147426 | 364 |
| DEGEN/USDC | 0.30% | 138,388.3347 / 143.1595 | -345860 | 64 |
| WETH/AERO | 0.30% | 448.6879 / 685,389.6505 | 79934 | 406 |

Custody balances are not immediately executable active reserves. Within-range virtual reserves depend on active liquidity; tick crossing changes that liquidity. Coverage exhaustion is unknown output, never a synthetic loss or a successful zero-profit quote.

## Conditional price math and position sizing

The installed exact integer CLMM math was used for every completed leg. With square-root price `s`, active liquidity `L`, and fee-adjusted input `dx`, a token0-in step inside one liquidity interval follows `s_next = L*s/(L + dx*s)` in normalized units. Token1-in follows `s_next = s + dy/L`. The implementation handles Q96 scaling, integer ceilings, fee rounding and signed liquidity changes at initialized ticks. Normalized price is `s_next² × 10^(decimals0-decimals1)`.

This predicts the conditional state **if the specified swap executes against the captured state**. It does not predict unrelated future order flow, block ordering, or execution-time price. The detailed quote evidence retains before/after rational prices and crossed ticks for each completed leg.

Individual routes deploy 96% of principal; 4% remains idle. A cycle's optimistic token surplus is `route_output - deployed_principal`. Four-swap split trials use 49% and 47% first-leg branches; the rest is idle. Their surplus is `idle + branch_outputs - borrowed_principal`. DEX fees and price impact are embedded in exact output and are not deducted twice. Final net profit would additionally subtract actual financing charges and network costs, including Base publication fees.

| Principal USD | Equivalent WETH borrow | Equivalent USDC borrow | 96% deployed USD | 49% / 47% split USD |
|---|---|---|---|---|
| $100,001 | 41.705663 | 100,016.138443 | $96,000.96 | $49,000.49 / $47,000.47 |
| $137,003 | 57.137438 | 137,023.739914 | $131,522.88 | $67,131.47 / $64,391.41 |
| $211,009 | 88.001822 | 211,040.943158 | $202,568.64 | $103,394.41 / $99,174.23 |

The original sizer sampled up to 32 integer position sizes per direction over a principal-equivalent $100,001–$250,003 domain. Those results were reused for unchanged two-hop paths. New hub paths and triangles sampled eight sizes. Analysis included all two-hop paths and two triangles per distinct token path, ranked by first-leg virtual depth: **134 analyzed directions, including 32 triangles**, from a larger finite graph of 934 directions. Results are bounded searches, not global optima. Three explicit principal tiers provide comparable exact-size evidence. No size was selected above the $10 optimistic hurdle.

## Quote outcomes

| Route | Principal | Hops | Best completed grid surplus before network costs |
|---|---|---|---|
| WETH → cbBTC → WETH | $100,001 | 2 | $-313.30 |
| WETH → USDC → WETH | $100,001 | 2 | $-339.81 |
| USDC → WETH → USDC | $100,001 | 2 | $-339.91 |
| USDC → cbBTC → USDC | $100,001 | 2 | $-781.48 |
| WETH → AERO → WETH | $100,001 | 2 | $-8,101.94 |
| WETH → USDC → AERO → WETH | $100,001 | 3 | $-20,516.02 |
| WETH → VIRTUAL → WETH | $100,001 | 2 | $-46,503.40 |
| WETH → DEGEN → WETH | $100,001 | 2 | $-52,656.43 |

Of 402 route-grid attempts, 69 completed and 333 failed with `{'CLMM_COVERAGE_EXHAUSTED': 333}`. Failure outputs remain null. The best complete route quote was **$-313.30**, borrowing $100,001 and deploying about $96,000.96.

The deeper-pool split replay evaluated **108 four-swap trials**; **105 completed**. Its best completed result was **$-260.10**, again at $100,001 principal. The original 72 shallow split attempts all exhausted tick coverage and are retained separately; they are not economic-loss measurements. Splitting improved the best observed grid surplus relative to the best complete unsplit grid quote, but it did not produce a positive return or establish a causal general improvement.

[Exact route quotes](./evidence/independent-route-quotes.json) · [Deeper split quotes](./evidence/independent-split-quotes.json) · [Original split attempts](./evidence/split-sizing.json).

## Requested constraints and remaining blockers

| Requirement | This round |
|---|---|
| Borrow strictly more than $100,000 | Research domains and grid tiers satisfy this; installed acceptance code caps execution at $100,000 |
| Dynamic position sizing | Bounded integer searches and variable principal tiers; no executable size selected |
| Deploy more than 95% | Research trials use 96%, with integer allocation checks |
| Each swap at least 18% of funding | Initial split branches are 49% and 47%; intermediate-asset USD valuation must still be bound before any production send |
| Each swap more than $100 | No executed swaps; projected intermediate notional is not certified for execution |
| Fresh assets from last round | cbBTC/AERO/VIRTUAL/DEGEN replace ezETH/weETH/COMP/LINK |
| Non-USDC and multi-hop | WETH-settled cycles and 32 three-hop directions analyzed |
| Profit strictly more than $10 after costs | Not met; no optimistic selected size; complete best grid outputs already negative |
| Execute using local wallet | Wallet identity and ownership checked; no signing or submission |

The principal-cap mismatch and unestablished exact-route admission are independent execution blockers. No live payload was simulated, no gas or publication-fee estimate was invented, no canary proof was fabricated, and no budget or runtime lock was bypassed. The prior assumed liquidation-bonus formula was not applied as revenue because no eligible borrower and collateral unwind were bound to it. These finite findings do not prove all Base arbitrage is impossible.

## Verification and evidence corrections

The strict analysis harness passed eight state, sizing, evidence and wallet checks. The specification compiled with one verified symbol dependency. Source excerpts distinguish historical hardcoded values from observed current state. The raw original summary contains a zero-valued no-selection sentinel; **use the independent verification for economic interpretation**. Local scanner reporting now excludes that sentinel from ranking. The installed package was not edited.

The first unrestricted expanded replay was interrupted because it exceeded the intended work bound. The completed replay uses bounded triangle selection and reuses unchanged pair-sizing evidence. Both RPC sandbox failures were followed by explicitly approved read-only retries. No network or signer control was disabled. [Verification](./evidence/delivery-verification.json), [compiled specification](./evidence/compiled-spec.json), [source provenance](./evidence/source-provenance.json), [lessons and changed-state handoff](./02-lessons-and-handoff.md).

## Locked sentence

No trade was executed: the sampled exact routes failed the requested profit hurdle, while the installed execution principal cap and missing route admission independently prevented the requested loan.
