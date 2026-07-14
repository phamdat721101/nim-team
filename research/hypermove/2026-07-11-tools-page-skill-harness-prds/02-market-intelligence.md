# 02 — Market intelligence: the skill-harness landscape (Jul 2026)

> AutoResearch sweep Jul 11 2026. Every $3K/Day-playbook technology grounded to a real source; the skill-registry landscape mapped; the gap HyperMove fills identified.

## 1. The 5 playbook technologies are all real

| Playbook model | Technology | Grounded source | Confidence |
|---|---|---|---|
| **AP Desk Parser** | **Upstage Document Parser** | Official `UpstageAI/mcp-upstage-server` (Glama): parse PDF/image/Office + **information extraction with custom OR auto-generated schemas** + **schema generation** + **document classification** (invoice/receipt/contract) | High — official MCP server |
| **Privacy-First Local MCP** | **FastMCP (local)** | FastMCP 3.0 (Jan 19 2026) added component versioning + granular authorization + OpenTelemetry + **multiple provider types incl. FileSystem, Skills, OpenAPI**; MCP registry 2,000+ implementations Q1 2026 | High — de-facto Python MCP framework |
| **Oracle-Gap Search Harness** | **Mixedbread goal-framing** | mixedbread.com "Closing the Oracle Gap for Your Agents" — goal-framing search agent; "SOTA accuracy on agentic search evals while using a **fraction of the tool calls**" | High — vendor primary + startuphub coverage |
| **Smart Inference Router** | **DeepSeek V4 / LiteLLM routing** | DeepSeek V4 ~$0.14-0.44/M input; **~100× price spread** cheapest→most-capable (to GPT-5.5-pro $30/$180); multi-model routing playbooks (LiteLLM) | High — pricing + routing well-documented |
| **Sentinel pre-commit + Cognitive Debt Sentry** | **WorkOS "enforce don't instruct"** + hook-based governance | WorkOS blog (agents "reason at runtime, generate their own intent, take actions no one explicitly programmed"); Endor Labs hook governance ("sits between intend-X and X-happens: allow/deny/rewrite"); pre-commit hooks verify tests cover **changed lines**; "Claude Code ships broken code via `git commit --no-verify`" (pydevtools) | High — multiple primary sources |
| — | **Geoffrey Litt "Explained-Diff" quizzes** | Concept: keep developers active via diff-review quizzes | **Lower** — frame as a design concept, not a shipped product |

**Honest note**: the Explained-Diff popup-quiz idea is the one element without a hard primary source in this sweep; it's a reasonable design concept adjacent to the well-grounded guardrails literature, and PRD-T3 treats it as an optional "review-mode" feature, not a load-bearing claim.

## 2. The skill-registry / install landscape

Installing agent-skills is now table stakes; the ecosystem is rich:

| Registry / pattern | What it is |
|---|---|
| **skills-registry.dev** | "One GitHub repo, every AI agent" — central skill index |
| **Anthropic Skills** | `/plugin marketplace add anthropics/skills` → `/plugin install document-skills@...` |
| **OpenClaw ClawHub** | Skill marketplace with a workflow: discover → vet → install → configure → chain → schedule → observe → rollback |
| **skill.md open format** | Plain Markdown + small YAML frontmatter; **byte-identical across agents**; installable into 20+ coding agents (Claude Code, Cursor, OpenCode, …); "the only thing that differs is where on disk each agent looks for skills" |
| **FastMCP 3.0 Skills provider** | Native provider type for hosting skills as MCP components |
| **modelcontextprotocol/ext-apps** | Official agent-skills docs — "instruction sets that guide AI coding agents through tasks" |

**The install primitive is solved and standardized** (skill.md + YAML frontmatter, byte-identical, one-command install). HyperMove does NOT need to reinvent the format — it should **adopt the open skill.md format** so HyperMove skills install into any agent, and differentiate on the *runtime*, not the format.

## 3. The gap HyperMove fills — the 13%-vulnerable problem

The critical finding:

> **"In an ecosystem where over 13% of marketplace skills contain critical vulnerabilities, Agent Skills stands apart as a hardened library of verified, tested, and safe capabilities."** — tech-leads-club/agent-skills

Every registry above **distributes skills; none run them inside a safety + observability + output-enforcement harness at runtime.** A skill.md is a markdown instruction set — if it's malicious, buggy, or produces wrong output, the registry can't catch it. The vetting (where it exists, e.g. ClawHub's "vet" step) is *pre-install*, static. Nothing enforces safety *at run time*.

**HyperMove already ships the runtime harness** (observability + sentinel + guard). So the asymmetric position is:

| | Raw registries (skills-registry.dev, ClawHub, Anthropic Skills) | **HyperMove `/tools`** |
|---|---|---|
| Distribute skills | ✅ | ✅ (adopts open skill.md format) |
| Pre-install vetting | some (ClawHub) | ✅ |
| **Runtime error capture** | ❌ | ✅ `lib/observability` |
| **Runtime policy enforcement** (cost/rate/allowlist) | ❌ | ✅ `lib/sentinel` |
| **Agentjacking defense + input validation** | ❌ | ✅ `lib/security/guard` |
| **Output-enforcement** (verify before ship) | ❌ | ✅ NEW T3 |
| **Private doc-extract** | ❌ | ✅ NEW T4 |
| **Skill-author paid per install/run** | rare | ✅ NEW T6 (n-payment rail) |

**The one-liner**: a raw skill is a markdown file you *hope* is safe; a HyperMove skill is that same markdown running inside guardrails you can *trust* — and it pays its author automatically.

## 4. Why this composes with today's other sessions

- **n-payment "Agent Payout & Earning Rail"** (today) — T6 monetization is the *first concrete consumer* of the `agentPayout()` earning-ledger + rake primitive. HyperMove skill authors earn; HyperMove takes a rake. Lighthouse use-case #2 for that rail (OpenX #1).
- **XRPL Rule #33 settlement-asset choice** (today) — skill payments can settle in the agent's preferred asset (XRP/RLUSD/USDC/XLM/MGUSD) via the same primitive.
- **OpenX (App Store)** — HyperMove-harnessed skills get a "harness-verified" trust badge on the OpenX marketplace; the two products compose (OpenX = discovery/hire, HyperMove = the safe runtime).

## 5. The strategic read

The market has standardized *how skills are distributed* (skill.md, one-command install) and *how agents pay* (x402/MPP/n-payment). What no one has standardized is *how skills are run safely at scale* — and 13% of them are dangerous. HyperMove's shipped harness is the answer. The tools page turns that harness from an internal HyperMove feature into a **product**: install any skill, run it inside the harness, trust the output, pay the author. That's the massive upgrade.
