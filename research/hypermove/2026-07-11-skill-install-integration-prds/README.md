# HyperMove Skill Install & Integration — PRD Package

**Date:** 2026-07-11 (evening) · **Topic:** HyperMove · **Type:** PRD package + Gstack + AutoResearch

## What this session answers

The 12-skill harness catalog is now implemented and MCP-callable in `hypermove-app`
(`skill.*`, `skills.list`, `skills.install` behind `FEATURE_HYPERMOVE_TOOLS`). The
open question the user posed:

> "complete full PRDs to implement skill, then allow agent to copy prompt to
> install, or use Gstack + AutoResearch to propose the best solution for an
> agent to integrate to use skill."

This package proposes and PRDs the **install/integration layer** — the bridge
between "a skill exists on the HyperMove gateway" and "an agent has installed and
is calling it." The locked answer is a **layered install** whose hero is a
**copy-paste install prompt** that any agent (Claude Code, Cursor, Codex,
OpenCode, Gemini, Copilot, Windsurf, +20 more) can execute to self-install —
placing the autoloadable `SKILL.md` **and** wiring the harnessed MCP runtime in
one paste.

## Files

| # | File | What |
|---|---|---|
| — | [`README.md`](./README.md) | This index |
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute executive summary + locked sentence |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | Current shipped state (skills + skills.install placeholder) |
| 02 | [`02-market-intelligence.md`](./02-market-intelligence.md) | AutoResearch: 5 install mechanisms in mid-2026 |
| 03 | [`03-solution-brainstorm-and-gstack.md`](./03-solution-brainstorm-and-gstack.md) | 5 candidate designs, Gstack 15-frame scored, locked |
| 04 | [`04-prd-package.md`](./04-prd-package.md) | Master PRD-I + 4 sub-PRDs (I1-I4) + tasks |
| 05 | [`05-copy-install-prompt-spec.md`](./05-copy-install-prompt-spec.md) | The hero artifact: universal + per-host install prompts |
| 06 | [`06-gstack-and-pre-mortem.md`](./06-gstack-and-pre-mortem.md) | Aggregate Gstack + pre-mortem (Tigers/Paper Tigers/Elephants) |

## Locked play (one line)

> HyperMove is the only skill registry where **one copy-paste prompt** makes any
> of 20+ agents self-install a skill that then runs inside a safety harness — the
> prompt wires both the autoloading `SKILL.md` and the harnessed MCP tool
> `skill.<name>`, so "install" and "run safely" are a single step, not two.

## Ship slice landed this session

The **I1 copy-install-prompt** slice is implemented in `hypermove-app`
(`skills.install` MCP tool now returns a ready-to-copy universal install prompt +
per-host variants + MCP-connect instructions; a public `GET /api/skills` +
`GET /api/skills/[name]` route serves the raw `SKILL.md` fetch target). Typecheck
clean. See `04-prd-package.md` § "Landed this session."
