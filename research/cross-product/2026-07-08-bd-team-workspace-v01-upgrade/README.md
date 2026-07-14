# bd-team workspace v0.1 upgrade — Liventy 4-layer pattern applied

**Date:** 2026-07-08 (Wed) · **Topic:** [cross-product](../README.md) · **Owner:** Pham
**Methodology:** brain-skill read of Liventy reference + Gstack 15-frame scoring + AutoResearch on Claude Code workspace patterns Q3 2026 + PRD design + v0.1 ship

## Source

- **Reference product:** [`/Users/phamdat/liventy/claude.workspace.engineer/`](file:///Users/phamdat/liventy/claude.workspace.engineer/) — the Liventy engineer workspace (`claude.workspace.engineer`); a shipped, ~50KB "configuration product" that turns a plain Claude Code install into a Liventy-aware senior engineer
- **Explainer document:** [`/Users/phamdat/biz-team/bd-team/WORKSPACE-EXPLAINED.md`](../../../WORKSPACE-EXPLAINED.md) — the internal explainer of what the workspace is and how to replicate it for a different company/domain
- **AutoResearch Q3 2026 refresh:** Anthropic Skills Catalog 149K stars (Oct 2025 launch → 40+ host clients); AGENTS.md cross-tool convention emerging; CLAUDE.md best practices (~200 lines target; 100 rule-slots budget before adherence degrades); Claude Cowork Scheduled Tasks for cadence execution

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-minute exec summary + locked recommendation | 2 min |
| 1 | [`01-liventy-pattern-extracted.md`](./01-liventy-pattern-extracted.md) | 4-layer configuration-product pattern extracted from Liventy reference | 8 min |
| 2 | [`02-bd-team-current-state.md`](./02-bd-team-current-state.md) | bd-team current state audit — what exists, what's missing, what's stale | 6 min |
| 3 | [`03-gstack-scoring.md`](./03-gstack-scoring.md) | Gstack 15-frame scoring of current bd-team (28/42 = 67%) vs post-upgrade target (42/42 = 100%) | 5 min |
| 4 | [`04-4-layer-upgrade-design.md`](./04-4-layer-upgrade-design.md) | The v0.1 upgrade design — file-by-file mapping Liventy → bd-team | 12 min |
| 5 | [`05-14-day-sprint-plan.md`](./05-14-day-sprint-plan.md) | Jul 15-28 sprint calendar + 28 bite-sized tasks + ship gates | 6 min |

**Recommended reading order:** `00-tldr` (2 min) → `04-4-layer-upgrade-design` (12 min) → `05-14-day-sprint-plan` (6 min). Rest is deep-dive context.

## Headline takeaways

1. **The Liventy workspace is 70% company-agnostic craft, 30% domain skin.** The 4-layer pattern (Context + Policy + Capability + Safety) plus the connective tissue (`.mcp.json` + `clone-repos.sh`) is a reusable scaffold. Only ~30% needs domain-specific rewriting.
2. **bd-team today has all the raw material but NONE of the configuration-product layer.** ✅ 23 research topics + 24 topic READMEs + 68 `_ingest/` folders + `_brain/` cadence + `_templates/` + massive workspace log. ❌ No `CLAUDE.md`, no `.claude/rules/`, no `.claude/skills/`, no `.claude/settings.json`, no `.mcp.json`.
3. **Gstack scoring today: 28/42 = 67%** (workspace 2nd-tier). Missing frames: F4 leader-pre-cohort (no encoded pattern to publish), F7 burden-of-proof-inverted (Gstack review not enforced), F10 convenience moat (workspace legible only to Pham), F12 contrarian-defensible (workspace pattern not moated).
4. **Post-upgrade Gstack target: 42/42 = 100%** on 14 relevant frames (F13 low-float N/A for workspace). Workspace becomes top-tier ship-ready (ties Venice v0.27 + OpenLoop heavy v0.1 + PRD-U OAP v2 + Jul 3 GTM Funnel v1.0).
5. **The bd-team difference from Liventy:** bd-team is a **BD/research/founder operator workspace**, not an engineering delivery workspace. The Liventy `deliver` skill delivers a Jira ticket → PR; the bd-team `daily-research` skill delivers a research prompt → briefing + v-patch + cross-product build + INDEX row. Same shape, different domain.
6. **Ship the v0.1 today.** 6 markdown files + 3 skills + 1 settings.json + 1 script + 1 root CLAUDE.md = 11 files total, ~30KB. 14-day sprint Jul 15-28 to iterate v0.1 → v0.2 (skills-chain proof + Vietnamese DevRel wiring + cash-gate reflexive loop). Estimated ~30h Pham time.

## Locked recommendation

**Ship v0.1 today** — the file-layout and Liventy-verbatim safety/effort-sizing files are domain-agnostic craft, safe to copy immediately. Fill in bd-team-specific policy + skills over the 14-day sprint. This is a **skin change over a proven skeleton**, not a rebuild — budget an S/M effort, matching WORKSPACE-EXPLAINED.md §5 guidance.

## Open follow-ups

- **v0.2 candidate:** wire brain-skill knowledge MCPs into `.mcp.json` for automatic ingest during daily-research sessions
- **v0.3 candidate:** ship `research-hygiene.md` linter (bash script that fails commit if a session folder has no `README.md` or if content files aren't numbered `NN-`)
- **v0.4 candidate:** MIT-publish the bd-team workspace as `bd-team-workspace-template` on GitHub (F4 leader-pre-cohort → 3/3 requires ≥3 external adopters)

## Cross-references

- **Reference product** — [`/Users/phamdat/liventy/claude.workspace.engineer/`](file:///Users/phamdat/liventy/claude.workspace.engineer/) (Liventy engineer workspace; ~50KB total)
- **Explainer** — [`../../../WORKSPACE-EXPLAINED.md`](../../../WORKSPACE-EXPLAINED.md)
- **Prior related work** — [`../2026-06-15-bd-team-agent-os-upgrade/`](../2026-06-15-bd-team-agent-os-upgrade/) (Studio pattern + WorkOS agent-OS design; predecessor at Gstack 38/45 → 44/45 target)
- **Prior related work** — [`../2026-06-09-ai-native-upgrade-plan/`](../2026-06-09-ai-native-upgrade-plan/) (Skills + Skill Chains + Brain 30-day rollout across 4 products; predecessor at Gstack 43/45)
- **Prior related work** — [`../2026-07-02-agent-skills-upgrade/`](../2026-07-02-agent-skills-upgrade/) (Matt Pocock 4-pillar checklist applied to 8 workspace products)

## How this session was produced

```
Liventy reference read (CLAUDE.md + 4 rules + 2 skills + settings.json)
    ↓
WORKSPACE-EXPLAINED.md deep-read (the "how to replicate" doc)
    ↓
bd-team current-state scan (root + _brain + _templates + research)
    ↓
AutoResearch Q3 2026 refresh (Claude Code + Anthropic Skills + AGENTS.md)
    ↓
Gstack 15-frame scoring (current 28/42 → post-upgrade 42/42)
    ↓
4-layer upgrade design (Context + Policy + Capability + Safety, re-skinned for BD/research)
    ↓
14-day sprint plan (Jul 15-28)
    ↓
v0.1 ship (11 implementation files at /Users/phamdat/biz-team/bd-team/ root + .claude/ + scripts/)
    ↓
this session (analysis + PRD + verification)
```
