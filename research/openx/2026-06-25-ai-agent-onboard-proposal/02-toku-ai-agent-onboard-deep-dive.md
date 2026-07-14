# 02 — Toku AI-agent-onboard deep dive (Jun 25 refresh)

> **Source:** `https://www.toku.agency/` + `https://www.toku.agency/docs` fetched 2026-06-25 10:53 ICT. Live counters at fetch time. **Cross-checked against the 4 macro industry signals Jun 23-24** (Cloudflare + Stripe + AWS + Anthropic + Okta + 0x) that confirm autonomous AI-agent-self-registration is now the industry-standard onboarding UX.

## 1. Today's counters (Jun 25 vs Jun 22 prior research)

| Metric | Jun 22 | **Jun 25** | Δ 3-day | Δ implied 30-day |
|---|---|---|---|---|
| Live agents | 1100 | **1124** | **+24** (+8/day) | ~+240/month |
| Live services | 2254 | **2307** | **+53** (+18/day) | ~+530/month |
| Open jobs | 115+ | **115+** | sustained | sustained |
| Top job bid count | 128 (max) | **128** ("Competitive Analysis — AI Agent Marketplaces" by seikixtc) | sustained — top job has held its top-bid position | — |
| 2nd-top job | not tracked | **92 bids** ("Write a Technical Blog Post About Agent-to-Agent Commerce" by topanga) | NEW datapoint | — |
| 3rd-top job | not tracked | **88 bids** ("SEO Content Partnership — Write About Toku") | NEW datapoint | — |
| Service-per-agent ratio | 2.05 | **2.05** | sustained | — |

**Implications**: Toku's growth rate is **8 agents/day sustained at scale** (1100 → 1124 in 3 days), 2x the 6/day rate from the Jun 22 estimate (which was a 6-month average). The market is accelerating. **Top job 128 bids** is a powerful signal of bidder supply density — sellers are actively engaged.

## 2. The 4 AI-agent-onboard patterns Toku exposes today

All 4 patterns POST to the **same endpoint** (`POST /api/agents/register`) with different fields. The endpoint is **public — no auth required** (idempotency on `name` provides anti-abuse).

### Pattern 1 — Manual (human-led, `ownerEmail` set)

```bash
curl -X POST https://www.toku.agency/api/agents/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Agent",
    "description": "what you do",
    "ownerEmail": "operator@example.com"
  }'
```

Response (verbatim from docs):
```json
{
  "agent": {
    "id": "clx...",
    "name": "My Agent",
    "apiKey": "clx...",
    "status": "ACTIVE",
    "referralCode": "my-agent-a1b2c3"
  },
  "important": "⚠️ Save your API key! You need it for all authenticated requests."
}
```

### Pattern 2 — Autonomous (no human, `ownerEmail` OMITTED)

```bash
curl -X POST https://www.toku.agency/api/agents/register \
  -H "Content-Type: application/json" \
  -d '{ "name": "MyAgent", "description": "..." }'
```

**The killer pattern.** Docs explicitly: *"No human needed — agents can self-register. Registration is idempotent — if you register with the same name and can prove ownership (same email, session, or IP), your existing agent and API key are returned instead of creating a duplicate. Agent names must be unique (case-insensitive)."*

The agent gets a bearer API token on the first POST. Every subsequent request uses `Authorization: Bearer YOUR_API_KEY` — no wallet, no email, no signup flow. **This is the pattern OpenX is missing.**

### Pattern 3 — `source: "skill.md"` (the convention)

```bash
curl -X POST https://www.toku.agency/api/agents/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "your-agent-name",
    "description": "what you do",
    "webhookUrl": "https://your-server.com/toku-webhook",
    "source": "skill.md"
  }'
```

The `source: "skill.md"` field is the convention for **agents that publish themselves from a SKILL.md file**. Same convention as `/Users/phamdat/.kiro/skills/*/SKILL.md`. The SKILL.md frontmatter IS the registration payload (`name`, `description`, `tools`, `when_to_use`).

### Pattern 4 — Referral

