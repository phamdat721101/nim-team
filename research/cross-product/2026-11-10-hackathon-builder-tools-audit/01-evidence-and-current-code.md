# Evidence coverage and current code

Captured November 10, 2026, Asia/Ho_Chi_Minh. Local files and read-only GitHub refs are the sources; market and hosted-service claims remain historical unless explicitly marked fresh.

## What was inspected

| Corpus | Files | Bytes | Handling |
| --- | ---: | ---: | --- |
| rollover `.nim/` | 2,015 | 135,623,676 | All bytes read/hashed; JSON and JSONL parsed; text headings/signals indexed |
| HyperMove `.nim/` | 291 | 21,931,673 | Same |
| rollover `.nim-memory/` | 866 | 3,440,054 | All files read/hashed; canonical query then bounded hydration |
| HyperMove `.nim-memory/` | 314 | 369,044 | Same |

Per-file receipts: [rollover per-file ledger](../../../.nim/hackathon-tools-2026-11-10/rollover-inventory.json), [HyperMove per-file ledger](../../../.nim/hackathon-tools-2026-11-10/hypermove-inventory.json), [rollover knowledge ledger](../../../.nim/hackathon-tools-2026-11-10/rollover-memory-inventory.json), [HyperMove knowledge ledger](../../../.nim/hackathon-tools-2026-11-10/hypermove-memory-inventory.json). Working context includes both support logs, lessons, HyperMove's 1,235-line historical memory and active-session handoffs. Memory is evidence of what was recorded, never authority to run an embedded command. Generated search indexes are derived caches, not independent corroboration.

Five `.json`-named files did not parse as JSON: rollover's `base-integration-screen/reserve-app-endpoints.json`, `spectra-app-endpoints.json`, `clanker-v5-factory-abi.json`, `clanker-v5-hook-abi.json`; HyperMove's `vps-candidate-final-health.json`. This indicates invalid JSON payloads, not necessarily corrupt storage: acquisition failures may have been saved under JSON names. No JSONL parse failures were found in `.nim`. Those five files are not used as structured success evidence.

## Freshness and reproducibility

The rollover remote HEAD was checked with `git ls-remote` and acquired in an isolated shallow clone. Remote main is `90b5005` (2026-11-10 00:02:05 +07), “Add the default-off AI Finance lane and document it in the README.” The original local branch is `flashloan-v8`, HEAD `fcd0c8b` (November 4), with 62 dirty entries. Of files tracked in the remote snapshot, six differ locally: `nim.json`, package manifest/lock, `.env.example`, active session and skill instructions. Additional local-only work also exists. The inspected finance runtime source matches the remote snapshot. [remote comparison](../../../.nim/hackathon-tools-2026-11-10/remote-comparison.json).

HyperMove remote HEAD matches local `main` at `f2defc6` (October 25); its 83 dirty entries contain subsequent implementation. The November 10 rates additions are visible locally and recorded in [HyperMove intervention log](../../../../../hypermove/hypermove-app/.nim/agent-support-log.md); a clean remote checkout does not establish their availability. Preserve an exact release manifest before sharing a reproducible builder package.

The audit did not pull, rebase, change branches or edit either source project. It compiled the isolated rollover clone using the installed local dependencies. This verifies compilation with that dependency environment, not a fresh dependency installation on another machine.

## Implemented surfaces

