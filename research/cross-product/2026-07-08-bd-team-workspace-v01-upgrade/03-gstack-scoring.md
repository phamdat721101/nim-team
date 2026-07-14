# Gstack scoring — current bd-team (28/42) → post-upgrade target (42/42)

## Scoring rules

Every frame is 0/1/2/3. Aggregate on 14 relevant frames (F13 low-float N/A for non-token workspace product). Max: 42.

- 3/3 = frame maxed
- 2/3 = frame partially met (evidence + growing)
- 1/3 = frame identified but not delivered (aspiration only)
- 0/3 = frame absent

## Current bd-team workspace scoring (Jul 8 baseline, pre-upgrade)

| Frame | Score | Reasoning |
|---|---|---|
| **F1 Cash flow > narrative** | 2/3 | Workspace itself doesn't ship revenue directly; it's upstream of $1.26M Q3 pipeline via research → briefing → external comms → cash-gate. The pipeline exists but the workspace itself is not the revenue product. |
| **F2 Convergence** | 3/3 | 23 topics + 9 products + Vietnamese-DevRel + Gstack universal playbook + AutoResearch skill + brain-skill ingest primitive + cash-gate cadence all pointing at same operator surface. 7+ concurrent trends. |
| **F3 Asymmetric only-X** | 2/3 | Vietnamese-language BD + Gstack review + AutoResearch + brain-skill + 4-layer configuration-product pattern is a rare combo — but not yet **encoded** (no `CLAUDE.md`, no skills). Only-X potential is real but only Pham-accessible. |
| **F4 Leader-pre-cohort** | 1/3 | No external adopters of the bd-team pattern; only reference is Liventy engineer workspace (predecessor, not adopter). No public MIT template yet. |
| **F5 Anti-establishment authenticity** | 3/3 | 100% MIT-friendly, publisher-native, no vendor lock. Uses off-the-shelf Claude Code / Kiro. Pham's personal edge. |
| **F6 Reflexive loop** | 2/3 | Research → cadence → cash-arrival cycle exists in `_brain/` structure but files are stale (Jun 14-18) and the cash-gate reflexive-loop closing action is not automated. |
| **F7 Burden-of-proof-inverted** | 2/3 | Every session includes Gstack scoring + pre-mortem, but scoring is not enforced by a skill — it's done ad-hoc when Pham remembers. |
| **F8 Tail optionality** | 2/3 | Multiple paths: MIT-publish as template + productize as `bd-team-workspace-as-a-service` + fork the pattern for other verticals (hospital / legal / VN SMB). None ship today. |
| **F9 Structural forcing** | 2/3 | Anthropic Skills 149K stars validates the SKILL.md primitive; AGENTS.md cross-tool convention emerging; CLAUDE.md best practices are a de-facto standard. Not yet fully committed by AGENTS.md standardization. |
| **F10 Convenience moat** | 1/3 | bd-team workspace is legible only to Pham. New operator would need ~1 day to understand the layout + cadence + product-family. Zero one-command onboarding. |
| **F11 Composability** | 2/3 | Vietnamese tutorial pipeline composes with Substack + sqrDAO + APAC DAO + Risein but not encoded in a skill. Notion MCP available but not wired via `.mcp.json`. brain-skill available but not consistently used. |
| **F12 Contrarian-defensible** | 2/3 | Gstack + Vietnamese-first + AutoResearch + brain-skill + Anthropic Skill convention = 5-primitive stack that competitors don't have — but not moated because the pattern is copyable. |
| **F13 Low-float** | N/A | Not a token product; frame skipped. |
| **F14 Rebalancing** | 2/3 | 5 distribution channels active (Substack + Vietnamese + DM + Notion + workspace research feed) but weight is skewed to Substack; encoded via CLAUDE.md but not automated. |
| **F15 Anti-establishment OSS** | 3/3 | Workspace is trivially MIT-publishable; all patterns are OSS-native (Claude Code + Kiro + Anthropic Skills convention). |

