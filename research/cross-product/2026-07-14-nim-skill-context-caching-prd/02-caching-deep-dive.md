# 02 — Context-caching deep dive

## 🧠 What it actually is (KV-cache / prompt caching)
- An LLM converts prompt text into a **KV-cache** (per-token key/value attention state) during the "prefill" step, held in GPU memory.
- Re-sending the same static text (system prompt, API-doc PDF, few-shot examples) forces the model to **re-prefill identical tokens** — pure waste.
- **Prompt caching** stores the KV state for a **prefix** and reuses it on the next request whose prefix matches — you skip prefill and pay a steep discount on those tokens.
- Universal rule: **caching is prefix-based.** Whatever is stable must sit at the **front** of the prompt; the variable part goes **last**. (arxiv 2601.06007: 45–80% cost cut + 13–31% faster TTFT on long-horizon agentic tasks.)

## 📦 The three from the brief (distilled)
- **Qwen (Model Studio) — hybrid, granular control.** Implicit (auto, cannot disable, hit = 20% of input price, not guaranteed) + Explicit (manual flag, ephemeral **5-min** cache, **write = 125%**, **hit = 10%**). Min **1,024 tokens**; strict **backward prefix matching** → cached content must be at the very start. Best for high-concurrency bots wanting a hard cost floor.
- **MiniMax (M3, 1M context) — Anthropic drop-in.** No proprietary schema: natively supports Anthropic's **explicit `cache_control`** protocol. Point the official Anthropic SDK at MiniMax's base-url + key and existing Claude caching logic works unchanged. Best for teams already optimized on Claude prompt caching.
- **GLM (Z.ai, GLM-5.2 1M) — frictionless zero-config.** Strictly implicit, **automatic cache recognition** — no markers, no TTL, no flags. **Flat 50% discount**, triggers at only **512 tokens**. "IndexShare" shares a lightweight indexer across attention layers to keep 1M-context implicit caching responsive. Best for teams who want lower bills with zero caching logic.

## 🔎 The wider landscape (AutoResearch-verified — source-labeled)
- **Anthropic** — explicit `cache_control: {type:'ephemeral'}`; **cache write 1.25× base (5-min TTL) / 2× (1-hour TTL)**, **cache read 0.1× (90% off)**. Break-even ≈ **1.4 reads**, practical floor **2 reads/write** ([tianpan](https://tianpan.co/blog/2026-04-17-prompt-cache-break-even-math); [startdebugging](https://startdebugging.net/2026/06/prompt-caching-on-claude-sonnet-4-6-vs-claude-opus-4-7-when-it-pays-off/); s-anand: 10k-token prompt read 100× → **89% savings**). *(This is exactly MiniMax's protocol.)*
- **OpenAI** — **automatic** prompt caching, **≥1,024 tokens**, no config/no extra fee; cached input billed ~**10% of base (up to 90% off)** on current models ([openai.com](https://openai.com/index/api-prompt-caching); [techearl](https://techearl.com/how-to-cut-llm-api-costs-with-prompt-caching)). *(Behaves like GLM — implicit — but with a 1,024 floor.)*
- **Gemini (2.5 family)** — **explicit** context caching (create a cached-content resource + TTL) with ~**90% discount**; also implicit caching ([techearl]). *(Explicit like Anthropic, but a distinct "cached content" resource, not inline markers.)*
- **DeepSeek** — **automatic** disk-based context caching; cache hit ~**10% of base**. *(Implicit like OpenAI/GLM.)*
- Aggregators confirm Claude, OpenAI, Gemini, DeepSeek, Qwen, Grok all honor cache-billing fields in responses ([mintlify/apiyi]).

## 🎯 The 2 universal levers (this is what nim-cache implements)
- **Lever 1 — Cache-aware prompt assembly (helps ALL providers, implicit + explicit).** Put stable content first as a reusable prefix; variable input last; respect the provider's min-token floor (Qwen/OpenAI 1024, GLM 512). This alone captures implicit-cache hits on OpenAI/GLM/DeepSeek/Qwen and is the *precondition* for explicit caching too. **Highest leverage, lowest risk.**
- **Lever 2 — Explicit cache directives (only where supported).** Emit `cache_control` (Anthropic/MiniMax), the explicit flag (Qwen), or a cached-content ref (Gemini) on the last stable block, with a TTL policy. Skip for implicit-only providers (marker not needed).

## ⚠️ The honesty that has to be enforced (break-even)
- A cache **write** costs a premium (Anthropic 1.25–2×, Qwen 125%). If the same prefix isn't reused enough within the TTL, the write premium **loses** money.
- Rule of thumb: **need ≥ ~2 reads per write within the TTL window** to profit (tianpan). So nim-cache must **measure hit-rate and warn below break-even** — otherwise "caching" silently increases the bill. This is the exact failure a harness should catch.
