# 00 — TL;DR (2-page executive brief)

> Tue Jun 30 2026 PM. Unified HyperMove × n-payment Top-1 web3 agentic payment + OpenX 100-buyer plan. Gstack 44/45 aggregate.

## The strategic frame

The Q2-Q3 2026 agent-payment landscape has consolidated to **5 incumbents with overlapping but distinct positioning**:

| Incumbent | Strength | Structural weakness |
|---|---|---|
| **Stripe** (Bridge + ACP + MPP + Tempo + 288 Sessions products) | Largest merchant-side scale; ACP wire protocol leader; Bridge stablecoin infra; Visa Intelligent Commerce 100+ partners | Single-stack proprietary; closed source; US-EU-first; cannot ship MIT OSS competing with Bridge revenue |
| **PayPal** (Hey Savi UK + Debenhams + Google Cloud + ACP adopter + PYUSD $3.51B) | 400M consumer + 35M merchant accounts; PYUSD +680% YoY; "If you already accept PayPal, you are agent ready" | Single-rail PYUSD on Ethereum + Solana; consumer-credit-card-rail anchored; no on-chain agentic-payment OSS SDK |
| **Coinbase x402** (165M tx / 69K agents / $50M cumulative volume Apr 2026) | Stablecoin-rail leader by volume; 6 named customers (Apify NEW + AWS CloudFront + Cloudflare + Coinbase + Bedrock AgentCore + Injective); 95% durable usage above $1 | Single-rail USDC-on-Base; no chain-agnostic abstraction; AgentKit sunset Nov 30 = 5-month displacement window |
| **OKX AI Marketplace** (launched Jun 30 TODAY; 50 closed-beta service providers; Agent Payments Protocol APP) | First exchange-led decentralized AI marketplace; integrated payments + identity + reputation | Exchange-led with platform lock-in concerns (archyde); single APP standard; new-launch with traction TBD |
| **Visa + Mastercard AP4M** (every US cardholder + 30+ partners + RLUSD via XRPL + BVNK $1.8B Mastercard acquisition) | Card-rail incumbent agentic adoption; institutional scale | Card-rail not stablecoin-rail; not on-chain native; Forbes "rail-war" framing positions them losing to stablecoin-rail |

**The empty quadrant only HyperMove × n-payment occupies:**

```
                     STABLECOIN-RAIL      CARD-RAIL
              ┌────────────────────────┬────────────────────┐
   AGENT-     │ HyperMove × n-payment  │  Visa Intelligent  │
   AS-BUYER   │ (unified Top-1 target) │  Commerce + AP4M   │
              │                        │  Mastercard Agent  │
              │ ◉ 27 chains            │  Pay               │
              │ ◉ 11+ marketplace fed  │                    │
              │ ◉ OSS MIT              │  Single-rail card  │
              │ ◉ APAC/VN-DevRel       │  US-EU-first       │
              │ ◉ 4-Layer Conf AI      │  Closed proprietary │
              ├────────────────────────┼────────────────────┤
   HUMAN-     │ Stripe Bridge          │  Stripe + PayPal   │
   AS-BUYER   │ Coinbase Pay           │  (incumbent)       │
              │ PayPal                 │                    │
              │ OKX                    │                    │
              └────────────────────────┴────────────────────┘
```

**The Top-1 web3 agentic payment quadrant** = agent-as-buyer × stablecoin-rail × multichain × OSS = empty space owned only by HyperMove × n-payment unified product.

## The unified product

**HyperMove** = the BD-facing brand surface (hypermove.dev)
- Homepage IS a WebMCP-enabled dApp demo
- `/portal` = no-code paid-MCP wizard
- `/registry` = Mode A self-host (100% USDC to owner) + Mode B hosted-proxy (90/10)
- `/dashboard` = analytics + payouts
- `/portal/openclaw-template` = Bootcamp Stage 1 cohort distribution channel

