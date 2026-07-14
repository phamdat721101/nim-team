# nim-skill × Context-Caching (`nim-cache`) — PRD Package (Tue Jul 14 2026)

**Ask**: learn context-caching deeply (Qwen / MiniMax / GLM + the wider landscape) → Gstack-review → produce detailed PRDs + tasks to upgrade **nim-skill** with a context-caching solution that works more effectively and **saves token cost**.

**Grounded in real source**: `/Users/phamdat/pqd/nim-skill/` (v0.1.0) — `runHarnessed()` 5-layer pipeline, Zod-gated `nim.json` config, byte-identical-when-off, `SkillContext` extensible, `TraceRecord` has `tokensIn/tokensOut/costEstimate` hooks. Builds on the Jul 13 v0.2 token-efficiency roadmap (U1 `nim-context`, U3 token-ROI, U4 `nim-memory-lite`).

**nim-skill enforcement of this session**: guard grounded every claim in the actual repo + provider docs (AutoResearch); verify-before-ship = provider caching facts are source-labeled, and the design is honestly scoped to what nim-skill *can* do (it wraps `skill.execute`; it has no provider client — so caching is offered as a `ctx.cache` helper + ROI meter, not a hijack of the model call).

## Files
- [`00-tldr.md`](./00-tldr.md) — 2-min summary + the one design decision.
- [`01-source-and-fit.md`](./01-source-and-fit.md) — real nim-skill architecture + where caching fits (and where it can't).
- [`02-caching-deep-dive.md`](./02-caching-deep-dive.md) — KV-cache mechanics + Qwen/MiniMax/GLM + Anthropic/OpenAI/Gemini/DeepSeek (verified) + the 2 universal levers.
- [`03-gstack-and-design.md`](./03-gstack-and-design.md) — Gstack verdict + locked `nim-cache` design.
- [`04-prd-and-tasks.md`](./04-prd-and-tasks.md) — master PRD + 5 sub-PRDs (C1–C5) + bite-sized tasks + pre-mortem + ship-gate.

## Locked sentence
*"nim-cache is the 'see'-verb caching layer for the harness: one `nim.json` flag makes every harnessed run assemble a cache-optimized prompt — stable content first as a reusable prefix, variable input last — and emit the right cache directive per provider (Anthropic/MiniMax `cache_control`, Qwen explicit flag, Gemini cached-content; implicit-only for OpenAI/GLM/DeepSeek just needs prefix stability), then reads the cache-hit fields back from the response into the trace so the harness can prove tokens + dollars saved and warn when a low hit-rate means the cache writes are subsidizing waste. Provider-agnostic, config-gated, byte-identical when off, and net-token-negative by construction — turning the reliability harness into a 45–80% input-cost cut."*
