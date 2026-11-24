# REM tracker site — data model PRD (2026-08-20)

**Size: M** (per `effort-sizing.md` — this is one of five decomposed pieces
of an originally-XL request; see the
[topic roadmap](../README.md#roadmap-decomposed-per-effort-sizingmd---this-topic-was-sized-xl-and-split-into-l-pieces)).
Budget: this session used local reads only (workspace files + HyperMove
source) — no AutoResearch/paid MCP calls.

## Headline takeaways

1. **No new backend is needed for v1.** HyperMove's Dream Cycle already
   exposes every entity this site needs to read, via existing MCP tools in
   [`hypermove-app/src/lib/mcp/tools.ts`](file:///Users/phamdat/hypermove/hypermove-app/src/lib/mcp/tools.ts).
   The site's job is aggregation + presentation + the OpenX bridge, not a new
   pipeline.
2. **The literal term "REM" already exists in HyperMove's own code** —
   `get_wake_context`'s description is "Return the structured Dream Cycle REM
   wake package," and its return shape (`WakeContextResponse`) is close to
   exactly what a "what did I do / what should I learn / what got skillified"
   tracker needs in one call.
3. **Skillify already exists end-to-end.** `get_dream_skills` →
   `get_dream_skill_validation` → `resolve_dream_skill_proposal` covers
   generate → validate (via `nim-skill enforce 'npx vitest run'`) → promote/
   reject. The site does not need to build this; it needs to *surface* it and
   *act on* a `promoted` result.
4. **Two real gaps block a fully-itemized site**, not invented ones — both
   are already documented in HyperMove's own code/retro, not new findings of
   this session: no itemized per-episode read tool, and partly-hardcoded
   confidence/importance scores (see file 02).

## Files

| # | File | Content |
|---|---|---|
| 01 | [data-model-and-api-mapping.md](01-data-model-and-api-mapping.md) | The PRD: entities, source API per entity, OpenX-bridge design |
| 02 | [gaps-and-next-steps.md](02-gaps-and-next-steps.md) | Upstream gaps this data model inherits + what pieces #3/#4/#5 of the topic roadmap should cover next |
| 03 | [working-performance-and-rem-tracker-build-plan.md](03-working-performance-and-rem-tracker-build-plan.md) | Evidence-based operating retrospective plus a P0–P5 next-day unlock sequence and a three-day REM tracker v1 plan |

## Locked sentence

*"HyperMove's Dream Cycle already tracks what an agent did, what it should learn, and skillifies it into validated SOPs — so the REM tracker site OpenX needs is a read-only dashboard over that existing MCP surface plus a bridge that turns a `promoted` skill into an OpenX agent-supplier candidate, not a new backend."*
