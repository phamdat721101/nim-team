# Proposed learning and changed-state handoff

## Repeated mistakes found in the evidence

| Observed pattern | Supporting record | Proposed reusable check — pending owner approval |
| --- | --- | --- |
| Fixture and production disagree about units or SDK fields | [rollover lessons](../../../../../openx/rollover-skill/.nim/lessons.jsonl) — SDK HMAC mapping and raw orderbook size/reward threshold | Run real-SDK boundary tests and one public-data acceptance case; retain raw units |
| Schema boundary silently rewrites invalid input | [HyperMove lessons](../../../../../hypermove/hypermove-app/.nim/lessons.jsonl) — duplicate JSON keys and SDK unknown-key stripping | Validate raw bytes and schema before lossy parsing/normalization; prove negative inputs across transport |
| Contract digest in the probe is stale | [HyperMove intervention log](../../../../../hypermove/hypermove-app/.nim/agent-support-log.md) — November 10 rates `CONTRACT_MISMATCH` | Discover the deployed digest before probing; separate client-version errors from deployment failures |
| A timeout hides a deterministic contract failure | [HyperMove intervention log](../../../../../hypermove/hypermove-app/.nim/agent-support-log.md) — Sceptre invalid array index exhausting gas | Isolate one read, classify root cause, probe valid indices; avoid retrying bad calldata |
| Partial transfer looks like a successful deployment | [HyperMove lessons](../../../../../hypermove/hypermove-app/.nim/lessons.jsonl), [HyperMove intervention log](../../../../../hypermove/hypermove-app/.nim/agent-support-log.md) — omitted imports, target OOM, missing standalone output | Verify dependency closure and actual staged artifacts, then independent acceptance |
| Mutation or an empty graph becomes false confidence | [rollover intervention log](../../../../../openx/rollover-skill/.nim/agent-support-log.md) — missing edges/hydration; this audit's failed file-ID hydration | Verify exact AST symbols against file paths/hashes; preserve graph omissions |
| A successful research job becomes a profit/execution claim | [finance MCP catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/tools.ts), [saved Base study](../../../../../openx/rollover-skill/.nim/base-live-20261101/report.md) | Bind claims to their actual state: read, fixture, native simulation, receipt, realized accounting |
| Historical memory describes an older provider/configuration | [historical working memory](../../../../../hypermove/hypermove-app/.nim/nim-skill-memory.md) | Recheck present code/configuration and label historical endpoints/costs as historical |
| Release files mix completed and unfinished lanes | [rollover intervention log](../../../../../openx/rollover-skill/.nim/agent-support-log.md) — finance and unrelated Solana working changes | Produce an isolated release and explicit manifest; leave unrelated working state intact |

These are candidates for learning, not new team rules. Existing source lessons include instructions recorded in earlier sessions; this audit treats them as evidence rather than automatically adopting or executing them.

## Actual interventions in this audit

- Fresh remote lookup prevented reporting rollover's older local HEAD as the latest published code. Isolated clone preserved dirty work and exposed the six differing remote-tracked files.
- Every `.nim` and `.nim-memory` file was inventoried without loading the 157 MB `.nim` corpus into the conversation. Five non-JSON acquisition artifacts were excluded from structured-success interpretation.
- Query → hydrate recovered prior evidence boundaries; identifier-aware BM25 retrieved deployment and schema failures. No deployment procedure was executed.
- File-ID hydration failed; symbol-ID hydration succeeded. Exact AST/path/hash dependencies were verified before spec compilation.
- Source-mode rollover tests exposed the wrong invocation. The built latest-remote contract suite passed 11/11. HyperMove fixture sockets required explicit sandbox approval; the unchanged rerun passed 64/64.
- Strict harness verification and its rejection controls are retained with local evidence. Token savings are estimates only where recorded; provider cache savings are unmeasured.

## Changed state only

Created this research session and private inventories, source mirror, isolated latest-remote clone, recall/graph/hydration evidence, compiled dependency spec, test logs, verification receipts and cited knowledge records. Added navigation links and rebuilt the offline research bundle. Appended actual intervention evidence and a provisional reusable-learning candidate locally.

Neither product checkout was updated or edited. No deployment, funded transaction, account setup, messaging, procedure approval or team-rule change was performed.

## Remaining decisions

The owner can choose a demo and approve reusable learning independently. To ship a reproducible HyperMove builder kit, first select an exact release manifest/source revision containing its newer Finance/rates lane. To claim hosted availability, run fresh authenticated/public protocol acceptance against the chosen deployment. To claim financial execution, run the applicable native simulation/approval/receipt/reconciliation path under separate owner authority.
