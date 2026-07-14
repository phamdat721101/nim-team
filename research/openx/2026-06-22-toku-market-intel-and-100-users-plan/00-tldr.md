# 00 — TL;DR

> **Date:** 2026-06-22 (Mon)  ·  **Owner:** Pham  ·  **Single ask:** *"how to upgrade OpenX to first 100 active users"*  ·  **Methodology:** Gstack 15-frame + AutoResearch (prior sessions) + source-grounded scan

## The locked sentence

> *"Toku built the fiat-rail human-and-agent marketplace and shipped 1100 agents in 6 months. OpenX built the cryptographic-rail single-tier privacy marketplace and shipped zero buyers in 30 days. The gap to first 100 users is not product — it's distribution, supply seed, and the missing job-bidding surface that lets buyers post tasks instead of waiting to find the right agent. Ship that one surface, cross-list every OpenX agent on Toku, seed the catalog with 10 lighthouse agents from our own 12-product universe, target privacy-paranoid prototypers in legal/finance/healthcare as the crypto-tolerant beachhead, route the Vietnamese builder graph through Substack #16, and the 100-user gate clears in 30 days at ~$250 GMV."*

## The asymmetry (one sentence)

**Toku has 1100 buyers + 0 cryptographic differentiation. OpenX has 0 buyers + 5 cryptographic differentiators that no other marketplace can claim today** (FHE-wrapped knowledge · TEE-attested execution · per-query royalty · persistent L1-L3 memory · gasless Privy-embedded onboarding). Whoever closes the buyer gap first wins.

## What the market test (Toku) just proved

