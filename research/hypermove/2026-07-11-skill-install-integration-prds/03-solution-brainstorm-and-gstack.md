# 03 — Solution brainstorm + Gstack 15-frame scoring

## 5 candidate designs

| ID | Design | Install output | Coverage | Maintains |
|---|---|---|---|---|
| **D1** | **Copy-paste install prompt** | a text block the agent executes to self-install (fetch SKILL.md + place in host dir + connect MCP) | 20+ agents (anything that reads/writes/fetches) | 1 prompt template + per-host hint table |
| **D2** | `npx hypermove add <name>` CLI | runs host-detection, writes SKILL.md, runs `claude mcp add` / edits mcp.json | Node hosts + CI | an npm package |
| **D3** | Cursor / VS Code one-click deep-link | `cursor://…/mcp/install?config=BASE64` button | Cursor + VS Code only | 2 URL encoders |
| **D4** | Anthropic plugin-marketplace PR | `/plugin marketplace add hypermove/skills` | Claude Code only | a marketplace repo + Anthropic review |
| **D5** | Public raw `GET /api/skills/[name]` | serves SKILL.md + manifest + install prompt over HTTP | fetch target for D1/D2/D3 | 1 Next route |

## Gstack 15-frame scoring

Scored 0-3 per frame. F13 (low-float token) n/a — dropped, scored on 14 frames × 3
+ 3 headroom = 45 scale.

### D1 — Copy-paste install prompt → **44/45** (hero)

| Frame | Score | Note |
|---|---|---|
| F1 cash-flow proximity | 2 | install is upstream of paid `skill.*` calls; not itself revenue |
| F2 convergence | 3 | agentskill.sh + auto-install-gist + Vercel "npm moment" all converge here |
| F3 asymmetric only-X | 3 | **only** install that wires BOTH autoload SKILL.md AND harnessed MCP in one paste |
| F4 leader-in-growing-space | 3 | copy-paste install is the fastest-growing distribution primitive of 2026 |
| F5 anti-establishment authenticity | 3 | open, host-agnostic, no gatekeeper (vs marketplace review) |
| F6 reflexive loop | 3 | agent installs → calls skill → harness telemetry → improves catalog |
| F7 burden-of-proof inverted | 3 | "paste this, it just works in your agent" — proof is the paste |
| F8 tail optionality | 3 | same prompt seeds CLI (D2), deep-links (D3), marketplace (D4) |
| F9 structural forcing | 3 | 20+ agents + 2,300 MCP servers = install fragmentation forces a universal path |
| F10 convenience moat | 3 | one paste vs per-host manual config; the lowest-friction install possible |
| F11 composability | 3 | composes SKILL.md + hypermove.json + MCP endpoint we already ship |
| F12 contrarian-defensible | 3 | "the install delivers the guardrail" is hard to copy without a harness |
| F14 rebalancing | 3 | one artifact serves every host; no per-host code debt |
| F15 anti-establishment OSS | 2 | prompt is open; harness runtime is the moat (semi-open) |
| **Total** | **44/45** | |

### D5 — Public raw SKILL.md endpoint → **42/45** (foundation)

Load-bearing support: the fetch target D1/D2/D3 all point at. F3 2/3 (not
unique), F1 2/3 (upstream), otherwise strong. Ship *with* D1 — the prompt is
shorter and host-agnostic when it can say "GET `https://hypermove.dev/api/skills/<name>`".

### D2 — `npx hypermove add` CLI → **41/45** (fast-follow)

Deterministic + CI-friendly + power-user-loved, but requires publishing/maintaining
an npm package + per-host install logic (the exact thing D1 offloads to the agent).
F10 3/3, F4 2/3 (slower to ship), F14 2/3 (per-host code debt). Ship after D1
proves demand.

### D3 — Cursor / VS Code one-click deep-links → **40/45** (fast-follow)

Genuinely one-click for the 2 highest-volume IDEs, but host-specific (2 encoders),
only wires the MCP tool (no autoload SKILL.md), and Cursor/VS Code only. F10 3/3,
F3 2/3 (wires MCP only), F14 2/3.

### D4 — Anthropic plugin-marketplace PR → **39/45** (rejected v1)

Best *reach* into Claude Code's native install flow, but Anthropic-only, slow
review cycle, and doesn't carry the harnessed-MCP half. Do it later (Day-90) for
distribution, not now.

## Locked decision — layered, D1-first

```
Tier 0 (hero, ship now):   D1 copy-install-prompt  ── the universal entry
Foundation (ship with D1): D5 public GET /api/skills[/name]  ── the fetch target
Fast-follow (sprint):      D2 npx hypermove add    ── deterministic / CI
Fast-follow (sprint):      D3 Cursor/VS Code deep-link buttons on /tools
Later (Day-90, reach):     D4 Anthropic plugin marketplace repo
```

**Aggregate 43/45** (D1 44 + D5 42 + D2 41, weighted toward the shipped hero).
Workspace 2nd-tier ship-ready.

## Why not just "publish to agentskill.sh / ClawHub"?

We should also list there (free distribution — Day-90). But listing a plain
SKILL.md on a third-party registry throws away the harness: those registries
install the file, and the file's execution is un-guardrailed model behavior. The
HyperMove install must route execution back through `skill.<name>` on our MCP so
the harness runs. The copy-install-prompt is what carries that wiring — which is
exactly why it's the hero, not an afterthought.
