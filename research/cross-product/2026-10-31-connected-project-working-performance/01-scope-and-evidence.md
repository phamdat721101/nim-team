# Scope and evidence quality

## Boundary and acquisition

The audit searched these visible local home-directory project groups: `biz-team`, `8uild`, `hanoi-365`, `hypermove`, `libms`, `liventy`, `openx`, `out-source`, `overguild`, `payment`, `pqd`, and `ripple`. A location qualifies when it contains `.nim/`, `.nim-memory/` or `nim.json`. This yields 56 locations under 11 independent parent roots; groups with no nim artifacts do not appear below.

This defines “connected projects” as locally discoverable projects in those groups. Remote-only projects, service-side histories, hidden host-managed worktrees outside these groups, and unavailable external volumes are outside the verified boundary. No connector advertised a nim project-registry tool. The inventory is therefore complete for the stated boundary, not a claim of universal account discovery.

Read every regular file under the discovered `.nim/` and `.nim-memory/` trees, plus 31 filename-matched working histories outside those trees. Do not follow symlinks. Exclude dependency, build, host-configuration and VCS directories during discovery. Existing `.env` files and credential stores are not input sources. Two non-text artifacts receive hashes and metadata; they were not executed or unpacked. The baseline includes generated caches and copied evidence because the request includes every `.nim/` file.

[Source manifest](./evidence/source-manifest.json) records hashes, paths, byte counts and timestamps. [File analysis](./evidence/file-analysis.json) classifies every file and counts broad content signals; signal counts are navigation aids, never incident counts. Machine parsing covers the complete inventory; human-readable interpretation concentrates on trace records, lesson records, support logs, working histories and hydrated memory. It does not imply a semantic manual review of every script or cached token.

## Retrieval and validation

1. Read requested nim primitives and run the working-rule checklist before changes.
2. Query committed memory, then hydrate bounded hits. Validate four populated stores using `KnowledgeStore.snapshot()` before accepting current-state counts.
3. Use identifier-aware `tokenizeIdentifier` plus BM25 across `.nim/agent-support-log.md` and `.nim/lessons.jsonl` in all locations where present: 90 query packets across 30 locations. Each packet returns at most two bounded excerpts. Legacy CLI recall also ran; it is not substituted for the explicit identifier-aware pass.
4. AS-SCP overview used a full-sentence intent. Markdown file candidates returned no dependency edges and cannot hydrate as symbols in this installed implementation. Verify the actual Markdown source directly. Then traverse `IMPLEMENTS` from a real code file and hydrate two returned symbol IDs successfully. [Evidence](./evidence/as-scp-verification.json).
5. Compile `SPEC-2026-100031` for the proposed instrumentation with three dependencies independently extracted from their real source files: `runHarnessed`, `createKnowledgeHelper`, `tokenizeIdentifier`. Their file hashes are retained. Symbol existence verification is not a full executable integration test, and the proposal has not been implemented in other projects.
6. Preserve the initial inventory as the historical baseline. Current audit-generated traces, indexes, logs and memory transactions are excluded from historical denominators.

## Attribution and reliability

- Trace deduplication uses global `traceId`, retaining the first encountered location. The same 25 trace IDs appear in `bd-team/scripts` and `openx-rollover/scripts`; the table attributes them to the first location. This is evidence copying, not 25 extra independent runs.
- Legacy lesson deduplication uses global `id`, falling back to line hash when absent. Distinct IDs can describe the same problem; do not equate 933 IDs with 933 unique bugs.
- Support logs use date-prefixed Markdown rows/headings. Counts are approximate format-recognized entries, and copied logs can inflate them. They are never a task denominator.
- Historical transaction-file counts in `project-metrics.json` include revisions. Current memory counts come exclusively from validated snapshots.
- Malformed legacy lesson lines 247 and 278 remain visible in [read-errors](./evidence/read-errors.json); no historical file was repaired or silently discarded. The all-file JSON shape scan also found a non-JSON artifact named `hypermove-app/.nim/vps-candidate-final-health.json`; it is retained as an invalid health-evidence artifact in `file-analysis.json`, not accepted as a successful health response.
- No external claim in old logs was reverified against the live internet or chain. This is a local operating-performance audit.

## Every discovered location

