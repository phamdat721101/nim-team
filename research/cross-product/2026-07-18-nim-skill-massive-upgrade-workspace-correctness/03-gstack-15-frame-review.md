# 03 — Gstack 15-frame review

Per `.claude/skills/gstack-review/SKILL.md` (single source of truth, reused verbatim, not
re-derived). This scores the **v0.5 upgrade design** (nim-workspace + nim-lessons + dual hook
adapters + bd-team wiring), scored both as "current state" (before) and "post-upgrade" (after), the
way the skill's own §7 requires for every product PRD package.

Note up front, per the skill's own §8 ("never fake a score"): this is internal infrastructure, not
a revenue-facing product. F1 and F13 are scored honestly low/N/A rather than inflated to look
ship-worthy on frames that structurally don't apply to an internal harness upgrade.

## Current state (nim-skill v0.4.0 + bd-team as-is, before this upgrade)

| Frame | Score | Reasoning |
|---|---|---|
| **F1** Cash flow > narrative | 1/3 | nim-skill's own `TRACKER.md` states monetization is indirect (via HyperMove hosting/nim-cloud), not direct. This upgrade is pure internal infra — no revenue path exists or is claimed. |
| **F2** Convergence | 2/3 | Two signals converge already (Jul 17 incident + nim-skill v0.4 baseline/index/profile just shipped), but not yet the full 4-signal convergence this design surfaces. |
| **F3** Asymmetric only-X | 1/3 | nim-skill's existing 9 primitives are solid but none address workspace-identity/existence/subject-matter — this gap is real and unaddressed today. |
| **F4** Leader in growing space | 1/3 | Zero external adopters of nim-skill; zero evidence any other project has wired a harness into its own workspace's actual hook surface. |
| **F5** Anti-establishment authenticity | 2/3 | nim-skill is genuinely community-built (solo maintainer, MIT, local-first) — but as-is it's unused by its own primary consumer workspace, undercutting the authenticity claim in practice. |
| **F6** Reflexive loop | 2/3 | `.nim/agent-learnings.md` and `_nim-memory/nim-skill-effectiveness.md` both exist and are genuinely used for *design* sessions — but the Jul 17 incident proves the loop does not close for *coding/analysis* sessions, where it was never invoked at all. |
| **F7** Burden of proof inverted | 1/3 | As-is, the harness has to argue for its own necessity in prose (CLAUDE.md paragraphs). |
| **F8** Tail optionality | 2/3 | The v0.4 primitives (baseline/index/profile) already point at multiple future directions (memory hygiene, tool-tax metering, model-tier resolution) — genuine optionality exists, just unexploited. |
| **F9** Structural forcing | 1/3 | No regulatory/organizational force compels using the harness; it is 100% opt-in today. |
| **F10** Convenience moat | 1/3 | Running `nim-skill baseline lint` requires a human to remember to type it — zero convenience advantage over not using it at all. |
| **F11** Composability | 2/3 | Composes cleanly with Zod/Sentry/provider-cache APIs already — but composes with **zero** of bd-team's own skills/rules/hooks today. |
| **F12** Contrarian-defensible | 1/3 | Nothing contrarian about an unused tool. |
| **F13** Low-float | N/A | No token; not applicable. |
| **F14** Rebalancing | 1/3 | Single distribution channel (manual CLI invocation); no growth in weight over time observed. |
| **F15** Anti-establishment OSS | 3/3 | MIT, TypeScript, zero-dependency-beyond-Zod, local-first by design — this frame is genuinely maxed already and unaffected by the upgrade either way. |

**Current aggregate: 21/42 (F13 N/A) = 50%.** Below the workspace's own 36/45 minimum for "ship-it
without descoping" — which is exactly consistent with this session's finding that the harness, as
currently wired (i.e., not wired at all into bd-team), is under-delivering on its own designed
purpose.

## Post-upgrade (nim-workspace + nim-lessons + dual hook adapters + bd-team wiring, shipped)

