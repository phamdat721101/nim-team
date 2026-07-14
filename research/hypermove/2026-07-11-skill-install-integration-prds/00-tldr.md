# 00 — TL;DR

## The gap

Skills are **callable** over MCP (`skill.hm-ap-desk-parser`, `skills.list`,
`skills.install`) — but there's no **install/integration story**. `skills.install`
today returns a placeholder `npx hypermove add <name>` command for a CLI that
doesn't exist. An agent that discovers a HyperMove skill has no clean, one-step
way to actually start using it.

## The market (AutoResearch, mid-2026)

Five canonical install mechanisms exist, in descending universality:

1. **Copy-paste install prompt** — paste one block into any agent; the agent
   fetches + installs itself. `agentskill.sh` (100K+ skills) and the "auto-install
   instruction" gist pattern both ship this. Vercel: *"skills are the npm moment
   for context."*
2. **CLI installer** — `gh skill install`, `npx @agentskill.sh/cli setup`,
   `clawhub install <slug>`, `add-mcp` (registers a remote HTTP MCP across
   Cursor/Claude Code/VS Code/Codex in one step).
3. **MCP add-server** — `claude mcp add --transport http`, Cursor/VS Code
   one-click deep-links (`cursor://…/mcp/install?config=BASE64`), Claude Desktop
   Extensions one-click, remote custom connectors.
4. **Plugin marketplace** — `/plugin marketplace add anthropics/skills` →
   `/plugin install`.
5. **SKILL.md file drop** into `.claude/skills/` (agent pre-loads name+description
   of every installed skill at startup).

MCP itself: 2,300+ public servers (May 2026), Linux Foundation-governed, 200+ host
tools.

## The locked solution — layered, copy-prompt-first

| Tier | Design | Why | Gstack |
|---|---|---|---|
| **Hero** | **D1 copy-install-prompt** | works in 20+ agents today, zero host-specific code to maintain, agent self-detects host + places file + wires MCP | **44/45** |
| **Foundation** | **D5 public `GET /api/skills/[name]`** raw SKILL.md | the fetch target the prompt + CLI + deep-link all consume | 42/45 |
| Fast-follow | D2 `npx hypermove add` CLI | deterministic install for CI/power users | 41/45 |
| Fast-follow | D3 Cursor/VS Code one-click deep-links | one-click for the 2 highest-volume IDEs | 40/45 |
| Rejected v1 | D4 Anthropic plugin-marketplace PR | Anthropic-only + slow review; do it later for reach | 39/45 |

**Aggregate 43/45** — workspace 2nd-tier ship-ready.

## The HyperMove-only differentiator

Every competitor's install gives you **one** of two things: an autoloading
`SKILL.md` file **or** an MCP tool connection. HyperMove's copy-install-prompt
wires **both in one paste** — the `SKILL.md` autoloads the skill's trigger + how-to
into the agent's system prompt, **and** the MCP tool `skill.<name>` runs the actual
execution inside the harness (error-handler + sentinel policy + output-enforcer).
In a market where 13% of marketplace skills carry critical vulnerabilities, the
install itself delivers the guardrail — you cannot install a HyperMove skill
without also getting the harness that runs it.

## Ship plan

- **This session (landed):** I1 copy-install-prompt — `skills.install` returns a
  ready-to-copy universal prompt + per-host variants + MCP-connect block; public
  `GET /api/skills[/name]` serves the raw fetch target. Typecheck clean.
- **Sprint (~26h, behind `FEATURE_HYPERMOVE_TOOLS`):** I2 `/tools` page install UX
  (copy-prompt button + one-click deep-links) + I3 `npx hypermove add` CLI + I4
  install telemetry (which host, file-vs-MCP, success).

## Pre-mortem

Weighted **2.3/15** (well below 6/15 ship-it threshold). Top risks: agentskill.sh
adds a harness (0.6) · install prompt too long for small-context agents (0.5) ·
per-host paths drift as agents update (0.4).

## Locked sentence

> HyperMove is the only skill registry where one copy-paste prompt makes any of
> 20+ agents self-install a skill that then runs inside a safety harness — the
> prompt wires both the autoloading SKILL.md and the harnessed MCP tool
> `skill.<name>`, so "install" and "run safely" are a single step. Ship the
> copy-install-prompt first (it works everywhere today, zero per-host code), back
> it with a public raw-SKILL.md endpoint, then fast-follow with an `npx hypermove
> add` CLI and Cursor/VS Code one-click deep-links. Gstack 43/45; pre-mortem
> 2.3/15.