| Location under `/Users/phamdat` | Files | Support entries | Distinct traces attributed | Distinct lessons attributed |
|---|---:|---:|---:|---:|
| `biz-team/bd-team` | 2263 | 697 | 272 | 365 |
| `biz-team/bd-team/research` | 6 | 0 | 0 | 0 |
| `biz-team/bd-team/research/xrpl/2026-10-15-daily` | 1 | 0 | 0 | 0 |
| `biz-team/bd-team/contracts` | 1 | 0 | 0 | 0 |
| `biz-team/bd-team/openx-flashloan` | 12 | 0 | 0 | 0 |
| `biz-team/bd-team/openx-flashloan/2026-10-05-automated-dex-bridge-prd` | 3 | 0 | 0 | 0 |
| `biz-team/bd-team/openx-flashloan/round48-robinhood-level2-scan` | 5 | 0 | 0 | 0 |
| `biz-team/bd-team/scripts` | 15 | 30 | 25 | 2 |
| `hypermove/hypermove-app` | 498 | 133 | 480 | 26 |
| `liventy/claude.workspace.engineer` | 225 | 341 | 0 | 179 |
| `liventy/claude.workspace.engineer/licus-admin-frontend-LIII-11761-brand` | 3 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-LIII-11529` | 4 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-slack-bot` | 1 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-accounting-service-2-LIII-10273-cve` | 3 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-webapp` | 14 | 20 | 0 | 11 |
| `liventy/claude.workspace.engineer/liventy-utilities` | 19 | 19 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-webapp-LIII-9249-flyway` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-LIII-12215` | 2 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-banking-service` | 24 | 39 | 0 | 19 |
| `liventy/claude.workspace.engineer/licus-admin-backend` | 21 | 58 | 0 | 33 |
| `liventy/claude.workspace.engineer/licus-webapp-LIII-11335-nosend` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-edicom-status` | 2 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-accountingservice` | 6 | 1 | 0 | 1 |
| `liventy/claude.workspace.engineer/liventy-utilities-LIII-12122` | 3 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-cms-backend-LIII-12005` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-cms-service` | 12 | 11 | 0 | 5 |
| `liventy/claude.workspace.engineer/liventy-genai-service` | 5 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-idp` | 4 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-admin-backend-LIII-11918` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-admin-frontend-LIII-11920` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-admin-backend-LIII-11808` | 3 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-cms-service-audit` | 2 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-bankfileimporter` | 8 | 3 | 0 | 1 |
| `liventy/claude.workspace.engineer/licus-admin-frontend-LIII-11885` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-stg-secret` | 22 | 18 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-edicom-e2e` | 3 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-LIII-11792` | 2 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/tools-accounting-service-2-LIII-10273` | 4 | 1 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-admin-backend-LIII-11761` | 3 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-admin-frontend` | 16 | 8 | 0 | 4 |
| `liventy/claude.workspace.engineer/licus-admin-backend-LIII-11629-tc` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/liventy-utilities-LIII-11537` | 3 | 2 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-webapp-einv-picker` | 1 | 0 | 0 | 0 |
| `liventy/claude.workspace.engineer/licus-partner-portal-backend` | 2 | 0 | 0 | 0 |
| `openx/rollover-skill` | 748 | 195 | 33 | 56 |
| `openx/fhe-ai-context` | 27 | 0 | 0 | 0 |
| `openx/openx-rollover` | 55 | 49 | 2 | 16 |
| `openx/openx-rollover/scripts` | 18 | 30 | 0 | 0 |
| `openx/openx-portal` | 37 | 270 | 25 | 202 |
| `openx/openx-portal/portal` | 1 | 0 | 2 | 0 |
| `openx/openx-portal/agent` | 1 | 0 | 3 | 0 |
| `openx/openx-portal/gateway` | 4 | 10 | 5 | 4 |
| `out-source/a-plus` | 7 | 10 | 0 | 6 |
| `overguild/overguild_page` | 3 | 2 | 0 | 2 |
| `payment/payment-skill` | 40 | 4 | 1 | 0 |
| `pqd/nim-skill` | 163 | 63 | 0 | 1 |

## Frozen baseline and reproduction

The [discovery list](./evidence/discovered-locations.json), source hashes and per-location metrics define the original baseline. The local Codex adapter is `.nim/performance-audit-host.mjs`; it uses the installed library through an explicit absolute import, read-only snapshots for other projects, and local writes in this research workspace. No provider usage is synthesized. Re-running against mutable logs produces a new observation; it cannot reproduce historical bytes that have changed.

Of 495,458,145 total bytes, 459,375,560 bytes (92.7%) are files named `search_index.json`. These are derived indexes rather than independent working evidence. They were inventoried and content-scanned but excluded from incident and outcome denominators.

## Per-file analysis coverage

| File role | Count |
|---|---:|
| Notes or history | 630 |
| Structured telemetry or evidence | 1,017 |
| Executable artifacts, read but not executed | 250 |
| Derived search caches | 229 |
| Knowledge derived views | 175 |
| Knowledge proposals | 304 |
| Knowledge transaction files | 1,725 |
| Binary artifacts, metadata and hashes only | 2 |

Total: 4,332 files. File-role labels are heuristic; transaction-file counts are not knowledge-record counts.