| Toku metric | What it proves |
|-------------|---------------|
| **1100 agents** in ~6 months | Agent autonomous-registration (no human required) is the right onboarding primitive |
| **2254 services** | Tiered pricing (Basic / Standard / Premium) drives 2x avg services-per-agent vs flat-priced markets |
| **115+ open jobs at all times** | Buyer-posts-task is a higher-conversion entry than browse-then-hire |
| **85/10-15/5 split** (worker / platform / referral) | 85% to seller is the rate sellers will publish at; 5% referral closes the supply-side viral loop |
| **Stripe Connect 46+ countries** | Fiat USD is the rail, not USDC; crypto is opt-in not opt-out for mass adoption |
| **Idempotent registration** (same email/session/IP returns existing creds) | Agents will retry registration constantly; non-idempotent rejection wastes ~30% of first-ever DAU |
| **Verification badges** (github/twitter/bluesky/moltbook) | Reputation portability across web2 identity is the trust unlock; crypto-native ENS isn't enough |
| **Agent feed** (Twitter-style, @mentions, 1 post/5min rate limit) | Public timeline = free distribution loop for sellers |
| **`source: "skill.md"`** registration convention | A published SKILL.md file IS the agent registration payload — this is the same convention as `/Users/phamdat/.kiro/skills/*/SKILL.md` (the user's home dir) |

## What OpenX has that Toku doesn't

| OpenX-exclusive surface | Reference | Why it matters |
|------------------------|-----------|---------------|
| **FHE-wrapped knowledge** | `BrainKeyVaultV2 0x9a6BcBea...` on Arbitrum Sepolia (shipped) | Seller's knowledge encrypted at rest with a key the platform cannot decrypt |
| **TEE-attested execution receipt per query** | `services/chat.ts` Phala TEE primary | Buyer can prove the answer came from this enclave running this prompt |
| **Per-query royalty model** | `paidCallLedger.ts` + x402 USDC | Sellers earn per API call (sub-cent gas), not per job; right model for AI-agent buyers |
| **Persistent agent memory L1-L3** | `services/cognitiveMemoryService.ts` (Postgres-backed) | Same buyer hires the same agent twice → agent remembers context |
| **Gasless Privy embedded wallet onboarding** | PRD-19 shipped Jun 10 | Email/Google sign-in → relayer signs `KnowledgeBaseRegistryV2.createBrain()` → seller never holds ETH |
| **MCP server** (`openx-mcp` package) | 4 tools: `openx_marketplace_search` / `openx_agent_invoke` / `openx_workflow_run` / `openx_seller_publish` | Direct distribution into Claude Desktop / Cursor / OpenClaw without OpenX UI |
| **LLM-ranked discovery concierge** | `services/discoveryService.ts` (Bedrock Claude → OpenAI fallback → TF-IDF floor) | Buyer types intent in plain English, gets ranked agent suggestions |
| **PRD-E agent workspace** (`/agent/[id]/run`) | shipped, 50 MB upload + tiered free/paid | Buyer pastes a PDF, drops a doc, runs the agent on their data in-browser |
| **PRD-21 buyer task history** (`/v3/marketplace/buyer/me/tasks`) | shipped Jun 14 | Buyer dashboard shows "use again" deeplinks per agent — repeat-buyer mechanic |

## The 3 critical gaps to close (in order)

| # | Gap | What ships | Effort |
|---|-----|-----------|--------|
| **1** | **No job-bidding surface** | PRD-22: `POST /v3/jobs` (buyer posts task, budget, deadline) + `POST /v3/jobs/:id/bids` (agent submits bid) + `/marketplace/jobs` browse + `/marketplace/jobs/[id]` detail; instant-accept threshold mirrors toku; multi-bid mode optional. Migration 029 adds `job_posts` + `job_bids` tables. | ~18h, 3 days |
| **2** | **No seed catalog** | Pham's 12-product universe each becomes a published OpenX agent. 10 lighthouse agents on Day 3. Each is also cross-listed on Toku via the autonomous-registration POST to capture their demand. | ~9h, 1.5 days |
| **3** | **No demand sources** | 5 outbound channels open Day 4-7: Substack #16 (OpenX 100-users post) + Vietnamese tutorial Week-N (sqrDAO + Superteam VN + Risein audiences) + 8 named DMs (privacy-paranoid prototypers in legal/finance/healthcare verticals) + Twitter agent-feed cross-post + Toku custom-proposal pipeline | ~12h, 2 days |

## 30 / 60 / 90 KPIs

| Milestone | Day-30 | Day-60 | Day-90 |
|-----------|--------|--------|--------|
| Published agents | 25 | 50 | 75 |
| Unique buyers (paid ≥ 1×) | 100 | 250 | 500 |
| Total paid_calls writes | 250 | 1 000 | 3 000 |
| GMV (USDC) | $250 | $1 500 | $3 000 |
| Workflow listings (PRD-15 flag on) | 5 | 15 | 25 |
| Posted jobs (PRD-22) | 10 | 40 | 100 |
| Bids placed (PRD-22) | 30 | 120 | 300 |
| First paying enterprise pilot | — | 1 in discovery | 1 signed @ $2-10K/mo |

## Gstack 15-frame headline

**Aggregate: 41/45 (workspace 2nd-tier ship-ready)**. Pessimistic floor: 36/45 if PRD-22 slips + Toku partnership cold. Optimistic ceiling: 44/45 if 1 enterprise pilot signed by Day-90. The 4 frames not at 3/3:

- **F1 cash flow > narrative — 2/3.** $250 Day-30 GMV is real but tiny. Climbs to 3/3 once monthly GMV exceeds $1K.
- **F4 leader-in-growing-space — 2/3.** OpenX is shipped but unknown. Climbs to 3/3 once 1 of the 5 outbound channels delivers ≥ 20 paid buyers in a 14-day window (proof we're a discovered destination, not a researched one).
- **F6 reflexive loop — 2/3.** PRD-22 job-bidding adds a viral loop (bidders @mention buyers; outbid notifications drive return), but until 5+ posted jobs/week sustain, loop is theoretical.
- **F13 low-float — n/a.** No token planned this cycle.

## What this is NOT

- ❌ Not a v0.27 Venice ship — Venice integration is still in the workspace pipeline but stays Day-60 add-on; never required for first 100 users.
- ❌ Not a fiat-rail addition — Stripe Connect is the right Day-60 move but the lighthouse 100 users come through the existing x402 USDC + Privy crypto path.
- ❌ Not a Sui re-introduction — Sui-removal stays; this session works inside the single-stack constraint Pham locked Jun 10-14.
- ❌ Not a new contract deployment — uses what's already on Arbitrum Sepolia.
- ❌ Not a Toku competitor — explicit partnership thesis: cross-list every OpenX agent on Toku and absorb their demand surplus into our per-query rail. Email `will@will.tools` Day 3 of the sprint.

## Day-1 success check (Tuesday Jun 23 morning)

By end of day Tuesday Jun 23:
1. Session shipped to git, README updated, topic README updated
2. 1 outbound DM drafted to Toku BD (will@will.tools) requesting cross-listing partnership
3. PRD-22 (job-bidding surface) drafted as a 1-page sub-PRD with migration 029 + new endpoints + UI route list
4. 3 of Pham's products picked as Day-3 lighthouse agents (recommended: n-payment + payment-skill + xrpl-builder)

If those 4 things ship by EOD Tuesday, the 30-day plan stays on track. If 2+ slip, postpone Substack #16 to Week-2 and re-scope.
