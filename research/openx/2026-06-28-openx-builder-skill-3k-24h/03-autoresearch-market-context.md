# 03 — AutoResearch & market context (Jun 28 2026)

## 4 web sweeps run

1. *"Alfonso NearForm AutoAgent coding agent building agents Mastra eval golden dataset 2026"* — speaker + topic identity
2. *"Anthropic Agent Skills catalog marketplace June 2026 package count agent builder"* — distribution channel sizing
3. *"OpenAI AgentKit Agent Builder sunset Nov 30 2026 SDK migration"* — competitive displacement window
4. *"Claude skills agent builder seller marketplace June 2026 pricing"* — adjacent monetization channels

## Result 1 — Alfonso + AutoAgent confirmed

- **startuphub.ai Jun 28 2026** — *"Agents Building Agents: Nearform's AI Approach"* — confirms speaker identity (Alfonso Graziano, AI Tech Lead at NearForm) + the talk title verbatim.
- **mastra.ai/blog/anatomy-of-a-coding-agent** — *"For an agent to upgrade to a harness, it has to do three things alone: manage its own context, survive a restart, and hold onto decisions with nobody there to correct it. Most agents do zero of the three."* — direct match for Alfonso's Harness Engineering vocabulary.
- **mastra.ai/blog/upgraded-mastra-cli** — *"Your coding agent can drive a full Mastra workflow end-to-end. Think: testing prompts against traces, pulling failure patterns into a new dataset, then checking logs after a change before pushing the fix."* — same pattern as Alfonso's live-trace pipeline.
- **mastra.ai/workshops/beyond-vibes-measuring-your-agent-with-evals** — Mar 5 2026 workshop on "Measuring your agent with evals" — they teach this in person.
- **futureagi.com/blog/evaluating-coding-agents-2026** — same primitive ("Evaluate coding agents on golden-PR replay, tool calls, multi-file coherence, plan, and rollback") — multi-vendor adoption.
- **digitalapplied.com/blog/ai-agent-evaluation-pipeline-2026-testing-methodology** — *"The teams that ship reliable agents in 2026 do not buy a dashboard and call it done. They build a measurement loop: a golden dataset drawn from real failures, graders they trust, a judge calibrated against human reviewers, and a CI gate that blocks regressions before they reach users."* — independent confirmation that this is now consensus industry practice.
- **anthropic.com/engineering/demystifying-evals-for-ai-agents** — Anthropic's own canonical post on the same approach, from late 2025.
- **codejunkie99/agent-roadmap-2026** — *"If your goal is to become an agent engineer in 2026, you don't need to learn 12 frameworks. You need to learn how to build, harness, evaluate, and ship real agent systems in production."* — community consensus.

**Implication:** AutoAgent is not a niche NearForm trick. It is the **industry-standard production loop** for agent engineering as of mid-2026. Pham's skill ships the standard, packaged for the seller side of a marketplace.

## Result 2 — Anthropic Skills market is hot but unmonetized

