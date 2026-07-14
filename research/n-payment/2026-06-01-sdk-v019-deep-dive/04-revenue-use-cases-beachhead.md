# 04 — Revenue Use Cases & Beachhead Pick

**Generated:** 2026-06-01
**Methodology:** `gstack` lenses applied — `/beachhead-segment`, `/monetization-strategy`, `/competitor-analysis`, `/business-model`, `/positioning-ideas`
**Inputs:** §01 architecture, §02 market intelligence, prior session §A2 (Notion-vs-reality), agentic-market-research KB

---

## TL;DR

Seven candidate revenue use cases. Scored on five axes (TAM, agent-fit, n-payment-fit, time-to-revenue, defensibility). The top three cluster within 2 points of each other, but only one has the property that **n-payment already ships the production primitive and no funded competitor does**:

> **Beachhead: Paid MCP-as-a-Service.** A hosted gateway (`mcp.n-payment.dev`) that wraps the existing v0.16 `createPaidMcpServer` with a managed facilitator, dashboard, reputation, and 1-click deploy. SDK stays free + open source. Hosted layer monetizes via a **3-tier SaaS ($19/$49/$99/mo) plus 0.5% on settled volume above tier**.

The other six remain on the roadmap (some for grants, some for foundation BD, some for later product cycles), but the next 90 days of capital allocation should be focused on this one wedge.

---

## A. The Seven Candidates

For each: short statement, who pays, what n-payment ships today, what would need to be built.

### Use case 1 — Paid MCP-as-a-Service

**Statement.** Any developer with a paid tool — data API, on-chain query, AI inference, search — publishes it as a paid MCP server in 5 minutes. Claude Desktop / AWS Bedrock AgentCore / ChatGPT / Cursor / Codex users discover and pay over x402-on-Base. n-payment hosts the gateway, the facilitator, the dashboard, the reputation.

**Who pays.** Sellers (publishers of paid MCP servers) — because hosting + facilitator + analytics is a real cost and the SaaS undercuts running it themselves.

**Today.** v0.16 `createPaidMcpServer({...})` ships in n-payment/mcp. Spec-compliant JSON-RPC 2.0, custom error code -32402 with x402 envelope. `paidTool({name, price, handler})` is one-liner. AgentProvider + McpServer reuse the same 402-issuance code. **Production-grade primitive already shipped.**

**Build effort.** ~25 days. Hosted gateway service (Cloudflare Workers or Fly.io), managed facilitator (deploy `createMorphHoodiFacilitator` on production sponsor wallet for testnet free tier; CDP facilitator for mainnet $0.001/tx), dashboard (Next.js + dashboards over the audit log), reputation (ERC-8004 scoring overlay), 1-click "publish a paid MCP" CLI.

### Use case 2 — Agent-aware API monetization (general x402 SDK)

**Statement.** Same as use case 1 but without the MCP-specific surface. Existing API providers (data, weather, finance) wrap their endpoints with `createPaywall(...)` and accept x402 across 22 chains. n-payment is the SDK.

**Who pays.** Sellers — same dynamic as use case 1 but lower urgency because Coinbase already ships AgentKit.

**Today.** `createPaywall(routes, flareDeps?)` ships dual/triple/quad 402 challenges. Express middleware. Self-hosted facilitator on Morph Hoodi + Flare.

**Build effort.** ~10 days for hosted version. But Coinbase already does most of this for free.

### Use case 3 — Cross-chain agent treasury / agent-FI

**Statement.** Agents that hold stablecoins for >24h need yield. Aave (EVM) + XLS-65 (XRPL) + GHO + Flash Mint + credit delegation under one SDK. Operators get 2-6.5% APY auto-routed across the agent's idle balance.

**Who pays.** Agent operators — a few bps on the yield earned, or a flat $/mo per agent under management.

**Today.** v0.13 `AaveTreasuryManager` + v0.14 `XrplTreasuryManager` + v0.13 GHO Manager + Flash Mint + credit delegation. Real production code; tested.

**Build effort.** ~30 days for dashboards + management UI + APR optimization across rails. The yield infra is solid; the missing piece is the operator surface.

### Use case 4 — OFW / SME / payroll real-world stablecoin agent

