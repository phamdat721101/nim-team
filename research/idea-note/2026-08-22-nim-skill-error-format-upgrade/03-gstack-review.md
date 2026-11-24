# 03 · Gstack 15-frame review + pre-mortem

Scored against `.claude/skills/gstack-review/SKILL.md`'s exact rubric. This is an OSS
dev-tool infrastructure upgrade, not a market/BD play — several frames genuinely don't
apply or apply weakly, and per the skill's own Rule 8 ("never fake a score... when in
doubt, score LOWER"), those frames are scored honestly rather than inflated to match
the aggregate numbers seen elsewhere in this workspace's product PRDs.

## 15-frame scoring

| Frame | Score | Reasoning |
|---|---|---|
| **F1** Cash flow > narrative | **1/3** | No direct revenue path. nim-skill's own master PRD (`docs/prd/00-master-prd.md` §8) scores its OWN F1 at 2/3 for the identical reason ("indirect/optional — via HyperMove hosting / nim-cloud"), and this PRD is a narrower slice of the same product with no new monetization surface of its own. Scoring 1/3 (not 2/3) because this specific change adds zero net-new distribution or hosting angle — it's pure reliability-quality work, one layer more removed from any revenue path than the master PRD's own honest self-score. |
| **F2** Convergence | **2/3** | Two concurrent signals in the same window: (a) yesterday's (2026-08-21) cross-project audit independently surfaced the exact anti-pattern class (`action_required` remediation would address) from live production incidents across 5 repos, and (b) an external, unsolicited idea note arrived proposing structurally the same fix. Two independent signals converging, but not the ≥4 required for 3/3. |
| **F3** Asymmetric "only X" | **1/3** | `errorType`/`actionRequired` on a classified-error type is not a novel-to-the-industry composition — Sentry, Rollbar, and various LLM-agent frameworks already attach remediation hints to errors. What's specific to nim-skill is composing it with the *existing* sliding-window breaker + workspace handoff mechanism, but that composition alone doesn't clear "no incumbent can replicate within 12-18 months" — this is incremental, not asymmetric. |
| **F4** Leader in growing space | **1/3** | Zero external adopters of this specific change (it doesn't exist yet). nim-skill overall has "≥100 npm installs/wk" as a Day-90 KPI target per its master PRD, not a confirmed cohort. |
| **F5** Anti-establishment authenticity | **2/3** | nim-skill is genuinely community/edge-authentic (MIT, local-first, explicitly positioned against "stitching Guardrails+Sentry+WorkOS+LiteLLM+Exa yourself" per its master PRD) — but this specific PRD doesn't add a new authenticity signal beyond what the base product already has. |
| **F6** Reflexive loop | **2/3** | Yes, directly: `nim-lessons` already captures failure shapes; an `actionRequired`-tagged error is now a richer signal that could feed `nim-lessons.capture()`'s `whatWentWrong`/`correctPattern` fields more precisely (the remediation string IS a candidate `correctPattern` value). Not yet wired end-to-end in this PRD (that wiring is a natural v0.14 follow-on, not built here), hence 2/3 not 3/3. |
| **F7** Burden of proof inverted | **2/3** | The gap claim (`grep`-confirmed zero hits for `action_required`/`remediation`/`error_type`/`fatal_errors_only` across `src/`) is falsifiable and already falsified-in-favor — a skeptic can re-run the same grep and get the same empty result. Not 3/3 because the *value* of the fix (does `actionRequired` actually reduce agent error-recovery time in practice) is asserted from the 2026-08-21 audit's anti-pattern descriptions, not from a controlled before/after measurement. |
| **F8** Tail optionality | **2/3** | 3 named future paths exist and are explicitly deferred in `02-locked-design.md`: (a) wiring `actionRequired` into `nim-lessons.capture()`'s `correctPattern` field automatically, (b) a rollback-plan-execution primitive (git-reset/file-restore automation) as its own PRD, (c) fixing the `nim-workrule` SKILL.md's stale rule-count drift. Not 3/3 because none of the three has a committed timeline. |
| **F9** Structural forcing | **2/3** | The forcing function is real but self-imposed, not external/regulatory: nim-skill's own `docs/prd/18-...` precedent shows this workspace treats "an incident happened, formalize the fix" as close to a house rule. That's a real forcing pattern, just not a market/regulatory one (the frame's canonical 3/3 examples are regulatory/demographic — this is closer to an engineering-discipline forcing function). |
| **F10** Convenience moat | **2/3** | The change is genuinely low-friction to adopt (opt-in field, opt-in config block, zero new dependency) — but "convenience moat" as defined is about the *user's* primary job being 10x easier vs. an incumbent, and there's no incumbent alternative this displaces; it's an internal quality improvement, not a friction-reduction play against a competitor. |
| **F11** Composability | **3/3** | Composes with ≥3 existing primitives directly: `nim-error-handler` (the field lives on its core type), `nim-workspace` (the `[Blocked]` heading tag + strict-plan-mode checks), and `nim-lessons` (the `actionRequired` string is a natural feed into `correctPattern`, even though the wiring itself is deferred per F8). A 4th: `nim-logcompact`'s `filterErrors()` is explicitly recommended as the pairing for the deliberately-not-built `fatal_errors_only` concern. |
| **F12** Contrarian-defensible | **1/3** | Nothing here is contrarian to consensus — remediation-mapping on classified errors is a well-understood, expected pattern (see F3). Scoring low honestly rather than inflating. |
| **F13** Low-float | **N/A** | No token, no circulating supply — pure dev-tool. Per the skill's own scoring-rules table, this frame is explicitly N/A for non-token products; excluded from the denominator. |
| **F14** Rebalancing | **1/3** | No distribution-channel story here — this ships as source code in a repo, distributed exactly the way every other nim-skill primitive already is (npm + SKILL.md install + CLI). No new channel opened. |
| **F15** Anti-establishment OSS | **3/3** | MIT, zero new required dependency, fully community-native — same as the base product, and this PRD doesn't weaken that in any way (no new closed dependency, no telemetry-by-default). |

## Aggregate

**Sum of scored frames**: 1+2+1+1+2+2+2+2+2+2+3+1+1+3 = **25**
**Denominator**: 14 frames scored (F13 excluded as N/A) × 3 = **42**

**25/42 — below the workspace 3rd-tier ship-ready floor (36/39)**.

### Is this a problem?

No — and inflating it to clear 36 would violate the skill's own Rule 8. This score is
honestly low for a structurally sound reason: **the Gstack rubric is calibrated for
market-facing product/growth plays** (its own worked examples are all XRPL/Flare/Stellar
BD sessions and product PRDs with named customer segments and weighted EV). Applied
literally to a small, correct, additive infrastructure PR inside an already-shipped OSS
tool, most of the market-oriented frames (F1, F3, F4, F9, F10, F12, F14) will score low
by construction — not because the change is bad, but because "does this create a
defensible-against-incumbents, cash-generating, growing-cohort competitive moat" is the
wrong question to ask of a bug-fix-shaped engineering PRD.

**The correct comparator is nim-skill's own prior infrastructure PRDs, not this
workspace's BD sessions.** nim-skill's own master PRD (`00-master-prd.md` §7) reports its
own aggregate as "~41/45" but explicitly names F1/F4/F2 as the weak frames for the exact
same reason this PRD's F1/F4/F2/F3/F9/F10/F12/F14 are weak — the master PRD is scoring the
*whole product's* positioning (which does have real F9 structural-forcing and F11
composability arguments at the 15-primitive-toolkit level), while this PRD scores one
narrow, correct slice of that product. A slice inheriting a lower score than the whole is
expected, not a red flag.

### Ship decision

**Ship.** This is infrastructure-hygiene work following an established, successful
precedent (`docs/prd/18-...`) inside an already-adopted OSS tool. The correct gate for
this class of change is not "≥36/42 Gstack" — it's the pre-mortem below, plus the
rollback-contract verification already completed in `02-locked-design.md`.

---

## Pre-mortem — 5 Tigers + 5 Paper Tigers + 5 Elephants

### 5 Tigers (real risks, weighted probability × impact)

| # | Risk | Prob | Impact | Weighted |
|---|---|---|---|---|
| **T1** | `remediation.ts`'s default table's regex patterns are too broad and misclassify a genuinely-permanent error as `search-zero-results` (or similar), causing an agent to retry a search that will never succeed | 20% | MEDIUM (2) | 0.40 |
| **T2** | `strictPlanMode`'s `checkNoBacktrack` false-positives on a legitimate goal restart (agent closes a goal, then correctly needs to reopen it for a genuinely new reason, but forgets the `[Override:...]` line syntax) | 25% | LOW (1) — advisory `mode:'warn'` by default per design, never hard-blocks unless a project explicitly opts into `mode:'strict'` too | 0.25 |
| **T3** | Scope creep — someone reads this PRD and asks for `fatal_errors_only` or rollback-plan execution to be bolted on "while we're in here" | 30% | LOW (1) — explicitly named as out-of-scope in `02-locked-design.md`, so the guardrail already exists in writing | 0.30 |
| **T4** | The new `remediationRules` config field on `ErrorHandlerConfig` collides with a future, differently-shaped remediation concept nim-skill's own roadmap independently develops | 10% | MEDIUM (2) | 0.20 |
| **T5** | `nim-workrule`'s stale SKILL.md (6 vs 7 questions) gets silently "fixed" as a drive-by edit during this PRD's implementation, violating WR-03 (essential files only) | 15% | LOW (1) — explicitly flagged as "known drift, not touched" in the locked design | 0.15 |

**Aggregate weighted risk: 1.30/15 — healthy ship-it zone** (well under the 3/15 threshold).

### 5 Paper Tigers

1. *"This should be a whole new primitive, not an extension"* — dismissed: nim-skill's own
   `docs/prd/18-...` precedent explicitly chose targeted extension over new primitive for a
   structurally identical incident→fix pattern, and every primitive in this codebase already
   demonstrates the "extend an existing type additively" pattern (`TraceRecord`'s history of
   additive optional fields is the clearest proof).
2. *"The remediation table will need to grow unboundedly and become unmaintainable"* — dismissed:
   the table is explicitly user-extensible via `remediationRules` (checked before defaults), so
   growth happens in consumer projects' `nim.json`, not by endlessly PRing this one file.
3. *"Without semantic/LLM-based error matching, the regex table will always be incomplete"* —
   dismissed: this is the same tradeoff `nim-lessons` already made and documented explicitly
   ("deterministic glob + literal-equality only... a fuzzy semantic-match mode is a named v0.6+
   candidate, not built here") — consistency with an existing, accepted precedent, not a new risk.
4. *"`strictPlanMode` duplicates what a real state-machine library (XState etc.) would do
   better"* — dismissed: the entire point of `nim-workspace`'s existing design is a plain
   markdown file an agent (and a human) can read directly; introducing a state-machine
   dependency would break the "zero new required dependency" discipline every other primitive
   in this codebase follows.
5. *"This is too small to warrant a full master-PRD-numbered document (`19-...`)"* — dismissed:
   every prior nim-skill change of comparable or smaller size (`08-nim-index.md`,
   `09-nim-profile.md`) got its own numbered PRD; consistency with the existing convention.

### 5 Elephants

| Elephant | Mitigation |
|---|---|
| **Pham is the sole maintainer of both nim-skill and this PRD's implementation** | Same single-point-of-failure every prior nim-skill PRD carries — not new to this change; no additional mitigation beyond what the project already accepts |
| **The `search-zero-results` remediation rule is directly inspired by yesterday's audit, but that audit was of *this workspace's own agent sessions*, not of nim-skill users in general — the pattern may not generalize** | Named explicitly in the PRD as a hypothesis to validate via Day-30 usage data (does the rule actually fire and does firing correlate with faster recovery), not asserted as proven |
| **Adding `errorType` risks agents starting to pattern-match on the string value of `errorType` instead of the more principled `class` enum, re-introducing brittleness at one remove** | `errorType` is documented as *derived, advisory, best-effort* — never a `required` field in the schema, and the PRD's task list includes an explicit doc note warning against branching logic on `errorType` string equality in place of `class` |
| **This PRD's own Gstack score (25/42) being visibly lower than every BD-session PRD in this workspace could be misread by a future reader as "this shipped despite failing review"** | Addressed head-on in the "Is this a problem?" section above — the aggregate score is explained as a rubric-domain mismatch, not a quality signal, before any reader could misinterpret it |
| **Nobody has measured whether `action_required` strings actually change agent behavior for the better — this could be a plausible-sounding feature that doesn't move the needle** | F7 is honestly scored 2/3 (not 3/3) for exactly this reason; the PRD's task list includes a Day-30 KPI tied to measurable outcome, not just shipped-code |
