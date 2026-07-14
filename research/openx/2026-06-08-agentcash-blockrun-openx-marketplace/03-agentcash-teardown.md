# 03 — AgentCash teardown

> **Source URLs ingested 2026-06-08:** agentcash.dev (home), agentcash.dev/docs/sell-to-agents, agentcash.dev/docs/how-it-works, agentcash.dev/docs/llms-full.txt
> **Operator:** Merit Systems
> **Status as of teardown date:** **Live, production scale.** 859k+ paid tool calls cumulative. 207 routes across 6 stable* origins. $25 onboarding bonus from a $100K pool.

## 1. What is AgentCash, in one paragraph

AgentCash is **the agent-side wallet + discovery client** for the open agentic web. It's a CLI (`npx agentcash`) and an MCP server that any AI agent can install in 60 seconds. It gives the agent a USDC-funded wallet on Base (and Solana), a `search` tool to find paid APIs, a `check` tool to inspect pricing/schema, and a `fetch` tool that automatically handles the SIWX → 402 → x402/MPP payment → retry → response round trip. **The agent never asks the user for an API key.** From the agent's perspective, every URL on the open web is callable; AgentCash silently pays in USDC fractions of a cent per call.

> *Quoting the docs:* "AI tools like Claude, Cursor, and Codex can now buy data and services on your behalf. AgentCash is how they discover and pay for them."

## 2. Technical solution

### 2.1 Three entry points (the "use any of three" UX)

| Mode | Install | Use |
|---|---|---|
| **Agent skill** | Add `agentcash.dev/skill.md` to your agent's context | Agent reads the skill file and learns to discover/pay |
| **CLI** | `npm i -g agentcash` or `npx agentcash` | Run commands directly: `npx agentcash search "send postcard"` |
| **MCP mode** | `npx agentcash install` (interactive picker) or `claude mcp add agentcash --scope user -- npx -y agentcash@latest` | Tools auto-available in Claude Code, Cursor, Claude Desktop, Codex, Windsurf, Warp, Gemini CLI, Goose, Zed, Cline, Claude Cowork, OpenClaw, etc. |

All three modes share the same wallet at `~/.agentcash/wallet.json` (EVM keypair) and `~/.agentcash/solana-wallet.json`. **Single balance, three frontends.**

### 2.2 The core flow (SIWX → x402 → response)

```
Agent       AgentCash CLI/MCP      Origin (e.g., stableenrich.dev)
  │                │                       │
  │  fetch(url)    │                       │
  │───────────────▶│                       │
  │                │  GET / POST request   │
  │                │──────────────────────▶│
  │                │                       │
  │                │  HTTP 402             │
  │                │  +SIWX challenge      │
  │                │  +x-payment-info      │
  │                │   {price, protocols,  │
  │                │    network}           │
  │                │◀──────────────────────│
  │                │                       │
  │                │  ① Try SIWX-only      │
  │                │  (sign challenge)     │
  │                │──────────────────────▶│
  │                │  ② if still 402,      │
  │                │  pick x402 or MPP,    │
  │                │  sign payment proof,  │
  │                │  retry with proof     │
  │                │──────────────────────▶│
  │                │                       │
  │                │  HTTP 200 + body      │
  │                │  +tx_hash             │
  │                │◀──────────────────────│
  │  response      │                       │
  │   {data,       │                       │
  │    payment:    │                       │
  │     {amount,   │                       │
  │      tx_hash,  │                       │
  │      network}} │                       │
  │◀───────────────│                       │
```

### 2.3 The 8 MCP tools

| Tool | Paid? | Purpose |
|---|:-:|---|
| `fetch` | varies | HTTP request with auto SIWX + payment |
| `fetch_with_auth` | (deprecated alias) | Same as `fetch` |
| `get_balance` | free | Total USDC across networks |
| `list_accounts` | free | Per-network address + deposit link |
| `search` | free | Natural-language search across registered origins |
| `check_endpoint_schema` | free | Probe pricing + I/O schema without paying |
| `discover_api_endpoints` | free | List all endpoints on an origin |
| `redeem_invite` | free | Claim an invite code → USDC on Base |

### 2.4 Discovery spec (server-side requirements)

A server becomes AgentCash-discoverable by:

