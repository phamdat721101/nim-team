# Learning and changed-state handoff

## New observations

1. Thirteen saved rounds extend review coverage from R35 to R48. R40–R48 contain 45 loop records. No additional independently verified transaction identity is introduced; the inherited ledger remains 42.
2. R46–R48 assign economic scenario outputs directly. R48 assigns the “broadcast success” status without signing, broadcasting or retrieving a receipt in that branch. These code facts invalidate interpreting those labels as trade evidence.
3. Base R41–R45 combine quote/state reads with numeric fallback outcomes. In R45, DOLA's −$19.80 fallback can survive a quote exception, the triangle is fixed at −$520, and large-allocation deficits are constants. The saved round summaries do not distinguish all these origins.
4. Pool reads in the inspected Base loop are not pinned by the separately read block number. Raw spot tick/L evidence does not supply full tick-map coverage. Robinhood PoolManager token balances cannot establish a particular pool's directional depth.
5. Planned fundingAllocationPct=95.0 is not strict >95%. R46 reports lender WETH below its 40–50 WETH tiers. These are consistency issues in claims, not permission to modify a mandate.

Sources: [new round register with file references](./05-round-register.md), [R45 source](../../round45-base-level2-scan/round45-base-autonomous-loop.ts), [R46 source](../../round46-robinhood-level2-scan/round46-robinhood-autonomous-loop.ts), [R48 source](../../round48-robinhood-level2-scan/round48-robinhood-autonomous-loop.ts). The immutable source snapshots committed to nim-memory include exact line citations and hashes; generated graph/index views are retrieval aids.

## Reused lessons and actual interventions

BM25 recall over `.nim/agent-support-log.md` and `.nim/lessons.jsonl` surfaced prior false-profit classifications, native event undercounting and the need to distinguish P&L from telemetry. Query→hydrate recalled the previous report before expanding coverage. This caused this audit to preserve the 42-identity denominator and explicitly inspect newer simulation/broadcast code rather than carry forward the narrative conclusion.

AS-SCP overview returned file entities; file-ID hydration failed. A verified `symbol::...::runRound48AutonomousLoop` hydration resolved the real function at lines 162–346. Graph traversal returned no code edges; absence of derived edges is not proof of no dependencies. The report specification separately verifies the actual symbol dependency. Memory support relationships are committed explicitly and retrieved separately from this empty code graph.

The workspace check returned PROCEED and warned that `_brain/product-state.md` was stale. The report records this warning without refreshing unrelated product state. Strict harness verification binds current evidence hashes, checks current files rather than trusting a prior cached verdict, and uses errors-only log compaction. Stable-prefix byte equality is checked; no provider request is made and provider cache savings remain unmeasured.

Two early discovery assumptions used incorrect paths (R36 was Arbitrum, not Sui; the installed skill directory did not contain its declared schema path). File enumeration resolved the first, and the installed working knowledge API/citation contract supplies validation for the second. Large initial discovery output exceeded context bounds; subsequent extraction uses selected keys and bounded snippets. These are recorded as actual reporting interventions, with no invented token saving.

Initial link validation found the report linked to verification and memory receipts before they could exist. Initial validation defers only the declared lifecycle outputs; final strict validation requires every link and the actual saved verification, knowledge graph, hydrated records and provisional status. One multi-file patch failed its context check and applied no edits; a smaller corrected patch succeeded.

## Proposed reusable learning, pending owner review

**Provisional hypothesis:** distinguishing raw observations, quotes, exact simulations, assumptions and fallback values before strategy ranking will reduce false-positive strategy claims. Next-round testing should compare the same state and q, retain native operation expansion and all-in costs, then measure change in false-positive decisions and realized net outcomes. The historical audit does not demonstrate a prospective return improvement.

**Concrete proposed reporting improvement:** every numeric economic result carries sourceClass, source state, raw response reference, and error/fallback status. A broadcast outcome requires a transaction identity and canonical effects. Liquidity, approval and liquidation claims receive separate verification fields. This is a draft for owner review, not an activated trading procedure or shared rule. Existing owner approval for receipt auditing does not approve new execution policy.

## Changed state only

The [recall request](./evidence/recall-request.json), [graph request](./evidence/graph-request.json) and [version-bound hydrate request](./evidence/hydrate-request.json) preserve the tested retrieval inputs. They pin this reporting snapshot; repeat recall at the current memory sequence before preparing a future version-bound hydration request.

Added today's report, thirteen-round register, historical pool-entry table, editable next-round Markdown sheets, JSON template, source hashes, verified specification, fresh strict verification and cited nim-memory observations with a provisional improvement hypothesis. Research dashboard links are regenerated. The memory graph links the new observations to their immutable source evidence; retrieval and episode receipts are saved with this report.

No runtime, executor, threshold, secret binding or signing configuration is changed. The report contains no new current-state capture. To assess an actual next trade, the missing input is a fresh canonical candidate package with complete venue state, funding/capability evidence, exact ordered route and all-in simulation; approval-based predictions also need attributed later outcomes.

XLSX remains unavailable because the required spreadsheet artifact runtime/dependency loader is absent. Markdown and JSON are the delivered editable exports.

## Locked sentence

Reuse verified history to challenge the next candidate; keep trading improvements provisional until measured and owner-approved.