**Statement.** Filipina worker in Riyadh sends 5,000 SAR. Vietnamese SME pays a Filipino freelancer in milestones. The agent does FX, KYC, escrow, settlement. Celo + Morph + Stellar APAC + Arbitrum payment-rails tracks all want this.

**Who pays.** Consumers (small fee per remittance, $0.50-$2.00) or SME operators (subscription).

**Today.** Payment plumbing is solid (Stellar Trustless Work, Morph mainnet, Celo USDC, Aave). Agent + UX layer needs to be built. The May 27 session documented the full TrustPay design.

**Build effort.** ~30 days for v1 product. Plus regional licenses, KYC partner agreements, real distribution.

### Use case 5 — Bundle-author monetization layer

**Statement.** Bundle authors on agentic.market currently earn $0. Build the missing rev-share layer: a self-hosted bundle gateway that injects a small bundle-author fee into each call ($0.005-$0.01) and settles to the author's wallet.

**Who pays.** Bundle authors — for the gateway hosting + facilitator + analytics.

**Today.** `BatchSettlementManager` + `StreamingPaymentManager` + `PricingEngine` + `AgentClient` provide the primitives. No bundle-author-aware proxy exists.

**Build effort.** ~20 days. But the timing risk is real — Coinbase has signaled "credit-based billing" and "pay for work done" on their roadmap. If they ship native bundle-author rev share before n-payment ships a third-party version, this use case evaporates.

### Use case 6 — Self-hosted facilitator-as-a-service

**Statement.** Sellers above 1K tx/month at $0.001 prices net $0 with the CDP facilitator. They need to self-host. n-payment ships the code; we offer the managed deployment.

**Who pays.** High-volume sellers — flat fee ($49-$199/mo) or per-tx margin (e.g., $0.0005/tx, half the CDP fee).

**Today.** `createMorphHoodiFacilitator` ships v0.18. Flare facilitator ships v0.19. The infrastructure-as-code is real.

**Build effort.** ~15 days. But the audience (sellers above 1K tx/mo at $0.001) is a small slice of the 22K total sellers.

### Use case 7 — Chain-foundation-funded multi-protocol SDK adoption

**Statement.** Chain foundations (XRPL, Stellar, Flare, GOAT, Morph, Tempo, Creditcoin, Solana) pay n-payment to make their chain x402-native and ship a reference paid endpoint. Joint blog, joint conference talk.

**Who pays.** Foundations — $25K-$50K integration grants.

**Today.** All 8 chains have working adapters. The May 27 outreach playbook is ready.

**Build effort.** Mostly BD + integration polish per chain. Not a product so much as a service.

---

## B. The Five-Axis Scorecard

Scoring 1-5 on each axis. Total max = 25. Axis definitions:

- **TAM (1-5):** how big is the market once mature?
- **Agent-fit (1-5):** does the buyer's natural workflow include this? (5 = the agent doesn't even know it's paying us.)
- **n-payment-fit (1-5):** how much of what we ship today is on the critical path?
- **Time-to-revenue (1-5):** how quickly can we get the first paid customer? (5 = days; 1 = quarters.)
- **Defensibility (1-5):** what's the moat if we ship in 90 days and someone notices?

| # | Use case | TAM | Agent-fit | n-payment-fit | Time-to-revenue | Defensibility | **Total** |
|---:|---|:-:|:-:|:-:|:-:|:-:|:-:|
| 1 | **Paid MCP-as-a-Service** | 4 | 5 | 5 | 4 | 4 | **22** |
| 2 | Agent-aware API monetization | 4 | 4 | 5 | 4 | 2 | 19 |
| 3 | Cross-chain agent treasury | 4 | 3 | 5 | 3 | 4 | 19 |
| 4 | OFW/SME real-world stablecoin agent | 5 | 3 | 3 | 2 | 3 | 16 |
| 5 | Bundle-author monetization | 4 | 4 | 3 | 3 | 2 | 16 |
| 6 | Facilitator-as-a-Service | 2 | 4 | 4 | 4 | 3 | 17 |
| 7 | Chain-foundation grant adoption | 3 | 3 | 5 | 4 | 3 | 18 |

