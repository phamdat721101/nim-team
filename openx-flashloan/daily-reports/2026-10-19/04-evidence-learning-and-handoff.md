# Evidence and learning handoff

## Evidence scope

This daily pack adds one read-only Sui GraphQL response, with complete event and balance-change pages, to the prior 30-receipt ledger. The full query, endpoint and collection timestamp remain in the raw artifact. No private key, wallet loader or execution script was run. TLS verification and redirect rejection remain enabled in the explicit acquisition adapter.

The historical [October 18 pack](../2026-10-18/README.md) retains the full evolution from micro pair arbitrage through tokenized stocks, borrow/repay tests, prefunded losses, Sui triangles, correlated assets and later multi-hop splits. This report extends that evidence; it does not claim exhaustive wallet history or complete lifetime marked P&L.

## Actual interventions this session

- BM25 and query→hydrate recalled prior native-accounting and hop-count failures before the R21 claim was accepted.
- Native balance reconciliation rejected an attempted extra subtraction of a third-party SUI credit. Actual route output minus gas already matched the operator's native delta; the unrelated balance rows were preserved separately.
- Decoding now includes Aftermath SwapEventV2, Bluefin AssetSwap and FlowX AMM Swapped events, preventing CLMM-only counting from understating actual swaps.
- A repeated FLOWX router identifier across incompatible pairs left physical pool uniqueness unresolved rather than treating metadata IDs as verified physical pools.
- Code inspection separated quote extrapolation from a complete full-allocation PTB simulation. The source's output still labels expected quote gain as realized gain.

## Provisional reusable learning

Observed lesson: recalling a prior lesson is not evidence that its accounting checks were executed. A working report should show actual effects, route-to-balance reconciliation and the verification result. Proposed procedure: require evidence of applied accounting and exact allocation simulation before labeling a round successful against an economic target. This proposed procedure requires owner approval before activation.

Hypothesis: stateful whole-route comparison, verified pool identity and gas-adjusted size selection may improve future execution decisions. No matched prospective experiment here establishes improved trading profitability.

## Changed-state handoff

1. Added R21 receipt and extended audit coverage to 31 receipts.
2. Established −3606352 MIST native delta, 1320059 MIST actual swap surplus and eighteen protocol swaps.
3. Preserved third-party balances, ambiguous FlowX metadata and missing current tick-map coverage explicitly.
4. Added current strategy comparison and next-round Markdown/JSON sheets under the new report date.
5. Next independent evidence needed: a fresh venue-specific entry map, exact whole-route simulation, real pool/pair identity, complete cost comparison and measured quote-to-inclusion latency. No execution authorization is implied.

## Locked sentence

Reuse the receipt-based observations; keep predicted improvements provisional and new procedures unapproved until reviewed by the owner.

## Owner approval and closure

The owner subsequently instructed: “approved to process until complet”. Approval was recorded for `procedure-flashloan-economic-audit-draft-20261018`, covering swap/test classification, inventory and prefund reconciliation, gas-adjusted economic reporting and explicit evidence gaps. The procedure is now active and its approved version was successfully loaded. [Approval record](./evidence/owner-approval.json)

Earlier draft/pending statements describe the state before this approval. The approval does not establish the truth of provisional trading hypotheses, deploy strategy code, or authorize a new trade broadcast. The existing report verification passed again, and the completion episode records the approval receipt. Report preparation and the pending audit-procedure approval are complete.