**n-payment** = the OSS MIT SDK rail underneath
- v0.29.1 (Jun 21): 27 chains × 14 protocols × 5 stablecoin rails × 11 OWS chain families
- 80+ src/ files: xrpl (10) + flare (8) + goat (7) + adapters (15+) + agent (paid-MCP + paid-tool + delegation + reputation-router + negotiator + escrow + session + pricing) + ows (caip-2 multichain) + payrouter + spacerouter + stellar + initia + celo + morph + ap2 + policy + settlement + bazaar + aave + wormhole + offramp
- v0.30 sprint Jul 1-Sep 21: Multi-Marketplace Federator (`paidTool({}).publishTo([])`) + onramp-coinflow + AP2 real signatures + @n-payment/agentkit-migrator + AdapterRegistry refactor

**Unified positioning sentence**: *"HyperMove is the agent-callable + agent-payable surface; n-payment is the chain-agnostic OSS MIT SDK rail underneath. Together they ship 5 axes of structural moat that no incumbent can replicate within 18-36 months."*

## The pipeline + routine

**Daily routine** (~30 min/day):
1. **Morning sweep (10 min)**: workspace daily briefings (XRPL + Flare + GOAT + cross-product) + 4-Layer Confidential AI stack composition tracker
2. **Midday execute (10 min)**: respond to n-payment GitHub issues + paid-mcp.phamnim.dev federator partner inquiries + hypermove.dev/portal cohort registrations
3. **Evening retro (10 min)**: log Day-N metrics (n-payment npm DLs/wk + hypermove.dev/portal registrations + federator cross-listings + OpenX paid_calls + GMV)

**Weekly cadence** (~6h/week additional):
- Mon: weekly Monday calendar trigger review + Substack/DM execute
- Wed: in-cadence daily briefing primary + ship-day for n-payment v0.30 sprint
- Fri: in-cadence daily briefing + paid-mcp.phamnim.dev federator outreach
- Sun: weekly catch-up + Vietnamese tutorial publish

**Monthly cadence** (~10h/month additional):
- 1st Mon: monthly first-Mon Coinbase Payments API expansion + Cloudflare AI Agents competitive sub-prompt + flare-ai-kit release-tag explicit cadence check
- Last Fri: monthly retro + Substack #N publish + Day-30 retro of prior month

**Sprint cadence** (Q3 2026):
- W1-W4 (Jul 1-28): n-payment v0.30 G1 real AP2 signatures + G2 paidTool().publishTo() + G3 onramp-coinflow + G4 framework wrappers + G5 AdapterRegistry refactor
- W5-W9 (Aug): hypermove.dev Sprint 1+2+3+4 + OpenClaw Bootcamp Stage 1 cohort distribution + 3rd Builder Grant cohort-graduate theory validation
- W10-W12 (Sep): paid-mcp.phamnim.dev federator GA + 100-buyer milestone push + Substack #20 retro

## The roadmap (Day-30 / Day-90 / Day-180 / Day-365 / Day-720)

| Milestone | Date | KPI gate |
|---|---|---|
| **Day-30** | Sun Jul 30 | 25 active buyers + 250 paid_calls + $250 GMV on OpenX + 5 lighthouse agents + n-payment v0.30.0-alpha shipped + hypermove.dev Sprint 1+2 live + Substack #18 published |
| **Day-90** | Sun Sep 28 | 100 active buyers + 1000 paid_calls/mo + $1K GMV + **5+ external sellers on OpenX** + n-payment v0.30.0 stable + 25+ Pro subs on paid-mcp.phamnim.dev + 200+ cross-listings + 3 white-label partners |
| **Day-180** | Mon Dec 29 | 500 active buyers + 10K paid_calls/mo + $10K GMV + Year-1 ARR $300-500K + 1 enterprise pilot signed |
| **Day-365** | Mon Jun 30 2027 | 2,500 active buyers + 50K paid_calls/mo + $50-100K MRR + Year-1 ARR $1.5-3M + 3 enterprise contracts + Top-1 web3 agentic payment by volume + chain count + marketplace count |
| **Day-720 (Y2)** | Mon Jun 30 2028 | Year-2 ARR $5-15M + 10+ enterprise contracts + Stripe Sessions 2027 featured + APAC DevRel team scaled to 5-10 + first non-Pham contributor lands MIT PR |

