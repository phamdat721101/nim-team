# 03 — Gstack Review + Verify

Gstack 15-frame (Garry Tan) on **nim-skill v0.2** (vs the v0.1 baseline scored in the Jul 13 EOD retro).

| Frame | v0.1 | v0.2 | Why the move |
|---|---|---|---|
| F1 cash flow > narrative | 1/3 | **2/3** | U3 token-ROI accounting makes savings *measurable* ("saved X tokens = $Y") — the closest nim-skill has to a dollar value; still not a direct fee, so 2 not 3. |
| F2 convergence | 3/3 | **3/3** | Context Rot + 50× retry economics + skill-marketplace threat + progressive-disclosure standardization all converge on a token-efficient reliability runtime. |
| F3 asymmetric only-X | 3/3 | **3/3** | A harness that is **net-token-negative** is contrarian — most harnesses add tokens; nim-skill v0.2's design rule (deterministic checks that prevent model re-do) is the differentiator. |
| F5 anti-establishment | 3/3 | **3/3** | Local-first, zero-network default, MIT — U4 memory stays local (JSONL/SQLite), no cloud. |
| F6 reflexive loop | 2/3 | **3/3** | U3's token savings compound: cheaper runs → more runs harnessed → more savings measured → stronger adoption case. Dogfoodable on the workspace's own skills. |
| F8 tail optionality | 3/3 | **3/3** | nim-context + nim-memory-lite open the door to v0.3 (Router, evidence store, artifact-integrity) — stacked options. |
| F9 structural forcing | 3/3 | **3/3** | Context Rot (quality degrades with tokens) + token cost + first-agentic-CVE make token-efficient guarding a forcing function, not a nice-to-have. |
| F10 convenience moat | 3/3 | **3/3** | "Cheaper to run" lowers adoption friction further; `nim.json` config-gated, all-off = v0.1. |
| F11 composability | 3/3 | **3/3** | nim-context is a clean 5th primitive; U2 composes with the frontier sandbox pattern; U4 reuses the workspace content-hash-cache-pattern. |
| F12 contrarian-defensible | 2/3 | **3/3** | "Reliability harnesses cost tokens" is the consensus; "a harness that SAVES tokens" is the defensible contrarian position, backed by the net-negative table. |
| F15 anti-establishment OSS | 3/3 | **3/3** | MIT, open registries, local. |
| F4 leader in growing space | 2/3 | 2/3 | Still early adoption. |
| F7 burden-of-proof | 2/3 | 2/3 | Net-negative claim is now *measurable* (U3) but not yet proven in the wild. |
| F14 rebalancing | 2/3 | 2/3 | Primitive set rebalances toward "see/remember"; adoption evidence pending. |

**Aggregate**: v0.2 lifts the two frames that were nim-skill's honest weaknesses in the retro — **F1 (1→2)** via measurable token savings and **F12 (2→3)** via the contrarian net-token-negative position — while holding the strong frames. It's a genuine product improvement, not scope creep: every upgrade maps to a named frontier gap (see/remember verbs) or a verified token technique.

## Verify — does each upgrade survive scrutiny?

- **U1 (nim-context)**: ✅ grounded (SkillReducer 48%/39% +2.8% quality; progressive disclosure ~60%). Risk: over-compressing the trigger → mitigated by measuring fire-rate before/after.
- **U2 (isolation)**: ✅ matches the frontier (OpenAI sandbox decoupling, 3-interface split). Risk: spawn cost → config-gated opt-in for token-heavy/retry-prone skills only.
- **U3 (token-ROI)**: ✅ the strongest strategic upgrade — turns overhead into measured savings, lifts F1. Risk: count precision → label estimates honestly.
- **U4 (memory-lite)**: ✅ validated by Affordance Agent Harness (evidence store + priors). Kept *lite* (local cache) to avoid over-building; full Router deferred.
- **U5 (compact feedback + terminal TOON)**: ✅ with the hard honest guardrail — TOON only for terminal payloads (arxiv benchmark shows multi-turn cascade). This caveat is load-bearing; getting it wrong would *hurt* reliability.

## Pre-mortem (top risks)

- 🐯 **The token savings don't materialize / are hard to measure** (likelihood 2 × impact 2). Mitigation: U3 ships an estimator with honest labeling; validate on the dogfood deployment (gif-doc + daily-research pipeline) before claiming numbers publicly.
- 🐯 **Progressive disclosure / isolation adds complexity that hurts the "one function" simplicity** (2 × 2). Mitigation: all v0.2 features config-gated, default-off; `runHarnessed()` signature unchanged; v0.1 behavior byte-identical when disabled.
- 🐯 **TOON misused mid-loop degrades agent reliability** (2 × 3). Mitigation: hard guardrail — terminal-payload-only; JSON default; documented + linted.
- 🐘 (elephant) **A token-efficient harness competes with the model provider's own context tools** (Anthropic Skills progressive disclosure, OpenAI sandboxes). nim-skill's defensible lane = the *composition* (guard+verify+recover+see+remember as one local, host-portable, config-gated runtime) + the net-token-negative measurement, not any single technique.

**Weighted risk ≈ 3.3/15** — within ship threshold. Dominant risk is measurement credibility (U3), mitigated by dogfooding first.

## Ship decision

**GO — phased.** Ship **U1 + U3 first** (highest token-ROI, lowest complexity, and U3 lifts the F1 weakness) as the v0.2.0 core; add **U2 + U4 + U5** as v0.2.1. Prove it by **dogfooding on the workspace's own skills** (the Jul 13 retro's reflexive recommendation): wrap `gif-doc` + the daily-research pipeline in `runHarnessed()` with `nim-context` + token accounting, then publish the measured savings (a gif-doc-made GIF of the before/after) as the credibility artifact. That single move validates v0.2, proves the net-token-negative claim, and starts the reliability-as-credibility → adoption path — closing the loop the retro opened.

**One line**: v0.2 makes nim-skill the harness that *saves* tokens instead of taxing them — by adding the missing "see" verb (progressive disclosure + budget), isolating expensive retries out of the main context, and measuring the re-do loops it prevents — which is both the better product and the first version with a defensible, measurable cost value.
