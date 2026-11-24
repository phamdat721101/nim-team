# HyperMove — Dream Cycle live-session feedback + 2 PRDs (submit_episode_log validation gap + pruning-never-promotes bug)

**Date:** 2026-07-26 (Sunday)
**Trigger:** User asked to continue Dream Cycle work for a `hypermove-mcp` agent against
the live LLM Service endpoint documented at
[`hypermove.xyz/docs/llm-service`](https://www.hypermove.xyz/docs/llm-service). No prior
Dream Cycle memory existed for this agent (`memories_count: 0`, config `null`) — this was a
fresh-start session, not a continuation of earlier work.

## What this session actually is

A **live production test** of the 5 exposed Dream Cycle MCP tools
(`submit_episode_log`, `start_dream`, `get_dream_config`, `get_dream_stats`, `query_dream`)
against `hypermove.duckdns.org`, run end-to-end against real (not fabricated) episode data
generated from the session's own debugging work. Two real bugs were found and isolated
through direct binary-search testing against the live service; one structural gap
(pruning never promotes anything, across 6 consecutive runs) was found and could not be
root-caused from the client side — documented as an open finding, not a guess.

**Nothing here is a code change to HyperMove's own repo.** This package is feedback +
PRDs for HyperMove's own maintainers to act on; the client-side workaround (a `hm-fetch`
CLI wrapper for JSON-endpoint calls) was built locally and is out of scope for this
package — it's a personal tooling fix, not a HyperMove product issue.

## Doc map

| # | File | What it covers |
|---|------|-----------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary of the 3 findings and their severity |
| 01 | [`01-live-session-findings.md`](./01-live-session-findings.md) | Full reproduction steps + evidence for each of the 3 findings, as actually observed against the live service |
| 02 | [`02-prd-outcome-enum-validation-message.md`](./02-prd-outcome-enum-validation-message.md) | PRD — small, low-risk fix: make the `outcome` enum's valid values discoverable before submission (schema-level, not just error-message-level) |
| 03 | [`03-prd-dream-cycle-pruning-observability.md`](./03-prd-dream-cycle-pruning-observability.md) | PRD — the real ask: expose *some* client-visible signal for why extraction output never survives pruning, so integrators aren't debugging blind |

**Recommended reading order:** `00` for the executive summary, then `01` for evidence, then
`02`/`03` only if implementing.

## Headline takeaways

1. **`submit_episode_log`'s `outcome` field silently rejects `"partial"`** — only
   `success`/`failure`/`timeout` are valid, and this is discoverable only by reading the
   rejection reason string after a failed submission. Deterministic, always-reproduces,
   low severity — the fix is either a documented enum in the tool schema or a friendlier
   error, not a behavior change.
2. **A `-32602 "expected array"` schema-level rejection on `submit_episode_log` was
   observed twice on an identical-content payload, then never reproduced again across 6
   subsequent identical or near-identical calls** — including a byte-for-byte retry of the
   exact failing payload, which succeeded. This looks transient (client-side JSON encoding
   hiccup, or a flaky validation-layer race), not a deterministic schema bug — flagged as
   inconclusive, not fixed, since it could not be reproduced on demand.
3. **The real finding: Dream Cycle's `start_dream` never once promoted a memory past
   pruning, across 6 consecutive runs, with real episode data, varying batch size (1, 1,
   2, 5 episodes) and preset (`frugal`, `balanced`)** — extraction genuinely ran each time
   (proportionally scaling token spend and cost, from `$0.000033`/32 tokens up to
   `$0.000104`/114 tokens), but `memories_count` stayed `0` every time and `query_dream`
   (even at `min_confidence: 0`) never returned anything. No tool in the exposed MCP
   surface shows what extraction produced before pruning discarded it, or what threshold
   pruning enforces — so this could not be root-caused from the client side alone.
4. **This is the load-bearing finding of the session.** If real, it means Dream Cycle is
   currently unusable end-to-end for any integrator running it exactly as documented — the
   pipeline reports `status: "completed"` with zero errors on every run, which makes the
   failure invisible unless someone specifically checks `memories_count` after every run,
   as this session did.

## Cross-references

- **HyperMove** — [`../README.md`](../README.md) — parent topic; this session composes with
  the architecture reference at `~/.kiro/steering/hypermove-mcp-xrpl.md` (MCP gateway
  patterns) though Dream Cycle itself is a distinct product surface from the MCP gateway
  sessions indexed there.
- **Local lesson entry** — `~/.kiro/steering/lessons-learned.md`, `hypermove-app` section,
  documents the client-side `hm-fetch` tool + the `outcome` enum + the pruning finding for
  future sessions to avoid re-discovering the same ground. That entry is personal-workspace
  scoped; this package is the HyperMove-facing version of the same findings, written for
  handoff rather than personal reuse.

## How this session was produced

```
live MCP tool calls against hypermove.duckdns.org (submit_episode_log / start_dream /
get_dream_stats / query_dream / get_dream_config)
  → direct binary-search isolation of 2 validation-layer anomalies
  → 6-run stress test varying batch size + preset to isolate the pruning behavior
  → this feedback + PRD package
```
