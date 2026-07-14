# 02 — nim-skill v0.2 Upgrade Proposal

Additive, config-gated (`nim.json`), backward-compatible (all off ⇒ v0.1 byte-identical). Ordered by token-ROI × simplicity.

---

## U1 — `nim-context` (NEW 5th primitive) — the "see" verb ⭐ token-first

**Problem**: nim-skill's own 5 SKILL.md files + any reference material load into every host's context — the harness becomes a **context tax**. And there's no per-run token budget.

**Upgrade**:
- **Progressive disclosure**: top-level `nim-skill` SKILL.md stays minimal (name + description + the `runHarnessed` signature); primitive bodies + schemas load **on-demand** only when a layer is actually invoked (Anthropic Skills / ADK pattern). Degrade gracefully on hosts without lazy loading (Codex-via-CLI): ship a `--lean` flag that omits reference sections.
- **Compress the harness's own SKILL.md** via the SkillReducer technique — target ~40% description / ~35% body reduction while *preserving trigger quality* (validate: the description still fires model-invocation per Pocock). SkillReducer showed +2.8% quality at 48%/39% compression, so this is quality-neutral-to-positive.
- **Per-run token budget** in `nim.json` (`context.maxInputTokens`, `context.onExceed: 'compact'|'warn'|'block'`) — observation masking / partitioning when a run approaches the budget (Context Rot mitigation).

**Token math**: progressive disclosure ≈ 60% fewer tokens on skill loading (hashnode); SKILL.md compression ~40% on the harness footprint. Net: the harness stops costing context it doesn't need.

**Config**: `harness.context = { progressive: true, maxInputTokens, onExceed, lean }`.

---

## U2 — Isolated-context skill execution ⭐ biggest context saver

**Problem**: today `errorHandler.run(skill.execute)` + enforcer self-heal retries run **in the main agent's context** — every retry, failed attempt, and heal-feedback pollutes the window (Context Rot) and burns tokens on the caller's budget.

**Upgrade**: run `skill.execute` (and all heal retries) in an **isolated sub-context / sandbox** (the frontier three-interface split: session log + harness loop + isolated execution). Only the **verified output + a compact trace** return to the main agent — the retry noise, tool-call chatter, and heal iterations stay isolated. Opt-in per skill (`isolate: true`) since spawn has a fixed cost — net-positive only for token-heavy or retry-prone skills.

**Token math**: for a skill that takes N retries, isolation keeps ~(N−1) failed-attempt contexts *out* of the main window; combined with the 50× retry-loop economics, this is the single largest context-window saving for multi-step skills.

**Config**: `harness.execution = { isolate: true|false, isolateOnRetry: true }`.

---

## U3 — Token-ROI accounting ⭐ reframes the value prop

**Problem**: nim-skill is perceived as *adding* overhead. There's no measurement of what it *saves*.

**Upgrade**: extend `nim-monitor` to record, per run: `tokensSpentByHarness` (verify + guard checks — mostly deterministic, near-zero model tokens) vs `tokensSavedEstimate` (avoided re-generation when enforcer blocks a bad output before ship; avoided blind-retry when error-handler classifies a permanent failure instead of looping). Emit a `net_tokens` field in the trace + a `nim-skill monitor --savings` view.

**Why it matters**: this makes the **net-token-negative** claim *measurable*, not rhetorical — and it's the closest nim-skill gets to a dollar value ("this harness saved X tokens = $Y this month"), which directly addresses the F1=0 weakness the Jul 13 EOD retro flagged. Reliability that pays for itself in tokens is a sellable line.

**Config**: `harness.monitor.tokenAccounting = true` (needs a token-count hook from the host or a tiktoken-style estimator).

---

## U4 — `nim-memory-lite` — the "remember" verb (token + reliability)

**Problem**: identical or near-identical outputs get re-verified from scratch; recurring task categories re-derive priors — both burn tokens.

**Upgrade** (lite, local-first, matching the zero-network default): a content-addressed **verify-result cache** (hash of `{output, strategies}` → prior verdict) so re-verifying an unchanged output is a cache hit, and an **episodic priors store** (per task category, the last-known-good config/approach) that seeds a run so the model re-derives less. Local JSONL/SQLite, TTL'd, config-gated. (This is the workspace's own content-hash-cache-pattern applied to the harness.) Full evidence-store + Router (Affordance Agent Harness) deferred to v0.3.

**Token math**: cache hits skip re-verification (and any re-generation it would trigger); priors reduce cold-start re-derivation. Also a reliability gain (consistent verdicts).

**Config**: `harness.memory = { verifyCache: true, priors: true, ttlMs, store }`.

---

## U5 — Compact heal-feedback + terminal-only token-optimized serialization

**Problem**: enforcer self-heal re-executes with `_feedback`; verbose feedback + verbose traces burn tokens.

**Upgrade**:
- **Minimal structured heal-feedback**: on a failed check, feed back only `{ failedStrategy, expected, got, minimalDiff }` — not the whole output + full error dump. Bounded `maxHeals` already caps iterations; compact feedback caps per-iteration cost.
- **Token-optimized serialization for terminal payloads only**: use TRON (~27%) / TOON (~18%) for one-shot terminal payloads (final trace export, a batch result). **Honest guardrail (from the arxiv benchmark): do NOT use TOON for agent-facing multi-turn payloads or parallel tool-call output — it cascades on multi-turn parse failures and collapses parallel calls.** Default serialization stays JSON for anything the model reads mid-loop.

**Config**: `harness.enforcer.healFeedback = 'minimal'|'full'`, `harness.serialize.terminalFormat = 'json'|'tron'|'toon'`.

---

## The net-token-negative model (the through-line)

| Layer | Token cost added | Token cost avoided | Net |
|---|---|---|---|
| guard (before execute) | ~0 (deterministic) | full failed/malicious run's tokens | **negative** |
| error-handler (classify) | ~0 (deterministic) | blind-retry loop (up to 50× a pass) | **negative** |
| enforcer (verify-before-ship) | cheap check (schema/test/lint/command = ~0 model tokens) | expensive LLM re-generation on bad output | **negative** |
| monitor (traces) | ~0 (local JSONL, no model context) | — | **neutral** |
| **U1 nim-context** | — | monolithic loading (~60%) + SKILL.md tax (~40%) | **negative** |
| **U2 isolation** | fixed spawn cost | (N−1) retry contexts out of main window | **negative for retry-prone skills** |
| **U4 memory** | tiny cache lookup | re-verification + re-derivation | **negative** |

Design rule: **every harness layer must use a deterministic (non-model) check where possible, and every layer's job is to prevent an expensive model re-do.** That is what makes reliability net-token-negative rather than a tax.

## Honest caveats (carried into the build)

1. **TOON is not free** — multi-turn cascade + parallel-tool-call collapse (arxiv benchmark). Terminal-payload-only; JSON stays default mid-loop.
2. **Isolation has a spawn cost** — net-positive only for token-heavy/retry-prone skills; config-gated opt-in, not default-on.
3. **Progressive disclosure needs host support** — Anthropic Skills / ADK yes; Codex-via-CLI no → `--lean` fallback.
4. **SKILL.md compression must preserve trigger quality** — the description drives model-invocation (Pocock); measure fire-rate before/after, don't over-compress the trigger.
5. **Token accounting needs a count hook** — exact from the host, else a tiktoken-style estimate labeled as such (don't over-claim precision).
