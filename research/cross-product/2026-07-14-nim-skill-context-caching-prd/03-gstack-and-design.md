# 03 — Gstack review + locked design

## Gstack verdict (Garry Tan lens on the caching upgrade)
- ⚡ **F2 · Convergence — 3/3.** Every major provider shipped caching in ~18 months (Anthropic, OpenAI, Gemini, DeepSeek, Qwen, MiniMax, GLM). Long-context agentic workloads + cost-as-#1-blocker converge exactly here.
- 🧩 **F3 · Only-X — 3/3.** The only *reliability-harness-native, provider-agnostic* cache-aware assembler + ROI meter. Proxies (LiteLLM) cache responses; nim-cache structures the prompt for provider KV-cache hits AND proves savings in the same trace the enforcer/monitor already write.
- 🏗️ **F9 · Structural forcing — 3/3.** 45–80% cost cut is too large to ignore; the break-even trap forces disciplined prefix structure — a harness that enforces it is load-bearing.
- 🪝 **F10 · Convenience moat — 3/3.** One `nim.json` flag; `ctx.cache.assemble()` does the provider-correct thing; degrades to a passthrough. GLM-style zero-config UX, across 7 providers.
- 🔗 **F11 · Composability — 3/3.** Composes with guard/error-handler/enforcer/monitor + v0.2 U1/U3/U4; every layer deterministic + net-token-negative.
- 🛡️ **F12 · Contrarian-defensible — 3/3.** Reframes the harness from "a tax" to "cuts your bill 45–80%"; the multi-provider adapter set + ROI integration is ~6–12 months to replicate.
- 🌱 **F15 · Anti-establishment/OSS — 3/3.** MIT, local-first, zero-network default (cache metrics come from the response the skill already receives).
- 💵 **F1 · Cash flow — 2/3 (was 1/3).** Still MIT/free, but now carries a **measurable dollar-saved line** — the strongest "reliability that pays for itself" evidence nim-skill has.
- 📉 Weak/climbing: **F4 leader-in-space 2/3** (pre-adoption), **F14 rebalancing 2/3**.

**Read**: strongest-scoring nim-skill upgrade to date on the token-efficiency axis; it directly lifts F1 (the honest weak frame) by making savings measurable.

---

## Locked design — `nim-cache` (5th layer, config-gated)

### 1) Config (`nim.json` → `harness.cache`) — follows the exact `resolveX` pattern
- `enabled` (bool; absent/`false` ⇒ null ⇒ byte-identical passthrough)
- `provider`: `'auto' | 'anthropic' | 'minimax' | 'qwen' | 'openai' | 'glm' | 'gemini' | 'deepseek'` (default `'auto'` — detect from base-url/model)
- `strategy`: `'prefix' | 'explicit'` (default `'prefix'` = Lever 1 only, safe everywhere; `'explicit'` adds Lever 2 where supported)
- `ttl`: `'5m' | '1h'` (explicit providers only; default `'5m'`)
- `minTokens`: number (default per-provider: Qwen/OpenAI 1024, GLM 512, else 1024)
- `roi`: bool (default true — measure + warn on break-even)
- `breakEvenReads`: number (default 2 — warn if reads/write below this)

### 2) `ctx.cache` helper (injected before `execute`, no-op when disabled)
- `assemble(staticBlocks, dynamicBlocks) → { messages | contents, meta }` — orders static-first/dynamic-last; applies provider markers if `strategy:'explicit'`; **skips markers when static prefix < minTokens** (returns unmarked, logs `belowMinTokens`).
- `record(usage) → void` — accepts the provider's usage object; the adapter's `parseUsage` normalizes cache-hit fields; folds into the trace at `monitor.capture`.
- Disabled helper: `assemble` = plain concat (static+dynamic), `record` = no-op ⇒ identical to today.

### 3) Provider adapters (`src/cache/adapters/*.ts`) — each exports `shape()` + `parseUsage()`
- `anthropic` — `cache_control:{type:'ephemeral', ttl}` on last static block; `parseUsage`: `cache_creation_input_tokens` (write) + `cache_read_input_tokens` (read). **MiniMax reuses this adapter** (base-url only).
- `qwen` — explicit cache flag + enforce prefix-first + 1024 floor; `parseUsage`: cached-token field.
- `gemini` — cached-content resource ref + TTL; `parseUsage`: `cachedContentTokenCount`.
- `openai` / `glm` / `deepseek` — **implicit**: `shape()` only guarantees prefix order + min-token floor (no markers); `parseUsage`: `prompt_tokens_details.cached_tokens` (OpenAI-shape) / provider field.
- `auto` — pick adapter from base-url/model; unknown ⇒ fall back to `prefix`-only + generic `cached_tokens` parse.

### 4) Trace extension (`TraceRecord.cache`)
- `{ provider, strategy, cachedTokens, writeTokens, readTokens, tokensSaved, dollarsSaved, hitRate, breakEvenOk }`
- Monitor computes `tokensSaved`/`dollarsSaved` from a small per-provider price table (base vs cached-read rate; user-overridable in `nim.json`), and sets `breakEvenOk=false` (→ warn) when `readTokens/writeTokens < breakEvenReads`.
- New view: `nim-skill monitor --cache` (hit-rate, tokens/dollars saved, break-even warnings).

### Design rules preserved
- Config-gated + byte-identical when off (rollback contract).
- Deterministic (~0 model tokens): assembly is string ordering; ROI is arithmetic on returned usage — **net-token-negative by construction**.
- Zero-network default: metrics come from the response the skill already got; no extra call.
