# 07 — Pre-mortem and self-review

Per `gstack-review/SKILL.md` §4, run after Gstack scoring, before calling any design "ship-it."

## 5 Tigers (real risks, weighted probability × impact)

| # | Tiger | Probability | Impact | Weighted (P×impact, LOW=1/MED=2/HIGH=3) |
|---|---|---|---|---|
| T1 | `nim-workspace`'s off-stack signal-term clustering produces false positives on legitimate cross-project *reference* content (e.g. this very session, which discusses Java/Spring/Postgres terms extensively *because it's analyzing the incident*, would itself trigger a BLOCK if run against its own output) | 60% | MED (2) | 1.2 |
| T2 | The Kiro-vs-Claude-Code dead-config finding turns out to be wrong — i.e. `.claude/settings.json` hooks *do* fire under this Kiro CLI session via some undocumented compatibility path, making Sub-PRD D's framing overstated | 35% | MED (2) | 0.7 |
| T3 | `nim-workspace`'s existence-overlap scan (glob+grep, no LLM) produces noisy false positives at scale across a workspace with 1,246+ research markdown files (per the dashboard's own file count), because two unrelated files can share incidental term overlap without being real duplicates | 45% | MED (2) | 0.9 |
| T4 | Shipping `mode:'strict'` by default in bd-team's `nim.json` (D-4) blocks a legitimate write mid-session with no escape hatch, breaking a real research session the way an over-eager linter breaks a build | 30% | HIGH (3) | 0.9 |
| T5 | The ~62h estimate undercounts real effort because this is the *first* hook-native primitive nim-skill has shipped — the dual-adapter shape-translation work (AD-02/AD-03) is genuinely novel relative to every prior primitive's CLI-only shipping pattern, and novel work reliably takes longer than estimated | 50% | MED (2) | 1.0 |

**Aggregate weighted risk: 4.7/15** — per the skill's own bands, this lands in the "ship-it with
named mitigations" zone (3-6/15), not the "healthy ship-it" zone (≤3/15) and well below the
"descope or add explicit gate" zone (>6/15). Named mitigations, one per Tiger:

- **T1 mitigation**: this is exactly why `mode` defaults to `'warn'`, not `'strict'`, in every
  shipped example in `04`/`05`/`06` — a false-positive on legitimate reference content surfaces as
  `additionalContext`, not a denial. `mode:'strict'` is an explicit opt-in the operator chooses per-
  workspace, with the specific tradeoff named in the config's own doc comment (§2.4 of `04`).
- **T2 mitigation**: D-1 exists precisely to settle this with evidence before D-2/D-3 ship
  irreversible framing — see "Elephant" #1 below for the explicit call-out that this claim must not
  be treated as fact until D-1 runs.
- **T3 mitigation**: the existence-overlap thresholds (50/80/20 default) are conservative — `ITERATE`
  (the lowest-severity, most permissive recommendation) triggers at 20%+ overlap, and only `EXTEND`/
  `COMPOSE` ever surface an `ask` (never an auto-block) for existence findings; only the *identity*
  check (off-stack signal, distinct code path) can ever produce a hard `BLOCK`. Existence overlap on
  its own tops out at `ask`, matching `claude-creation-guard`'s own precedent of never auto-blocking
  on existence overlap either.
- **T4 mitigation**: `mode:'warn'` shipped as D-4's initial default (already reflected in the task's
  own acceptance criteria in `06`); a graduation path to `mode:'strict'` is explicitly deferred to a
  future session once `warn`-mode has run long enough to build confidence in the signal-term list's
  precision, mirroring `nim-baseline`'s own "advisory by default, only one rule ever hard-blocks"
  precedent exactly.
- **T5 mitigation**: Sub-PRD C (the adapters) is scoped as its own independently-shippable unit
  (per `05`'s own "no primitive depends on another primitive's code" discipline) — if AD-02/AD-03
  overrun, Sub-PRD A/B still ship and deliver value (CLI-callable checks + a queryable lesson log),
  with only the automatic-hook-firing benefit deferred, not the whole sprint.

## 5 Paper Tigers (concerns that will get raised in review — dismissed with reasoning)

1. **"This duplicates `nim-baseline`'s existing memory-file linting."** No — `nim-baseline` lints
   the *shape* of a memory file (line count, instruction density, generic phrases). `nim-workspace`
   checks the *content* of an arbitrary proposed write against the *workspace's* declared identity.
   Different subject, different trigger, already independently-shippable per their own PRDs.
2. **"An LLM-judged semantic match would be more accurate than regex clustering."** True in the
   abstract, explicitly deferred to v0.6+ in `04`§5 and named again in Sub-PRD B/`06`'s LS-03
   acceptance notes — not a gap in this sprint's scope, a *documented* boundary of it. Adding an LLM
   call to a `PreToolUse` hook also directly contradicts the "keep gate hooks fast (single-digit
   seconds)" anti-pattern warning from `02`'s own AutoResearch source.
3. **"Two new primitives is scope creep — should be one primitive."** Directly precedented and
   rejected already: see `04`§1's citation of the v0.4 PRD's own Decision #1, applied consistently.
4. **"bd-team already has `product-sync` for staleness — why duplicate it in `nim-workspace`?"**
   `product-sync` is a *skill*, invoked by choice at the top of `daily-research`. `nim-workspace`'s
   staleness check is a *hook*, fired automatically on every matching write regardless of which
   skill (if any) is active. They compose — `nim-workspace`'s warning can literally recommend running
   `/product-sync` — rather than duplicate.
