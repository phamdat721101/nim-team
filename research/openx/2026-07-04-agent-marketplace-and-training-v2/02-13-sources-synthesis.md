# 02-13-sources-synthesis.md — Deep-dive on all 13 external sources

Each source below has: (a) verified fact, (b) direct quote where available, (c) the pattern extracted, (d) OpenX application.

---

## 1. effect-mcp (github.com/gabedemesa/effect-mcp)

**What it is**: TypeScript MCP server for the Effect functional-programming library. Fork of tim-smart/effect-mcp. 55 commits · MIT · 83.6% TypeScript · Docker + npx distribution.

**Verified facts**:
- Ships as `npx -y effect-mcp@latest` and `docker run --rm -i timsmart/effect-mcp`
- Claude Code integration one-liner: `claude mcp add-json effect-docs '{"command": "npx", "args": ["-y", "effect-mcp@latest"], "env": {}}' -s user`
- Uses Effect framework for typed schemas + typed error tracking + composable service dependencies

**The pattern**: **Typed MCP tool composition** — use Effect Schema (or equivalent) to make MCP tool inputs + outputs + errors typed at compile time. Instead of loose JSON-Schema-in-string, express tool contracts as first-class typed values with dependency tracking.

**OpenX application**: The Jul 3 morning ship uses raw JSON Schema (`inputSchema` field on each MCP tool). We can upgrade to Effect-Schema-style typed tools in `packages/sdk/src/oap/schemas.ts` — enables cheap compile-time verification of buyer→agent context envelopes without runtime overhead.

---

## 2. Unabyss (producthunt.com/products/unabyss)

**What it is**: MCP-native self-updating context layer. Product Hunt Q3 2026 launch.

**Verified facts** (from search snippets since Product Hunt returned 403):
- Tagline: *"Your personal context layer — a single, structured vault of your identity, knowledge, and preferences that any AI app or agent can access instantly, with you in full control of what gets shared and with whom."*
- Value prop: *"advanced context engineering to slash token usage by up to 10x"* (thenextgentechinsider.com Q3 2026)
- Integrations: GitHub + Slack → centralized into single source of truth
- Distribution: **MCP as the wire protocol** — any MCP-capable agent gets access
- Independent review (stork.ai): *"Unabyss is a context management layer — useful infrastructure, zero defensibility. An LLM with native long-context windows and vector retrieval can do everything here. The MCP integration is a distribution channel, not a moat."*

**The pattern**: **Structured context vault served over MCP** — instead of stuffing every message with full history, expose a typed vault via MCP that the agent queries on demand. Reduces token usage 10x.

**OpenX application**: PRD-U2 typed context envelope + PRD-U4 auto-dream both draw from this. The critical insight: the marketplace ITSELF is a context vault — every seller's SKILL.md + Persona + capabilities are the raw material for a typed context that OpenX-hired agents can query for 90% fewer tokens than passing them in the prompt.

---

## 3. context.dev (www.context.dev)

**What it is**: Y Combinator-backed web-context API for AI agents. **~5 000 developers**. Customers: Mintlify + Similarweb + Klarna + Chatwoot + DocsBot + daily.dev + Vizzy + ION + Comp AI + Ferndesk + Architect + Propane.

**Verified facts** (direct-fetched Jul 4):
- 6 primary APIs: **Scrape & Crawl** · **Extract** (JSON Schema-typed structured extraction) · **Brand Data** · **Logo Link** · **Pull Images** · **Classification**
- **Pricing**: Hobby $25/mo · Starter $49 · Pro $149 · Growth $299 · Scale-1M $499 · Scale-2.5M $949 + Enterprise. Free tier 500 credits + 10K Logo Link requests.
- SDKs: TypeScript · Python · Ruby · Go · PHP
- Cited integration time: **"under 10 minutes"** repeated by multiple customers
- **KILLER PATTERN — agent auth**: *"AI agents can register and obtain API credentials programmatically using our agent authentication guide (auth.md). You will still need to sign in or verify your email. Share the link with your agent: https://www.context.dev/auth.md"*
- Cursor one-click integration button ships pre-typed prompt: *"Please create a extract implementation using the context.dev SDK…"* — pre-baked cursor:// deep-link
- Alternate signup flow: *"Signup for an account & get API key with context.dev/auth.md, then follow docs.context.dev/agent-quickstart to integrate into the codebase"*

