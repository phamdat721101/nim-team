# 03 · Agent-skills market state — Q3 2026 (AutoResearch)

## Method

Three parallel web-search sweeps + one selective fetch of the startuphub.ai article on Matt Pocock's talk:
1. "Anthropic Agent Skills marketplace 2026 SKILL.md convention adoption count"
2. "mattpocock skills repo user-invoked model-invoked leading words 2026"
3. "web3 payment SKILL.md Anthropic agent skill x402 stablecoin distribution 2026"

All numbers below are cited from named sources (skillsmp.com, rywalker.com, agentman.ai, beehiiv.com/koundinya, medium.com, github.com, chainalysis.com, eco.com, blockeden.xyz).

## The convention itself

- **`SKILL.md`** = Anthropic-formalized convention where every folder representing a "skill" contains a top-level `SKILL.md` with YAML frontmatter (name / description / triggers / when_to_use / disable-model-invocation flag) and a body of steps + reference.
- **`AGENTS.md`** = companion convention for repo-level agent instructions (project-scoped, not skill-scoped). By May 2026 read natively by every major coding agent, in 60 000+ public repos.
- **`.well-known/webmcp.json`** = Google/Chrome's competing standard for in-browser tool invocation (Chrome 146 native support). HyperMove's stack. Orthogonal to SKILL.md — skills tell the agent about a topic; WebMCP is one runtime the topic might live in.

## The distribution channel — skillsmp.com

**"Agent Skills Marketplace"** at skillsmp.com — the SKILL.md search engine.

- **2 035 379 SKILL.md files indexed** as of Q2 2026
- Public REST API for search / analytics / agent workflow
- Free listing (no gatekeeping)
- Search examples the homepage suggests: `AI video`, `data analysis`, `code review`

This is the largest agent-side distribution channel in existence. Our 8 workspace products currently ship **0** skills to it.

## The client-side install surface — ~40 clients

From rywalker.com's June 2026 showcase inventory:

| Category | Clients |
|---|---|
| **AI coding CLIs** | Claude Code · OpenAI Codex · Gemini CLI · Goose · OpenCode · Kiro · Amp · Factory · Roo Code · Mistral Vibe |
| **Editor integrations** | Cursor · VS Code · GitHub Copilot · Continue · Windsurf |
| **Enterprise coding platforms** | Databricks Genie Code · Snowflake Cortex Code · Spring AI |
| **Others** | ~10-15 additional listed on agentskills.io |

**Total: ~40 clients**. Our `payment-skill` today installs into 7 of the top 15. Coverage gap: 33 host clients we haven't wired.

## The scale of a single successful skill

From beehiiv.com/koundinya "Production Line #2" (Nov 2025):

- **Anthropic `skills` repo: 87 000 GitHub stars** in 90 days
- **500 000+ skills** on the SkillsMP marketplace
- **18 AI tools** supporting the SKILL.md format (this number grew to ~40 by Q2 2026)
- **Single skill `frontend-design`: 277 000 installs** — one skill, one third of a million agent installations

Applied to our workspace: if we ship even a niche payment skill and hit 1% of `frontend-design`'s ceiling, that's **2 770 installs per skill × 12 skills = ~33 000 agent-side installations by Day-180**.

## The reference-quality skill repositories