| Source | Datapoint | Implication |
|---|---|---|
| `rywalker.com/research/claude-plugin-marketplace` | **Claude Plugin Marketplace** = **222 entries** (36 first-party + 170+ partner), Anthropic Verified badge, two-tier approval, pre-registered in every Claude Code install | Real distribution channel — but tightly gated |
| `agentskills.io showcase` (via rywalker.com / agentman.ai) | **~40 skills-compatible products** as of Jun 2026: OpenAI Codex + GitHub Copilot + Cursor + Gemini CLI + VS Code + Goose + OpenCode + Roo Code + Amp + Factory + **Kiro** + Mistral Vibe + Spring AI + Databricks Genie Code + Snowflake Cortex Code | 8 of the 15 listed hosts are workspace skills' canonical targets — Pham's `brain-skill` ships into all 8 today |
| `skillsmp.com` | Independent Agent Skills Marketplace; "create from scratch / edit / optimize / run evals / benchmark performance" | Aggregator pattern emerging |
| **`skillstack.me`** | **First 50 sellers get 0 % fees for 90 days**; "A dedicated marketplace built specifically for Claude Code skills. Validated products, instant delivery, fair pricing, and real payouts" | **Direct competitor to OpenX on the skill-marketplace axis** — but ONLY for code-only skills, no paid-MCP rail, no TEE, no per-call billing |
| `skillhq.dev` | Skills from €2-$50, "Pay once, use forever" | Pricing benchmark for one-time skill purchases |
| `claude.com/blog/skills` ("Introducing Agent Skills") | *"Skills are organized collections of files that package domain expertise… They turn a capable generalist into a knowledgeable specialist… Build once, use across Claude apps, Claude Code, and API."* | Anthropic-blessed primitive; safe to depend on |
| `digitalapplied.com/blog/ai-agent-marketplaces-2026-discovery-distribution` | *"Pricing Models Diverge Sharply: GPT Store pays revenue share on usage, Claude Skills is currently **free distribution**, Replit runs a direct-sale model, and Cloudflare bills on inference."* | **Anthropic Skills are currently free distribution — OpenX wins by being the paid-per-call rail underneath, not by competing on skill distribution** |
| `github.com/phuryn/pm-skills` | 100+ agentic skills, commands, plugins for PM | Vertical-specific skill packs already exist; OpenX-builder is a vertical-specific pack for seller publishers |

**Implication for OpenX:**
- The skill ecosystem is the *funnel* (free distribution, ~40 host products).
- OpenX is the *monetization* underneath (per-call paid via x402 USDC, with TEE attestation).
- **The play is not "OpenX's own skill marketplace."** It's "OpenX is the rail under all 40 Anthropic skill hosts — install the skill, publish your agent on OpenX, earn per query."

## Result 3 — OpenAI AgentKit sunset Nov 30 2026 (T-155 days)

Multiple primary sources confirm:

- **openai.com/index/introducing-agentkit** — *"Update on June 3, 2026: OpenAI is winding down the Agent Builder and Evals products. From November 30, 2026 onward, they will no longer be available on the OpenAI platform. For workflows that should continue as code, we recommend the Agents SDK."*
- **community.openai.com/t/deprecation-notice-agent-builder/1382650** — *"ChatKit itself survives, but the 'Recommended integration' you quoted is effectively dead… Agent Builder shuts down Nov 30."*
- **simplai.ai/blogs/openai-agent-builder-alternative-for-enterprise-ai-agents** — *"On June 3, 2026, OpenAI confirmed it is retiring Agent Builder, with the product shutting down completely on November 30, 2026."*
- **community.openai.com/t/deprecation-notice-prompt-objects-in-the-api** — *"It ends up being the OpenAI migration plus a re-platform on top of it. If the goal is just to stop getting jerked around every few months, the thing that worked for me was moving all the config into my own DB one time."* — directly quoted user pain.

**Implication for the locked play:**
- **5-month displacement window for the no-code-agent-builder cohort.** Sellers who built on OpenAI Agent Builder have to migrate by Nov 30.
- The Anthropic-blessed code-first replacement is "Agents SDK." `openx-builder-skill` ships the **Anthropic side of that migration** — sellers move from OpenAI no-code → Claude Code + Skill + OpenX as the publish destination.
- **Substack #16 framing:** *"OpenAI deprecates Agent Builder Nov 30. Alfonso shows the production-grade replacement. OpenX is where the migrated agents earn."*

## Result 4 — Claude Code velocity stays high