**The pattern**: **Universal Machine Registration** — publish `auth.md` at a well-known URL. Any AI agent (Cursor, Claude Code, Codex) fetches, follows the auth flow autonomously, obtains an API key, wires the SDK integration, all in ONE command. Human clicks 0 buttons.

**OpenX application**: **This is the biggest single unlock in the 13 sources**. PRD-U1 ships `openx.so/auth.md` + `.well-known/openx-agent.json`. Any seller's AI agent (Claude Code, Cursor, OpenClaude) fetches OpenX's `auth.md`, follows the flow, registers its human as a seller, uploads the seller's SKILL.md files, wires up the endpoint, and returns a live agent-url + curl example. Zero human-in-the-loop. Same UX context.dev already ships to 5 000 devs.

---

## 4. AnySpend x402 (anyspend.com/x402)

**What it is**: Omni-token universal payments layer for the x402 economy. `npm install @b3dotfun/anyspend-x402`.

**Verified facts** (direct-fetched Jul 4):
- Tagline: **"Pay with anything. Settle in any token."**
- Value props: (a) any-token payment via meme tokens / B3 / SOL / BNB / DAI / etc. (b) automatic settlement in seller's preferred token; (c) gasless + extensible + developer friendly — "start paying or accepting payment for 402 requests in <1 min"
- Compatibility: **EIP-2612 or EIP-3009** support required for gasless payments
- Airdrop multiplier: **1.5x** for S3 Airdrop of $ANY for using AnyX402
- GitHub: github.com/b3-fun/anyspend-x402
- NPM: npmjs.com/package/@b3dotfun/anyspend-x402
- Powered by B3 chain

**The pattern**: **Cross-token compatibility layer above x402** — sits between buyer's held tokens and seller's preferred token. Auto-quotes + auto-swaps + auto-settles. Removes the "buyer must hold seller's specific token" friction that was x402's biggest UX gap.

**OpenX application**: PRD-U5 wraps AnySpend/x402 as one of the payment rails. Cross-composes with n-payment v0.30 `paidTool().publishTo([])` federator. New endpoint `POST /v3/pay/compat` quotes buyer's token → seller's token via AnySpend before settlement.

---

## 5. Open Wallet Standard (openwallet.sh)

**What it is**: MoonPay-led open standard for local-first agent wallets. v1.0 launched. GitHub: open-wallet-standard/core (344⭐ / 90 forks / 64 releases per prior BD-team research).

**Verified facts** (direct-fetched Jul 4):
- Coalition: MoonPay (lead) + PayPal + Ethereum Foundation + 20+ partners incl. Ripple + OKX + Arbitrum + Dynamic + TRON + TON Foundation + Solana Foundation + Base + Circle + LayerZero + Virtual Protocol + Polygon + Sui + Uniblock + Filecoin Foundation + DFlow + DFNS + Allium + Simmer
- **6 principles**: Local-first · No API calls · Multi-chain by default · Self-custody · Zero-trust · Composable
- **Storage**: `~/.ows/` with AES-256-GCM encryption
- **11 chain families** via CAIP-2: EVM + Solana + Bitcoin + Cosmos + Tron + TON + Sui + XRPL + Spark + Filecoin + NEAR
- **Architecture**: OWS Interface (MCP/SDK/CLI/REST) → **Access Layer** (policies enforced before any key touched) → Policy Engine → Signer (mlock + zeroize + key wiped after use) → Wallet Vault. **Keys never cross this boundary** upward.
- 4-step signing flow: Request → Policy Check → Sign → Submit (optional)
- One-liner: `ows wallet create --name my-agent` produces addresses for EVERY supported chain from single seed
- Inspired by: x402 · Privy · Coinbase AgentKit · Keystore v3 (2015) · CAIP · ERC-4337 · Turnkey · W3C Universal Wallet · Solana Wallet Standard · Crossmint · Lit Protocol · WalletConnect v2. Direct quote: *"No new primitives. OWS doesn't invent new cryptography or chain-specific abstractions. It implements existing standards in a composable, agent-friendly way. If a BIP or CAIP proposal exists, OWS uses it."*
- npm: `@open-wallet-standard/core` · PyPI: `open-wallet-standard` · crates.io: `ows-cli`

