# 04 — PRD package: Skill Install & Integration v1 (PRD-I)

Master **PRD-I** + 4 sub-PRDs (I1-I4). All additive, all behind the existing
`FEATURE_HYPERMOVE_TOOLS` flag (opt-out; byte-identical rollback when off).

## Master PRD-I — objective + invariants

**Objective.** Turn "a skill exists on the gateway" into "an agent has installed
and is calling it" via a layered install whose hero is a copy-paste prompt.

**Success (Day-30):** ≥50 install-prompt copies · ≥25 skills installed to a host
dir · ≥10 skills installed **and** first-called via `skill.*` (the two-mode proof)
· ≥1 external (non-Pham) agent completes a copy-prompt install.

**Invariants:**
1. **Two-mode install.** Every install path must be able to wire *both* the
   autoloading `SKILL.md` and the harnessed MCP tool. A file-only or MCP-only
   install is a degraded path, never the default.
2. **Zero per-host installer code in the hero.** D1 offloads host-detection + file
   placement to the agent; HyperMove maintains a prompt template + a per-host hint
   table (data), not N installers.
3. **Additive + flag-gated.** Flag off → `skills.install` returns exactly today's
   shape; routes 404 as before.
4. **Harness is non-optional.** No install path may return a way to run a skill
   that bypasses `skill.<name>` (and therefore the harness).

## PRD-I1 — Copy-install-prompt generator (HERO · ~6h · **landed this session**)

**Scope.** Extend the `skills.install` MCP tool + add a public HTTP route so any
agent gets a ready-to-execute install prompt.

- `skills.install(name)` now returns, in addition to today's fields:
  - `installPrompt` — the **universal** copy-paste block (see `05-…`): connect MCP
    → fetch SKILL.md (via `GET /api/skills/<name>` or the `skills.install` tool) →
    save to the host's skills dir → confirm `skill.<name>` is callable.
  - `installPromptsByHost` — tightened variants for `claude-code`, `cursor`,
    `codex`, `opencode`, `gemini`, `windsurf`, `copilot`, `generic`.
  - `mcpConnect` — the exact MCP add-server lines per host (`claude mcp add
    --transport http hypermove <url>`; Cursor/VS Code `mcp.json` snippet; deep-link
    URL).
  - `fetchUrl` — the public raw-SKILL.md URL (D5).
- Add `skills.install_prompt(name, host?)` convenience tool that returns *just* the
  copy-paste string (so a `/tools` "Copy" button and an agent can grab it directly).
- **D5** public routes (Next App Router):
  - `GET /api/skills` → list of skill manifests (JSON).
  - `GET /api/skills/[name]` → `?format=md` returns raw `SKILL.md` (text/markdown);
    default returns `{ manifest, "skill.md", "hypermove.json", installPrompt,
    mcpConnect }` (JSON). Public, read-only, no metering (it's discovery/install,
    not execution).

**Acceptance:** an agent handed the `installPrompt` string, with the live MCP
endpoint reachable, ends with (a) a `SKILL.md` in its skills dir and (b) a
successful `skill.<name>` call. Typecheck clean.

**Tasks (I1):**
- I1-a `skills/install-prompt.ts` — `buildInstallPrompt(skill, host)` +
  `HOST_HINTS` table (per-host skills dir + mcp-connect line).
- I1-b extend `skills/index.ts` `skillsInstallTool` to include `installPrompt`,
  `installPromptsByHost`, `mcpConnect`, `fetchUrl`; add `skillsInstallPromptTool`.
- I1-c `src/app/api/skills/route.ts` (list) + `src/app/api/skills/[name]/route.ts`
  (raw md + JSON).
- I1-d typecheck.

## PRD-I2 — `/tools` page install UX (~10h · sprint)

**Scope.** The public `/tools` catalog page renders, per skill: a **"Copy install
prompt"** button (copies `installPrompt`), a **host picker** (swaps the variant),
one-click **"Add to Cursor" / "Add to VS Code"** deep-link buttons (D3), and a
**"Connect MCP"** snippet with copy button. Skill card shows harness badges
(error-handler / sentinel / output-enforcer) + tier + price.

**Tasks:** I2-a `/tools` route + `SkillCard` + `InstallModal`; I2-b host-picker
state + clipboard; I2-c deep-link URL builders (Cursor base64 / VS Code); I2-d
harness-badge component; I2-e Lighthouse ≥90 mobile.

## PRD-I3 — `npx hypermove add` CLI (~8h · sprint)

**Scope.** A tiny published package `hypermove` (bin) that runs the same steps the
prompt describes, deterministically: detect host → `GET /api/skills/<name>?format=md`
→ write to host skills dir → wire MCP (`claude mcp add …` or edit `mcp.json`) →
print the callable tool name. `--project` vs `--user` scope (mirrors
`gh skill install`). `npx hypermove add <name>` and `npx hypermove list`.

**Tasks:** I3-a CLI scaffold + arg parse; I3-b host-detect + skills-dir map; I3-c
fetch + write SKILL.md; I3-d mcp wire (claude/cursor/vscode/codex); I3-e publish
`hypermove@0.1.0`; I3-f swap the `skills.install` `install` field from the phantom
command to the real one.

## PRD-I4 — Install telemetry (~4h · sprint)

**Scope.** Record install funnel via the existing observability sink:
`install.prompt_copied` (host, skill), `install.file_placed` (self-reported by the
prompt's confirm step, best-effort), `install.first_call` (fires when
`skill.<name>` is first called by a session that copied the prompt). Surface on the
telemetry dashboard: copies → installs → first-calls per skill.

**Tasks:** I4-a `AgentEvent` kinds; I4-b emit from route + `skills.install_prompt`;
I4-c first-call correlation in the gateway; I4-d dashboard tiles.

## Sprint shape

| Sub-PRD | Hours | When |
|---|---|---|
| **I1 (hero)** | ~6 | **landed this session** |
| I2 /tools UX | ~10 | sprint W1 |
| I3 npx CLI | ~8 | sprint W1-2 |
| I4 telemetry | ~4 | sprint W2 |
| **Total** | **~28** | ~1 week |

## Landed this session

Implemented in `hypermove-app` (all PRD-I1):

- `src/lib/skills/install-prompt.ts` — `buildInstallPrompt()` + `HOST_HINTS` +
  `mcpConnectLines()`.
- `src/lib/skills/index.ts` — `skills.install` now returns `installPrompt` +
  `installPromptsByHost` + `mcpConnect` + `fetchUrl`; new `skills.install_prompt`
  tool.
- `src/app/api/skills/route.ts` + `src/app/api/skills/[name]/route.ts` — public
  list + raw-SKILL.md / JSON fetch target.

Verification: `tsc --noEmit` exit 0. (See `06-…` for the harness/rollback proof
and the pre-mortem.)
