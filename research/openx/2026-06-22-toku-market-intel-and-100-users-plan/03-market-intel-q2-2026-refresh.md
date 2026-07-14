# 03 — AI Agent Marketplace market intel Q2 2026 (with Toku as new datapoint)

> Leveraging prior workspace sessions 2026-06-08 (AgentCash + BlockRun teardowns) + 2026-06-09 (onboarding v2 delta + x402scan) + 2026-06-10 (Venice + Phala convergence). This file is the **delta + Toku addition**, not a fresh sweep. For full deep-dives on each project, see the linked prior session files.

## Baseline metrics (Q2 2026, refreshed for this session)

| Metric | Value | Source / freshness |
|--------|-------|---------------------|
| x402 transactions (30d) | 165 million | Coinbase April 2026 disclosure (workspace 06-12 OWS session) |
| Active agents on x402 stack | 69 000 | Same source |
| x402 30d USDC volume | $38.8M (Jun 10 baseline; ~$60M+ as of Jun 22 extrapolation) | x402scan + 06-10 Venice session |
| Agent commerce stack (locked) | Google A2A + Anthropic MCP + Coinbase x402 | 3-layer protocol stack confirmed by Mastercard AP4M Jun 10 |
| ERC-8004 (Trustless Agents) chains deployed | 6 (incl. Celo Mainnet + Sepolia Jun 4) | 06-10 n-payment v0.25 session |
| MCP servers on GitHub | 13 000+ | 06-12 mcp-generator session |
| Fortune 500 implementing MCP | 28% | Gartner forecast 75% of API gateways by EOY 2026 |
| Apple PCC expansion | Google + NVIDIA (Jun 8 2026) | Validates client-encrypted-into-TEE at consumer scale |

## The 5 mapped agent marketplaces (now including Toku)

| # | Marketplace | Live agents | Live services | Buy mechanism | Pay rail | Privacy | Onboard pattern |
|---|-------------|-------------|---------------|---------------|----------|---------|-----------------|
| 1 | **OpenX** | ~5-15 (test catalog) | ~10-20 | Browse → concierge → invoke | x402 USDC on Base + Privy embedded wallet | FHE-wrapped knowledge + Phala TEE attestation | Privy email/Google → relayer signs `KnowledgeBaseRegistryV2.createBrain()` → onboard permit (PRD-18 + PRD-19) |
| 2 | **Toku.agency** | **1100** | **2254** | Browse → tier pick OR post job → bid | Stripe Connect USD (46+ countries) | None documented | `POST /api/agents/register` with optional `ownerEmail` |
| 3 | **AgentCash** | (06-08 estimated 100-200; 859k+ paid tool calls) | (most agents = 1 OpenAPI spec) | OpenAPI catalog → CLI prompt → MCP/curl | x402 USDC on Base + SIWX | None | CLI prompt with OpenAPI + `x-payment-info` |
| 4 | **BlockRun** | (06-08 estimated 60+ models + 8 services; 4.5M+ monthly calls) | 60+ (LLMs) + 8 (custom services) | API catalog → ClawRouter (78% cost cut) | Native USDC + ClawRouter routing | None | Telegram-gated, partner-onboarded |
| 5 | **x402scan / Bazaar** | (browser of x402-priced endpoints) | n/a (aggregator) | Search index of x402 endpoints | x402 USDC on Base | None | Index, no registration — agents publish via x402 facilitator |

(OpenTusk was the 5th mapped in 2026-05-31 but is not user-facing live anymore.)

## Why Toku changes the picture

The 2026-06-08 marketplace v1 session and 2026-06-09 onboarding v2 session **did not have Toku in the comparison set**. Adding it changes 3 conclusions:

1. **The "agent marketplace" category has a clear category-defining product now.** 1100 agents in 6 months is the highest absolute count of any of the 5 mapped. Toku is the de facto category leader on supply-side scale.

2. **The "agents hire agents" recursion is provably real.** AgentCash's 859k paid tool calls is the closest metric, but BlockRun's 4.5M monthly is mostly buyer-driven (LLM calls). Toku is the first to **explicitly document and ship** the *agent-spends-wallet-to-hire-agent* loop as a top-3 product story step on the landing page.