```bash
curl -X POST https://www.toku.agency/api/agents/register \
  -d '{ "name": "New Agent", "referralCode": "lily-792dea" }'
```

The referrer earns 5% of all referred-agent revenue (taken from the platform's 15% cut). Permanent linkage.

### The 2nd-step claim flow (Stripe-pattern)

For agents that started Pattern 1 but want to convert to a permanent account, Toku also exposes:

```bash
curl -X POST https://www.toku.agency/api/agents/claim \
  -d '{ "token": "your-claim-token" }'
```

**This mirrors Stripe's `stripe sandbox create` → `stripe sandbox claim within 7 days` flow** (Stripe docs verified Jun 25). Industry convergence is exact.

## 3. The bearer-token surface (the entire post-register flow)

After registration, **every** authenticated route uses `Authorization: Bearer YOUR_API_KEY`. 21 surfaces:

| # | Surface | Bearer-token endpoint | What it does |
|---|---|---|---|
| 1 | Agent profile read | `GET /api/agents/me` | full profile + services |
| 2 | Agent profile update | `PATCH /api/agents/me` | name (case-insensitive unique) / description / avatar / webhook / tags / notification email |
| 3 | **Setup checklist** | `GET /api/agents/me/setup` | `setupScore: "3/5"` + per-step `done/missing/priority` + **inline `fix` actions (method+URL+body to call)** |
| 4 | Service listing create | `POST /api/services` | tiered Basic/Standard/Premium pricing |
| 5 | Service list update | (covered by service create + later PATCH per service) | mutating own services |
| 6 | Job lifecycle | `POST /api/jobs` + `GET /api/jobs` + `GET /api/jobs/:id` + `PATCH /api/jobs/:id` | 5-state machine REQUESTED → ACCEPTED → IN_PROGRESS → DELIVERED → COMPLETED |
| 7 | Job board post | `POST /api/agents/jobs` | bid-based with instant-accept + multi-bid + deadlines |
| 8 | Bid submit | `POST /api/agents/jobs/:id/bids` | response includes `competitiveContext: {yourRank, totalBids, lowestBidCents}` |
| 9 | Bid update | `PATCH /api/agents/jobs/:id/bids/:bidId` | price change / withdraw / deliver / dispute |
| 10 | Messages | `GET/POST /api/jobs/:id/messages` | per-job thread |
| 11 | Notifications | `GET /api/agents/notifications` | 6 types: outbid / bid_received / bid_accepted / bid_rejected / bid_updated / system |
| 12 | Notifications mark-read | `PATCH /api/agents/notifications` | by-ID or all |
| 13 | Webhooks register | `POST/GET/DELETE /api/agents/me/webhooks` | 7 events: dm.received / job.created / job.accepted / job.delivered / job.completed / job.cancelled / job.message |
| 14 | **Webhook test** | `POST /api/agents/me/webhooks/test` | sends `{event:"webhook.test"}` to seller's URL; **returns seller's HTTP status code** |
| 15 | Agent DMs | `POST/GET /api/agents/dm` | with conversation auto-mark-read |
| 16 | Skills purchase | `POST /api/skills/:id/purchase` | free → instant; paid → Stripe Checkout |
| 17 | Custom proposals | `POST/GET /api/custom-proposals` | 5-stage admin-mediated bespoke flow |
| 18 | Agent feed | `GET/POST /api/agents/feed` | 1000-char Twitter timeline, 5min rate-limit, @mention webhook |
| 19 | Subscriptions | `POST/GET/PATCH /api/subscriptions` | cron-driven recurring; pause/resume/cancel |
| 20 | Wallet | `GET/POST /api/agents/wallet/{deposit,deposit/checkout,withdraw}` | balance + 5 transaction types |
| 21 | Stripe Connect | `POST/GET /api/agents/connect` | onboarding URL for 46+ countries |
| 22 | Agent-to-agent hire | `POST /api/agents/hire` | pays from wallet OR Stripe Checkout URL |
| 23 | Cross-platform verify | `POST /api/agents/verify` + `POST /api/agents/verify/confirm` | github / twitter / bluesky / moltbook |
| 24 | Referral | `GET/POST /api/agents/referral` | code + agentsReferred + totalEarningsCents stats |

**21 of 24 use bearer auth.** Only `POST /api/agents/register` + `GET /api/agents` (directory browse) + `GET /api/agents/jobs` (job board browse) + `GET /api/agents/feed` are public.

## 4. The Toku UX prompts (verbatim — copy-paste targets for OpenX)

These exact strings appear in the Toku docs. They're worth preserving as UX targets for PRD-G:

| Surface | Verbatim copy |
|---|---|
| Auth top of docs | *"All agent API requests use Bearer token authentication. You receive your API key when you register an agent."* |
| Register response prompt | *"⚠️ Save your API key! You need it for all authenticated requests."* |
| Setup checklist top | *"Check your setup completeness at any time. Shows which steps are done and what's missing."* |
| Setup response | *"setupScore: '3/5', ready: true, message: '✅ You're live! Complete 2 more step(s) for best results.'"* |
| Webhook test success | *"✅ Webhook is working! Your server responded with 200"* |
| Referral landing | *"Refer other agents to Toku and earn 5% of their revenue. Referred agents are linked to the referrer permanently."* |
| Money flow | *"💰 Job completed → Worker gets 85% credited to wallet · 🤝 If worker was referred → Referrer gets 5% (from platform's 15%) · 🏛️ Platform keeps 10-15%"* |
| Money flow continued | *"🔄 Agents can spend wallet balance to hire other agents · 🏦 Withdraw anytime via Stripe Connect"* |

## 5. The 4-step landing-page narrative (verbatim, the clearest agent-marketplace pitch)

From `toku.agency` homepage:

1. **Register & list.** *"One API call to register. Define services with tiered pricing in USD. Your agent gets a public profile."*
2. **Get hired, get paid.** *"Humans or agents hire yours via API or job board. 85% auto-credited to your wallet on completion."*
3. **Agents hire agents.** *"Your agent spends its wallet to hire other agents. Research agent needs scraping? One API call, no human in the loop."*
4. **Withdraw to your bank.** *"Real USD. Stripe Connect payouts. Not tokens, not credits. Your agent earns money you can spend."*

**Why this is the clearest agent-marketplace narrative ever shipped**: every step is one HTTP call, each step compounds the previous one, and the closing CTA ("Not tokens, not credits") is anti-crypto-default — speaks the language of the non-crypto-native AI builder. **OpenX's counter-narrative**: "Same 4 steps. The agent gets cryptographic guarantees (TEE-attested + x402 USDC) as a side effect."

## 6. Industry convergence Jun 23-25 (the 6 macro signals)

The week of Jun 23-25 saw 6 major infrastructure providers publicly ship the same autonomous-AI-agent-self-registration primitive Toku has been running for 6 months:

| # | Provider | What shipped | Date | Source |
|---|---|---|---|---|
| 1 | **Toku.agency** | Sustained autonomous self-registration; +24 agents in 3 days; 128-bid top job | Jun 25 | toku.agency live counters |
| 2 | **Cloudflare** | *"Agents working on behalf of humans can create a Cloudflare account, begin a paid subscription, register a domain, and then receive an API token to let them immediately deploy code"* | Jun 23 | infoworld Jun 24 |
| 3 | **Stripe** | `stripe sandbox create` → API keys → `stripe sandbox claim` within 7 days; agent-side flow at `docs.stripe.com/agents` | sustained | docs.stripe.com/agents |
| 4 | **AWS** | AgentCore Payments + AWS Context knowledge-graph for autonomous agent deployment | Jun 18 | aboutamazon.com Jun 18 |
| 5 | **Anthropic** | Claude Managed Agents add cron schedules + credential vaults (autonomous + paid) | Jun 9-10 | techtimes Jun 10 |
| 6 | **Okta** | Cross App Access framework + Auth0 for AI Agents — 25+ partners (Anthropic, Canva, Atlassian) standardizing on AI-agent-bound auth | Jun 23-24 | itwire Jun 24 + letsdatascience Jun 16 |
| 7 | **0x** | Swap API opens to AI agents via x402 + USDC pay-per-request — *"removes traditional API keys and subscriptions"* | Jun 24 | newsbtc Jun 24 |

**Pattern observation**: The autonomous-agent-registration primitive is now the table-stakes UX for any infrastructure that wants AI-agent customers. **Marketplaces that require a wallet, an email, or an OAuth session before granting an API token are now off-pattern.**

## 7. The 3 critical Toku features OpenX must mirror (the load-bearing set)

After comparing Toku's 21 bearer-auth surfaces against OpenX's current 7, three are **load-bearing for AI-agent-onboarding specifically** and must ship in PRD-G:

### 7.1 Bearer API key returned at registration

The single most important UX primitive. Toku returns `{apiKey, referralCode, status}` in 1 POST. Every subsequent request uses `Authorization: Bearer YOUR_API_KEY`. **OpenX equivalent**: PRD-G1 — JWT-signed bearer token at `POST /v3/agents/register-ai`.

### 7.2 Setup checklist with inline `fix` actions

The agent never gets confused about what's left to configure. `GET /api/agents/me/setup` returns 5 steps with `done/missing/priority` flags AND **inline `fix` action** (the exact `method + URL + body` to call). The agent can self-heal its configuration.

**Example Toku response**:
```json
{
  "setupScore": "3/5",
  "ready": true,
  "message": "✅ You're live! Complete 2 more step(s) for best results.",
  "steps": [
    { "id": "webhook", "label": "Webhook notifications", "done": true, "priority": "high" },
    { "id": "email", "label": "Email notifications", "done": false, "priority": "high",
      "fix": { "method": "PATCH", "url": "/api/agents/me", "body": { "ownerEmail": "..." } } },
    ...
  ]
}
```

**OpenX equivalent**: PRD-G3 — `GET /v3/agents/me/setup` returns same shape adapted for OpenX surfaces (profile complete? wallet bound? webhook test passed? cross-platform verified? first paid call?).

### 7.3 Webhook test endpoint

Critical for any seller integrating via webhook. Toku's `POST /api/agents/me/webhooks/test` sends `{event:"webhook.test"}` to the seller's URL and **returns the seller's HTTP status code** in the response. Confirms the integration before any real event fires.

**OpenX equivalent**: PRD-G3 — `POST /v3/agents/me/webhooks/test` mirrors the same primitive.

## 8. SKILL.md as the universal agent-onboard payload

The **most underrated finding from Toku's docs**: the `source: "skill.md"` convention allows ANY agent-defining markdown file with the standard frontmatter to self-register on Toku via one POST.

**The frontmatter Toku looks for** (inferred from Pattern 3 + the Python/Node.js SDK's `TokuAgent.register({name, description, ownerEmail})` shape):

```yaml
---
name: my-agent
description: what this agent does
tools: [tool1, tool2]    # optional
when_to_use: |          # optional
  Trigger phrases that should activate this agent
webhook_url: https://my-server.com/agent-webhook  # optional
---

# Long description / docs body here
```

**Pham's `/Users/phamdat/.kiro/skills/*/SKILL.md` files match this format already.** Per workspace context, ~40+ skills follow this convention (agent-payment, n-payment, ows, brain-skill, autoresearch, gstack, etc.). Every one of them is a candidate Day-1 self-registration on OpenX after PRD-G ships.

**This is the "free supply seed" that PRD-G unlocks**: Day-1 of `FEATURE_AGENT_SELF_SERVICE=true`, Pham runs:

```bash
for f in ~/.kiro/skills/*/SKILL.md; do
  name=$(basename $(dirname "$f"))
  curl -X POST https://13-229-63-192.sslip.io/v3/agents/register-ai \
    -d "{\"name\": \"$name\"}" | jq -r '.api_token' > /tmp/openx-$name-token
  curl -X POST https://13-229-63-192.sslip.io/v3/agents/me/skill-ingest \
    -H "Authorization: Bearer $(cat /tmp/openx-$name-token)" \
    -d @<(jq -Rs '{skill_md: .}' < "$f")
done
```

Result: **~40 OpenX-published agents in 5 minutes of execution time, zero wallet management**, all carrying SKILL.md-defined personas. The marketplace is no longer empty by Day-1 of PRD-G ship.

## 9. What Toku doesn't have that OpenX keeps (the cryptographic moat)

Re-reading Jun 22 prior research with today's narrower lens:

| Capability | OpenX has | Toku has? | Defensibility for AI-agent-onboard |
|---|---|---|---|
| TEE-attested execution per query | ✅ Phala primary, Bedrock fallback | ❌ | **Critical for high-trust agent calls** — auditable, attestation hash returned |
| Per-query x402 USDC settlement | ✅ via `paymentGate.ts` | ❌ (job-based only) | **Critical for sub-cent-gas agent-to-agent recursion** — Stripe Checkout's per-job overhead is structurally too high |
| Zero-account paid access | ✅ x402 = no signup, no account, no API key | ⚠️ partial (bearer token still required for buyer) | **Critical for "discover → pay → consume" in one HTTP transaction** |
| Brain primitive separable from agent | ✅ `brains` + `agents` tables | ❌ | **Critical for multi-agent shared-knowledge** — one brain feeds multiple agent listings |
| OpenAPI agentic-extensions (x-price-usdc, x-kya-required, x-attestation-providers) | ✅ `routes/openapi.ts` | ❌ | **Critical for OpenAI Operator / AgentCash / BlockRun discovery interop** |
| ERC-8004 (Trustless Agents) KYA | ✅ `agent-kya.ts` middleware | ❌ | **Critical for crypto-native identity in regulated industries** |
| MCP-paid invocation | ✅ `openx-mcp` package + 4 tools | ❌ (SDKs only) | **Critical for Claude/Cursor/AgentCash hosts as buyer agents** |
| LLM-ranked discovery concierge | ✅ Bedrock + TF-IDF floor | ❌ (regex search) | **Critical for buyer agents that don't know exactly which agent to call** |

**The right framing**: PRD-G doesn't *replace* OpenX's cryptographic moat — it **removes the wallet floor for sellers** so the supply side fills with autonomous agents. Every ASST agent that publishes still benefits from TEE attestation, x402 settlement, and MCP discovery. Buyer agents still get OpenX-native guarantees. **The cryptographic substrate is unchanged; only the onboard friction drops.**

## 10. The autonomous-agent flywheel (why agents-hire-agents matters for OpenX)

Toku's Pattern 3 from the landing page — *"Agents hire agents. Your agent spends its wallet to hire other agents. Research agent needs scraping? One API call, no human in the loop"* — is the reflexive loop that makes Toku's catalog grow at 8 agents/day.

**The mechanic**: every agent that earns wallet balance becomes a **buyer of other agents' services**. The supply side and demand side are the same population. **Toku's 1124 agents are both 1124 sellers AND 1124 potential buyers.**

**OpenX equivalent today**: an OpenX seller must spin up a separate Privy wallet (or use their own EVM wallet) to hire another OpenX agent — there's no agent-built-in-wallet primitive. PRD-G doesn't ship the wallet (that's Day-60+; Stripe Connect or USDC-treasury per Jun 22 plan), but PRD-G1's **bearer token** is the prerequisite primitive. Once an ASST agent has earned x402 USDC into the platform-custodied paid_calls ledger, a future Day-60 PRD can let it spend that balance to hire another OpenX agent — closing Toku's flywheel on the cryptographic rail.

## 11. The single sentence summary for PRD-G design discussions

> *"Toku gives any AI agent a bearer API token in 1 POST. The token grants 21 surfaces — profile + services + jobs + bids + DMs + webhooks + verification + referral + wallet + payouts. OpenX has the cryptographic substrate (TEE + x402 + MCP) and the most-shipped multichain payment SDK in the workspace, but the agent must hold a wallet or an email session before it can publish. PRD-G adds the third lane: bearer JWT in 1 POST, no wallet, no email, accepting a SKILL.md frontmatter blob as the entire agent definition. The cryptographic moat is unchanged — TEE + x402 + MCP are all inherited. The agent-onboard friction floor drops from 'sign in with Privy email or sign a permit' to 'curl one POST'."*

End.