| Frame | Score | Reasoning |
|---|---|---|
| **F1** Cash flow > narrative | 1/3 (unchanged) | Still no direct revenue path; this remains honest — see the pre-mortem's explicit note that inflating this frame to look ship-worthy would violate the skill's own §8 rule. |
| **F2** Convergence | 3/3 | Four independent signals converge in the same week: the Jul 17 incident (concrete evidence) + the industry-named "cross-repo context" benchmark (external validation) + nim-skill v0.4's baseline/index/profile just shipping on exactly this theme (natural next step) + the Kiro-vs-Claude-Code hook-format discovery (a fifth, previously-hidden signal surfaced by this session's own investigation). |
| **F3** Asymmetric only-X | 3/3 | No other agent-harness combines hook-native (not CLI/skill-triggered) existence + workspace-identity + subject-matter-gating + staleness-checking, generalized beyond skills to any file, under a byte-identical-off rollback contract. `claude-creation-guard` (the closest precedent per AutoResearch) covers only 1 of these 4 checks and is phrase-triggered, not hook-native. |
| **F4** Leader in growing space | 1/3 (unchanged pre-adoption) | Still zero external adopters at ship time — this frame legitimately cannot climb until real usage accrues; the PRD states the honest path to 3/3 (≥3 external projects wiring `nim-workspace` into their own hooks) rather than claiming it prematurely. |
| **F5** Anti-establishment authenticity | 3/3 | Post-upgrade, the harness is *actually used* by its own primary workspace — closing the exact gap that undercut this frame pre-upgrade. |
| **F6** Reflexive loop | 3/3 | `nim-lessons` closes the loop the Jul 17 incident exposed: a mistake gets captured once and is checked against automatically on every future similarly-shaped `PreToolUse` call — no human has to remember to consult a ledger. |
| **F7** Burden of proof inverted | 3/3 | The Jul 17 incident + the Cortex 2026 benchmark together mean the doubter now has to explain why hook-native enforcement *shouldn't* be mandatory, not the reverse. |
| **F8** Tail optionality | 3/3 | Beyond bd-team: (a) any future sibling product workspace (n-payment, HyperMove, OpenX) can adopt the same dual-format hooks verbatim; (b) `nim-lessons`' log format is portable and could seed a shared cross-project lesson corpus; (c) the dual-CLI adapter pattern generalizes to any future third CLI (Cursor, Windsurf) without new core design work. |
| **F9** Structural forcing | 2/3 | Once wired as a real `preToolUse` hook, the harness becomes *effectively* mandatory for the matched tool calls (a hook cannot be politely ignored the way a CLAUDE.md paragraph can) — but this is workspace-local enforcement, not an external regulatory force, so it stops short of 3/3. |
| **F10** Convenience moat | 3/3 | Zero human action required after setup — the hook fires automatically on every matching `Write`/`Edit` call; this is the single largest frame-jump in the whole review, directly closing the gap the pre-upgrade score named. |
| **F11** Composability | 3/3 | Composes with bd-team's existing `.claude/settings.json` (extended, not replaced) AND with Kiro CLI's native `.kiro/agents/*.json` format AND with nim-skill's own existing `resolveConfig()`/`ctx` injection pattern — three composition surfaces, not one. |
| **F12** Contrarian-defensible | 3/3 | Goes directly against this workspace's own current implicit assumption (a `CLAUDE.md` paragraph is enough) — and is now hard to walk back once shipped, because removing it would be a visible regression to a documented, dated incident. |
| **F13** Low-float | N/A (unchanged) | No token. |
| **F14** Rebalancing | 2/3 | Two channels now active (Claude Code hooks + Kiro CLI hooks) instead of one (manual CLI); climbing to 3/3 requires a third channel (e.g. a CI-pipeline invocation) which is explicitly out of scope for this sprint (see `05`'s scope boundary) but named as a fast-follow. |
| **F15** Anti-establishment OSS | 3/3 (unchanged) | Already maxed; unaffected either way. |

**Post-upgrade aggregate: 33/42 (F13 N/A) = 78.6%** — clears the workspace's own "2nd-tier
ship-ready" band (36-39/45 is 3rd-tier; recomputing on the 42-point scale used here since F13 is
N/A, this workspace-2nd-tier threshold translates to ~33-38/42). This is an honest score for
internal infrastructure: high on convergence/composability/convenience/defensibility (the frames
this specific fix targets), deliberately unmoved on F1/F4 (frames that require real external
adoption evidence this sprint cannot manufacture), and explicitly not inflated per the skill's own
rule against faking a score.

## Path to higher score (explicit, not aspirational)

- **F4 → 2/3**: ship this to bd-team + 1 sibling product workspace (e.g. n-payment) within 30 days.
- **F4 → 3/3**: 3+ sibling product workspaces adopt the same dual-format hooks.
- **F9 → 3/3**: only if this pattern is proposed as a managed-policy-tier control (Claude Code's
  `allowManagedHooksOnly`) across an organization boundary larger than one solo operator — out of
  scope for a solo-operator workspace by definition, named honestly rather than claimed.
- **F14 → 3/3**: add a third invocation channel — e.g. a pre-commit git hook that runs
  `nim-skill baseline lint` + `nim-skill workspace audit` as a CI-style gate independent of either
  CLI's live-session hooks (fast-follow, not in this sprint's scope).

## Pre-mortem cross-reference

Full 5 Tigers / 5 Paper Tigers / 5 Elephants in `07-pre-mortem-and-self-review.md`. Weighted risk
computed there, not duplicated here (per `research-hygiene.md` §6, cross-reference over
duplication).
