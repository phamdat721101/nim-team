# 04 — PRD package + tasks (`nim-cache`, nim-skill v0.3)

**Master flag**: `harness.cache` in `nim.json` (absent/`false` ⇒ null ⇒ v0.1 byte-identical). **Net-new**: ~1,050 LOC + tests. **Sequencing**: C1 → C2 → C3 → C4 → C5. **Sister to** v0.2 U1/U3/U4 (share the monitor + config plumbing).

---

## PRD-C1 — Config, types, schema (the plumbing)
**Goal**: add a `cache` layer to the config vocabulary exactly like the existing 4, so it's Zod-validated and null-when-off.
- Add `CacheConfig` + `ResolvedCache` to `src/harness/types.ts` (fields per `03` §1).
- Add `cacheSchema` (Zod) + `resolveCache()` to `src/config.ts`; extend `harnessSchema` with `cache: z.union([cacheSchema, z.literal(false)]).optional()`; add `cache: ResolvedCache | null` to `ResolvedHarnessConfig`.
- Extend `schema/harness-config.json` with the `cache` block.
- Export `ResolvedCache` from `src/index.ts`.
- **Acceptance**: `resolveConfig({})` → `cache: null`; `resolveConfig({cache:false})` → `null`; a full block resolves defaults; existing `config.test.ts` still green + new cases added.

## PRD-C2 — Cache-aware assembler + `ctx.cache` injection (Lever 1, the core)
**Goal**: the universal prefix-ordering helper, provider-neutral, injected into `ctx` before `execute`.
- `src/cache/assemble.ts` — `assemble(staticBlocks, dynamicBlocks, resolved) → { payload, meta }`: concat static-first/dynamic-last; compute static prefix token estimate (tiktoken-style or char/4 fallback, labeled approximate); gate markers on `minTokens`; delegate shaping to the provider adapter.
- `src/cache/index.ts` — `createCacheHelper(resolved | null, ctx) → { assemble, record }`; when `null`, `assemble` = plain concat + `record` = no-op (byte-identical).
- `src/harness/runtime.ts` — build the helper from `cfg.cache` and inject `ctx.cache` **before** step ③ `execute` (mirrors how `_feedback` is injected); leave control flow otherwise unchanged.
- **Acceptance**: with cache off, `ctx.cache.assemble(a,b)` output equals `[...a, ...b]` concat (no markers); prefix ordering is deterministic; below-min-tokens path returns unmarked + `meta.belowMinTokens=true`.

## PRD-C3 — Provider adapters (Lever 2 where supported)
**Goal**: correct directives + usage parsing per provider; `auto` detection.
- `src/cache/adapters/anthropic.ts` — `shape`: `cache_control:{type:'ephemeral', ttl}` on last static block; `parseUsage`: `cache_creation_input_tokens` / `cache_read_input_tokens`. **Documented: MiniMax uses this adapter (base-url swap only).**
- `src/cache/adapters/qwen.ts` — explicit flag + enforce prefix-first + 1024 floor; `parseUsage`: cached-token field.
- `src/cache/adapters/gemini.ts` — cached-content ref + TTL; `parseUsage`: `cachedContentTokenCount`.
- `src/cache/adapters/openai.ts`, `glm.ts`, `deepseek.ts` — implicit: `shape` = prefix-order + min-token only (no markers); `parseUsage`: `prompt_tokens_details.cached_tokens` / provider field.
- `src/cache/adapters/index.ts` — registry + `pickAdapter(provider|'auto', {baseUrl, model})`; unknown ⇒ generic prefix-only adapter.
- **Acceptance**: fixture test per adapter — given `(static, dynamic)`, `shape()` emits the expected structure; given a sample usage JSON, `parseUsage()` returns `{cached, write, read}` correctly; `auto` resolves the right adapter from a base-url.

## PRD-C4 — Cache-ROI meter (extends monitor / U3)
**Goal**: prove tokens + dollars saved; warn below break-even.
- Extend `TraceRecord` (`src/harness/types.ts`) with `cache?: {...}` (per `03` §4).
- `src/cache/roi.ts` — `computeRoi(usage, priceTable, breakEvenReads) → {tokensSaved, dollarsSaved, hitRate, breakEvenOk}`; small per-provider `priceTable` (base vs cached-read), user-overridable via `nim.json` `cache.prices`.
- `ctx.cache.record(usage)` stashes normalized usage; `runtime.ts` folds it into the success trace's `cache` field at ⑤.
- `src/monitor/dashboard.ts` + `src/cli.ts` — `nim-skill monitor --cache` view (hit-rate, tokens/$ saved, break-even warnings); `summarize()` aggregates `cache` across traces.
- **Acceptance**: given a mock response usage with 9,000 cached + 1,000 write tokens, trace shows correct `tokensSaved`/`dollarsSaved`/`hitRate`; a low-reuse fixture (1 read / 1 write) sets `breakEvenOk=false` and the `--cache` view prints a warning.

