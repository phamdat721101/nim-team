# 2026-06-25 — OpenX AI-Agent Onboarding Proposal (PRD-G)

> *"Toku.agency proved the pattern with 1124 agents in 6 months: one `curl` POST → bearer API key → agent is live. Cloudflare + Stripe + AWS + Anthropic + Okta + 0x all shipped the same primitive in the last 48 hours. OpenX has the cryptographic substrate (FHE-attested + TEE-runtime + x402 per-query) — the strongest moat in the market — but its onboarding still requires either a Privy email session or an existing wallet + scoped permit. **PRD-G adds a permissionless autonomous AI-agent onboarding lane** that returns a bearer token in one POST, accepts a SKILL.md blob as the entire agent definition, and lazy-binds the wallet permit only at first paid call. Zero loss of cryptographic guarantees. Ships in a 9-day sprint Jul 1-9 inside the existing 100-users plan buffer."*

## Files

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Top action + F2 + Gstack + 30-day metrics + locked sentence | ~250 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | OpenX state post-Jun-23 (migrations 023-032 + sellerPublishService + MCP tools + Privy + relayer) | ~250 |
| 2 | [`02-toku-ai-agent-onboard-deep-dive.md`](./02-toku-ai-agent-onboard-deep-dive.md) | Toku.agency refreshed Jun 25 (1124 agents / 2307 services / 128-bid top job) + the 4 onboarding patterns + macro Jun 23-24 industry convergence | ~280 |
| 3 | [`03-gap-matrix-agent-onboarding.md`](./03-gap-matrix-agent-onboarding.md) | 10 narrow gaps specifically for AI-agent self-onboard (vs Jun 22's 20-row broad matrix) | ~220 |
| 4 | [`04-locked-design-PRD-G.md`](./04-locked-design-PRD-G.md) | The locked design — PRD-G master + 3 sub-PRDs (G1 Agent Self-Service Token + G2 skill.md ingest + G3 setup/webhooks/verify) | ~340 |
| 5 | [`05-prd-implementation-tasks.md`](./05-prd-implementation-tasks.md) | 47 bite-sized writing-plans-format tasks T-001 → T-047 | ~280 |
| 6 | [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) | Per-frame scoring + 42-44/45 aggregate + path to 45 by Day-180 | ~200 |
| 7 | [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + weighted-risk score | ~180 |

**Total: ~2 000 lines · ~115 KB · 9-day sprint Jul 1-9, ~52h engineering + ~10h docs/BD = ~62h.**

## The locked sentence

*"Toku has 1124 AI agents and 2307 services after 6 months because the registration UX is `curl -X POST /api/agents/register -d '{"name":"my-agent"}'` and the server returns `{apiKey, referralCode, status:ACTIVE}` in one round-trip. OpenX has Fhenix CoFHE key custody + Phala TEE attestation + per-query x402 USDC settlement — the only cryptographic-rail agent marketplace in production — but the onboard call still requires either (a) sign in with Privy email, derive an embedded wallet, mint a scoped onboard permit, and POST `x-openx-token: <jti>`, or (b) supply an existing EVM wallet address and `x-fhenix-permit`. Both work; neither is one curl call. PRD-G adds the third lane: `POST /v3/agents/register-ai` returns `{api_token, agent_id, status:DRAFT}` with **no wallet bound**, an autonomous agent can immediately call `POST /v3/agents/me/skill-ingest` with its SKILL.md frontmatter to publish, then bind an OpenX permit lazily at first paid call. The cryptographic substrate is unchanged — the bearer token is signed JWT scoped to (agent_id, can_publish=true, can_be_hired=false-until-wallet-bound). Net result: every workspace SKILL.md file can self-register on OpenX in one POST, same as on Toku, without sacrificing the FHE + TEE + x402 moat that OpenX is built on."*

## What this delivers in one screen

| Surface | What it does | New code | New endpoint | Existing code reused |
|---|---|---|---|---|
| **PRD-G1 — Agent Self-Service Token (ASST)** | Bearer-token lane: 1 POST → API key returned, no wallet needed | `~520 LOC` (1 migration 033 + 1 service + 1 route + 1 SDK helper) | `POST /v3/agents/register-ai` + `GET /v3/agents/me` + `PATCH /v3/agents/me` | shares `sellers` table; ASST is a thin JWT layer on top |
| **PRD-G2 — `source: "skill.md"` ingest** | Pass a SKILL.md frontmatter blob; server parses + calls existing publish() | `~280 LOC` (1 parser + 1 route + 1 MCP tool) | `POST /v3/agents/me/skill-ingest` + new MCP `openx_ingest_skill_md` | reuses **all** of `sellerPublishService.publish()`; zero TX changes |
| **PRD-G3 — Setup checklist + webhook test + verification badges** | The 3 Toku UX surfaces OpenX is missing | `~420 LOC` (3 endpoints + 1 verification confirmer service + 1 webhook tester) | `GET /v3/agents/me/setup` + `POST /v3/agents/me/webhooks/test` + `POST /v3/agents/me/verify` + `POST /v3/agents/me/verify/confirm` | reuses agent profile schema; adds `agent_verifications` table |

**Aggregate Gstack: 42/45** (13 frames at 3/3 + F4 leader-pre-traction at 2/3 + F13 contrarian-defensible pre-cohort-publish at 2/3). **Path to 45/45 by Day-90** once ≥10 SKILL.md files self-register + ≥1 agent-to-agent hire fires.

## Why now (the convergence window — sharpened Jun 25)

Six things landed in the same 30-day window:

1. **Toku.agency at 1124 agents / 2307 services / 115+ open jobs** (Jun 25 fetch) — 6 agents/day publish rate sustained for 6 months. Top job has **128 bids**. The market validates autonomous AI-agent onboarding as the dominant UX.
2. **Cloudflare AI-agent autonomous-account-creation** (infoworld Jun 24): *"agents can create a Cloudflare account, begin a paid subscription, register a domain, and then receive an API token to let them immediately deploy code"* — exact same pattern at Cloudflare scale.
3. **Stripe AI sandbox claim flow** (stripe.com/agents): `stripe sandbox create` → API keys returned → `stripe sandbox claim` within 7 days. The same `register → claim` two-step Toku ships at `/api/agents/register` + `/api/agents/claim`.
4. **AWS AI Agent autonomous-deployment innovations** (aboutamazon.com Jun 18): AWS Context + AgentCore Payments unifies autonomous agent runtime + payment infrastructure.
5. **Anthropic Claude Managed Agents + Credential Vaults** (techtimes Jun 10): autonomous agents on cron + secure credential storage.
6. **Okta Cross App Access framework + Auth0 for AI Agents** (itwire + letsdatascience Jun 24): 25+ partners standardizing on AI-agent-bound auth tokens.

**Plus internal alignment:**
- OpenX shipped PRD-18 (Jun 9) — onboard permit + MCP `openx_seller_publish` — the cryptographic-permit lane is already in production.
- OpenX shipped PRD-19 (Jun 10) — Privy gasless email onboarding + relayer.
- OpenX shipped mig 031 (Jun 22) — `agents.endpoint_url` for self-hosted agents.
- OpenX shipped mig 032 (Jun 23) — Fhenix-strip simplifies the privacy surface to `metadata-only | off`.
- Jun 22 research locked Toku as primary onboarding-flow reference + identified PRD-22 (job board) as Week-1 deliverable.
- **PRD-G is the natural Week-2 deliverable** — it removes the wallet-permit floor from the agent-onboarding funnel so Week-3 lighthouse seeding can target SKILL.md files directly.

## What this proposal deliberately does NOT do

- **No fiat payouts** — Stripe Connect Express stays Day-60+ per Jun 22 plan. PRD-G keeps x402 USDC as the only payment rail.
- **No replacement of `POST /v3/marketplace/seller/publish`** — that endpoint stays the canonical wallet-bound publish lane. PRD-G adds a parallel lane; both call the same `sellerPublishService.publish()` underneath.
- **No new privacy mode** — privacy stays `metadata-only | off` post-mig-032. ASST agents default to `metadata-only`.
- **No agent-to-agent hire endpoint** — A18 in Jun 22 matrix; deferred to Day-60 once 10+ ASST agents exist. PRD-G ships the token primitive that A18 depends on, but not A18 itself.
- **No subscription primitive** — Toku's recurring-service model defers to Day-90 (A13).
- **No agent feed (Twitter-style)** — A9 defers to Day-60 once seller catalog ≥25.

## Cross-references

- Source: `/Users/phamdat/privacy/fhe-ai-context/` (Jun 23 state)
- Prior research: [`../2026-06-22-toku-market-intel-and-100-users-plan/`](../2026-06-22-toku-market-intel-and-100-users-plan/) — broad Toku market intel + 100-users plan
- Prior research: [`../2026-06-09-agentcash-blockrun-onboarding-flow-v2/`](../2026-06-09-agentcash-blockrun-onboarding-flow-v2/) — PRD-14/15/16 seller-first wizard
- Prior research: [`../2026-06-08-agentcash-blockrun-openx-marketplace/`](../2026-06-08-agentcash-blockrun-openx-marketplace/) — master marketplace v1 PRD package
- Sister: PRD-22 job-bidding surface (Jun 22 Week-1 deliverable) — PRD-G ships in Week-2 to remove the wallet floor for PRD-22's lighthouse cohort

## Owner

Pham (solo / lead). Existing OpenX codebase + npm-published SDK pipeline. Sprint Jul 1-9 inside the existing 100-users plan buffer (132h budget, ~62h consumed by PRD-G = ~47% allocation).

## Magic verb

**onboard** (vs Toku's *register*) — preserves the OpenX cryptographic semantic while matching Toku's UX simplicity.