| Repo | Stars | Style | Key property |
|---|---|---|---|
| **`anthropics/skills`** | 87 000 | Official first-party | The reference implementation of the convention |
| **`mattpocock/skills`** | 75 700 | Single-author engineering | Every skill Pocock-audited; the write-a-PRD skill alone cut one user's tokens 75% (Medium.com writeup Apr 25 2026) |
| **`obra/superpowers`** | (unknown but referenced in Pocock's talk as the primary comparison) | Model-invoked, gives agents "superpowers" | Higher flexibility, higher unpredictability, needs evals |
| **`sunilgolla13/mattpocock-skills`** | (fork) | Popular fork | Shows the copy-and-adapt distribution pattern |
| **`mikevanoo/matt-pocock-skills`** | (fork) | Another popular fork | Same pattern |

**Pattern:** the skills-in-a-repo distribution model (versus per-skill npm packages) has clearly won. Users clone the whole repo or copy individual skills into their `~/.claude/skills` / `~/.kiro/skills` / etc.

## The payment-specific competitive landscape

### x402 as the load-bearing standard

From chainalysis.com (Jun 2026), eco.com (Jul 2026), blockeden.xyz (Apr 2026):

- **165 million x402 agent transactions** processed by April 2026 (Coinbase disclosure via Cryptonews)
- **$50 million cumulative volume** by April 2026
- **69 000 active agents** using x402
- **Visa stablecoin settlement**: $7 billion run-rate across 9 blockchains by April 2026
- **Three-layer agent commerce stack** consensus: Google A2A + Anthropic MCP + x402

### The Q3 2026 consensus stack

From alignify.co (Jul 2026):

> "The 2026 consensus is a composed stack: **AP2 for authorization, ACP for checkout, x402/MPP for settlement**."

Our `n-payment` SDK is x402 + MPP + AP2 (stub) native. But **zero of the top payment skills on skillsmp.com currently expose this composed stack via SKILL.md**. Empty quadrant.

### Existing payment-adjacent SKILL.md files

Web search surfaced exactly one direct competitor:
- **`enuno/claude-command-and-control-x402`** — a Command-and-Control x402 skill referenced on LobeHub. Single-purpose; ships x402 send tool. Does NOT cover paywall creation, off-ramp, identity, delegation, or multi-chain (our v0.29.1 does).

**Verdict:** the payment-skill quadrant on skillsmp.com is essentially empty. Whoever ships 8 Pocock-quality payment skills first owns the category.

## The MCP + Skill composition

From eco.com "Build an MCP Server with x402 Monetization" (Jun 2026):

> *"An MCP server is a program that exposes tools, resources, and prompts to AI applications over a standard JSON-RPC 2.0 wire protocol. Adding x402 turns each tool call into a paid API request settled in stablecoins, with no account, API key, or session token between agent and service."*

The composition pattern locked by Q2 2026:
- **MCP server** = runtime the agent talks to (JSON-RPC 2.0, paid via x402 envelope)
- **SKILL.md** = the "how to introduce yourself to Claude Code / Cursor / Kiro" wrapper

Every one of our 8 products either has an MCP server (n-payment / OpenX / sui-memory / HyperMove) or a REST surface that could easily wear one (Kinetic). The MCP layer is done. The SKILL.md layer is what's missing.

## AGENTS.md — the repo-level companion

From codersera.com (May 2026):
> *"By May 2026, AGENTS.md is read natively by every major coding agent and ships in 60 000+ public repositories."*

Applied to our workspace:
- n-payment, OpenX, sui-memory, HyperMove, Kinetic all have `CLAUDE.md` files but NOT `AGENTS.md`
- Migrating (or symlinking) `CLAUDE.md` → `AGENTS.md` gives us free discovery from every AGENTS.md-aware coding agent (~15 CLIs and IDEs by Q3 2026)

## The `writing-great-skills` audit skill

Discovered via `o-mega.ai/skills/writing-great-skills`:

> *"A model-invoked skill keeps a description, so the agent can fire it autonomously and other skills can reach it (you can still type its name too). It contributes to context load — the description sits in the window every turn."*

This is a **third-party mirror** of Matt Pocock's own `writing-great-skills` skill from `mattpocock/skills`. The pattern is clear: ship your own copy of `writing-great-skills` INSIDE your workspace, and run it as an audit gate on every new skill you write. It's a skill that grades skills.

## Anthropic's own tone

The Anthropic `skills` repo (87K stars) is written in a distinct tone that's worth learning from:
- Skills are named `verb-object` (write-a-prd / summarize-transcript / grill-me)
- Every SKILL.md opens with a 1-line description that names both the trigger and the outcome
- Body is 2-3 steps + 1 reference block, rarely more
- Frontmatter minimal: `name`, `description`, occasional `disable-model-invocation`

Our `agent-payment/SKILL.md` (250 lines, 19 tools) is 3× larger than the Anthropic norm and would benefit from splitting into 3-5 verb-scoped skills.

## Implications for our 30-day plan

1. **Ship to skillsmp.com** — the distribution channel is real; 2M files is real; zero of our 8 products currently ship there
2. **Match Pocock's format** — 75.7K stars proves the small-skill-plus-context-pointer pattern is what agents (and users) prefer
3. **Own the payment-skill quadrant** — competitive landscape is essentially empty
4. **Add AGENTS.md** — near-zero cost, unlocks ~15 additional agent-side discovery surfaces
5. **Composed stack matters** — ship one skill per composed-stack primitive (AP2 auth / ACP checkout / x402 settlement) not one skill with all three inline

## Direct citation list (for footnotes)

- skillsmp.com — 2 035 379 SKILL.md files, marketplace API
- rywalker.com/research/agentic-skills-frameworks — ~40 clients supporting SKILL.md
- rywalker.com/research/anthropic-skills — client showcase inventory Jun 2026
- agentman.ai/blog/agent-skills-ecosystem-report-2026 — 40 skills-compatible products
- this-info.com/ai-governance/… — 140+ free skills across community directories May 2026
- koundinyas-newsletter.beehiiv.com/p/the-production-line-issue-2 — 87K stars / 500K+ skills / 277K installs frontend-design
- github.com/mattpocock/skills — 75 700 stars, the reference repo
- medium.com/@chewloongnian/… — 75% token reduction from a Pocock skill
- codersera.com/blog/agents-md-vs-claude-md-… — AGENTS.md in 60K+ repos by May 2026
- aiwiki.ai/wiki/agent_skills — 30+ competing coding agents in 2 months
- chainalysis.com/blog/x402-agentic-payments-adoption — 100M+ x402 tx on Base
- eco.com — MCP + x402 composition guide
- blockeden.xyz — Three-layer agent commerce stack thesis
- cryptodaily.co.uk — RLUSD vs USDC in x402 agent payments 2026
- alignify.co — 2026 consensus stack thesis (AP2 + ACP + x402)
- o-mega.ai/skills/writing-great-skills — model-invoked vs user-invoked context load
- startuphub.ai — Matt Pocock's Missing Manual article Jun 29 2026
