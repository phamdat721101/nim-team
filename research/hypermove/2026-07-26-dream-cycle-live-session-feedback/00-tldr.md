# TL;DR — Dream Cycle live-session feedback

**Agent tested:** `hypermove-mcp` (fresh, zero prior memory)
**Endpoint:** `hypermove.duckdns.org` / LLM Service per
[`hypermove.xyz/docs/llm-service`](https://www.hypermove.xyz/docs/llm-service) (health
check confirmed `{"ok":true,"provider":"bedrock"}`, HTTP 200 — service itself is up and
correctly configured)
**Runs executed:** 6 consecutive `start_dream` calls, varying preset (`frugal`×4,
`balanced`×2) and episode batch size (0, 1, 1, 1, 5 new episodes per run)
**Episodes submitted:** 6 genuine, distinct episode logs describing real steps taken
during this session (not synthetic/placeholder content by the final batch — see
`01-live-session-findings.md` for the exact payloads)

## 3 findings, ranked by severity

| # | Finding | Severity | Reproducible? | Fix scope |
|---|---|---|---|---|
| 1 | `outcome` enum silently rejects `"partial"` | Low | Yes, always | Schema/docs (PRD 02) |
| 2 | `-32602 expected array` on one specific payload, twice, then never again | Unknown | No — could not reproduce on retry | Not filed as a PRD — flagged as inconclusive in `01` |
| 3 | Extraction runs (real cost, real tokens) but `memories_count` stays `0` on every single run | **High** | Yes, 6/6 runs | Observability gap (PRD 03) — root cause needs server-side access this session didn't have |

## Why finding 3 matters most

Every run reports `status: "completed"` with **zero errors**. `budget_used_usd` and
`per_stage_tokens.extraction` scale proportionally with the amount of real episode data
submitted (see the table in `01`), which proves extraction is doing genuine work on real
content — this isn't a case of episodes being silently dropped before they reach the
pipeline. But `consolidation` → `pruning` never once promoted anything to a durable
memory, and `query_dream` at `min_confidence: 0` (which should return anything at all,
however low-confidence) returned `memories: []` every single time.

**The failure is invisible by design of the current API surface.** A caller following
the documented happy path — `submit_episode_log` → `start_dream` → later, `query_dream`
— gets a clean `"completed"` status and has no reason to suspect anything is wrong unless
they specifically check `memories_count` after every run and notice it never moves.

## What was ruled out (so the PRD doesn't waste time re-testing these)

- **Not a payload/schema issue** — episodes ingest cleanly (`ingested_count` matching
  submitted count, `rejected: []`) in the final, correctly-shaped submissions.
- **Not a preset issue** — `frugal` and `balanced` produced identical zero-promotion
  outcomes. (`thorough` was not tested — see Open follow-up in `01`.)
- **Not obviously a volume issue** — 1, 2, and 5-episode batches all extracted-but-never-
  promoted, with token spend scaling up proportionally each time (32 → 88 → 114 tokens),
  which argues against "just needs more episodes to cluster" as the sole explanation,
  since a bigger batch should make clustering *easier*, not equally unsuccessful.

## What this session could not determine

Whether the root cause is (a) a pruning-confidence threshold genuinely tuned above what
6 real, related episodes from one narrow session can produce, or (b) a live bug at the
consolidation→pruning boundary in the hosted deployment. No tool in the exposed 5-tool
MCP surface exposes pre-pruning extraction output or the pruning threshold itself — this
needs either server-side log access or a new client-facing introspection primitive
(PRD 03 proposes the latter).
