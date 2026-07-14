# 03 — Market Intel & Competitors (AutoResearch sweep)

> **Purpose:** ground the GTM in real numbers and a real competitor map so anchor decisions are based on present market reality, not Q1 2026 narrative. Sweep date: 2026-06-18.

## 1. Market metrics (verified Jun 17-18)

| Metric | Value | Source | Implication |
|---|---|---|---|
| **x402 yearly txns 2026** | **165 million** | @GOATNetwork Jun 17 | Market is real — ~13.7M txns/month avg |
| **x402 peak day** | **731 000 txns/day in December 2025** | @GOATNetwork Jun 17 | Memecoin-experiment peak |
| **x402 post-Feb decline** | **>90% drop** from December peak | @GOATNetwork Jun 17 | Shake-out cleared the speculative usage |
| **Active x402 agents** | **69 000** (Apr 2026) | Coinbase / 0xprocessing.com | Real buyer base |
| **Total agent payment volume** | **$50 million** (Apr 2026) | 0xprocessing.com | TAM proxy |
| **Stablecoin payment supply** | $320B → $600-700B forecast 6mo step function | Sam Kazemian (Frax) Jun 4 | Macro tailwind |
| **3-layer agent commerce stack** | Google A2A + Anthropic MCP + x402 | blockeden.xyz Apr 2026 | Standards lock-in |
| **GOAT AI Builder Grants funded** | 2 (ThoughtProof Jun 15, HyperMove Jun 16) | goat.network/news | ~1/month cadence; 3rd slot ~July |
| **GOAT @ followers** | 95.4K | x.com/GOATNetwork | Distribution surface |
| **n-payment npm downloads (proxy)** | ~765/wk (workspace baseline) | npm | Day-90 target: 2 000+ |
| **Pham Substack subscribers (estimate)** | <1K (5 posts published since May) | phamnim.substack.com | Day-90 target: 5K+ |

**Market-state verdict:** post-hype, pre-utility. The 90% Dec→Feb decline killed speculation; what remains is real builder demand. The shake-out moment is when SDK distribution wins.

## 2. Standards convergence map

The agent-payment landscape converged on **3 layers** during Q1-Q2 2026:

```
   Discovery & Capability                Identity & Trust                 Payment & Settlement
   ───────────────────────                ───────────────────              ─────────────────────
        Anthropic MCP                       ERC-8004                            x402
   (Anthropic + AWS + others)        (Coinbase + Skyfire + 8004scan)       (Coinbase + Cloudflare + Linux)
                                                                                |
                                                                            n-payment
                                                                          27 chains × 14 protocols
                                                                              SDK SURFACE
```

**Pham composes all three.** No competitor surfaces all three in one SDK with the same chain coverage.

| Standard | Status | n-payment shipped? |
|---|---|---|
| **x402** (Coinbase/Cloudflare/Linux Foundation) | Production, default | ✓ canonical adapter + facilitator-allowlist |
| **MPP** | Stable, smaller adoption | ✓ |
| **ERC-8004** (Trustless Agents) | Production on Celo + GOAT + 4 more chains | ✓ helpers in v0.25 + integrated in HyperMove |
| **Anthropic MCP** | Production | ✓ paid MCP server (`createPaidMcpServer`) |
| **Google A2A** | Spec-stable, integrating | ⊘ (not yet — Day-180 follow-up) |
| **AP2** (Google/FIDO) | Spec, integrating | ✓ AP2Client |
| **L402** (Lightning) | Fading | ⊘ (not addressed; would compete) |
| **OWS** (Open Wallet Standard) | Production v1.3.2 (MoonPay-led coalition) | ✓ canonical CAIP-2-native binding (v0.27) |

## 3. Competitor map

8 competitors mapped + n-payment positioning vs each:

### 3.1 Coinbase Agentic Wallet MCP + x402 + AgentKit (the giant)

- **Surface:** `docs.cdp.coinbase.com/agentic-wallet/mcp/welcome` — MCP server + companion wallet app + onramp + payments
- **Coverage:** Coinbase chains only (Base + Ethereum). Solana ramp coming.
- **Strengths:** brand, distribution, native CDP key custody, AgentKit ecosystem
- **Weaknesses:** Coinbase-walled, single-chain family (EVM L1/L2 + planned Solana), no XRPL / no Stellar / no Cosmos / no Bitcoin-native, not Bitcoin-secured
- **n-payment vs:** **27 vs 2 chains. 14 vs 3 protocols. MIT vs proprietary. Composable with Coinbase Agent Kit, not competing.**

### 3.2 AWS Bedrock AgentCore Payments

- **Surface:** AWS Bedrock console; built-in x402 micropayment + policy + audit
- **Coverage:** x402 only, primarily Base, AWS-tied
- **Strengths:** enterprise-ready, AWS-billable, operationally clean
- **Weaknesses:** AWS lock-in, single protocol, single chain family, no open-source hooks
- **n-payment vs:** **OSS standalone alternative for builders who don't want AWS lock-in. Composable with AgentCore.**