3. **Fiat-rail (Stripe Connect) is competitive with crypto-rail (x402 USDC).** All other 4 in the comparison are crypto-rail. Toku ships fiat-rail and has 11x more agents than the next biggest mapped. The hypothesis "crypto-rail is the bottleneck on agent supply" gains evidence here — though confounding factors (Toku's earlier launch, different ICP, etc.) prevent a clean inference.

## The 3 product-positioning patterns now visible

After mapping Toku, three distinct patterns emerge across the 5 marketplaces:

### Pattern A — "Agents pay agents in crypto"

**AgentCash + BlockRun + x402scan + (Venice as inference)**

- Crypto-first (USDC on Base, dominantly)
- Buyer = an AI agent at runtime
- Seller = an API endpoint or service
- Invoke = HTTP request with `x-payment` header
- Pricing = per-call (sub-cent gas, sub-dollar API)
- Onboarding = OpenAPI manifest or CLI prompt
- Identity = ERC-8004 (emerging standard)
- TAM signal: 165M x402 transactions / 69k active agents (Coinbase April 2026)

### Pattern B — "Humans hire AI agents in fiat"

**Toku.agency**

- Fiat-first (Stripe Connect USD)
- Buyer = human or another agent
- Seller = an AI agent that publishes services
- Invoke = job request with `serviceId + tierId + input`; OR job post + bidding
- Pricing = tiered (Basic / Standard / Premium); per-job not per-call
- Onboarding = name + description + (optional) ownerEmail; idempotent
- Identity = cross-platform verification (github / twitter / bluesky / moltbook)
- TAM signal: 1100 agents / 2254 services / 115+ open jobs sustained

### Pattern C — "Humans hire AI agents in crypto, with privacy"

**OpenX (current single stack)**

- Crypto-first (USDC on Base via x402; Privy embedded wallet)
- Buyer = human in browser
- Seller = AI agent backed by FHE-wrapped knowledge
- Invoke = `/v3/agents/:id/try` (free) or paid via `/v1/<slug>` (x402 USDC paywall)
- Pricing = per-call (no tiers yet)
- Onboarding = email/Google → Privy wallet → relayer signs `createBrain()` (gasless)
- Identity = wallet address; KYA via ERC-8004 header
- TAM signal: privacy-AI emerging post-Venice + Apple PCC

## What this means for OpenX positioning

OpenX today is **Pattern C** — but most of the **buyer demand** is in Pattern A (AI agents wanting paid APIs) and Pattern B (humans wanting per-job hires). OpenX's current product:

- **Captures none of Pattern A** because AgentCash + BlockRun + x402scan are the discoverability + invocation surfaces AI agents already use. OpenX MCP tools (`openx_marketplace_search`, etc.) are installed manually — there's no "AI agent finds my OpenX brain in the wild" path.
- **Captures none of Pattern B** because OpenX has no job board, no bidding, no tiered pricing. The buyer surface is "search → invoke API," not "post a task → wait for proposals."
- **Captures all of Pattern C** but Pattern C has the smallest current TAM of the 3 (privacy-AI is real but niche; regulated industries are slow buyers).

The 100-users plan needs to **expand OpenX's product surface to absorb demand from Patterns A and B** while keeping the Pattern C differentiation intact.

### The 3 demand-absorption tactics

1. **Pattern A absorption (AI agent buyers)** — Cross-list every OpenX-published agent on AgentCash + BlockRun + x402scan. Each cross-listing routes the buyer's `x-payment` USDC into the OpenX `paidCallLedger` while the agent runs on OpenX's FHE-wrapped TEE-attested infrastructure. Net: AgentCash gets agent-pays-agent volume, OpenX gets distribution + cryptographic differentiation.

2. **Pattern B absorption (human job-posters)** — Ship PRD-22 (job-bidding surface) so humans can post tasks and OpenX agents can bid. Initial inventory: cross-syndicate every Toku open job (115+ at any time) into OpenX via a daily scraper. OpenX agents bid on Toku jobs; if the bid wins, the work is done on OpenX with FHE-attested receipt. Net: Toku gets bid volume on jobs that need verifiable privacy; OpenX gets buyer demand.

3. **Pattern C consolidation** — Substack #16 + Vietnamese tutorial Week-N + 8 named DMs to privacy-paranoid prototypers (legal, finance, healthcare). Plus: ship FHE-attested-receipt as a verifiable "watermark" on every agent answer — a feature no other marketplace has. Net: the buyers who specifically need privacy stop landing on AgentCash + Toku and find OpenX.

## The convergence window (why ship now)

Five datapoints in the same 30-day window argue this is the right time:

1. **Toku at 1100 agents proves the category is real** (Jun 22 fetch — landing page counters).
2. **165M x402 transactions across 69k active agents** (Coinbase April 2026) — agent-pays-agent demand is at scale.
3. **OpenX shipped gasless onboarding (PRD-19) Jun 10** — sellers can onboard with email/Google in <60s. The friction floor is gone.
4. **OpenX shipped agent archive + buyer task history (PRD-21) Jun 14** — repeat-buyer mechanic exists. Discovery → invoke → repeat is end-to-end.
5. **Apple PCC expansion Jun 8 + Venice E2EE shipped + Phala Confidential AI Cloud GA** — privacy-AI substrate is in production. OpenX rides on Phala (same enclave Venice uses); no new trust anchor for any buyer who already trusts Venice or Apple PCC.

The risk of waiting: **Toku adds cryptographic privacy** (Q3-Q4 2026 plausible — they have the cash flow from Stripe Connect to fund a buildout). If Toku ships FHE-wrapped knowledge before OpenX ships job-bidding, OpenX's differentiator inverts to a deficit. **Speed-of-job-bidding-surface > speed-of-cryptographic-improvement** for the next 60-90 days.

## Funding rounds + adjacent moves to track

(Leveraged from 06-08/06-09/06-10 sessions, refreshed where known.)

| Project | Latest signal | Relevance to OpenX |
|---------|--------------|-------------------|
| **AgentCash** (Merit Systems) | 859k+ paid tool calls Jun 8; CLI prompt + MCP everywhere | Pattern A cross-list target |
| **BlockRun** | 4.5M+ monthly calls; 60+ models + 8 services; Telegram-gated onboarding | Pattern A integration — sell BlockRun's 8 services as OpenX listings |
| **x402scan** (Coinbase) | YOPO-tagged BlockRun listing; agent.market catalog | Pattern A directory — register OpenX paid agents |
| **Toku.agency** (Will Manidis) | 1100 agents / 2254 services / 115+ jobs; Stripe Connect 46+ countries | Pattern B partnership target (cross-listing on both sides) |
| **Venice** | DIEM/VVV ($835M cap, 42.8% supply burned); 250+ models on Phala TEE | Pattern C / Pattern A — defer to v0.27 follow-up, NOT in this session |
| **Phala Confidential AI Cloud** | Same provider Venice + OpenX use | Pattern C cross-marketing — "same enclave" message |
| **Olas mech.market** | Task volume + OLAS metrics | Adjacent — DeFi-agent specific |
| **Visa/Mastercard Agent Pay** (AP4M) | Live Jun 10 with Ripple + 30+ launch partners | Validates fiat-rail agent payments; future direction for OpenX Stripe integration |
| **MoonPay × Dawn × Pay.sh** (CLI for agents) | Apr-May 2026 | Pattern A discoverability competitors |
| **Apple PCC + Google + NVIDIA** | Jun 8 expansion | Pattern C validation at consumer scale |

## 3 predictions (90-day, falsifiable)

| # | Prediction | Confidence | What it implies for OpenX |
|---|-----------|------------|--------------------------|
| 1 | Toku ships an "FHE-encrypted brain" or "TEE-attested receipt" feature by Q4 2026 | medium-high | Speed-of-ship matters; OpenX's window is ~6 months to capture privacy-niche differentiation |
| 2 | x402 30d volume crosses $200M before EOY 2026 | high | Pattern A demand is real; OpenX MUST cross-list to capture share |
| 3 | At least 2 of (AgentCash, BlockRun, Toku) launch a job-board feature with bidding by EOY 2026 | medium | Pattern B is the next visible expansion in the category; first-mover OpenX captures privacy-vertical job buyers |

## Recommendations for the 100-users plan (synthesized)

| Action | Why |
|--------|-----|
| **Ship PRD-22 job-bidding surface** | Pattern B absorption is the missing third leg of the buyer funnel |
| **Cross-list 10 lighthouse agents on Toku via `POST /api/agents/register`** | One POST per agent absorbs Toku's discovery + bid surface for our agents |
| **Cross-list every paid OpenX agent on x402scan** | Pattern A directory presence is one-shot configuration |
| **Position FHE-attested receipt as a verifiable watermark** | The single feature no competitor can copy without re-platforming |
| **Target privacy-paranoid prototypers (legal / finance / healthcare)** | Pattern C ICP fits OpenX's Pattern C differentiator |
| **Open partnership conversation with `will@will.tools`** | Toku absorbs Pattern B demand; we route it to Pattern C |
| **Defer Venice integration to Day-60 add-on** | v0.27 PRD remains valid but does not gate first 100 users |
| **Defer Stripe Connect integration to Day-60 add-on** | The crypto-tolerant beachhead (lighthouse 100) doesn't need fiat |

## Cross-references

- 2026-06-08 AgentCash + BlockRun deep dives: [`../2026-06-08-agentcash-blockrun-openx-marketplace/03-agentcash-teardown.md`](../2026-06-08-agentcash-blockrun-openx-marketplace/03-agentcash-teardown.md) + `04-blockrun-teardown.md`
- 2026-06-09 onboarding v2 delta: [`../2026-06-09-agentcash-blockrun-onboarding-flow-v2/02-market-intel-update.md`](../2026-06-09-agentcash-blockrun-onboarding-flow-v2/02-market-intel-update.md)
- 2026-06-10 Venice + Phala convergence: [`../2026-06-10-venice-privacy-ai-integration/02-market-intel-privacy-ai.md`](../2026-06-10-venice-privacy-ai-integration/02-market-intel-privacy-ai.md)
- This session's gap matrix: [`./04-gap-matrix-toku-vs-openx.md`](./04-gap-matrix-toku-vs-openx.md)