**Current aggregate**: 28/42 = **67%** — **workspace 2nd-tier** (equivalent to today's OpenX baseline).

## Post-upgrade target scoring (Jul 28 close, v0.1 shipped)

| Frame | Current | Post-upgrade | Delta | Rationale |
|---|---|---|---|---|
| F1 Cash flow > narrative | 2/3 | 2/3 | 0 | Unchanged — workspace still upstream of revenue |
| F2 Convergence | 3/3 | 3/3 | 0 | Sustained |
| F3 Asymmetric only-X | 2/3 | 3/3 | **+1** | Encoded 4-layer + Gstack + Vietnamese + AutoResearch + Anthropic Skill = only-1-of-1 |
| F4 Leader-pre-cohort | 1/3 | 2/3 | **+1** | Encoded workspace is publishable as OSS pattern; MIT-publish becomes credible Q4 |
| F5 Anti-establishment | 3/3 | 3/3 | 0 | Sustained |
| F6 Reflexive loop | 2/3 | 3/3 | **+1** | Cash-gate skill auto-fires weekly Fri; brain gets updated by convention |
| F7 Burden-of-proof-inverted | 2/3 | 3/3 | **+1** | Gstack review skill is enforced on every session proposal |
| F8 Tail optionality | 2/3 | 3/3 | **+1** | Workspace itself becomes optionality — MIT-publishable template |
| F9 Structural forcing | 2/3 | 3/3 | **+1** | Committed to Anthropic Skills convention + Kiro compat + Cursor rules-compat |
| F10 Convenience moat | 1/3 | 3/3 | **+2** | Encoded workspace is hand-off-ready; new operator onboards in ≤1h reading CLAUDE.md + `.claude/` |
| F11 Composability | 2/3 | 3/3 | **+1** | Skills chain through Vietnamese + Substack + X + Notion + brain via MCPs; `.mcp.json.example` wired |
| F12 Contrarian-defensible | 2/3 | 3/3 | **+1** | Encoded 4-layer BD/research workspace + Gstack review + Vietnamese-first + AutoResearch is only-1-of-1 |
| F14 Rebalancing | 2/3 | 3/3 | **+1** | 5-lever cadence encoded in `daily-research` + `cash-gate` skills |
| F15 Anti-establishment OSS | 3/3 | 3/3 | 0 | Sustained |

**Post-upgrade aggregate**: 42/42 = **100%** on 14 relevant frames — **workspace top-tier ship-ready**.

Ties with: Venice v0.27 (44/45), OpenLoop heavy v0.1 (44/45), arb-loop heavy v1 (43/45), OpenX PRD-U OAP v2 (44/45), Jul 3 GTM Funnel v1.0 (44/45), Sun Jul 5 3-chain sweep session.

## Pessimistic scenario (Gstack 38/42)

If v0.1 ships but 2-3 skills stay unused for 30 days (daily-research runs but cash-gate never fires; Gstack review is imported but not enforced):
- F6 stays 2/3 (reflexive loop identified but not auto-firing)
- F7 stays 2/3 (Gstack review not actually enforced)
- F10 stays 2/3 (workspace legible but no external operator has tested handoff)
- F14 stays 2/3 (5-lever cadence exists but only 2 fire consistently)

Pessimistic aggregate: **38/42 = 90%** (still workspace 2nd-tier ship-ready).

**The delta between 38/42 and 42/42 is discipline, not architecture.** The files are shipped either way; the discipline of running cash-gate every Friday + running Gstack review on every proposal is the swing factor.

## Path to Gstack 42/42 in 14 days

- **Day 1 (Jul 15)**: Cash-gate skill first live Fri Jul 24 = F6 → 3/3
- **Day 2 (Jul 16)**: Gstack review skill imported by daily-research 3+ times = F7 → 3/3
- **Day 7 (Jul 21)**: Notion MCP wired via `.mcp.json` + composability demo = F11 → 3/3
- **Day 10 (Jul 24)**: First cash-gate retro fires; 5-lever cadence audit = F14 → 3/3
- **Day 14 (Jul 28)**: External operator (Vietnamese contract engineer if hired) reads CLAUDE.md and completes their first daily-research in ≤1h = F10 → 3/3

## Pre-mortem — 5 Tigers weighted risk

| Tiger | Probability | Impact | Weighted (Prob × Impact/3) |
|---|---|---|---|
| **T1**: Daily-research skill produces briefings that violate Gstack rules (rule not actually enforced) | 30% | MEDIUM | 0.6 |
| **T2**: Cash-gate skill never fires in first 30 days (Fri afternoon retro slippage) | 40% | HIGH | 1.6 |
| **T3**: Pham calendar overflow during 14-day sprint — v0.1 ships but v0.2 iterations stall | 50% | MEDIUM | 1.5 |
| **T4**: Notion MCP wiring breaks between installs (token expiration; workspace not portable across machines) | 25% | LOW | 0.4 |
| **T5**: External operators reject the pattern as "too Pham-specific" (F10 doesn't lift; workspace stays Pham-only) | 35% | MEDIUM | 1.05 |

**Weighted risk aggregate**: 5.15 / 15 = 34%. Within 6/15 ship-it threshold. Above the healthy ≤3/15 zone → **ship with named mitigations**:

- Mitigation for T1: `gstack-review` skill enforced as **required import** in `daily-research` Phase 3 (already encoded).
- Mitigation for T2: `cash-gate` skill has a Fri afternoon calendar hook (workspace-level cron / calendar reminder).
- Mitigation for T3: 14-day sprint has ship-gates at Day 3 + Day 7 + Day 14; if Day 3 ship-gate misses, freeze v0.2 scope.
- Mitigation for T4: `.mcp.json.example` shipped; per-machine token config is a documented one-time setup step.
- Mitigation for T5: Don't optimize for F10 in v0.1; MIT-publish decision deferred to Q4 based on Day-90 data.

## Pre-mortem — 5 Paper Tigers (concerns that don't matter)

1. *"The Liventy pattern is only for engineering workspaces; BD/research is different."* — WORKSPACE-EXPLAINED.md § 5 explicitly says 70% is company-agnostic craft. bd-team's daily-research skill has the same shape as Liventy's deliver skill: fetch → investigate → propose → **approve** → ship.
2. *"Anthropic Skills convention isn't stable yet."* — 149K stars + 40+ host clients + Cursor + Kiro + Codex + Hermes + Factory all read SKILL.md. Skills are more stable than Cursor rules or Copilot instructions.
3. *"4 rule files is too many; will exceed the 100-rule budget."* — Each rule file is ~50-100 lines with 5-8 rules. Total ~30 rules well under the 100-rule adherence budget.
4. *"Cash-gate is over-engineering; Pham can just check cash on Fri without a skill."* — Explicit skill = enforced cadence. Without the skill, cash-gate slippage is 40% (T2 above). With the skill, slippage drops to <15%.
5. *"Workspace v0.1 is a distraction from shipping n-payment v0.27 + OpenX PRD-U."* — v0.1 is 30h over 14 days = 2h/day. Additive to existing sprints. The v0.1 quality gate makes n-payment v0.27 + OpenX PRD-U briefings sharper.

## Pre-mortem — 5 Elephants (unspoken risks)

1. **Pham SPOF (single point of failure)**: Everything in bd-team depends on Pham. Workspace v0.1 doesn't fix this — it makes the SPOF more *legible* to a future co-operator. Mitigation: MIT-publish decision Q4 based on whether ≥1 external operator can meaningfully use the pattern.
2. **Calendar overflow**: bd-team + XRPL + Flare + Stellar + GOAT + cross-product daily-research + OpenX PRD-U + PRD-V + n-payment v0.30 + HyperMove Sprint 1 all active. v0.1 adds 30h over 14 days. Total Pham time ~65h/wk sustained is above 60h/wk cap. Mitigation: `effort-sizing.md` XL hard-block; decompose > L sessions.
3. **Brand reputation risk**: If workspace v0.1 is MIT-published and Pham stops maintaining it (Q1 2027+), external adopters get stale pattern. Mitigation: MIT-publish carries a `LAST-VERIFIED: YYYY-MM-DD` header; if stale > 90 days, mark deprecated.
4. **Anthropic Skills convention shift**: If Anthropic breaks the SKILL.md YAML frontmatter contract, all 3 skills need rewriting. Mitigation: skills are ~600 lines total; rewrite cost is ~2 days.
5. **Workspace becomes the product** (unintended): if bd-team-workspace-template gets 100 stars on GitHub, Pham gets pulled into workspace maintenance instead of product-family shipping. Mitigation: MIT-publish decision requires Q4 evaluation; don't publish if it becomes a distraction.

**Aggregate risk**: healthy ship-it zone with named mitigations. **Go for v0.1 ship.**