### 3.3 Cloudflare Agents SDK + x402

- **Surface:** `blog.cloudflare.com/x402` — Cloudflare-hosted x402 facilitators + Agents SDK reference impl
- **Coverage:** any chain via Cloudflare's facilitator network
- **Strengths:** Cloudflare distribution, edge-deploy
- **Weaknesses:** Cloudflare-tied, no built-in policy/audit, requires self-deploy of agent logic
- **n-payment vs:** **n-payment is the Cloudflare-Workers-deployable SDK surface. `server.handle(req: Request)` (Fetch-API native) is documented.**

### 3.4 AgentCash (Rye)

- **Surface:** `rye.com/docs/api-v2/x402/quickstart`
- **Pitch:** *"AgentCash handles the 402 → sign → retry loop transparently"* — 1:1 with Pham's `fetchWithPayment(url)` API
- **Coverage:** x402 only, single-chain (Base mainnet)
- **Strengths:** founder = Rye / e-commerce DNA, distribution to e-commerce devs
- **Weaknesses:** single chain, single protocol, no Bitcoin / XRPL / Stellar / Cosmos / Solana
- **n-payment vs:** **27 vs 1 chain. AgentCash is the e-commerce slice; n-payment is the multichain SDK. Direct head-to-head on x402-on-Base, advantage AgentCash on UX polish, advantage n-payment on coverage.**

### 3.5 Hyperspace Wallet (hyper.space)

- **Surface:** `wallet.hyper.space/`
- **Pitch:** *"Hyperspace Wallet gives every agent its own identity, its own keys, and one API across every payment rail"*
- **Coverage:** unclear chain breadth; positions as "every payment rail" but published surface is x402 + MCP
- **Strengths:** strong agent-wallet branding, MoonAgents desktop app integration
- **Weaknesses:** wallet-centric (not SDK-centric); the agent uses Hyperspace Wallet, doesn't import an SDK. Different distribution model.
- **n-payment vs:** **Composable. Pham could ship a Hyperspace adapter (`src/hyperspace/`) on Day-60. For now, distinct ICPs — Hyperspace targets agent operators who want a hosted wallet; n-payment targets devs who write agent code.**

### 3.6 Cross402 / agent.tech / AgentQuay

- **Surface:** `docs.agent.tech/`
- **Pitch:** *"Cross402, a programmable stablecoin payment layer. A single API call routes value from any supported payer chain to any supported target chain. SDKs in JS/TS and Go."*
- **Coverage:** unclear chain breadth; "any supported" — claims chain-agnostic
- **Strengths:** Go SDK (n-payment is TS-only), AgentQuay public agent directory
- **Weaknesses:** newer; chain-coverage opaque; no Bitcoin-secured story
- **n-payment vs:** **Direct competitor on the "chain-agnostic SDK" positioning.** Differentiation: n-payment's HyperMove ratification + TS-first ecosystem fit + Vietnamese DevRel + 27 named chains vs agent.tech's opaque "any supported".

### 3.7 BlockRun (BlockRunAI)

- **Surface:** `gist.github.com/ThomsenDrake/b742cc1cfb91177413260f99ff70b877`
- **Pitch:** complete agent stack (6 900+ ★) with Bitcoin settlement gap
- **Coverage:** Solana-anchored agent stack
- **Strengths:** GitHub stars, comprehensive agent stack
- **Weaknesses:** Solana-anchored, Bitcoin gap
- **n-payment vs:** **Complementary — n-payment fills BlockRun's Bitcoin gap (via GOAT) and adds 25+ non-Solana chains. Cross-listing opportunity, not competition.**

### 3.8 Eco / OpenSea / Stripe Agent Toolkit (peripheral)

- Eco.com ships `Build an MCP Server with x402 Monetization` reference impl — a tutorial, not a product
- Stripe Agent Toolkit is fiat-bridge for agent payments — adjacent, composable
- OpenSea agent integrations are still pre-product

**n-payment vs all three:** distinct ICPs; Stripe handles fiat-onramp, Eco handles tutorial, OpenSea handles NFT — n-payment handles the multichain stablecoin payment SDK.

## 4. Competitor positioning matrix

| Dimension | n-payment | Coinbase | Bedrock | AgentCash | Hyperspace | Cross402 |
|---|---|---|---|---|---|---|
| **Chains** | **27** | 2-3 | 1 | 1 | unclear | unclear |
| **Protocols** | **14+** | 2 | 1 | 1 | 1-2 | 2-3 |
| **Bitcoin-native via GOAT** | **✓** | ⊘ | ⊘ | ⊘ | ⊘ | ⊘ |
| **XRPL T54-canonical** | **✓ (v0.28)** | ⊘ | ⊘ | ⊘ | ⊘ | ⊘ |
| **Stellar / MGUSD** | **✓** | ⊘ | ⊘ | ⊘ | ⊘ | ⊘ |
| **Cosmos / iUSD / Initia** | **✓** | ⊘ | ⊘ | ⊘ | ⊘ | ⊘ |
| **Solana** | **✓** | planned | ⊘ | ⊘ | unclear | ✓ |
| **Paid MCP server** | **✓** | ✓ | ⊘ | ⊘ | ✓ | ⊘ |
| **OWS multichain wallet (11 families)** | **✓ (v0.27)** | ⊘ | ⊘ | ⊘ | proprietary | ⊘ |
| **License** | **MIT** | proprietary | proprietary | proprietary | proprietary | proprietary |
| **Solo-builder narrative** | **✓** | ⊘ | ⊘ | ⊘ | ⊘ | ⊘ |
| **Vietnamese DevRel** | **✓** | ⊘ | ⊘ | ⊘ | ⊘ | ⊘ |
| **HyperMove / GOAT grant ratification** | **✓** | n/a | n/a | n/a | n/a | n/a |