1. Publishing **OpenAPI 3.1** at `/openapi.json` (with `/.well-known/x402` as fallback for older servers).
2. Each paid operation declares a top-level `responses.402` *and* an `x-payment-info` block:
   ```json
   "x-payment-info": {
     "price": { "mode": "fixed", "currency": "USD", "amount": "0.010000" },
     "protocols": [
       { "x402": {} },
       { "mpp": { "method": "...", "intent": "...", "currency": "..." } }
     ]
   }
   ```
3. Top-level `info.x-guidance` for human/agent-readable usage.
4. Optional `x-discovery.ownershipProofs` array for verified ownership.

The `x-payment-info` field is a superset of the [IETF API payment spec](https://paymentauth.org/draft-payment-discovery-00.txt) — non-colliding, so existing IETF-compliant servers stay compatible.

### 2.5 The "proxy architecture" pattern (from `docs/suggested-frameworks`)

This is the implementation pattern AgentCash recommends for sellers:

```
agent ── x402/MPP ──▶ Proxy server ── single god API key ──▶ Production API
                       │
                       └─ Wallet mapping DB (per-wallet auth, rate limit, ownership)
```

Key principles:
- The proxy holds one "god-mode" API key to your production backend (high spend, no rate limits).
- The proxy is the only thing handling x402/MPP + SIWX + per-wallet authorization + per-wallet rate limit + discovery doc + payment failure semantics.
- The production API is unchanged — it sees one API key making calls.
- The proxy database tracks `wallet_address → owned_resource_ids`, `wallet_address → usage_counters`, `wallet_address → session_state`.

This is the playbook a seller follows to expose existing endpoints over agentic commerce in days, not weeks.

### 2.6 Supported networks

| Network | CAIP-2 | Type | Status |
|---|---|---|---|
| **Base** | `eip155:8453` | EVM | **Default** |
| **Solana** | `solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp` | Solana | Supported |
| Tempo | `eip155:4217` | EVM | Testnet |

The agent's wallet exposes a single EVM address (covers all EVM networks: Base + Tempo) and a separate Solana address.

### 2.7 Catalog Resource Pipeline (their internal indexing)

Their indexing pipeline has four stages: **discover** → **schema lookup** → **enrich (derive metadata)** → **embed (write active vector)**. Search eligibility = `indexed=true` AND has-active-embedding. Outcomes are `success | failed | dead | unknown`. **Note:** runtime health (probe-status live/error) is *advisory only* — does not block search eligibility. This is well-engineered: a server can have a transient outage and still rank in search.

## 3. Business model

### 3.1 Revenue, as far as visible

AgentCash is a **discovery + wallet client**. Revenue is not explicitly disclosed in their docs. Inferred:

- **Spread on payment routing.** When AgentCash's wallet pays an x402 endpoint in USDC, AgentCash itself is in the path on Base/Solana. They likely take a small spread on the gas + relay (sub-cent per call), or take the float on the wallet balance.
- **$100K bonus pool spend** is marketing CAC ($25 per user × 4,000 users = $100K). Not revenue, but it's the explicit signal that user growth is the priority — monetization is downstream.
- **Sponsored placement.** Origins like Minerva, Parallel, Nansen, Zapper appear on the home as "Already distributing through AgentCash" — possible BD-driven partnership listings, similar to App Store featured spots.
- **Future:** their `register` flow + the catalog gives them a data asset (which agents are calling which APIs at what price) that can be sold or productized.

### 3.2 Pricing

- **For agents/buyers:** zero markup AgentCash side. The buyer pays the origin's quoted USDC price + Base gas. Simple.
- **For sellers:** zero AgentCash fee for being indexed. The cost is the seller's own pricing in `x-payment-info.price.amount`.

This is the same flat-zero-take that Coinbase Bazaar takes (they want catalog growth, not extraction). It's a deliberate growth strategy.

### 3.3 Onboarding incentive

The headline number: **"$100,000 to our first users"** — `/onboard` flow gives up to **$25 USDC** per user based on relevance signals (GitHub, Twitter, LinkedIn social-graph analysis by an internal agent).

## 4. GTM strategy

### 4.1 Distribution channels (ranked by visibility on home page)

1. **MCP integrations.** Claude Code, OpenAI Codex, Poncho, OpenClaw, Hermes, Cursor, Claude Desktop, Gemini CLI. Pre-installed everywhere. *This is the multiplier.*
2. **CLI install path.** `npx agentcash@latest onboard` — single-line install, takes 60 seconds. *No website or signup required.*
3. **Onboarding bonus.** $25 free credits creates a bumper Day-0 utility. *Reduces friction to zero.*
4. **Reverse-flow seller distribution.** "Already distributing through AgentCash" — Minerva, Parallel, Nansen, Zapper. *Co-marketing as social proof.*
5. **OpenClaw setup playbook.** A full DigitalOcean automation guide for spinning up "your own agent in the cloud" — captures the developer who wants their own agent infrastructure.

### 4.2 Positioning quotes (verbatim)

- "AI tools like Claude, Cursor, and Codex can now buy data and services on your behalf."
- "Search Live Capabilities — Explore the x402 and mpp ecosystem in real time."
- "Have an API? AI Agents are already looking for it. Agents have made 859k+ paid tool calls on AgentCash. Distribute your API to them."
- "One Balance, Thousands of APIs — Use paid APIs without signing up, managing keys, or juggling subscriptions."
- "Give your agent the corporate card."
- "Onboarding Bonus — Our onboarding agent will give you up to $25 based on your relevance to Agentic Commerce."
- "The best data is behind paywalls. Now your agent can pay."

### 4.3 Founder + investor signals

Merit Systems (the operator). They link to <https://merit.systems/blog/open-agentic-commerce> (the "Open Agentic Web" thesis post). The blog/Twitter handles aren't on the home but the docs cite Linux Foundation governance (x402) and Stripe + Tempo Labs (MPP) — they're integrating with both standards-war camps.

## 5. Infrastructure for agents

This is what makes AgentCash particularly well-suited to the agent buyer:

| Capability | How they support agents |
|---|---|
| Wallet creation | Auto-creates `~/.agentcash/wallet.json` on first command. No signup. |
| Funding | `npx agentcash fund` opens a guided web flow with on-ramp + bridging. Or `redeem ` for invite codes. |
| Balance check | `get_balance` tool. Always called before paid flow. |
| Discovery | `search` (NL → ranked origins), `discover_api_endpoints` (origin → all endpoints), `check_endpoint_schema` (URL → price + I/O schema). |
| Identity | SIWX challenge handled automatically. |
| Payment | x402 (on-chain Base/Solana) or MPP (off-chain signed) auto-selected. |
| Failure handling | Insufficient balance, payment verification fail, timeout — surfaced as structured errors. |
| Sessions | `--sessionId` for tracing, `--provider` for custom routing. |
| Audit | Every paid request returns `{amount, transaction_hash, network}`. |

## 6. How they operate the product

### 6.1 Indexing pipeline (operational)

- New origin registers via `npx agentcash register https://my-api.dev`.
- Their crawler (`x402scan` and `mppscan`) discovers the origin.
- Pipeline: discover → schema lookup → enrich → embed. Stale/dead resources retried at 1h, 4h, 12h, 1d, 3d, 7d backoff.
- Admin UI surfaces three axes: **Search eligibility** (metadata + embedding), **Pipeline state** (queue + outcome), **Health monitor** (advisory only).
- This is mature ops infrastructure. They've done it before.

### 6.2 Trust and privacy

The CLI puts `wallet.json` private keys in plaintext under `~/.agentcash/` with `0600` perms. They're explicit: "Private keys are stored in plaintext on disk. Do not share these files or commit them to version control."

They support env-var overrides (`X402_PRIVATE_KEY`, `X402_SOLANA_PRIVATE_KEY`) for CI/CD and shared-machine flows.

### 6.3 Sentry / observability hooks

CLI exposes `--sessionId`, `--provider`, `--verbose`, `--quiet`, `--format json`, `--dev`. Plus `report-error` for emergency bug reports. Standard ops tooling.

## 7. Packaging and product delivery

### 7.1 Package structure

- **One npm package**: `agentcash` (single CLI binary that doubles as MCP server when no command given — "server" is the default mode).
- **One MCPB bundle**: `agentcash.mcpb` — Claude Cowork's drag-and-drop install format.
- **One web app** at agentcash.dev: home + docs + onboarding + funding pages.
- **One skill file**: agentcash.dev/skill.md — the URL agents add to their context for "I can use AgentCash now" awareness.

### 7.2 Docs structure

Built on **Mintlify** (the developer-docs platform, also used by Stripe, Anthropic, Resend). Docs sections: Introduction, For API Providers, For Agents, MCP Mode, OpenClaw Setup, Wallet. Plus a CLI reference section.

The docs explicitly publish `/docs/llms.txt` and `/docs/llms-full.txt` — both files for direct LLM ingestion (the latter ~80 pages, the entire knowledge base in one file). **This is best-practice docs operations** for the agent-readable era.

### 7.3 Versioning

`agentcash@latest` is the canonical install. No major-version namespace yet. They version per-release in npm but the docs front-end is unversioned.

## 8. Seller onboarding flow (in detail)

The full happy-path for a seller wanting to be discoverable:

| Step | Action | Spec |
|---|---|---|
| 1 | Add pay-per-call to your API | A few lines of x402 or MPP middleware. SDKs/middlewares exist for Express, Fastify, Next.js, FastAPI, etc. |
| 2 | Publish a discovery spec | OpenAPI 3.1 at `/openapi.json` with `x-payment-info` per paid op |
| 3 | (Optional) Run `npx agentcash register https://your-api.dev` | Triggers AgentCash crawler to index you |
| 4 | Verify | `npx agentcash discover https://your-api.dev` should list your endpoints with prices |
| 5 | Distribution starts | Agents using AgentCash discover you via NL search and call you |

**Suggested architecture (their proxy pattern):**

```
agent ── x402/MPP ──▶ NEW: agentic proxy server ── god API key ──▶ Existing production API
                       │
                       └─ NEW: wallet-mapping DB (per-wallet authz + rate limit)
```

Why this pattern: keeps their production API untouched. Agentic surface is a sidecar.

## 9. Buyer flow (in detail)

The full happy-path for an agent (or human typing CLI commands):

| Step | Action | Result |
|---|---|---|
| 1 | `npx agentcash@latest onboard` | Creates wallet, installs MCP, redeems any provided code |
| 2 | (Optional) `npx agentcash redeem $25` | $25 USDC arrives on Base |
| 3 | Agent says: "Find an API for sending physical postcards" | LLM calls `search` tool → ranked origins returned |
| 4 | Agent says: "Use it" | LLM calls `check` then `fetch` → 402 challenge → SIWX or x402 payment → 200 OK + data |
| 5 | Agent surfaces structured response with payment info | User sees: "Postcard sent. $0.50 paid." |

**Critical observation:** the agent never asks the user for credentials. The user funded the wallet once at onboarding; the agent spends from that wallet on demand. The user's relationship with the agent feels exactly like a corporate card with a strict spending limit.

## 10. What OpenX learns from AgentCash

| Lesson | Apply in OpenX |
|---|---|
| **The 60-second install bar.** AgentCash's `npx agentcash@latest onboard` works in any terminal. | OpenX MCP `https://api.openx.so/mcp` already does. PRD-11 must keep this bar. |
| **Dual-flow SIWX + x402.** AgentCash's `fetch` tries SIWX first, falls back to payment if route still 402. | Adopt in `paymentGate.ts` — adds zero-cost premium tier where buyers prove identity without paying. PRD-10. |
| **One wallet, all chains.** Single EVM keypair covers Base + Tempo + future EVM chains. | Already true in OpenX (Privy embedded wallet handles multi-chain). PRD-10 confirm. |
| **OpenAPI + `x-payment-info` is the seller spec.** Both AgentCash and BlockRun adopt it. | OpenX `routes/openapi.ts` upgrades from current `x-price-usdc` to standard `x-payment-info`. PRD-09. |
| **Concierge as `search` tool.** AgentCash's `search` is the simplest possible NL→ranked-origins. OpenX's `/v3/discover` is similar but for brains. | PRD-08 — extend `discoveryService.ts` to cover skills + agents + workflows + (optional) external AgentCash-discoverable origins. |
| **Onboarding bonus.** $25 credits drives utility instantly. | OpenX adopts: PRD-13 GTM allocates a $5K signup bonus pool ($5 × 1,000 first users) for buyers who get free $5 marketplace credits to try one workflow. |
| **The `register` flow lets sellers self-serve.** | PRD-07 adopts: `POST /v3/marketplace/seller/register` with manifest URL → automated indexing. |
| **Catalog Resource Pipeline.** Discover → schema → enrich → embed. Health is advisory, not blocking. | PRD-09 adopts: marketplace listings have `pipeline_outcome` (success/failed/dead/unknown) separate from `health` probe status. |
| **Live Search Capability widget.** Their home shows a real-time `⌘K` search across the catalog. Trust signal. | PRD-08 adopts: `/marketplace` home gets the same widget — "Search 100+ verified agents in real time." |

## 11. AgentCash's strategic blindspots (where OpenX wins)

| Blindspot | Why it matters | OpenX advantage |
|---|---|---|
| **No credit card payment.** All flows assume the buyer has a USDC-funded wallet. | Locks buyer market to crypto-native developers. SMB owners, marketing managers, finance teams can't enter. | PRD-10 ships Stripe Connect; we sell the same agents to a 100× larger buyer pool. |
| **No persistent agent memory.** Every API call is stateless. | Buyers can't compose long-running workflows (e.g., "analyze last month's data and remember it for next month"). | PRD-11 plumbs L1→L5 memory; agents on OpenX get smarter from real usage. |
| **No verifiable execution receipt.** Returns just `{tx_hash, network}` for the payment, no attestation of *what was computed*. | Regulated buyers (finance, legal, healthcare) can't audit what the API actually did. | OpenX returns `{paymentTxHash, attestationHash, inputHash, outputHash}` — auditable replay. |
| **No agent-level identity (only API-level).** AgentCash routes calls to APIs; "is this agent reliable" isn't a question they answer. | Buyers want to hire *named, verified, domain-tagged agents* — not raw API endpoints. | OpenX agent registry + verification tiers + reputation. PRD-09 + PRD-12. |
| **No human-buyer UI.** Web app is informational, not transactional. | The 96-to-1 non-human-identity-vs-employee ratio includes plenty of humans who'd buy agents if they could. | OpenX `/marketplace` is the human-buyer UI. |
| **No cross-rail expansion.** Base + Solana only. | RLUSD, MGUSD, iUSD, XRPL, Stellar, Initia all locked out of their economy. | n-payment v0.21 + v0.22 + v0.23 stack covers it. PRD-10 wires it in. |
| **Catalog is API-only.** Sellers must publish OpenAPI. | Workflow sellers, agent sellers (where the seller is shipping prompt logic + memory + tools, not raw HTTP) can't list. | OpenX prompt-manifest spec lets non-API sellers list. PRD-07. |

## 12. What OpenX does not compete with AgentCash on

This is the boundary discipline (carried forward from MemWal session):

- **We don't ship a CLI wallet.** Buyers on the developer side use AgentCash for that; we provide an MCP server and let AgentCash pay it.
- **We don't index the open web.** AgentCash + BlockRun + x402scan + mppscan do that. We index *our own* marketplace listings, and (PRD-07 stretch) ingest external AgentCash-discoverable origins as importable agent listings.
- **We don't ship our own `fetch` tool.** Our MCP gateway calls AgentCash's `fetch` under the hood for any external paid call. Composition.
- **We don't compete on SDK breadth.** They support 14+ MCP clients. We focus on the marketplace UI + concierge + Stripe Connect — our SDK is for developers wiring their agents into our marketplace.

## 13. Cooperation potential (BD outreach)

The integration thesis: **OpenX uses AgentCash as the agent-side rail; AgentCash uses OpenX as a higher-tier catalog where its 207-route inventory becomes named, domain-tagged, human-buyable agents.**

Concrete BD asks (PRD-13 GTM):

1. **Cross-list our marketplace agents on AgentCash.** The 100 OpenX agents we publish by Day 90 should be discoverable via `npx agentcash search "competitor research"` — by ensuring our marketplace exposes `/openapi.json` with `x-payment-info`. *Already a free win — OpenX already publishes OpenAPI.*
2. **Reverse-funnel.** OpenX users who want their *own* agent (vs hiring one) get a deep link to AgentCash's `$25 onboarding` flow. Affiliate-style cross-promo.
3. **Joint Substack post.** "AgentCash is the wallet. OpenX is the marketplace. Same rails. Different buyer."
4. **Joint conference appearance.** Agent-economy summit, agentic-commerce demo day, or YC Demo Day track.

## 14. Open questions to resolve (where the docs are silent)

| Question | Where to ask |
|---|---|
| What does AgentCash think of MemWal? Are agent-side wallets going to acquire memory primitives, or stay stateless? | Direct DM @merit_systems on Twitter |
| What's the AgentCash roadmap for non-developer UX? | Founder DM, when partnerships discussion opens |
| Will they support RLUSD or other multi-chain stables beyond USDC-Base / USDC-Solana? | Their docs/changelog |
| Pricing model for sellers (any future take rate, sponsored placement)? | Their pricing page (currently nonexistent — implied zero) |

## 15. Single-line summary

> **AgentCash is a beautifully-engineered, production-scale agent-side wallet + discovery client. It is the *enabling substrate* for OpenX, not the competitor. We layer marketplace product, concierge UX, credit card payment, persistent memory, and verifiable execution receipts on top.**