5. **"The Kiro-vs-Claude-Code finding is just workspace archaeology, not a nim-skill upgrade."**
   It's both, and deliberately so — the entire point of this session's finding is that a hook-native
   primitive is worthless if it's wired into a config format the runtime doesn't read. Sub-PRD D
   exists precisely because Sub-PRD A/B/C without it would repeat the exact "looks like enforcement,
   isn't" pattern the Jul 17 incident already exposed once.

## 5 Elephants (unspoken risks — each with an explicit mitigation)

1. **The single most important elephant: this entire session's central claim (bd-team's
   `.claude/` hooks are likely dead config under Kiro CLI) is currently INFERENCE, not verified
   fact.** It is grounded in real documentation reads (Kiro's own docs never mention reading
   `CLAUDE.md`/`.claude/settings.json`) and a real filesystem fact (bd-team has zero `.kiro/`
   directory) — but no runtime test has actually fired a hook and observed whether it executes.
   **Mitigation, stated explicitly and non-negotiably: Task D-1 in `06` exists specifically to
   convert this from inference to evidence before D-2/D-3's framing is treated as settled. This
   PRD's own `05`§Master success-criterion #6 requires this. Do not cite this session's dead-config
   claim as established fact in any future session's CLAUDE.md or Substack content until D-1 has
   actually run and produced a dated result file.**
2. **Pham (solo operator) is the SPOF for reviewing every `BLOCK`/`ask` decision this hook
   produces** — if the hook fires frequently with false positives (T1/T3 above), the operator either
   has to review every one (defeating the convenience-moat gain) or starts reflexively approving
   past warnings (defeating the safety gain). Mitigation: ship `mode:'warn'` first (T4's mitigation
   already covers this), and treat the first 2 weeks of real usage as a calibration period before
   any graduation to `strict`, exactly mirroring how `nim-index`'s risk-bands were calibrated against
   a cited external source rather than a first guess.
3. **This upgrade could itself become the next "Jul 17"-shaped incident if it's built without
   applying its own discipline to itself** — e.g., if `src/workspace/` duplicates logic that already
   exists in `src/baseline/` because nobody ran an existence-check before writing it. Mitigation:
   this is exactly why `04`§2.3 explicitly imports `checkTaskSpecific` from `src/baseline/rules.ts`
   rather than reimplementing clustering logic — the design was checked against nim-skill's own
   existing code before being written, the same discipline the primitive itself will enforce for
   others.
4. **Brand/credibility risk if this ships as "the fix" and then a similar incident recurs anyway**
   because the *particular* failure mode that recurs is one `nim-workspace`/`nim-lessons` don't
   cover (e.g. an interagent-misalignment failure per MAST's second cluster, which this design
   explicitly does not claim to address — see `05`'s non-goals). Mitigation: the PRD's own language
   throughout (`00`, `05`) scopes the claim precisely to MAST's "system design" cluster and states
   directly that interagent-misalignment and task-verification-breakdown failure modes remain open
   — avoiding the overclaim that would make a future, different-shaped incident look like this fix
   failed when it was never scoped to catch that shape.
5. **The dual-CLI-adapter approach assumes exactly two target CLIs (Claude Code, Kiro CLI) forever**
   — a third CLI (Cursor, Windsurf, a future tool) would need a third adapter, and nothing in this
   design auto-detects which CLI is running to auto-select the adapter; a consumer has to know to
   pass `--format claude-code` vs `--format kiro-cli` explicitly. Mitigation: this is named
   explicitly as Gstack F8's "tail optionality" item (c) in `03` — the adapter *pattern* generalizes
   cheaply to a third CLI without new core design work, and is deferred as a fast-follow rather than
   built speculatively now for a CLI that doesn't yet need support, matching this session's own
   effort-sizing discipline against building unrequested generality.

## Explicit statement on the Kiro-vs-Claude-Code claim (repeating Elephant #1 with maximum
   clarity, per the instruction not to ship inference as fact)

**This document, and every other file in this session, treats "bd-team's `.claude/` hooks may not
fire under Kiro CLI" as a well-grounded hypothesis supported by documentation review and a real
filesystem check — not as a confirmed fact.** The confirmation step (`06`'s Task D-1) is scoped,
scheduled first in Sub-PRD D's execution order, and produces a dated, evidence-backed result file
specifically so that a future reader of this session's outputs can tell the difference between
"we inferred this and haven't checked" (today) and "we checked and confirmed/refuted this" (after
D-1 runs). Any Substack post, CLAUDE.md update, or cross-product reference to this finding made
*before* D-1 has run should carry the same hedge this document does.

## Gstack verification pass (per the ask's own phrasing: "using Gstack skill to review, and
   verify to finalize")

Re-checked `03`'s scoring against this pre-mortem's findings: no frame needed revision downward as
a result of the 5 Tigers/Elephants above, because every identified risk already has a named
mitigation that keeps the *design* (not just the aspiration) at the scores claimed — e.g. F10
(convenience moat, 3/3) holds because the mitigation for T1/T4 (default to `warn`, never auto-block
on existence alone) preserves the "zero human action required" property for the overwhelming
majority of writes, which is what F10's 3/3 criterion actually requires; it does not require zero
false positives ever, which is a different and unachievable bar for any deterministic pattern-match
approach. F1 remains honestly unscored/low, consistent with `03`'s own stated discipline against
inflating a frame that doesn't apply. **Verification verdict: the Gstack scores in `03` stand,
with the explicit caveat on Elephant #1 carried forward into any future citation of this session.**