## PRD-C5 — Docs, SKILL.md, dogfood, ship-gate
**Goal**: make it discoverable + prove it end-to-end.
- `skills/nim-cache/SKILL.md` — the 5th primitive doc (when-to-use, the 2 levers, the break-even warning, config).
- Update top `SKILL.md` + `README.md`: add `cache` to the pipeline diagram + config; add a "45–80% input-cost cut" line with the honest break-even caveat.
- `tests/e2e/cache-dogfood.test.ts` — assemble a static-doc + dynamic-query, feed a mock provider usage into `record`, assert `runHarnessed` returns a trace with populated `cache` ROI; assert cache-off run is byte-identical.
- `clawhub.toml` / `.anthropic-skills.yaml` — register `nim-cache`.
- Add a `nim.json` example (`examples/nim.cache.json`).
- **Acceptance**: `npm test` + `npm run lint` (tsc) green; dogfood passes both modes.

---

## Bite-sized tasks
- **T-C01** types.ts: add `CacheConfig` + `ResolvedCache` + `TraceRecord.cache`.
- **T-C02** config.ts: `cacheSchema` + `resolveCache()` + wire into `harnessSchema`/`ResolvedHarnessConfig`/`resolveConfig`.
- **T-C03** schema/harness-config.json: add `cache` block; index.ts export `ResolvedCache`.
- **T-C04** config.test.ts: absent/`false`/full-block + defaults cases.
- **T-C05** src/cache/assemble.ts: prefix-order + token-estimate + min-token gate.
- **T-C06** src/cache/index.ts: `createCacheHelper` (+ no-op path).
- **T-C07** runtime.ts: inject `ctx.cache` before execute; fold `record()` usage into success trace.
- **T-C08** assemble.test.ts: off=concat, ordering, below-min path.
- **T-C09** adapters/anthropic.ts (+ MiniMax note) `shape`+`parseUsage`.
- **T-C10** adapters/qwen.ts.
- **T-C11** adapters/gemini.ts.
- **T-C12** adapters/openai.ts + glm.ts + deepseek.ts (implicit).
- **T-C13** adapters/index.ts: registry + `pickAdapter` + `auto`.
- **T-C14** adapters.test.ts: per-adapter `shape`/`parseUsage` fixtures + `auto` detection.
- **T-C15** src/cache/roi.ts: `computeRoi` + default `priceTable` + override.
- **T-C16** roi.test.ts: savings math + break-even flag.
- **T-C17** monitor/dashboard.ts + cli.ts: `--cache` view + `summarize` cache aggregate.
- **T-C18** skills/nim-cache/SKILL.md.
- **T-C19** top SKILL.md + README.md updates (pipeline + config + savings line + caveat).
- **T-C20** tests/e2e/cache-dogfood.test.ts (both modes).
- **T-C21** clawhub.toml + .anthropic-skills.yaml register nim-cache.
- **T-C22** examples/nim.cache.json.
- **T-C23** bump VERSION → 0.3.0; CHANGELOG entry.
- **T-C24** `npm test` + `tsc --noEmit` green; verify byte-identical when `cache:false`.

---

## Pre-mortem (5 Tigers)
- 🐅 **Provider API/field drift** (a provider renames a cache-usage field) → adapters isolate the parse; `parseUsage` returns 0-saved + logs `unknownUsageShape` rather than crashing. Version the price table.
- 🐅 **Assembly breaks a skill's expected message shape** → `assemble` is opt-in (the skill chooses to call it); off-path is plain concat; fixtures per provider.
- 🐅 **ROI over-claims $ saved** → prices are estimates, labeled approximate, user-overridable; never presented as billed truth.
- 🐅 **Explicit cache write subsidizes a low hit-rate** (the real trap) → this is exactly what C4's `breakEvenOk` warning surfaces; default `strategy:'prefix'` (no write premium) until the user opts into `explicit`.
- 🐅 **Adapter maintenance burden across 7 providers** → 3 real shapes only (Anthropic-explicit, Gemini-cached-content, implicit-prefix); MiniMax=Anthropic, OpenAI/GLM/DeepSeek=implicit → ~3 code paths, not 7.

**Paper tigers**: "just use a proxy" (proxies cache responses, not provider KV; and don't compose with the harness trace) · "caching is automatic, no code needed" (true only for implicit providers AND only if the prefix is stable — which nim-cache is what guarantees).
**Elephant**: nim-skill still doesn't make the model call, so a careless skill can ignore `ctx.cache` — mitigated by docs + the ROI view making the "you left savings on the table" gap visible.

## Ship-gate (v0.3.0)
- ✅ `cache:false`/absent ⇒ byte-identical to v0.1 (dogfood asserts).
- ✅ `assemble` produces correct prefix order + provider markers (fixtures pass) + honors min-token floor.
- ✅ ROI fields populate from mock usage; break-even warning fires on a low-reuse fixture.
- ✅ `provider:'auto'` picks the right adapter from base-url; unknown falls back safely.
- ✅ `npm test` + `tsc --noEmit` green; `nim-cache` SKILL.md + README shipped; VERSION 0.3.0.
