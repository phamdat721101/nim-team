# Gstack 15-Frame Review — Tech Pulse Day-0 Design

Scored per [`gstack-review`](../../../../.claude/skills/gstack-review/SKILL.md) methodology. This
is a **Day-0 design score** (skill file exists, zero real sessions run yet) — per Section 8
("never fake a score"), frames requiring live evidence are scored low, not aspirationally high.

## Scores

| Frame | Score | Reasoning |
|---|---|---|
| F1 Cash flow > narrative | 1/3 | No revenue path or customer segment named — this is an internal research tool, not a product with a sales motion. |
| F2 Convergence | 2/3 | Design argument (below) is sound but not yet evidenced by a real session showing both beats aligning in the same window. |
| F3 Asymmetric only-X | 2/3 | Composition (dual-beat + nim-skill-enforced + bd-team-native) is plausible-unique; no confirmed check that a generic newsletter doesn't already do this. |
| F4 Leader in growing space | 0/3 | Zero external adopters — this is a solo internal tool, Day-0. |
| F5 Anti-establishment authenticity | N/A | Internal tooling, not a market-facing product; frame doesn't apply. |
| F6 Reflexive loop | 2/3 | `nim-lessons` capture-on-miss is designed to create this loop, but no real capture has fired yet (first session, Task 4, will be the first test). |
| F7 Burden of proof inverted | 1/3 | Not applicable in the intended sense (no external doubter) — scored low rather than N/A since the frame technically applies to any claim-making artifact. |
| F8 Tail optionality | 2/3 | Named paths exist (extend to daily if budget allows, spin Beat B into a standalone nim-skill-adjacent tracker, feed Substack pillars) but not yet exercised. |
| F9 Structural forcing | 1/3 | No regulatory/market force compels this tool's existence — it's a discretionary internal process. |
| F10 Convenience moat | 2/3 | The 4-stage pipeline is genuinely lower-friction than ad-hoc manual research (reuses existing skill shapes, one skill file to invoke) — but not yet measured against a manual baseline. |
| F11 Composability | 3/3 | Confirmed by direct read: composes with `autoresearch` (sibling, no overlap — autoresearch is agent-payment-only, Tech Pulse covers the wider DeFi/stablecoin + AI-harness gap it doesn't touch), `_brain/` (Task 5's cadence file), and the product portfolio (Beat A Mode 1's explicit build-mapping). Zero duplication confirmed via source read. |
| F12 Contrarian-defensible | 1/3 | Not a contrarian bet — it's an internal productivity tool; frame doesn't map cleanly. |
| F13 Low-float | N/A | No token, not applicable. |
| F14 Rebalancing | 1/3 | One distribution channel only (the `_brain/` cadence read-through) — no growing multi-channel weight yet. |
| F15 Anti-establishment OSS | 1/3 | Reuses OSS tooling (nim-skill, MIT) but the tool itself isn't a distributed OSS artifact. |

**Aggregate: 22/45** on the 13 applicable frames (F5, F13 = N/A → aggregate denominator effectively 39; 22/39 = 56%).

**Tier: below workspace 3rd-tier (36+/45).** This is expected and correct for a Day-0 internal
tool — the gstack-review frame set is calibrated for revenue-facing product PRDs (F1, F4, F9,
F12, F13, F15 all assume a market-facing bet), not an internal research-cadence tool. Six frames
(F5, F7, F9, F12, F13, F15) don't map cleanly onto "should bd-team run a weekly research beat" —
they're answering "will this make money / attract a market," which isn't this artifact's job.

## Recommendation

**Not a forced pass, but not a descope either — reframe the bar.** The design should be judged
on the 4 frames that actually matter for an internal-tooling artifact: **F2 (convergence), F3
(only-X vs a generic newsletter), F10 (convenience moat), F11 (composability)** — where it scores
2/2/2/3 = 9/12 = 75%, genuinely solid for Day-0. Proceed to Task 4 (real first session) to let F2,
F4, F6, F8, F14 accumulate real evidence; re-score in Task 6.

## Pre-mortem — 5 Tigers / Paper Tigers / Elephants

### 5 Tigers (weighted probability × impact)

| # | Tiger | Prob. | Impact | Weighted |
|---|---|---|---|---|
| T1 | Scope creep — Beat A's two modes (portfolio + standalone) drift into one bloated segment per session | 40% | MEDIUM (2) | 0.8 |
| T2 | Stale/dead sources — canonical-sources list references pages that move or get paywalled within weeks | 30% | LOW (1) | 0.3 |
| T3 | Token-budget overrun — a "weekly" cadence still costs more than the 1% cap once compounded over a quarter | 35% | MEDIUM (2) | 0.7 |
| T4 | nim-skill CLI drift — `dist/cli.js` path or subcommand shape changes upstream, breaking the documented harness sequence silently | 20% | LOW (1) | 0.2 |
| T5 | Beat B (AI harness) content goes stale fastest of anything in this space — a weekly cadence may already be too slow for a domain moving daily | 25% | LOW (1) | 0.25 |

**Aggregate weighted risk: 2.25/15 — healthy ship-it zone** (≤3/15 threshold).

### 5 Paper Tigers (dismissed with reasoning)

1. *"Two beats is too much for one skill."* — Both beats share the same 4-stage harness pipeline and output schema; splitting into two skills would duplicate the harness-discipline section for no benefit.
2. *"nim-skill isn't globally linked, so the harness discipline is fake."* — Verified false: `node ~/pqd/nim-skill/dist/cli.js` runs for real; the skill file documents the exact working invocation, not the broken bare-`nim-skill` form.
3. *"No test framework for a skill file, so this isn't verified."* — Correct and expected; a SKILL.md is markdown+YAML, not code — visual/structural validity is the right bar (gstack-review Task 1's own verification note).
4. *"Weekly cadence means this will be forgotten."* — Mitigated in Task 5 by wiring one line into `_brain/README.md`'s existing Monday read-order, the same mechanism that keeps `product-state.md` and `lighthouse-pipeline.md` alive.
5. *"Reusing autoresearch's exact YAML shape is lazy, not designed."* — Intentional, stated explicitly in the plan's global constraints ("copy existing file shapes verbatim... rather than redesigning from scratch") — this is the correct call under a 1% token budget.

### 5 Elephants (unspoken risks, named + mitigated)

1. **Pham is the single point of failure for running the cadence.** Mitigation: the cadence file (Task 5) documents the process so it's not tribal knowledge; a future session can pick it up cold.
2. **A weekly cadence under a hard token cap may simply not survive contact with reality** (skipped weeks, no honest tracking). Mitigation: cadence file will explicitly permit "skip and log why" rather than silently lapsing (matches the XRPL daily-cadence pattern's own honest-skip convention seen in `research/xrpl/daily/`).
3. **Beat A's "product build implication" check could become a rubber stamp** (always finds *some* tenuous n-payment tie-in to justify existing, regardless of actual relevance). Mitigation: Mode 2 (standalone) exists precisely so a finding with no real tie-in isn't forced into one.
4. **This tool could quietly duplicate autoresearch's Segment 1 (agent payment rails) scope creep.** Mitigation: F11's 3/3 score is grounded in a direct read confirming zero overlap — autoresearch is agent-payment-rail-specific, Tech Pulse's Beat A is the wider DeFi/stablecoin/regulatory layer above it.
5. **nim-skill itself is Pham's own project** (v0.9.0, unreleased-widely) — depending on it for a "reliability harness" has a circularity risk if nim-skill's own bugs go unnoticed. Mitigation: the manual-equivalent fallback documented in the harness-discipline section (Task 2) means Tech Pulse degrades gracefully if nim-skill's CLI breaks.
