# 00 — TL;DR

## The problem
Every harnessed run re-sends the same static context (harness scaffold + skill instructions + injected docs/system prompt). The LLM re-computes the KV-cache for that static text on every call — **wasted compute the caller pays for**. Every major provider now sells a fix (prompt/context caching) but each has a different API, and used wrong you *lose* money (cache-write surcharges subsidize a low hit-rate).

## The upgrade: `nim-cache` — the "see"-verb caching layer
A new config-gated layer in `runHarnessed()` that does three things:

- 🧩 **Cache-aware prompt assembly** — `ctx.cache.assemble(staticBlocks, dynamicBlocks)` orders the **stable content first** (reusable prefix) and the **variable input last**. This is the one move that helps *every* provider (implicit + explicit) because they all cache from the prefix.
- ⚙️ **Provider-correct cache directives** — emit `cache_control` for Anthropic/MiniMax, the explicit flag for Qwen, a cached-content ref for Gemini; for implicit-only providers (OpenAI/GLM/DeepSeek) just guarantee prefix stability + the min-token floor. `provider: 'auto'` detects from base-url/model.
- 📊 **Cache-ROI accounting** — parse the cache-hit fields the provider returns (`cache_read_input_tokens`, `cached_tokens`, …) into the `TraceRecord`, compute **tokens + dollars saved + hit-rate**, and **warn when reads-per-write < ~2** (below break-even you're paying the write premium for nothing).

## The one design decision (honest scoping)
nim-skill **wraps** `skill.execute`; it has **no provider client of its own**. So nim-cache does **not** silently rewrite your model call. It gives the skill a `ctx.cache` helper to *build* the cache-optimized payload and a monitor hook to *measure* the result. The skill still makes its own API call — nim-cache makes that call cheap and proves it.

## Why it matters
- 💸 **45–80% input-cost reduction** on long-horizon agentic tasks (arxiv 2601.06007); 89–90% on high-hit-rate static prefixes (measured, multiple sources).
- 🔁 **Net-token-negative by construction** — the cache check is deterministic (~0 model tokens) and prevents an expensive re-prefill. Same design rule as the rest of the harness.
- 🧠 Turns nim-skill's weakest Gstack frame (F1 = "it's free, earns nothing") into a **measurable dollar line**: *"the harness cut this pipeline's bill 72% this month."*

## Scope
5 sub-PRDs (C1 config → C2 assembler → C3 provider adapters → C4 ROI meter → C5 docs+dogfood), ~1,050 LOC net-new + tests, behind `harness.cache` (absent/`false` ⇒ v0.1 byte-identical). Ships as nim-skill v0.3 alongside the v0.2 `nim-context`/`nim-memory-lite` work.
