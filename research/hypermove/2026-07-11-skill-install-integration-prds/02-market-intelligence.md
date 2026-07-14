# 02 — Market intelligence: how agents install + integrate skills (mid-2026)

AutoResearch sweep, 2026-07-11. All facts sourced from the searches below.

## The 5 canonical install mechanisms

### 1. Copy-paste install prompt (the universal Tier-0)

The dominant zero-friction pattern. You copy a text block into any agent; the
agent does the install itself.

- **agentskill.sh** (`agentskill-sh/ags`, "the /learn command"): the README says
  verbatim — *"Copy-paste this into your AI agent (Claude Code, Cursor, Copilot,
  Codex, Windsurf, Gemini CLI, etc.): `Run: npx @agentskill.sh/cli@latest setup`
  Then search for skills relevant to this project using `/learn`."* Directory of
  **100,000+ skills**.
- **Auto-install-instruction gist** (khengyun): *"When you share this link with any
  AI agent, it will automatically fetch and install the skill to the correct
  location on your system."* — a single shareable link/prompt = full self-install.
- **Vercel KB**: *"Skills are the 'npm moment' for context: instead of
  copy/pasting long instructions into every session, you install a skill once and
  let the agent load it when relevant."*

**Why it wins as the hero:** works in every agent that can read/write files + fetch
(all of them in 2026), zero host-specific installer to maintain, and the agent
itself handles host-detection + correct file placement.

### 2. CLI installer (deterministic)

- **`gh skill install`** (GitHub CLI, first-class in 2026): *"Install agent skills
  from a GitHub repository or local directory… placed in a host-specific directory
  at either project scope or user scope."*
- **`npx @agentskill.sh/cli setup`** (agentskill.sh).
- **`clawhub install <skill-slug>`** (OpenClaw / ClawHub public registry).
- **`add-mcp` CLI**: *"registers a remote (streamable HTTP) MCP server with Cursor,
  Claude Code, VS Code, Codex, and several other coding agents in one step."*

### 3. MCP add-server / one-click (runtime tool access)

- **Claude Code**: `claude mcp add --transport http <name> <url>` (note:
  `claude mcp add-json` can 400 on Windows; the `--transport http` form is the
  robust path).
- **Cursor one-click deep-link**:
  `cursor://anysphere.cursor-deeplink/mcp/install?name=$NAME&config=$BASE64_CONFIG`
  (config is base64-encoded JSON).
- **VS Code deep-link** (same idea, different encoding).
- **Claude Desktop Extensions**: *"one-click MCP server installation… as easy as
  clicking a button."*
- **Remote custom connectors**: live on claude.ai, Claude Desktop, Cowork, mobile
  (beta); Anthropic connects from its cloud, not the local device.
- MCP scale: **2,300+ public servers by May 2026**, donated to the Linux Foundation
  Dec 2025, adoption across **200+ tools**.

### 4. Anthropic plugin marketplace (Anthropic-native reach)

- `/plugin marketplace add anthropics/skills` → `/plugin install
  document-skills@anthropic-agent-skills`. 17 open-source skills ship in the public
  set; the marketplace has many more.

### 5. SKILL.md file drop (the substrate)

- **Anthropic canonical**: *"At its simplest, a skill is a directory that contains
  a SKILL.md file… YAML frontmatter with required metadata: name and description.
  At startup, the agent pre-loads the name and description of every installed skill
  into its system prompt."*
- Locations: `~/.claude/skills/<name>/SKILL.md` (user scope) or
  `.claude/skills/<name>/SKILL.md` (project scope); Cursor uses `.cursor/rules`;
  each host has its own skills/rules directory.

## What this means for HyperMove

- The **file-install** path (mechanisms 1, 2, 4, 5) gives the agent an autoloading
  `SKILL.md` — the skill's trigger + how-to enters the system prompt, but the
  *execution* is whatever the SKILL.md tells the model to do.
- The **MCP path** (mechanisms 2-`add-mcp`, 3) gives the agent a callable
  tool — but a raw MCP tool has no autoload trigger; the agent only calls it if it
  already knows to.
- **HyperMove's edge is doing both at once**, and making the MCP tool the *harnessed*
  execution: the `SKILL.md` autoloads the trigger and says "call
  `skill.<name>`"; the MCP tool runs the logic inside error-handler + sentinel +
  output-enforcer. No competitor's single install gives you an autoloading trigger
  **and** a guardrailed runtime.

## Sources

- github.com/agentskill-sh/learn (agentskill.sh /learn + copy-paste prompt)
- gist.github.com/khengyun/… (auto-install-instruction "share this link" pattern)
- cli.github.com/manual/gh_skill_install (`gh skill install`, project/user scope)
- skywork.ai (ClawHub `clawhub install <slug>`)
- vercel.com/kb — "Agent Skills: the npm moment for context"
- anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
  (SKILL.md dir + YAML frontmatter + startup pre-load)
- allthings.how / verdent.ai / skywork.ai — `.claude/skills/` + `/plugin
  marketplace add` install paths
- danywalls.com — Cursor/VS Code one-click MCP deep-links (base64 config)
- mcp-toolkit.nuxt.dev — `add-mcp` CLI (remote HTTP MCP, multi-host, one step)
- buildfastwithai.com — MCP 2,300+ servers May 2026, Linux Foundation, 200+ tools
- support.claude.com — remote MCP custom connectors (Claude/Cowork/Desktop)
- anthropic.com/engineering/desktop-extensions — one-click Desktop Extensions
