# Evidence lessons and changed state

This session completed bounded Base research. It did not complete the requested profitable trade. No transaction was signed or submitted. The verification output is [delivery-verification.json](./evidence/delivery-verification.json); the initial scan and its reporting limitation remain preserved in [scan-summary.json](./evidence/scan-summary.json).

## Observations supported by source inspection

1. Round 51's script substitutes fixed losses when quote calls throw and assigns fixed losses to triangle and split examples. Its assumed liquidation bonus does not bind an eligible borrower or an exact collateral exit. Those figures are scenarios or fallback constants, not successful measured quotes. See [selected original source lines](./evidence/source-excerpts.md) and [original hashes and line ranges](./evidence/source-provenance.json). This observation concerns evidence quality; it does not prove a loss on chain or prove that all resting pools are unprofitable.
2. The installed Base acceptance implementation computes a principal cap of 100000 USD. The current request requires strictly more than 100000 USD. These constraints have no overlapping feasible principal. Matching deployed bytecode and ownership does not resolve that mismatch or establish route admission. See the acceptance source excerpt in the same evidence files. No runtime budget or admission rule was changed.
3. The installed sizer returns zero amount and zero netProfit whenever it selects no candidate. Those fields are sentinels, not measured break-even P&L. The first scan summary retained that sentinel as a nominal best route. Independent verification replaced it with a separate exact-quote report and excludes unselected candidates from economic ranking. The scanner's local reporting code was corrected for future use. The original summary was preserved for audit.
4. The previous receipt-backed loss lesson distinguished a small positive token surplus from a larger native gas expense. This round retained that distinction: optimistic pool quotes embed venue fees and price impact, while a production decision would also require actual flash fees and both Base execution and publication costs. No network-cost quote or final executor simulation was fabricated for an inadmissible route. See [recalled sources and hydrated lessons](./evidence/memory-recall.json).

## Provisional reusable learning

Validating exact route admission, the requested principal domain, feed capability, and state provenance before an extended scan may reduce wasted work. This is a hypothesis about workflow efficiency. It is not evidence of improved future trading returns. The new hypothesis remains provisional in graph memory. No procedure or rule is activated without explicit owner approval and successful verification evidence.

## Memory lifecycle and actual interventions

Recall used identifier-aware BM25 over the local support log and lessons, knowledge query followed by hydration, and a bounded lesson graph. AS-SCP overview led to graph traversal; a Markdown file identifier could not hydrate, so a real TypeScript symbol identifier supplied the verified source signature. The specification compiled with one verified dependency and no hallucinated symbols.

The research harness enabled error recovery, strict output enforcement, verification memory and priors, knowledge, stable-prefix cache assembly, and errors-only log compaction. A sandboxed RPC run failed; an explicitly approved outside-sandbox retry recovered the read-only capture. No signing fallback was used. The independent verifier checked concrete quote and state invariants. Provider prompt-cache hits and token savings were not measured.

The committed lesson records will cite the immutable ingested version of this note. Inferences remain provisional. Retrieval proof and lifecycle episode receipts are saved alongside the scan evidence. The local support log records actual interventions; it does not claim that a profitable trade occurred.

## Changed-state handoff

- Added pinned Base pool snapshots, reserve balances, tick maps, exact route and split quote evidence, and a research report.
- Added three local-only observation lessons and one provisional improvement hypothesis, with source support edges and retrieval checks.
- Corrected local scanner reporting of an unselected sizer result. The installed flashloan package, deployed contracts, signing budgets, and shared rules were not edited.
- The operator wallet balance before and after the original scan was identical. No live swap, flash loan, liquidation, or trade profit was realized.
- The remaining execution work is a compatible principal/admission implementation, reviewed exact-route proofs, fresh valuation and full-payload simulation, and an opportunity that passes all requested constraints after actual network costs. This handoff grants no additional execution authority.

## Locked sentence

Retain only sourced observations as active memory; keep workflow and return-improvement hypotheses provisional, and never promote a quote, fallback constant, or selection sentinel into a realized trade.
