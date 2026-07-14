# 01 — Real nim-skill architecture + where caching fits

## Verified from source (`/Users/phamdat/pqd/nim-skill/`, v0.1.0)

- **`runHarnessed(skill, input, ctx)`** (`src/harness/runtime.ts`) runs 5 config-gated steps: `guard.validate` → `guard.checkPolicy` → `errorHandler.run(skill.execute)` → `enforcer.verifyOrHeal` → `monitor.capture`. A disabled layer is a no-op passthrough → a fully-off harness is byte-identical to a bare run (the rollback contract).
- **Config** (`src/config.ts`, `src/harness/types.ts`) — `HarnessConfig { guard, errorHandler, enforcer, monitor }`, each `| false`, Zod-validated, defaults filled by a `resolveX()` per layer; absent/`false` ⇒ `null` ⇒ disabled. There is a clean, repeatable pattern to add a new layer.
- **`SkillContext { agentId, _feedback?, [key]: unknown }`** — extensible. The enforcer already injects `_feedback` on self-heal; the same mechanism lets us inject a **`ctx.cache`** helper.
- **`TraceRecord`** already declares `tokensIn?`, `tokensOut?`, `costEstimate?` — ready-made hooks for cache metrics; extend with a `cache` sub-object.
- **`SkillExecute(input, ctx)`** — the skill owns its model call. **nim-skill has no LLM/provider client** (deps are only `commander` + `zod`).

## The honest consequence (design boundary)
Because nim-skill wraps `skill.execute` and never makes the model call itself, nim-cache **cannot** transparently cache the call. It can do exactly two useful things at the harness boundary:

- ✅ **Give the skill a helper to build a cache-optimized request** (`ctx.cache.assemble(...)`) — correct prefix ordering + provider-correct cache markers + min-token gating.
- ✅ **Read the cache result back into the trace** (`ctx.cache.record(usage)` → `monitor`) — so the harness measures hit-rate, tokens saved, dollars saved, and break-even.

This is the right scope: nim-cache is a **cache-aware assembler + ROI meter**, not a proxy. It composes with the existing layers without changing the runtime's control flow (inject helper before `execute`, parse usage into the success trace).

## Where it sits in the pipeline
- Before ③ `execute`: build `ctx.cache` from `cfg.cache` (or a no-op helper when `cache` is null).
- Inside the skill: `ctx.cache.assemble(static, dynamic)` → payload → skill's own API call → `ctx.cache.record(response.usage)`.
- At ⑤ `monitor.capture`: the recorded cache usage is folded into `TraceRecord.cache`.

## Fit with the v0.2 roadmap (Jul 13)
- **U1 `nim-context` ("see")** — progressive disclosure + per-run token budget. nim-cache is the *provider-side* half of the same "see" verb: make the tokens you must send **cheap** rather than fewer.
- **U3 token-ROI accounting** — nim-cache's ROI meter is the most concrete instance (real provider cache-read prices → real dollars saved).
- **U4 `nim-memory-lite` ("remember")** — a *local* verify-result cache; nim-cache is the *remote* (provider KV) cache. Complementary, not overlapping.
