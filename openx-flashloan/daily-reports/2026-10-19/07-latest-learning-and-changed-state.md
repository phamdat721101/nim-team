# Learning and changed-state handoff through R26

## New observations

Five later runs extend the checked ledger from 31 to 36 receipts. Every new run loses after gas. Sui R24–R26 lost 18550570 MIST; the saved claims overstated actual surplus, most strongly in R24. R23's rETH branch loses before gas even while the combined transaction has positive WETH surplus. R22 findings misread 242335 raw USDT0 units as 242335 tokens; the amount is 0.242335.

The [performance report](./05-round22-26-performance-and-routes.md), [microstructure report](./06-level2-tick-map-and-approval-evidence.md), [ledger](./evidence/all-verified-rounds-through-r26.jsonl) and [metrics](./evidence/metrics-through-r26.json) are the changed evidence. Earlier history and R21 artifacts are retained.

## Actual interventions

- Query→hydrate and identifier-aware BM25 recalled the prior distinction between quoted gains, realized swaps and gas-adjusted sender results. This prevented accepting the new net-profit labels.
- Workspace overlap checking led to extending today's existing pack. Its stale product-state warning is recorded; a historical reporting task does not refresh unrelated product state.
- The network sandbox denied the initial RPC acquisitions. Explicit read-only access was requested and then used; no keys or execution modules were loaded.
- Sui GraphQL rejected a 100-event page as unsupported. The acquisition adapter was corrected to the supported 50-event maximum and completeness was checked on all three responses. No response was accepted with GraphQL errors or incomplete pages.
- Decoder reconciliation exposed missing native swap event types. Adding observed `event::SwapEvent` and generic `spot_dex::SwapEvent` recognition to the local audit adapter reconciled protocol/router counts to 16/15/14; no change to the trading engine was made.
- AS-SCP file-node hydration failed to resolve an overview hit. The path was verified directly, and bounded source reads were used; graph traversal returned no dependency edges for the Markdown node. A dependency specification is separately compiled against an actual exported TypeScript symbol.

- Strict harness verification also blocked delivery when the compiled-spec artifact was empty and when the verifier expected a symbol in the compiler summary instead of its linked compiled JSON. The spec was corrected to the published envelope schema and the check now validates the actual compiler contract. The cited-memory validator rejected a string counterexample where a record reference was required; the invalid candidate was corrected before commit.

## Reusable learning proposal

Grounded reporting lesson: a decoder that worked on the prior round can undercount a new venue's events. Keep per-venue event coverage and match actual pool swaps against ordered router legs and balances. Source: the raw R24/R26 events and reconciled summaries in this report.

Provisional selection hypothesis: excluding negative marginal branches and comparing routes on complete gas-adjusted cost at matched state may improve next-round outcomes. R23 is a concrete counterexample to treating fresh-asset inclusion or aggregate surplus as proof that every branch helps. No prospective performance improvement is claimed.

The prior owner-approved economic-audit procedure remains recorded in [its approval evidence](./evidence/owner-approval.json). No new procedure or trading rule is activated here. New selection changes need owner approval and prospective verification before adoption. Report observations may be retrieved as evidence without implying permission to send.

## Changed-state handoff

- New receipt coverage: ARB-R22/R23 and SUI-R24/R25/R26; 36 audited identities total.
- New exports: five-row performance CSV, 20-row historical pool/tick CSV and a blank attempt CSV, alongside the [detailed fillable report](./03-next-round-agent-sheet.md).
- Next round must supply fresh pinned pool state, exact-size ordered simulation, separate branch costs, true executed utilization, complete native balance effects, and timing measurements. Latest current pool conditions are unknown.
- Memory stores cited observations, a provisional improvement hypothesis and support relationships. Query/hydration/graph retrieval evidence is saved after validation. Reuse improves this report's accounting; profitable next-round trading remains unproven.

## Verification and retrieval evidence

The [strict harness result](./evidence/r22-r26-verification.json) checks receipt identity, native effects, protocol/router parity, source hashes, local links, dependency compilation, stable prefix bytes and memory boundaries. [Memory evidence](./evidence/r22-r26-memory.json) preserves ingest/commit receipts, query-returned IDs, bounded hydration, support graph and prior-lesson reuse. Provider cache savings and future trading improvement are unmeasured. Dashboard data was rebuilt from the research index.

## Locked sentence

Carry forward only newly verified effects and explicit evidence gaps; use recalled lessons to test a candidate, not to certify its profitability.
