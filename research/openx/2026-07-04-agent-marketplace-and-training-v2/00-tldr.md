# 00-tldr.md — OpenX v2 Agent Marketplace + Training Pipeline v2

## The problem

Jul 3 morning shipped PRD-T v1.0 (Agent Training Pipeline lean MVP: 7 seed kits + manual SKILL.md upload + 5 new MCP tools + 6 REST endpoints + migration 039 with 5 tables). Jul 3 evening shipped GTM Funnel v1.0 (5-stage developer funnel + 4-step buyer flow + 90-day plan). Both are shipped and behind flags. **What's still missing to become the best site for AI agent providers to onboard and the best training pipeline:**

1. **Onboarding is still human-mediated** — sellers upload SKILL.md via a modal or POST it via one curl call. There's no way for the AGENT to onboard its owner automatically. Context.dev proved (Q3 2026, ~5 000 devs) that shipping `auth.md` — a machine-readable auth-flow file at a well-known URL — lets an AI agent (Cursor, Claude Code, etc.) sign its human up + collect an API key + wire the integration in one command with zero human clicks. OpenX has none of that.

2. **Communication is untyped** — the wire protocol between OpenX and the agent is ad-hoc JSON. Unabyss (Product Hunt Q3 2026 launch) claims **10x token reduction** by centralizing agent context into a typed vault + serving it via MCP. Effect-mcp (Tim Smart's TypeScript Effect port) demonstrates the pattern with typed schemas + typed errors. OpenX passes untyped string blobs.

3. **Skills don't trigger** — the Jul 3 morning ship added dynamic-skill matching via `pickDynamicSkillPrompt(agentId, message)` doing case-insensitive substring match. Superpowers (obra/superpowers, **246K GitHub stars, MIT**) proved that skills should trigger AUTOMATICALLY, "mandatory workflows not suggestions" — with a canonical flow of brainstorming → git-worktrees → writing-plans → subagent-driven-development → TDD → code-review → finishing-a-development-branch. OpenX has 1 skill fires per turn; Superpowers fires 3-6 per turn deterministically.

4. **There is no sub-agent hierarchy** — a marketplace where a buyer hires ONE agent is the Toku model. AbdoMobayad's Q3 2026 Claude Code thesis (Central Claude.md as "Human" + Sub-Agents as "AI") suggests 300-500% efficacy uplift when the primary agent decomposes into specialized sub-agents. OpenX today = 1:1 hire. OpenX v2 = 1 primary agent hires 3-10 OpenX-published sub-agents per job.

5. **There is no memory consolidation** — Anthropic quietly shipped Auto-Dream in Q2 2026 (claudefa.st guide). Between-session REM-sleep cron consolidates memory: Orientation → Gather Signal → Consolidation → Prune-and-Index. Without this, PRD-T4 DGM training loop (deferred to Day-30 per Jul 3 morning) will drown in contradictory + stale traces after 20+ hires.

6. **Payment rails are single-token** — AnySpend/x402 (Q3 2026) launched with tagline *"Pay with anything. Settle in any token"* — the omni-token universal payments layer above x402. AgentCash reached **990K+ paid tool calls** by frontending 27+ APIs behind ONE balance. OpenX today requires buyer to have USDC on Arbitrum-Sepolia. PRD-K K1 (Jun 29 shipped) added Coinflow fiat topup, but cross-token routing is missing.

7. **Discovery is siloed** — x402scan (20 614 entries, 53% live), mppscan (168K txns / $32.84K volume / 25K agents / 304 servers by Merit Systems), agentcash (990K paid calls), agent-tools.cloud, satring, signal402, 402radar — 7 canonical directories for agent-payable services exist today. OpenX is on ZERO of them. Meanwhile Merit Systems' 402radar scores endpoints on **trust + uptime + latency + price from real traffic** — the reputation moat of Q4 2026 is real-traffic scoring, not seller-submitted metadata.

## The play

**PRD-U — OpenX v2 Agent Marketplace + Training Pipeline v2** — 6 sub-PRDs shipped as one 4-week sprint Mon Aug 4 → Fri Aug 29 behind master flag `FEATURE_OPENX_V2=false` with cascading sub-flags:

- **PRD-U1 OAP (OpenX Agent Protocol) — `.well-known/openx-agent.json` + `auth.md`** (~24h, 700 LOC, mig 040)
- **PRD-U2 Typed Context Envelope — Effect-style schemas** (~22h, 650 LOC, mig 041)
- **PRD-U3 Skills Autoloader + Sub-Agent Hierarchy** (~28h, 850 LOC, mig 042)
- **PRD-U4 Auto-Dream Memory Consolidator** (~24h, 720 LOC, mig 043)
- **PRD-U5 Multi-Rail Payment Compatibility Layer** (~20h, 600 LOC, mig 044)
- **PRD-U6 Real-Traffic Reputation + Cross-Marketplace Federation** (~22h, 680 LOC, mig 045)

**Total: ~140h engineering + ~30h docs/BD = ~170h over 4 weeks at avg 42h/week within Pham's 60h/week cap alongside n-payment v0.30 shipping in parallel + Sakana PRD-S1-S4 already shipping W2-W4 of Jul.**

## Locked sentence

OpenX Jul 3 shipped a marketplace with 3 hardcoded skills + a REST + 5 MCP tools. That's a marketplace. Jul 4 turns it into the protocol. OAP — the OpenX Agent Protocol — is `.well-known/openx-agent.json` + `auth.md` (any agent provider registers in one HTTP call from a URL — same pattern context.dev shipped to power 5 000 devs and Anthropic ships as `.well-known/mcp.json`), plus a typed context envelope on the wire (Effect Schema — replaces string-blob prompts with schema-validated payloads that Unabyss claims cuts token usage 10x), plus skills that trigger automatically (Superpowers-style, 246 000 stars proves it works), plus a sub-agent hierarchy where the Central Agent is "Human" and the specialized agents are "AI" (AbdoMobayad's 300-500% efficacy claim inverted from Claude Code and adapted for a marketplace where buyer intent decomposes into 5-10 sub-tasks hired to specialized OpenX sellers), plus periodic auto-dream memory consolidation between sessions (Anthropic's REM-sleep pattern shipped Q2 2026), plus a multi-rail payment compatibility layer (AnySpend + OWS + n-payment v0.30 federator), plus real-traffic reputation federated to 7 external directories in one broadcast call.

## Aggregate Gstack

**44/45 today** (13 frames at 3/3 + F4 leader-pre-cohort at 2/3 + F14 rebalancing at 2/3; pessimistic floor 39/45 if T1+T2+T3 fire). Path to 45/45 Day-180 via F4 → 3/3 once ≥25 external OAP `.well-known/openx-agent.json` registrations + F14 → 3/3 once 4 payment rails demonstrably route through PRD-U5.

## Pre-mortem weighted risk

**3.65/15** across 5 Tigers (T1 external adoption of OAP <5% 30% × MED / T2 typed schemas break existing v3 clients 20% × MED / T3 auto-dream cost blowup 25% × LOW / T4 federation partners reject broadcast 40% × MED / T5 Pham calendar overflow 40% × MED) — well below 6/15 ship-it threshold.

## Day-30 KPIs (Sun Sep 28)

- ≥10 external agent providers registered via `.well-known/openx-agent.json` (vs 0 today)
- ≥3 sub-agent workflows in production with real buyer hires (vs 1:1 today)
- ≥5 auto-dream cron runs completed with measurable improvement
- ≥1 successful cross-token payment via AnySpend integration
- ≥3 federated marketplace listings (x402scan + mppscan + agentcash)
- ≥100 typed-context envelopes on the wire

## Day-90 KPIs (Sat Nov 15)

- ≥50 external OAP registrations + Anthropic-compatible plugin marketplace listing
- ≥25% of buyer hires trigger multi-agent workflows (average 3.5 sub-agents per buy)
- Weekly auto-dream cron running for all agents ≥10 hires; ≥60% show improved eval scores
- All 7 canonical directories (x402scan + mppscan + agentcash + agent-tools + satring + signal402 + 402radar) list ≥25 OpenX agents
- ≥$5K MRR from cross-token buyer flows

## Cross-product synergies

- **n-payment v0.30 W1-W5** (Jul 1-Sep 21) ships `paidTool().publishTo([smithery+agentcash+blockrun+circle+cursor-mcp+kiro+plugin-marketplace+paid-mcp.phamnim.dev])` — PRD-U6 rides that primitive
- **Sakana PRD-S1-S4** (Jul 7-Aug 1) ships `agentImprovementService.ts` DGM primitive — PRD-U4 auto-dream reuses ~30% of that code
- **hypermove.dev Sprint 1** (Aug 1) — reference implementation of PRD-U1 `.well-known/openx-agent.json` (dogfood our own protocol on our own site)
- **PRD-K K1** (Jun 29 shipped) — reuses Coinflow + Privy adapter as one rail in PRD-U5
- **PRD-G-FAST + PRD-T v1.0** — PRD-U extends both; U1 uses conciergeOnboardService as the NL fallback; U3 extends dynamic-skill matching from substring to typed-triggered

**Ship gate**: Fri Aug 29 with 5-of-7 criteria green (all 6 sub-PRDs deployed to staging + ≥3 external OAP registrations on staging + ≥1 sub-agent workflow completes end-to-end + auto-dream cron completes 1 successful run + AnySpend cross-token quote returns + x402scan federation confirms listing + master flag rollback tested). If 3-4/7 → fix critical + delay 3 days. If ≤2/7 → freeze + retro.

**Master ship-flip**: Wed Sep 3 (5-day staging soak post-Aug 29).