**Result:** use case 1 wins by 3 points. The cluster of 17-19 are real adjacent moves but not the beachhead.

---

## C. Beachhead Pick — Paid MCP-as-a-Service

### C1. Why it wins

Five things converge here that don't converge anywhere else:

1. **MCP is the swing vote in the standards war.** Every analysis (this session, prior n-payment session, agentic-market-research synthesis, Tiger Research) lands on the same conclusion: as Anthropic + (likely) OpenAI + Microsoft converge on MCP for agent context loading, the paid MCP server becomes the canonical buyer-acquisition surface.

2. **n-payment already ships the production primitive.** `createPaidMcpServer({...})` exists, is tested, supports Express + Fetch-API + standalone Node, supports the `2025-11-25` MCP protocol version, ships custom JSON-RPC error code `-32402` with the x402 envelope. Reusing the same `AgentProvider` as the HTTP middleware. **No funded competitor ships this.**

3. **The buyer-side work is done by the host platforms.** Claude Desktop, AWS Bedrock AgentCore, Cursor, ChatGPT, Codex — they all already implement the buyer side of x402. Sellers don't need to acquire buyers; **publishing on a discoverable MCP catalog acquires them automatically**.

4. **Direct revenue from sellers, not from chains or hackathons.** Use cases 4 and 7 monetize via grants or regional consumer fees — long sales cycles, geographic complexity, regulatory risk. Use case 1 monetizes from individual developers paying $19-$99/mo because hosting + facilitator + dashboard is real cost they don't want to manage themselves.

5. **The race is winnable in 90 days.** The product is "managed deployment of v0.16 + dashboard + reputation overlay." Coinbase has not yet announced a hosted Bazaar MCP gateway for sellers (as of June 2026). The window is real but small — see threat assessment below.

### C2. Product spec

**Domain:** `mcp.n-payment.dev` (or similar). Free public site, sign-up gated to GitHub OAuth.

**Free tier:**
- 1 MCP server, 1 paid tool
- 1,000 settled tx/month included
- Public reputation page
- CDP facilitator ($0.001/tx; comes from buyer side)
- Basic dashboard (calls, errors, revenue)

**Pro tier — $19/mo:**
- Unlimited MCP servers, up to 10 paid tools each
- 10,000 settled tx/month included
- Custom domain (`{handle}.mcp.n-payment.dev` → `tools.{yourdomain}.com`)
- Self-hosted facilitator option (we manage it on Cloudflare Workers + your sponsor wallet)
- Webhook on each tool call

**Team tier — $49/mo:**
- All Pro features
- 100,000 settled tx/month included
- Multi-publisher access controls
- ERC-8004 reputation registration helpers
- Advanced analytics (cohort retention, per-tool conversion, geo)

**Enterprise — $99+/mo:**
- All Team features
- Unlimited tx
- SLA + support
- Private deployment
- Custom branding

**Volume fee:** 0.5% on settled USDC volume **above the tier's included allowance**. Caps at 1% of total volume even on Free. Rev share is on the buyer-paid amount; the seller still keeps 99%+ of revenue.

### C3. Revenue model

Conservative bottom-up. Three drivers: paying sellers, paying tier mix, included-allowance overflow.

| Month | Free sellers | Pro | Team | Ent | Total paying | MRR (sub) | Settled USDC volume / mo | Volume fee (0.5%) | **Total MRR** |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 50 | 5 | 1 | 0 | 6 | $144 | $200 | $1 | **$145** |
| 2 | 150 | 20 | 3 | 0 | 23 | $527 | $1,500 | $7 | **$534** |
| 3 | 300 | 50 | 8 | 1 | 59 | $1,431 | $5,000 | $25 | **$1,456** |
| 4 | 500 | 90 | 15 | 2 | 107 | $2,663 | $12,000 | $60 | **$2,723** |
| 5 | 700 | 130 | 22 | 3 | 155 | $3,855 | $25,000 | $125 | **$3,980** |
| 6 | 900 | 170 | 30 | 4 | 204 | $5,026 | $50,000 | $250 | **$5,276** |
| **9** | **1,500** | **280** | **55** | **8** | **343** | **$8,432** | **$200K** | **$1,000** | **$9,432** |
| **12** | **2,500** | **450** | **100** | **15** | **565** | **$14,035** | **$500K** | **$2,500** | **$16,535** |

