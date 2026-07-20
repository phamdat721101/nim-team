# nim-skill massive upgrade — workspace-correctness + repeat-error prevention

**Date**: 2026-07-18 (Sat, off-cadence ad-hoc — user invocation, direct follow-on to the Jul 17 root-cause report)
**Trigger**: user asked to (1) analyze all source code + update context for "product for agent," (2) apply Gstack (Garry Tan) + AutoResearch to learn from all research/memory on how nim-skill improves workspace performance and how to set up the workspace baseline more effectively, (3) finalize a full PRD package with detailed tasks for a massive nim-skill upgrade that makes agents work correctly in the project workspace and prevents repeated small errors.

## The one-sentence finding

**nim-skill is a mature, well-tested agent-execution harness (v0.4.0, 9 primitives, 173 tests) that has never once been wired into bd-team's actual runtime — and the workspace's own safety-hook layer (`.claude/settings.json`) is very likely dead configuration under the Kiro CLI this workspace actually runs on, because bd-team has zero `.kiro/` directory and Kiro's docs give no indication it reads `.claude/` at all.** The Jul 17 incident (2,000+ lines of a different client's Java/Postgres content written into this TypeScript/web3 workspace, a duplicated cost-optimization task, a duplicate skill file) happened with **zero nim-skill invocations logged that day** and possibly zero actual `.claude/` hook enforcement either. This session designs and PRDs the fix on both sides: a new nim-skill v0.5 primitive family (`nim-workspace` + `nim-lessons`) that is hook-native rather than CLI-only, plus the actual `.kiro/agents/*.json` wiring bd-team needs to make the harness mandatory-by-construction instead of optional-by-discipline.

## Files

| # | File | What it covers |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute executive summary — the finding, the fix, the ship plan |
| 01 | [`01-source-grounding.md`](./01-source-grounding.md) | Full source-code audit: nim-skill v0.4.0 architecture, the Jul 17 incident forensics, bd-team's `.claude/` config, the Kiro-vs-Claude-Code hook-format discovery |
| 02 | [`02-autoresearch-2026-agent-harness-market.md`](./02-autoresearch-2026-agent-harness-market.md) | 2026 market state: deterministic-hook enforcement pattern, `claude-creation-guard`, MAST taxonomy, "cross-repo context" as a named benchmarked problem, Context Rot mitigation stack |
| 03 | [`03-gstack-15-frame-review.md`](./03-gstack-15-frame-review.md) | Gstack scoring of current nim-skill state vs. the v0.5 upgrade design |
| 04 | [`04-architecture-nim-workspace-and-nim-lessons.md`](./04-architecture-nim-workspace-and-nim-lessons.md) | Full technical design for the two new primitives + the dual-CLI hook-adapter layer |
| 05 | [`05-prd-master-and-sub-prds.md`](./05-prd-master-and-sub-prds.md) | Master PRD + 4 sub-PRDs (nim-workspace / nim-lessons / hook-adapters / bd-team wiring) |
| 06 | [`06-implementation-tasks.md`](./06-implementation-tasks.md) | Bite-sized task breakdown, ~46 tasks across both repos, with signatures + acceptance tests |
| 07 | [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants, plus an explicit call-out that the Kiro-dead-config claim needs a runtime verification task before it ships as fact |

## Locked sentence

*"nim-skill v0.4.0 has nine well-tested primitives and has never been invoked by the workspace it was built to protect; bd-team's own safety hooks are written in a format the CLI it actually runs on may not even read. The fix is not more advisory tooling — it's two new hook-native primitives (`nim-workspace` for existence + identity + subject-matter gating, `nim-lessons` for a queryable auto-captured error log) wired into both Claude Code and Kiro CLI's actual blocking hook surfaces, so the harness runs by construction on every session instead of by discipline that a stale `product-state.md` and an unread root-cause report already proved doesn't hold under pressure."*