## OpenX 100-buyer plan (one-paragraph)

**Goal**: 100 active buyers + 1000 paid_calls/mo + 5+ external sellers on OpenX by Day-90 (Sun Sep 28). **Builds on**: PRD-K K1+K2+K3+K4 shipped Jun 29 (card-to-USDC topup + FHE credit pool + multi-channel delivery + Hire verb + /jobs tracker) + Sun Jun 22 first-100-users baseline + Mon Jun 29 PRD-K Buyer-Side Concierge + Bootcamp Stage 1 LIVE cohort. **5 demand channels**: (1) Substack #18 publish Mon Jul 7 with PRD-K K1 case study (300-700 active-buyer top-funnel); (2) Vietnamese tutorial Week-7+8 (200-500 VN cohort active-buyer); (3) 8 named DMs to founder-friends + Stabled Up #38 + agentskills.io showcase + Anthropic Skills Catalog featured (10-20 power buyers @ 5+ jobs each); (4) Toku custom-proposals scraper (5-10 cross-listed paid hires daily); (5) Bootcamp Stage 1 cohort cross-listing on OpenX (5-10 sellers + 50-100 paid_calls from cohort-to-cohort hires). **5 lighthouse seed agents** Pham personally ships Mon Jul 7: en-vi-translator + xrpl-rlusd-balance-checker + n-payment-sdk-helper + payment-skill-onboarder + flare-fxrp-helper (priced $0.02-$0.50; cross-listed on Toku + AgentCash + BlockRun). **Pre-mortem**: 5 Tigers weighted 4.45/15 (T1 zero external sellers Day-90 35% / T2 0 lighthouse drives demand 25% / T3 OKX AI Marketplace siphons buyers 30% / T4 Pham calendar overflow 50% / T5 PRD-K K1 card-onramp <80% conversion 20%) — within 6/15 ship-it threshold. **Q3 weighted pipeline impact**: +$15-60K floor / +$30-200K with-pilots; combined with Mon Jun 29 PRD-K baseline = OpenX Q3 EV ~$175-235K floor / ~$580-780K with-pilots.

## Pre-mortem (5 Tigers weighted ~4.80/15)

| Tiger | Probability | Impact | Weight | Mitigation |
|---|---|---|---|---|
| **T1** Stripe Bridge ships chain-agnostic agentic SDK competing on agent-side x402 | 35% | High | 1.4 | Partner not compete; Year-2 feature at Stripe Sessions 2027 |
| **T2** PayPal launches PayPal Developer SDK for agent-side x402 with PYUSD | 25% | Medium | 0.6 | Partner via ACP adoption (PayPal already adopted ACP Oct 28); ship `@n-payment/paypal-agentic-bridge` adapter Q4 |
| **T3** OKX AI Marketplace siphons closed-beta service provider supply away from OpenX + paid-mcp.phamnim.dev | 50% | Medium | 1.2 | Cross-list n-payment paid-MCP tools on OKX AI Marketplace via paidTool().publishTo([okx-app + ...]) as 11th federation target |
| **T4** Pham calendar overflow (60h/wk cap breached with 90-day push) | 45% | High | 1.35 | Hire PT engineer Day-30 with v0.30 revenue; sequential not parallel sprint; Sun mandatory rest |
| **T5** Day-90 KPIs miss (100 buyers + 1000 txs + 5 sellers) | 30% | High | 0.9 | Subsidize first 20 buyers with free 3-mo Pro tier; mid-sprint Day-45 ship-gate; pivot to 50 buyers if Day-30 retro shows <10 |

**Total weighted risk: 4.45/15** (within 6/15 ship-it threshold).

5 Paper Tigers + 5 Elephants documented in [`06-90-day-plan.md`](./06-90-day-plan.md).

End of TL;DR. For implementation detail → [`03-unified-product-prd.md`](./03-unified-product-prd.md).