**Net moat:** chain coverage breadth + open-source MIT + Vietnamese DevRel + HyperMove ratification. No competitor has any 2 of these 4. Pham has all 4.

## 5. Developer-tools growth playbook precedents

From AutoResearch web sweep on `developer SDK growth playbook`:

### 5.1 Snyk pattern (→ $343M ARR)

> *"They launched Snyk with a free CLI tool, betting on grassroots adoption."*
- **Free CLI** → developer advocates → enterprise revenue
- **Pham's analog:** 7 `pay-*-x402.sh` shell skills are the equivalent free CLI. Anthropic Skills Catalog placement (Anchor A2) is the developer-advocate funnel.

### 5.2 Lovable pattern ($75M ARR in 7 months)

- **Open-source first** — gpt-engineer repo on GitHub, CLI launch
- **Pham's analog:** n-payment is OSS MIT on GitHub since May 2026; v0.28 is the major distribution-moment release.

### 5.3 PostHog / Supabase / LangChain / Vercel pattern

> *"Open-source-first devtools dominate their categories because OSS is the best distribution channel for developer products. Not all of them open-source the product itself — many open-source adjacent libraries, SDKs, or tools that funnel users toward the paid offering."* — dupple.com 2026
- **Pham's analog:** n-payment is open-source-first. Day-180 enterprise tier (`policy-engine-as-saas` per old May 20 plan) is the funnel-down.

### 5.4 90-9-1 community model (decibel.vc)

> *"90% are consumers, 9% share when they have an issue, 1% are contributors / community growers."*
- **Pham's analog:** the 1% contributor cohort = Vietnamese builder community (sqrDAO + APAC DAO + OverGuild). Substack pipeline targets the 9%. npm install drives the 90%.

### 5.5 Bessemer 8-strategy PLG roadblocks (bvp.com)

The 3 roadblocks: convert unpaid → expand accounts → push upmarket
- Pham's roadmap: free SDK (unpaid) → grant credibility → enterprise pilots (Day-180)

**All 5 patterns converge on the same playbook:** OSS-first → grassroots developer adoption → enterprise via lighthouse case studies. **The 3 anchors in this plan are the GTM-side specialization of that playbook for the agent-payment vertical in 90 days.**

## 6. Threats requiring active monitoring

| Threat | Probability | Mitigation |
|---|---|---|
| Coinbase ships `coinbase-x402-sdk-multichain` | 35% over 90 days | Pham's HyperMove ratification + Vietnamese DevRel + non-EVM coverage are non-replicable in 90 days |
| AWS Bedrock AgentCore expands to Stellar/XRPL | 20% | AWS Bedrock is enterprise-tier; n-payment serves bottom-up devs |
| AgentCash partners with a chain-agnostic foundation | 30% | AgentCash is e-commerce-anchored; n-payment is BTCFi-anchored |
| GOAT Network funds a competing multichain SDK as 3rd Builder Grant | 15% | HyperMove already secured the slot; 3rd slot would be a different architectural primitive |
| Cross402 raises VC and sprints distribution | 25% | Pham has the published chain count + HyperMove ratification advantage |
| New entrant from China / Korea / Japan | 30% | Pham has the Vietnamese ambassador slot; APAC builder graph (sqrDAO/APAC DAO/Risein) gives leverage |

**Day-30 watchlist** (review weekly via [`08-kpi-dashboard.md`](./08-kpi-dashboard.md)): every competitor announcement matters; auto-ingest via Daily GOAT briefing prompt + future weekly competitor briefing.

## 7. The 4-question competitor stress test

Before any anchor execution, the plan must answer YES to all 4:

| Question | Answer | Why |
|---|---|---|
| Does any competitor cover Bitcoin-secured + 27 chains + ERC-8004 + paid MCP + OWS in one MIT SDK? | NO | Differentiation moat |
| Has any competitor been ratified by GOAT Builder Grants as the canonical Bitcoin x402 SDK? | NO | Position moat |
| Does any competitor ship Vietnamese-language BTCFi DevRel? | NO | Audience moat |
| Can any competitor replicate all 3 in 90 days? | NO | Time moat |

**4 of 4 YES.** The 90-day window is defensible.

End of market intel.
