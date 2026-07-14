# 05 — Copy-install-prompt spec (the hero artifact)

This is the string `skills.install` and `GET /api/skills/[name]` return, and the
`/tools` "Copy install prompt" button copies. Designed to be pasted into any agent.

## Design rules

1. **Self-contained + host-agnostic.** The agent detects its own host and picks the
   right skills dir + MCP-connect line — the prompt gives it the table.
2. **Two-mode by construction.** Step 2 wires the runtime (MCP `skill.<name>`);
   step 3 wires the autoload (`SKILL.md` in the skills dir). Both, one paste.
3. **Fetch target flexible.** The agent can `GET` the public URL *or* call the
   `skills.install` MCP tool — whichever it can reach first.
4. **Confirm + report.** The last step forces a verification the agent reports
   back, so install failures surface (and feed I4 telemetry).
5. **Short.** Fits a small context window; the per-host table is compact.

## Universal prompt (default)

```
You are installing the HyperMove agent-skill "<SKILL_NAME>". Do all steps, then report.

1) CONNECT the HyperMove MCP gateway (remote, Streamable HTTP) using the line for your host:
   • Claude Code:      claude mcp add --transport http hypermove https://hypermove.dev/mcp
   • Cursor / VS Code: add {"hypermove":{"url":"https://hypermove.dev/mcp"}} to your mcp.json
   • Codex / OpenCode / Gemini / Windsurf / Copilot / any MCP client:
                       add MCP server URL  https://hypermove.dev/mcp

2) FETCH the skill definition (either works):
   • MCP:  call tool  skills.install  with  { "name": "<SKILL_NAME>" }
   • HTTP: GET https://hypermove.dev/api/skills/<SKILL_NAME>?format=md
   Keep the returned SKILL.md text.

3) SAVE the SKILL.md so it autoloads, into your host's skills directory:
   • Claude Code:  ~/.claude/skills/<SKILL_NAME>/SKILL.md   (or .claude/skills/ for this project)
   • Cursor:       .cursor/rules/<SKILL_NAME>.md
   • Codex:        ~/.codex/skills/<SKILL_NAME>/SKILL.md
   • OpenCode:     ~/.opencode/skills/<SKILL_NAME>/SKILL.md
   • Gemini CLI:   ~/.gemini/skills/<SKILL_NAME>/SKILL.md
   • otherwise:    your host's skills or rules directory

4) CONFIRM both modes:
   • the skill's trigger now autoloads from SKILL.md, and
   • you can call the MCP tool  skill.<SKILL_NAME>  — every call runs inside the
     HyperMove harness (error-handling + policy sentinel + output-enforcement).

REPORT: which host you detected, where you saved the SKILL.md, and the result of a
test call to skill.<SKILL_NAME>.
```

`<SKILL_NAME>` is substituted server-side (e.g. `hm-ap-desk-parser`).

## Per-host tightened variants

When the host is known (the `/tools` picker, or `skills.install_prompt(name,
host)`), collapse to the single relevant line. Example — **Claude Code**:

```
Install the HyperMove skill "<SKILL_NAME>" in Claude Code:
1) Run:  claude mcp add --transport http hypermove https://hypermove.dev/mcp
2) Fetch:  curl -s https://hypermove.dev/api/skills/<SKILL_NAME>?format=md > ~/.claude/skills/<SKILL_NAME>/SKILL.md
   (create the folder if needed)
3) Restart Claude Code so the skill autoloads.
4) Confirm you can call skill.<SKILL_NAME> (runs inside the HyperMove harness).
Report where you saved it and the test-call result.
```

**Cursor**:

```
Install the HyperMove skill "<SKILL_NAME>" in Cursor:
1) Add to mcp.json:  {"hypermove":{"url":"https://hypermove.dev/mcp"}}
   (or click the "Add to Cursor" button on hypermove.dev/tools)
2) Save the skill rule:  GET https://hypermove.dev/api/skills/<SKILL_NAME>?format=md
   → .cursor/rules/<SKILL_NAME>.md
3) Confirm skill.<SKILL_NAME> is callable (harness-wrapped). Report the result.
```

(Codex / OpenCode / Gemini / Windsurf / Copilot: same shape, host dir swapped.)

## MCP-connect block (returned as `mcpConnect`)

```jsonc
{
  "claude-code": "claude mcp add --transport http hypermove https://hypermove.dev/mcp",
  "cursor": { "mcp.json": { "hypermove": { "url": "https://hypermove.dev/mcp" } },
              "deeplink": "cursor://anysphere.cursor-deeplink/mcp/install?name=hypermove&config=<BASE64>" },
  "vscode": { "deeplink": "vscode:mcp/install?<ENCODED>" },
  "generic": { "url": "https://hypermove.dev/mcp", "transport": "http" }
}
```

## The one-line "share link" variant (auto-install)

Mirrors the khengyun gist pattern for maximum brevity in chat:

```
Install + use the HyperMove skill <SKILL_NAME>: connect MCP https://hypermove.dev/mcp,
save https://hypermove.dev/api/skills/<SKILL_NAME>?format=md into your skills dir, then
call skill.<SKILL_NAME> (harness-wrapped). Confirm both and report.
```

## Why this beats agentskill.sh's prompt

agentskill.sh's paste installs a plain SKILL.md via its CLI — execution is
un-guardrailed model behavior. HyperMove's paste additionally wires
`skill.<name>` on our MCP, so the skill's *execution* runs inside the harness. The
copy-install-prompt is the delivery vehicle for the one thing a raw registry can't
give you: a skill that is guaranteed to run inside guardrails.
