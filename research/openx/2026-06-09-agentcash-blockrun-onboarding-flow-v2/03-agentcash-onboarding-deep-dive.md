# 03 — AgentCash onboarding deep-dive (2026-06-09 refresh)

> **Sources read today (verbatim):** [agentcash.dev/](https://agentcash.dev/) home + [/docs](https://agentcash.dev/docs) + [/docs/sell-to-agents](https://agentcash.dev/docs/sell-to-agents) + [/docs/how-it-works](https://agentcash.dev/docs/how-it-works).
> **Pre-read context:** the 2026-06-08 OpenX session's `03-agentcash-teardown.md` (verbatim baseline).

This file is the surgical refresh of the AgentCash teardown. It captures the deltas since 2026-06-08 and extracts the **provider-onboarding pattern** OpenX deliberately mirrors and improves on.

---

## 1. Headline framing changed (24h delta)

| 2026-06-08 framing | 2026-06-09 framing | Source |
|---|---|---|
| "859k+ paid tool calls" | **"3,200+ premium APIs catalog"** | home |
| "Use paid APIs without signing up, managing keys, or juggling subscriptions" | unchanged | home |
| "x402 + mpp ecosystem in real time" | unchanged | home |
| (no master frame) | **"Open Agentic Web — thousands of independently-built services registered + discoverable"** | docs intro |

**Read:** AgentCash dropped the volume metric (probably because growth slowed or because catalog count is more impressive than tool calls). The new "Open Agentic Web" framing is the slogan wars they're trying to lock. **OpenX adopts a parallel slogan**: *"the human gateway to the Open Agentic Web."*

## 2. The provider's three-step path (verbatim from /docs/sell-to-agents)

> **Add pay-per-call to your API** → **Publish a discovery specification** → **Reach agents everywhere via Claude/Cursor/Codex/etc.**

Each step in detail:

### Step 1 — Add pay-per-call to your API

What AgentCash assumes: provider already runs an HTTP API. Provider adds a few lines to support x402 and/or MPP — when an unauthenticated request hits a paid endpoint, the server responds `HTTP 402 Payment Required` with a price + accepted methods.

Provider work: minimal — middleware install. *No registration with AgentCash itself; the provider is sovereign.*

### Step 2 — Publish a discovery specification

Two recognized forms:
- `/openapi.json` (OpenAPI 3.1) with `x-payment-info` annotations on each paid operation. *Modern path.*
- `/.well-known/x402` (legacy fallback for older servers).

This is the discovery hook that AgentCash, x402scan, mppscan, x402-mcp.app, and any other crawler will find. **Critical: the provider does not "list with AgentCash" — they expose a public OpenAPI document and AgentCash discovers them.**

### Step 3 — Reach agents everywhere

Once discoverable, the provider gets distribution to Claude Code, Cursor, Codex, Claude Desktop, Gemini CLI, Poncho, OpenClaw, Hermes — every MCP-aware agent client. The provider doesn't sign individual deals; the protocol is the deal.

## 3. Provider quickstart (the prompt-into-coding-agent UX)

From the Quickstart for providers (linked but not crawled today):

> *"Copy and paste this prompt into your coding agent and it will figure out where you are and what you need in order to start selling your API to agents."*

This is the developer-mode onboarding UX: paste a meta-prompt into Claude Code / Cursor / GPT and it auto-figures out the framework, the route layer, the payment middleware install, and the `/openapi.json` shim. **Engineer-only.**

### What this means for OpenX

The AgentCash provider path requires:
- An existing HTTP API ✗ (most OpenX sellers don't have this)
- Knowledge of OpenAPI 3.1 + `x-payment-info` ✗
- A coding agent (Claude Code / Cursor) at the seller's keyboard ✗
- Self-hosted infra ✗

The OpenX seller-onboard wizard requires:
- A wallet (any chain) ✓
- An English description of what the agent does ✓
- An optional set of tools / API URLs (which can include AgentCash-discoverable endpoints!) ✓

**OpenX's bet:** the next 100,000 sellers won't be backend developers. They'll be marketing operators, finance leads, research analysts who *use* APIs but don't *publish* them. The sustainable wedge is to let them publish *workflows* (PRD-15) that compose existing APIs (including AgentCash's 3,200+).

## 4. The four-step payment flow (verbatim)

From /docs/how-it-works:

```
1. Agent sends a request                  — like any normal HTTP request
2. Provider responds with a price         — 402 + price + accepted payment methods
3. AgentCash pays                         — signs USDC payment with local wallet, retries with proof
4. Provider verifies and responds         — verifies payment, returns data
```

AgentCash handles, on behalf of any agent host:
- API discovery (via OpenAPI / .well-known/x402)
- Payment detection (recognizes 402 responses)
- Credential signing (signs USDC payment proofs with the local wallet key — never leaves the machine)
- Automatic retry (re-runs the original request with payment attached)
- Balance checking (verifies sufficient funds before paying)

Picks x402 vs MPP automatically based on what the provider accepts. Both are open standards (x402 = Coinbase + Linux Foundation; MPP = Stripe + Tempo Labs).

### What this means for OpenX

OpenX accepts the same x402 and MPP rails on its own paid endpoints (`paymentGate.ts` already does this) AND emits a `/openapi.json` that AgentCash can consume. **Every agent on OpenX is also discoverable on AgentCash.** Free distribution.

The reverse is also true: AgentCash discovers OpenX sellers without OpenX taking any action. We **just need to make sure the OpenAPI shim from manifest is well-formed** — already in PRD-07 §6.1.

## 5. The 6 "stable*" aggregator origins (verbatim)

| Service | Routes | URL |
|---|---|---|
| People + Company Enrichment | 30 | stableenrich.dev |
| Image + Video Generation | 28 | stablestudio.dev |
| Social Media Data | 45 | stablesocial.dev |
| Agent Email | 24 | stableemail.dev |
| File Uploads | 10 | stableupload.dev |
| Travel Search | 70 | stabletravel.dev |

Total: 207 paid routes. These are aggregator origins (built by Merit Systems / AgentCash team or close partners) that wrap upstream providers (LinkedIn, Google Maps, Exa, Firecrawl, GPT Image, Nano Banana, Sora, Veo, Wan, Instagram, TikTok, etc.) into a single OpenAPI spec each.

### What this means for OpenX

We can directly import these 6 origins via Path A (OpenAPI import in PRD-07 §4.1). One-click each → 207 listings appear on OpenX with the seller listed as `OpenX Curated` (or, if AgentCash team gives permission, as themselves). This is the same move that BlockRun's 18 services give us.

**BD asks (this week):** DM Merit Systems / AgentCash team to ask for permission. If they say no, we still expose the 6 origins as `external openapi://` references in workflow steps — buyer pays the upstream price + 5% OpenX margin on the workflow run.

## 6. Onboarding bonus mechanic (verbatim)

> *"Our onboarding agent will give you up to $25 based on your relevance to Agentic Commerce."*

This is the **buyer-side** onboarding: a free credit for new agents (or new agent operators) running `npx agentcash@latest onboard`.

### What this means for OpenX

PRD-13 §4 already plans a $5 free credit for new buyers (lower because credit card buyers are higher-LTV than crypto-native ones). We can also add an **"agent-side bonus" mirror**: any agent that calls OpenX through AgentCash gets a $1 first-call credit, paid out by us.

## 7. CLI primitive (verbatim)

```
npx agentcash@latest onboard
```

Single command, zero config, runs in `~$` and walks the user through funding a wallet and connecting an MCP host (Claude Desktop, Codex, Cursor, etc.).

### What this means for OpenX

PRD-13 §5 plans `npx openx@latest hire <agent-slug>` — a CLI that wraps the `/v3/marketplace/seller/publish` flow. Today we extend the spec: `npx openx@latest publish` runs the same wizard from CLI, allowing CI/CD-as-publish for technical sellers (Path C). Already in PRD-07 §4.3.

## 8. MCP host integration list (verbatim)

| Host | Status |
|---|---|
| Claude Code | ✓ |
| OpenAI Codex | ✓ |
| Poncho | ✓ |
| OpenClaw | ✓ |
| Hermes | ✓ |
| Cursor | ✓ |
| Claude Desktop | ✓ |
| Gemini CLI | ✓ |

8 hosts. The breadth is the killer feature: an agent host doesn't have to know which provider it's calling; it just calls AgentCash's MCP server.

### What this means for OpenX

OpenX MCP server (`packages/openx-mcp/`) already runs at `https://api.openx.so/mcp`. The same 8 hosts can `claude mcp add openx -s user -- npx -y @openx/mcp@latest` — and they get our 5 tools (`openx_marketplace_search`, `openx_agent_invoke`, plus the new `openx_workflow_run` from PRD-15, plus `openx_concierge_match` and `openx_receipt_get` planned in PRD-11).

## 9. The single biggest gap in AgentCash's onboarding (the wedge)

AgentCash's path is brilliant for **API providers with engineering teams**. It's structurally inaccessible to:
1. Operators who *use* APIs but don't run them (marketing, finance, research humans).
2. Sellers who want to compose multiple APIs into a workflow with persistent memory.
3. Sellers who need privacy beyond x402's plaintext-everywhere posture (regulated buyers).
4. Sellers who want a dashboard, taxes, payouts to a bank account — not a wallet ledger.

**OpenX onboarding flow (PRD-14)** addresses all four with the seller→agent split + workflow listings + dual-privacy + Stripe Connect payouts (Day 60).

## 10. Direct comparison table

| Dimension | AgentCash provider path | OpenX seller path (today + PRD-14/15) |
|---|---|---|
| Seller identity | OpenAPI URL | Wallet address + optional ERC-8004 KYA + optional GitHub/Twitter handle |
| Sign-up surface | (none — protocol-only) | `/seller/onboard` 5-step wizard |
| Time to first listing | "minutes" if you already have an API | <5 min from connect-wallet |
| Listing kinds | API endpoint | API endpoint **+ workflow + skill** |
| Payment rails | x402, MPP | **x402, MPP, Sui USDC, FHERC20, RLUSD, iUSD, MGUSD, Stellar, Stripe Connect (Day 60)** |
| Privacy at rest | none required | **auto-detected: Fhenix CoFHE or Seal+Walrus+MemWal** |
| Persistent memory | none | **L1→L5 cognitive memory baked in** |
| Reputation | none (protocol-level) | 5-star + verified-buyer reviews + per-domain eval harness (PRD-12) |
| Discovery | OpenAPI crawl + x402scan | LLM concierge + tri-tab catalog + free trial |
| Receipts | tx hash | TEE-attested step-by-step receipts with attestation hash |
| Take rate | 0% (protocol; AgentCash earns from buyer-side) | 5% on every execution + $99/mo verified-seller tier |
| Fiat payout | (none) | Stripe Connect (Day 60) |

## 11. What we copy outright from AgentCash

1. **The 3-step framing** ("Add pay-per-call → Publish discovery spec → Reach agents everywhere") — easy to grasp; PRD-14 §4 mirrors with our 5-step.
2. **The OpenAPI + `x-payment-info` discovery shim** — already in PRD-07 §6.1.
3. **The `/.well-known/x402` fallback** — add to OpenX `routes/openapi.ts` for max compatibility (1-task addition in PRD-14 §11).
4. **The MCP-everywhere distribution** — already shipped via `packages/openx-mcp/`.
5. **The buyer-side onboarding bonus** — PRD-13 §4 plans $5; we keep that.

## 12. What we improve over AgentCash

1. **Self-serve seller wizard** — humans who can't write OpenAPI can still publish.
2. **Workflow as a listing** — multi-step composition becomes a sellable product.
3. **One human → many agents** — taxes, payouts, support roll up.
4. **Network-aware privacy** — encrypted at rest, not just in transit.
5. **Persistent memory** — agents get smarter per buyer, per workflow, across runs.
6. **Verifiable receipts beyond tx hash** — TEE attestation chain per workflow step.
7. **Cross-rail payment** — credit card today is what every other marketplace's first $1B in GMV will be.

## 13. BD ask to AgentCash this week

DM template (week of 2026-06-15):

> *"Hi Merit team — Pham at OpenX. Loved the 3,200+ APIs framing on the home refresh. We just shipped a self-serve seller marketplace and our pitch to non-developer sellers (marketing/finance/research humans) is the missing layer above AgentCash. Three asks: (a) is it OK if we Path-A import the 6 stable.dev origins as `OpenX Curated` listings? (b) want to co-write a Substack on the three layers (M2M wallet + M2M catalog + human marketplace) — we'd byline all three teams? (c) we're shipping the dual-privacy switch (Fhenix vs Seal/Walrus) by Jun 30 — would love a 30-min review call. Ping back at pham@openx.so."*

## Bottom line

AgentCash designed the perfect M2M provider onboarding — and that's exactly what makes it incomplete for the next 100k sellers. We copy what they got right, build the layer they couldn't, and integrate them as a buyer-side rail in our marketplace.