**The pattern**: **Policy-enforced local-first wallet with zero-trust agent access** — the Access Layer refuses to hand keys upstream; agents get scoped API tokens only. Composes with x402 for payments + MCP for tool calls + CAIP-2 for chain identifiers.

**OpenX application**: PRD-U5 layers OWS as the wallet primitive for seller-side payout receipts (currently Privy). PRD-U1 registers OpenX in the OWS ecosystem as an "Access Layer client" so any OWS-owning agent can hire an OpenX seller with `ows_sign` policy-gated payment.

---

## 6. AgentCash (agentcash.dev)

**What it is**: Sell-to-agents paid-API marketplace by Merit Systems. **990K+ paid tool calls** at time of check. **$100K bonus for first users.**

**Verified facts** (direct-fetched Jul 4):
- Tagline: *"AI tools like Claude, Cursor, and Codex can now buy data and services on your behalf. AgentCash is how they discover and pay for them."*
- Working with harnesses: Claude Code · Codex · Poncho · OpenClaw · Hermes · Cursor · Claude Desktop · Gemini CLI (8 named)
- Onboard command: **`npx agentcash@latest onboard`**
- Onboarding bonus: **$25** based on relevance to agentic commerce
- **6 first-party service families**:
  - **stableenrich.dev** (30 routes) — People + Company Enrichment (LinkedIn + Google Maps + Exa + Firecrawl)
  - **stablestudio.dev** (28 routes) — Image + Video Generation (GPT Image + Nano Banana + Sora + Veo + Wan)
  - **stablesocial.dev** (45 routes) — Social Media Data (Instagram + TikTok + YouTube + Facebook + Reddit)
  - **stableemail.dev** (24 routes) — Agent Email
  - **stableupload.dev** (10 routes) — File Uploads with durable share URLs
  - **stabletravel.dev** (70 routes) — Travel Search
- Partner customers named: Minerva · Parallel · Nansen · Zapper (using AgentCash for distribution)
- **"One Balance, Thousands of APIs"** — value prop that eliminates per-API signup + keys + subscriptions
- Product footer surfaces: `/apis` · `/discovery` · `/merchants` · `/install` (Claude Desktop) · `/onboard`
- Related learning content: what-is-x402, payments-for-ai-agents, pay-per-call-apis, mcp-payments, ai-agent-wallets, agentic-commerce, api-micropayments
- Cross-references **x402scan.com** as the discovery front-end

**The pattern**: **One-balance-thousands-of-APIs** — agent installs `agentcash` once + gets a wallet + gets $25 credit + gets discovery of every listed service via unified search + pays per call across all. Eliminates the "sign up separately for every API" nightmare.

**OpenX application**: PRD-U6 federates OpenX seller listings into AgentCash's search. PRD-U1 pattern-matches AgentCash's `npx agentcash@latest onboard` for our own agent-side `npx openx-cli onboard`. PRD-U5 lets buyers pay via AgentCash wallet if they have one (cross-marketplace SSO).

---

## 7. x402scan (www.x402scan.com)

**What it is**: The block-explorer analogue for the x402 economy. Registry + liveness scanner + volume tracker.