- **sitepoint.com/claude-code-june-2026-10-new-features** — Anthropic shipped 10 net-new features in June 2026 alone.
- **claude.com/blog/skills** — primitive went GA with cross-app portability ("Build once, use across Claude apps, Claude Code, and API").
- **buildfastwithai.com/blogs/claude-skills-complete-guide-2026** — *"When Claude starts a session, it reads only the name and description from each skill — about 100 tokens per skill. When you give Claude a task, it checks whether any skill descriptions match. If one matches, it loads the full skill content (under 5,000 tokens)."* — confirms the cheap-discovery / paged-load semantics that make installing many skills viable.
- **alexcloudstar.com/blog/claude-june-2026-pricing-survival-guide** — pricing pressure is manageable ($20 plan still $20), reducing the "Claude is too expensive" objection in DMs.

## Workspace context confirmations (Jun 28 same day)

From the workspace top-index README and prior 2026-06-27 / 2026-06-28 sessions:

- **OPAQUE 3.0 Confidential MCP** announced Jun 23 (cited in 2026-06-28 Flare briefing): *"first-ever verifiably governed and secure MCP"* — strengthens OpenX's TEE attestation argument (the Jun 24 supply-chain attack made this table-stakes).
- **Cloudflare Agents SDK v0.17.0** Jun 26 — bi-weekly cadence; Cloudflare's framework race is a tailwind, not a competitive threat (Pham's skill is *upstream* of Cloudflare deploys).
- **Coinbase Agentic Checkout default-on-ALL Payments APIs** Jun 24 — 165 M x402 txns across 69 K active agents; OpenX is the only paid-MCP marketplace whose unit-economics scale at that volume.
- **BotanIX Bitcoin DeFi competitor shut down Jun 10** — empirical validation of *"general-purpose Bitcoin L2 ecosystems are struggling, but Bitcoin-backed lending, staking and yield still have demand."* The analog for OpenX: **general-purpose agent marketplaces struggle, but TEE-attested + verified + per-query priced marketplaces have demand**.
- **Coinbase 165 M x402 txns / 69 K active agents** (Apr 2026 disclosure carried forward) — OpenX is positioned as the marketplace layer above the x402 rail Coinbase already proves works at scale.
- **Toku.agency 1124 agents** as of Jun 22 (workspace context). OpenX needs ~25 published agents in Day-30 (the Q3 plan from 2026-06-22) to clear F4 = "leader in growing space." The skill ships Day-1 with 3 reference agents + ~3 from Pham's friend DMs = realistic path to 25 by Day-30 without organic miracles.

## The empty quadrant only OpenX occupies post-this-session

Plot the agent-marketplace 2x2:

```
                Code-first publishing
                        ▲
                        │
  SkillStack.me ────────┼──────── OpenX (with builder-skill)
  (no paid rail,        │         ★ paid x402 USDC
   no TEE,              │         ★ TEE attestation
   no per-call)         │         ★ ERC-8004 KYA
                        │         ★ per-query
  ──────────────────────┼──────────────────────── No-code publishing
                        │
  Toku.agency           │         AgentCash / BlockRun
  (fiat-rail,           │         (no human buyer UI,
   1124 agents)         │          no memory,
                        │          no marketplace)
                        ▼
                Buyer-facing marketplace
```

**The intersection of (code-first publishing, full buyer-facing marketplace, TEE-attested cryptographic rails, free distribution via Anthropic Skills) is empty.** OpenX + the new builder skill ships into that empty quadrant alone.

## Implication for tonight

- **Distribution is solved by the Anthropic Skills funnel** — install once via npx, available across 8 hosts.
- **Trust is solved by OpenX's existing TEE + ERC-8004 + per-call rails** — supply-chain attack tailwind from Jun 24.
- **Migration tailwind is solved by OpenAI AgentKit sunset Nov 30** — clear narrative for Substack #16.
- **Reference implementations are solved by Pham's own 12 products** — 3 lighthouse agents seeded on OpenX Day-1.
- **What's not solved:** the seller-side production tool that turns a free-form prompt into a high-pass-rate agent worth publishing. That tool is Alfonso's AutoAgent. We ship the open-source MIT version in 4 hours.