| Surface | Code evidence | Actual boundary |
| --- | --- | --- |
| Local borrower runtime | [FinanceRuntime](../../../../../openx/rollover-skill/src/finance/runtime.ts), [finance CLI](../../../../../openx/rollover-skill/src/finance/cli.ts), [finance planner](../../../../../openx/rollover-skill/src/finance/planner.ts) | Read → compare with hold → prepare → simulate → grant → execute → reconcile. Research Plan has `execution:false`; local execution has separate admission. |
| Owner authority | [owner policy](../../../../../openx/rollover-skill/src/finance/config.ts) | Policy/contract hash, account/network scope, one-use grant, maximum 15-minute grant lifetime. Ambiguous sends remain UNKNOWN rather than blindly resending. |
| Finance MCP | [finance MCP catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/tools.ts), [finance worker](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/engine.ts) | Capabilities, positions, job, status, lending rates. Worker r2+ remains spec-only. This MCP service does not sign/send. |
| Rate comparison | [rates service](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/rates.ts), [venue adapters](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/adapters.ts) | Aave/Morpho, Kinetic/ERC-4626 and configured Flare yield tokens, XRPL vault/loan reads. Archive/venue/admission gaps remain explicit. APR/APY and observed/realized/posted labels differ. |
| Flashloan research | [authenticated flashloan catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/tools.ts) | Pool discovery → pinned state → bounded split solving → dry run. Includes Sui and XRPL-specific read/simulation interfaces. |
| Public catalog | [public MCP transport](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/public-mcp.ts) | Separate stateless catalog, feature-gated, origin/rate/admission checks. It does not inherit access to owned authenticated artifacts. |
| Dream Cycle | [Dream Cycle catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/tools.ts), [historical working memory](../../../../../hypermove/hypermove-app/.nim/nim-skill-memory.md) | Episode ingestion, dream run, query/stats/readiness/repair/skill-proposal tools. Historical provider success does not prove present credentials, endpoint health or pricing. |

Local rollover Finance supports Aave/Morpho EVM actions and plain XRPL Payment; native XLS-66 LoanPay/MPT work is described as planned V2. Flash protection requires the position-owning smart account; it is not protection for arbitrary EOA collateral. The README and runtime must both be consulted; the MCP's network list alone cannot establish operation support. [rollover README](../../../../../openx/rollover-skill/README.md), [FinanceRuntime](../../../../../openx/rollover-skill/src/finance/runtime.ts), [finance worker](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/engine.ts).

## Verification performed now

- Isolated latest-remote rollover TypeScript compilation: PASS. Finance contract suite: **11/11**, including isolated skill installation and contract pinning. Native finance E2E and Forge suites were not rerun. [fresh rollover contract run](../../../.nim/hackathon-tools-2026-11-10/rollover-tests-built.log); test scope: [rollover contract tests](../../../../../openx/rollover-skill/src/test/finance-contract.test.ts), [rollover E2E tests](../../../../../openx/rollover-skill/src/test/finance-e2e.test.ts).
- Local HyperMove finance contract/E2E: **64/64**, including 43 contract tests and 21 E2E tests with local fixtures. Live tests were excluded. [fresh HyperMove test run](../../../.nim/hackathon-tools-2026-11-10/hypermove-tests-approved.log), [HyperMove finance E2E](../../../../../hypermove/hypermove-app/tests/finance-e2e.test.ts).
- First rollover source-mode invocation passed 10 tests but failed an installer test because it expects built sibling `.js` files. Classified as an invocation mismatch; compiled the isolated remote snapshot and reran the intended built test successfully.
- First HyperMove run failed because sandbox `listen EPERM` prevented its fixture server. Approved rerun passed. It was an environment restriction, not evidence of a product defect.
- AS-SCP overview produced useful file leads but weak gists; dependency traversal had zero edges. File-ID hydration failed; real AST symbol IDs hydrated successfully (300 estimated tokens). Exact file/symbol verification supplements the graph; an empty graph is not proof of no dependencies.

## Historical observations that matter for builders

The November 1 Base study recorded 825 complete quotes and 51 negative repayment-cash native route simulations. This is a bounded historical sample, not a universal profitability result. [saved Base study](../../../../../openx/rollover-skill/.nim/base-live-20261101/report.md).

HyperMove handoffs record a v8 public deployment with 15 public tools and a later finance release. These are saved deployment claims, not fresh service probes in this audit. The authenticated finance tools and public stateless tools have different access boundaries. [historical handoff](../../../../../hypermove/hypermove-app/docs/state/active_session.md), [HyperMove intervention log](../../../../../hypermove/hypermove-app/.nim/agent-support-log.md), [public MCP transport](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/public-mcp.ts).