Assumptions:
- 6-12% Free → Pro conversion (typical PLG SaaS)
- 15% Pro → Team upgrade by month 6
- Average Pro seller settles $30-$80/mo (median ~$25-$200/mo extrapolated from agentic-market-research's median seller revenue + bundle pricing)
- Average Team seller settles $200-$500/mo
- Enterprise seller settles >$1K/mo
- Volume fee scales with overall volume

**Bull case (x402 hits Coinbase's bull-case 200M tx/30d in 12 months):** triple the volume column → MRR ~$45-50K by month 12.

**Bear case (x402 plateaus, MCP convergence delayed to 2027):** halve everything → MRR ~$8K by month 12. Still profitable for one-engineer ops.

### C4. Why developers pay (vs self-hosting)

| Self-host cost (per month) | Hosted alternative |
|---|---|
| $20+ for a Cloudflare Workers facilitator (compute + KV + Durable Objects for nonce protection) | included Pro |
| $30-$50 for a sponsor wallet that pays Hoodi/Flare gas | included Pro |
| 4-8 hours/mo of engineering time to keep the facilitator + relayer healthy and patched | $19/mo |
| 0 reputation surface — no place for buyer agents to learn your tool is reliable | included Pro |
| 0 catalog presence — no integration with MCP discovery | Pro syncs to Anthropic MCP catalog |
| 0 analytics, just stdout logs | included |

Total true self-host cost for a serious seller: **$50-$100/mo in infra + 0.5-1.0 person-day/mo in ops.** Pro tier at $19/mo undercuts decisively.

### C5. Defensibility (moat)

1. **Reputation accumulator.** Once a seller has 6 months of reliability data on `mcp.n-payment.dev`, that history is non-portable. Same moat agentic.market has, but for paid MCP servers specifically.
2. **MCP catalog distribution.** First-mover relationship with Anthropic / Cursor / Bedrock for "the recommended paid-MCP runtime" becomes a brand.
3. **Bundle inclusion (eventually).** Once there are 100+ paid MCP servers on the gateway, n-payment authors composite "agent stacks" the way agentic.market does featured bundles. Bundle authors monetize via the volume fee.
4. **Codebase advantage.** v0.16 took months to build. A funded competitor could replicate it in ~6 weeks, but by then the reputation moat is in place.

### C6. Direct competitive threats

| Threat | Likelihood (12-mo) | Move |
|---|---|---|
| **Coinbase ships hosted Bazaar MCP gateway for sellers** | High (~70%) | Ship before Sept 2026. Position as "the chain-agnostic MCP gateway" once Coinbase is locked into Base. |
| Anthropic / OpenAI ship native paid-MCP support | Medium (~30%) | Welcome it — n-payment becomes the seller-side monetization runtime, not a discovery layer. |
| A funded competitor (Skyfire? Crossmint?) ships paid-MCP-as-a-service | Medium (~25%) | Speed + the v0.16 codebase are the lead. Engage with Anthropic before they engage. |
| MCP standardization stalls or fragments | Low (~15%) | n-payment is multi-transport already (HTTP middleware, MCP, agent client) — fragmentation hurts but doesn't kill. |

### C7. The beachhead pitch (one screen)

> **n-payment Gateway** — the Stripe for paid MCP servers.
>
> Publish your tool as a paid MCP server in 5 minutes. Claude Desktop, AWS Bedrock, Cursor, ChatGPT, Codex agents discover it, pay you in USDC across 22 chains, and you keep 99%+ of revenue.
>
> Free tier: 1 server, 1,000 tx/month. Pro from $19/mo: managed facilitator, custom domain, ERC-8004 reputation, no infra to run.
>
> Built on n-payment, the open-source SDK that abstracts x402, MPP, Stellar, XRPL, Morph, Flare, GOAT, Solana, BNB, Aave, and 5+ more — so your tool's monetization survives the standards war.

---

## D. The Other Six (still on the roadmap, just not the beachhead)

### D1. Use case 7 (chain-foundation grants) — *complementary, not competing*

The grant outreach playbook from May 27 still runs. **Each grant is a separate $25K-$50K, accumulating ~$200K/yr capital plus integration polish.** Continue it in parallel; the lighthouse paid MCPs from §C funded by this capital is the cleanest fit (5 reference paid MCPs across 5 chains gives 5 grants and 5 case studies for the SaaS).

### D2. Use case 3 (cross-chain agent treasury) — *upsell for SaaS*

After the SaaS hits ~100 paying sellers, layer in "yield-bearing seller wallets" — automatically supply idle USDC to Aave / XLS-65 vaults. Existing Aave / XRPL treasury modules become a Pro-tier feature. Adds 1-3% revenue lift via volume fee growth.

### D3. Use case 6 (facilitator-as-a-service) — *Pro tier feature, not a separate product*

Bundle into Pro/Team. The hosted-facilitator capability is the gateway's job, not a separate SKU.

### D4. Use case 5 (bundle-author monetization) — *post-Coinbase-decision move*

Wait until Coinbase decides whether they ship native bundle-author rev share. If yes, n-payment integrates as the publisher-side runtime. If no, ship a third-party gateway in 2027.

### D5. Use case 2 (general x402 SDK) — *covered by SDK + Quick Start*

The open-source SDK already does this. No separate product needed.

### D6. Use case 4 (OFW/SME real-world stablecoin agent) — *deferred to 2027 / hackathon-driven*

Long sales cycle, regulatory complexity, regional distribution requirements. Not the right beachhead for a 90-day window. **However:** the May 27 TrustPay analysis still applies. A hackathon-funded TrustPay deploys *on top* of n-payment Gateway (using the gateway's payment + treasury rails). The gateway funds TrustPay's go-to-market via case studies, not the other way around.

---

## E. The strategic shape

The previous session's positioning ("the protocol bridge that makes the standards war irrelevant") still holds — but **for v1.0 onwards, the customer is no longer "any developer building agent products," it is "any developer publishing a paid tool."**

That's a sharper ICP:

- **Persona:** mid-level dev or solo indie hacker who already shipped a free API or tool.
- **JTBD:** "I want to monetize this tool without building payment infra and without losing 30% to a marketplace."
- **Trigger event:** they read about agentic.market or paid MCP, see the seller revenue numbers, and start googling "how to publish a paid MCP."
- **First win:** 5 minutes from sign-up to first $0.001 paid tool call.
- **Activation:** first 10 paid calls in production.
- **Habit:** more tools published, custom domain configured, reputation page shared.

The SDK stays the underlying infra. The Gateway is the consumer surface.

---

## F. What this implies for the May 27 plan

| May 27 deliverable | Status under new beachhead |
|---|---|
| Live multi-chain demo | **Wire it through `mcp.n-payment.dev`.** Same demo, but now the demo is also marketing for the SaaS. |
| README-shaped one-pager | Replace top section: lead with "the Stripe for paid MCP servers", capability matrix below. |
| `grants/` directory | Keep. Use grants to fund the 5 lighthouse paid MCPs in §C. |
| 10-target outreach sequence | Augment with 3 new targets (Anthropic MCP team, Cursor, AWS Bedrock AgentCore). Use the §C7 pitch. |
| 4 deal structures | Add a 5th: **Gateway listing partnership** — n-payment promotes a partner's paid MCP, partner promotes n-payment Gateway, no money changes hands but rev share is volume-fee-only. |
| Hackathon strategy | Refocus: every hackathon submission ships a paid MCP server + lists on Gateway. The hackathons become the seller-acquisition channel. |

---

## Cross-references

- Architecture map (what we ship today): [`01-sdk-v019-architecture-map.md`](./01-sdk-v019-architecture-map.md)
- Market intelligence (why MCP is the swing vote): [`02-market-intelligence-2026-06.md`](./02-market-intelligence-2026-06.md) §1, §3, §A2 of Top-10 gaps
- Architecture upgrade prerequisites: [`03-architecture-security-upgrade.md`](./03-architecture-security-upgrade.md) — must ship v1.0 first
- Sprint plan: [`05-action-plan.md`](./05-action-plan.md)
- Prior session — Notion-vs-reality + outreach playbook: [`../2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md`](../2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md)
