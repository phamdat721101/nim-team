# Beat B follow-up — open-source models, finally caught with narrower queries

Daily #1's own retro flagged that the general "open source model release" query was
crowded out by AI-agent-framework news. Narrowing to per-family names (Qwen, DeepSeek)
this session immediately surfaced 2 genuinely strong findings — confirming the retro's
diagnosis was correct.

## Finding 1 (KILLER, cross-beat convergence) — DeepSeek Harness v0.1, MIT-licensed agent-harness framework (2026-08-13)

DeepSeek shipped **DeepSeek Harness (DSH) v0.1** as a developer preview on 2026-08-13,
under the **MIT license** — an open-source agent-harness/plugin-first stack, released
alongside (not instead of) its DeepSeek-V4-Pro model GA. cryptobriefing.com's framing is
directly notable: DeepSeek "began recruiting developers in May 2026" for a dedicated
harness team and reached developer preview in ~5 months.

- **Category:** genuinely spans **both** halves of Beat B — an open-source-model-adjacent
  release (V4-Pro GA, same announcement) AND a harness/framework release (DSH itself) —
  the first finding in Tech Pulse's short history where the 2:1 harness-weighting and the
  model-release sub-question converge into a single artifact.
- **Actionability:** this is the single most directly relevant external signal to
  nim-skill's own positioning found so far. DeepSeek Harness and nim-skill are now both
  MIT-licensed, host-portable agent-harness toolkits shipped in the same ~5-week window
  (DSH Aug 13, nim-skill v0.9.0 built Aug 16 per this session's own build). Worth a direct
  feature-comparison pass in a future session — does DSH cover any of nim-skill's 15
  primitives (guard/enforcer/logcompact/workrule/lessons/etc.), or is it purely a
  plugin/tool-calling layer with no reliability-harness equivalent?
- **Recency/Reliability/Actionability:** 5/5/5 = 15/15 (highest score any Tech Pulse
  finding has recorded to date)

## Finding 2 — Qwen3.8 drops permissive Apache 2.0 license for a restrictive custom license (2026-08-11)

Alibaba's Qwen3.8-2.4T-A95B (open weights) **abandoned the Apache 2.0 license** used for
prior Qwen releases in favor of a **restrictive, custom Qwen3 license**. Yahoo Finance's
framing: "not a surrender to the open-source ethos; it is a calculated exercise in
platform capture." This is a genuine licensing-terms change, not a benchmark story —
exactly the Beat B model-release sub-question's intended scope (license terms over deep
technical review).

- **Category:** open-source model (licensing change specifically)
- **Actionability:** any future evaluation of Qwen-family models for internal tooling
  (nim-skill, tech-pulse itself, or any product's model-selection logic) should re-check
  the actual license text for 3.8+ rather than assuming Apache 2.0 carries forward from
  prior Qwen generations.
- **Recency/Reliability/Actionability:** 4/5/3 = 12/15

## What changed vs Daily #1's empty result

Daily #1's general query ("open-source model release August 2026") returned zero
qualifying findings because it was dominated by AI-agent-framework news. This session's
per-family queries ("Qwen DeepSeek open source model release license August 2026")
immediately surfaced both findings above in a single search call. **Confirms the retro's
diagnosis was correct and the fix works** — future sessions should default to per-family
phrasing for this sub-question rather than the general form.