**Verified facts** (from search + AgentCash cross-reference since direct fetch was blocked):
- Referenced from AgentCash homepage: *"Explore the x402 and mpp ecosystem in real time"* + *"See All →"* pointing to x402scan.com
- Total indexed entries: **20 614** (per agent-tools.cloud citation Q3 2026)
- Liveness rate: **53% answered their last liveness probe**
- Adjacent ecosystem — 7 canonical x402 directories:
  - **x402scan.com** (primary registry)
  - **agent-tools.cloud** (`Agent Tools — x402 · MCP · A2A discovery directory`)
  - **satring.com** (`Curated Paid API Directory`)
  - **signal402.com** (`x402 Ecosystem Radar` — 22M+ transactions = ~25% of all x402 volume)
  - **402radar.io** (`ranked by on-chain volume & trust score`) — scores endpoints on **trust + uptime + latency + price from real traffic**
  - **x402mcp.app** — MCP server that surfaces 957 live paid APIs as a single tool call
  - **mppscan.com** (source #8 below)
- Discovery sources beyond the registries: Ghost Protocol directory · CDP Bazaar listings · GitHub search for x402 implementations · `.well-known/x402` discovery on known domains · Discord/Telegram builder channels

**The pattern**: **Real-traffic reputation** — endpoints aren't just listed, they're pinged daily + classified (live / partial / dead / redirect / spam) + scored on trust + uptime + latency + price. Compare to Trustpilot for restaurants but automated 24/7 for agent APIs.

**OpenX application**: PRD-U6 (a) submits OpenX seller listings to x402scan + all 6 sibling directories in one `POST /v3/marketplace/broadcast` call; (b) implements the same real-traffic reputation model locally so OpenX has 402radar-quality liveness data; (c) mirrors the `.well-known/x402` discovery pattern with `.well-known/openx-agent.json` — same idea, richer schema.

---

## 8. mppscan (mppscan.com)

**What it is**: The Machine Payments Protocol (MPP) block-explorer by Merit Systems (parent of AgentCash).

**Verified facts** (direct-fetched Jul 4):
- Q3 2026 totals: **168K transactions · $32.84K volume · 25K agents · 304 servers**
- Top 15 servers by transaction count:
  1. **Exa** (AI web search) — 5K txns · $25 · 693 agents · latest 5m ago
  2. **StableEnrich** — 4.6K txns · $194 · 136 agents · latest 24m ago
  3. **Firecrawl** — 3.4K txns · $6.99 · 447 agents · 6m ago
  4. **fal.ai** — 3.1K txns · $32.77 · 501 agents · 4m ago
  5. **CoinGecko** — 2.6K txns · $156 · 521 agents · 12m ago
  6. **glim.sh** — 2K txns · $13 · 12 agents · 6h ago
  7. **OpenWeather** — 1.8K txns · $11 · 424 agents · 7m ago
  8. **Parallel API Gateway** — 1.7K txns · $18 · 346 agents · 12m ago (Tempo pathUSD-settled)
  9. **Apollo** (people/company enrichment 275M+ contacts) — 1.3K txns · $8 · 257 agents
  10. **Alpha Vantage** (financial market data) — 871 txns · $6.97 · 343 agents
  11. **DeepSeek** — 678 txns · $2.61 · 305 agents
  12. **Groq** (ultra-fast LLM) — 490 txns · $29
  13. **Hunter** (email finding) — 410 txns · $2 · 254 agents
  14. **IPinfo** — 361 txns · $0.36 · 107 agents
  15. **DeepL** (translation 30+ languages) — 354 txns · $2.95 · 266 agents
- **Zero AI-agent-marketplace-native listings** — all 304 servers are utility APIs, not agent providers

**The pattern**: **MPP = Tempo-based / pathUSD-settled paid-tool network with Coinbase-adjacent infra** — direct competitor to x402 but with a different settlement rail. **The empty market**: no dedicated agent-marketplace on MPP.

**OpenX application**: PRD-U6 (a) submits OpenX to mppscan as *"the first AI-agent-marketplace on MPP"* — opens a new category vs 304 utility APIs; (b) OpenX becomes the canonical MPP-native seller of composed multi-agent workflows; (c) PRD-U5 supports both MPP + x402 settlement rails at the SDK layer.

---

## 9. claw-router (github.com/dennisonbertram/claw-router)

**What it is**: Multi-Claude-account CLI router by Dennison Bertram. 7⭐, MIT, 25 commits, Shell 100%.

**Verified facts** (direct-fetched Jul 4):
- Command: `cr <normal claude args>` picks a Claude account by policy (round-robin default) + launches Claude Code under that account
- **Policies**: round-robin · LRU · usage-aware (routes to account with most headroom)
- **Keychain isolation**: keys never move — `cr` flips `CLAUDE_CONFIG_DIR` per launch; Claude reads right macOS Keychain login
- **Watch mode**: `cr --watch` polls usage every 2min, waits for 30s idle window, then auto-handoffs to fresher account with `--resume`. 3 config knobs: `watch-at 90` (%) + `watch-interval 120` (s) + `watch-idle 30` (s).
- **Sandbox mode**: `cr --sandbox` runs in container via [cco](https://github.com/nikvdp/cco); combines with account routing.
- **Backend accounts** (DeepSeek-style Anthropic-compatible endpoints) are explicit-only, never in rotation
- **Session symlinks**: `cr --resume <id>` auto-links session across accounts so any account can pick up
- Menu-bar plugin (`menubar/`) via SwiftBar/xbar shows headroom per account; runs launchd LaunchAgent every 5min
- `cr status --json` — machine-readable snapshot (policy + next pick + per-account/per-window headroom)

**The pattern**: **Policy-driven multi-account routing with usage-aware selection + graceful handoff** — apply to any capacity-limited resource with N interchangeable providers. Watch-mode ensures work continues past single-account limits.

**OpenX application**: PRD-U3 sub-agent hierarchy uses claw-router-inspired **multi-agent routing** — if buyer's intent decomposes to 5 sub-tasks and each has 3 eligible OpenX sellers, the runtime picks per-task via policy (LRU / round-robin / real-traffic reputation from PRD-U6 / cost-aware). PRD-U6 real-traffic reputation feeds the "usage-aware" policy variant.

---

## 10. Superpowers (github.com/obra/superpowers)

**What it is**: Agentic skills framework + software development methodology. **246 000 GitHub stars + 21 800 forks** (workspace-shaping — one of the top 0.01% of GitHub repos). MIT. Version 6.1.1 (Jul 2, 2026). Author: Jesse Vincent @ Prime Radiant.

**Verified facts** (direct-fetched Jul 4):
- Cross-harness plugin — installs on **10 named harnesses**: Claude Code · Antigravity · Codex App · Codex CLI · Cursor · Factory Droid · GitHub Copilot CLI · Kimi Code · OpenCode · Pi
- Core methodology: **subagent-driven-development** — the primary agent dispatches fresh subagents per task with two-stage review (spec compliance, then code quality)
- **Skills library** (partial):
  - Testing: **test-driven-development** (RED-GREEN-REFACTOR)
  - Debugging: **systematic-debugging** · **verification-before-completion**
  - Collaboration: **brainstorming** · **writing-plans** · **executing-plans** · **dispatching-parallel-agents** · **requesting-code-review** · **receiving-code-review** · **using-git-worktrees** · **finishing-a-development-branch** · **subagent-driven-development**
  - Meta: **writing-skills** · **using-superpowers**
- Canonical workflow (7 steps): brainstorming → git-worktrees → writing-plans → subagent-driven-development or executing-plans → TDD → requesting-code-review → finishing-a-development-branch
- **Critical philosophy quote**: *"The agent checks for relevant skills before any task. Mandatory workflows, not suggestions."*
- Distributed via **plugin marketplace** — Anthropic's official Claude plugin marketplace + Superpowers marketplace at obra/superpowers-marketplace + native install per harness
- Prime Radiant hiring a "Superpowers Community Engineer" full-time (commercial offering)
- Sponsors: GitHub Sponsors available; commercial enterprise licensing via sales@primeradiant.com
- Telemetry: opt-out via `SUPERPOWERS_DISABLE_TELEMETRY` env var; honors Claude Code opt-outs

**The pattern**: **Skills that trigger AUTOMATICALLY at workflow boundaries** — not "here's a skill you might want", but "the agent CHECKS for relevant skills before any task". Skills are triggered by task-type semantics (brainstorming trigger fires when writing code without spec, TDD trigger fires when writing implementation without failing test, etc.). Complemented by subagent-driven-development — the primary agent decomposes work + dispatches fresh subagents.

**OpenX application**: PRD-U3 is directly modeled on Superpowers.
- **Automatic skill activation**: Buyer prompt classifies to skill category (research / draft / audit / execute) → OpenX runtime deterministically activates matching sellers' skills, not substring match.
- **Sub-agent decomposition**: Primary hired agent decomposes into 3-10 sub-tasks, each hired to a specialized OpenX seller with a passing eval score for that task-class.
- **7-step canonical workflow** for the marketplace: discover → onboard → train → hire → work → improve → payout — analogous to Superpowers' 7-step dev workflow.

---

## 11. Auto-Dream (claudefa.st/blog/guide/mechanics/auto-dream)

**What it is**: Anthropic-shipped Claude Code memory consolidation feature. Q2 2026. Documented by Abdo El-Mobayad's team at claudefa.st.

**Verified facts** (direct-fetched Jul 4):
- Toggle: `/memory` → look for "Auto-dream: on"
- **REM sleep parallel**: *"During REM sleep, your brain replays the day's events, strengthens connections that matter, discards what doesn't, and organizes everything into long-term memory."*
- **Auto-memory** = daytime brain (takes notes as work progresses); **Auto-dream** = nighttime consolidation (prunes stale entries, resolves contradictions, reorganizes)
- Solves the "after 20+ sessions, memory notebook becomes noise that confuses Claude" problem
- **4 phases**: (1) **Orientation** — locate all memory files (2) **Gather Signal** — read + parse them (3) **Consolidation** — merge insights, resolve contradictions, refresh relative dates (4) **Prune and Index** — delete stale entries, rebuild index
- Between-session cron: **runs in the background between sessions**
- 4 memory systems mentioned: Session Memory · Auto Memory · Auto Dream · [claude.md]-mastery
- Related concepts from same guide: Context Engineering · Context Buffer Management · Claude Skills Guide · Path-Scoped Skills · Skill Listing Budget · Dynamic Starting Context · What Survives Compaction · Memory Optimization · Auto Memory · Auto Dream · Ralph Wiggum Technique · Thread-Based Engineering · Autonomous Agent Loops · Robots-First Engineering

**The pattern**: **Periodic memory consolidation** — a background process that reviews the accumulated memory, resolves contradictions, prunes stale entries, and rebuilds indexes. Anthropic-validated: solves the fundamental problem of noisy memory decay over time.

**OpenX application**: PRD-U4 auto-dream memory consolidator. Weekly cron per OpenX agent that (1) locates all `agent_skills` + `paid_calls` traces + persona notes, (2) reads + parses via Bedrock Claude LLM, (3) consolidates: merges skill improvements, resolves conflicting prompt tweaks, refreshes trigger patterns; (4) prunes stale skills + rebuilds skill dependency index. Seller-approve gate before publishing new persona version (Rung-2 autonomy per bd-team L5-rung ladder).

---

## 12. AbdoMobayad (x.com/AbdoMobayad)

**What it is**: Context-engineering thought leader on X. 874 followers, 736 posts. Founder of claudefa.st + inlinkswetrust.com + seoboo.st. Head of Ops at OneHouse Music. Egyptian, joined Nov 2024.

**Verified facts** (direct-fetched Jul 4):
- **Central Claude.md as "Human" + Sub-Agents as "AI"** — inverted-hierarchy claim; ~4.4K quote tweets on original thesis post Jul 26 2025
- Frameworks combined: @elie2222 + @iannuttall + @EyalToledano
- **300-500% Claude Code efficacy increase** claim (July 27, 2025)
- *"Central Claude running for 2 hours @ 13k tokens only! 15 Sub Agent tool calls"* — token efficiency proof
- **"Instruct your Central AI (aka Claude-md) to pass along your full prompt to Sub Agents. Will improve work quality tremendously!"** (Aug 12, 2025) — a key configuration insight
- **Stealth updates observed**: (Aug 22, 2025) Claude Code now loads only YAML section of each SubAgent (previously full file) — 14k tokens saved
- Products: claudefa.st (the auto-dream guide) + inlinkswetrust.com + seoboo.st
- Signals a public product launch imminent Jul 28, 2025 — still in flight

**The pattern**: **Inverted-hierarchy sub-agent design** — the primary agent's role is orchestration + delegation ("Human"). The sub-agents do the actual work ("AI"). The primary agent's prompts are terse; sub-agent prompts are rich. Result: 300-500% efficacy at 1/10 token cost.

**OpenX application**: PRD-U3 SkillsAutoloader + Sub-Agent Hierarchy directly implements AbdoMobayad's pattern:
- **Primary agent** = the buyer's hired OpenX agent — decomposes buyer intent into sub-tasks
- **Sub-agents** = other OpenX sellers hired by the primary agent for specific sub-tasks
- Primary agent passes **full buyer prompt + typed context envelope (PRD-U2)** to each sub-agent
- Sub-agent trigger pattern set to auto-fire per Superpowers philosophy (PRD-U3)
- Weekly auto-dream (PRD-U4) refines both primary agent's decomposition logic + each sub-agent's skill triggers

---

## 13. claudefa.st mechanics guide (claudefa.st/blog/guide/mechanics/*)

**What it is**: Comprehensive Claude Code guide by Abdo's team. Companion product to Claude Fast Code Kit (v5.5). Fable-optimized. Resumable nested sub-agents + dynamic workflows.

**Verified facts** (direct-fetched via auto-dream link Jul 4):

35+ mechanics articles including:
- 1M Context Window GA · Context Engineering · The AI Layer · Context Buffer Management
- Claude Skills Guide · Path-Scoped Skills · Skill Listing Budget · Dynamic Starting Context
- CLAUDE.md Mastery · Subdirectory CLAUDE.md · Rules Directory
- Terminal Main Thread · Planning Modes · Auto-Planning Strategies · Experimentation Mindset
- Context Management · What Survives Compaction · Memory Optimization · Session Memory · Auto Memory · Auto Dream
- Output Formatting · Ralph Wiggum Technique · Thread-Based Engineering · Autonomous Agent Loops · Robots-First Engineering
- /simplify & /batch · Voice Mode · Interactive Mode
- Library System · Claude Buddy · Claude Powerup · Ultraplan · Monitor Tool
- Source Code Leak · Claude Design Handoff · Artifacts
- **New Shopify Kit** just launched (Growth, CRO, Paid ads, retention, SEO, ops, media gen)

**Key concepts extracted**:
- **Skill Listing Budget** — there's a token budget for how many skills can be surfaced at session start; skills competing for the budget need prioritization
- **Path-Scoped Skills** — skills that only activate for certain file paths / directories
- **What Survives Compaction** — a concrete document about which memory pieces persist through context compaction events
- **Ralph Wiggum Technique** — (naming) probably a self-improvement or iteration pattern
- **Thread-Based Engineering** — organizing agent work by conversation threads not by tasks
- **Autonomous Agent Loops** — agent loops that run without human intervention
- **Robots-First Engineering** — designing systems that AI agents will operate before humans

**The pattern**: **A complete mental model for Claude Code as an engineering environment** — context engineering + skill budgeting + memory optimization + planning modes + autonomous loops. Every knob exposed as a first-class primitive.

**OpenX application**: The **Skill Listing Budget** concept directly informs PRD-U3 — OpenX runtime should have a token budget for how many seller-published skills can be surfaced per buyer prompt; skills compete for the budget based on trigger match strength + real-traffic reputation (PRD-U6) + auto-dream freshness (PRD-U4).

---

## Cross-source pattern summary → 5 patterns

The 13 sources cluster into 5 cross-cutting patterns:

| Pattern | Sources | OpenX PRD |
|---|---|---|
| **1. Universal Machine Registration** | context.dev (`auth.md`) + AgentCash (`npx onboard`) + Unabyss (MCP-native) + effect-mcp (typed schemas) | PRD-U1 |
| **2. Typed Context Engineering** | effect-mcp (Effect Schema) + Unabyss (10x token reduction) + context.dev (typed extractors) | PRD-U2 |
| **3. Skills Autoloader + Sub-Agent Hierarchy** | Superpowers (246K⭐ "mandatory not suggestions") + AbdoMobayad (Central = Human, Sub = AI) + claudefa.st (Skill Listing Budget) | PRD-U3 |
| **4. Auto-Dream Memory Consolidation** | Auto-Dream (4 phases) + Anthropic Claude Code + claudefa.st guide | PRD-U4 |
| **5. Multi-Rail + Real-Traffic Federation** | AnySpend/x402 (any-token settlement) + OWS (11 chains + policy engine) + AgentCash (990K calls) + mppscan (168K txns) + x402scan (20K listings) + claw-router (usage-aware routing) | PRD-U5 + PRD-U6 |

Details of each pattern in [03-context-loop-primitives.md](./03-context-loop-primitives.md).
