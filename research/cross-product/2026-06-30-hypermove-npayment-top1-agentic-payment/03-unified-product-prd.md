# 03 — Unified Product PRD: HyperMove × n-payment Top-1 Web3 Agentic Payment

> The unified product spec + daily/weekly/monthly pipeline + 90-day routine + Year-1 + Year-2 roadmap to Top-1 web3 agentic payment.

## 1. Product architecture

### Unified product surface map

```
┌────────────────────────────────────────────────────────────────┐
│ HYPERMOVE × N-PAYMENT — THE UNIFIED PRODUCT                    │
├────────────────────────────────────────────────────────────────┤
│                                                                  │
│  HYPERMOVE = BD-FACING SURFACE                                   │
│  ────────────────────────────                                    │
│  hypermove.dev/         = Homepage IS WebMCP-enabled paid demo  │
│  hypermove.dev/portal   = No-code paid-MCP wizard                │
│  hypermove.dev/registry = Mode A self-host + Mode B 90/10        │
│  hypermove.dev/dashboard= Analytics + payouts + traffic          │
│  hypermove.dev/docs/    = Quickstart + WebMCP + n-payment docs   │
│  hypermove.dev/portal/openclaw-template = Bootcamp Stage 1 dist  │
│                                                                  │
│  N-PAYMENT = OSS MIT SDK RAIL                                    │
│  ────────────────────────                                        │
│  npm i n-payment       (v0.29.1 today; v0.30 by Sep 21)         │
│  fetchWithPayment(url) = chain-agnostic x402 + AP2 + ERC-8004    │
│  createPaywall({})     = paid-MCP server primitive               │
│  paidTool({}).publishTo([12+ marketplaces])                      │
│  Wraps 27 chains × 14 protocols × 5 stablecoin rails × 11 OWS    │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │ PRODUCTION SDK MODULES (src/) — 80+ files               │    │
│  │                                                            │    │
│  │  xrpl/ (10) flare/ (8) goat/ (7) stellar/ (10) celo/ (5) │    │
│  │  initia/ (5) morph/ (4) ows/ (8) wormhole/ (4) offramp/  │    │
│  │  adapters/ (15+: x402 + celo + initia + rlusd + wormhole │    │
│  │             + stellar-mpp + stellar-x402 + morph + goat  │    │
│  │             + aave-gho + spacerouter + solana + circle   │    │
│  │             + mpp)                                        │    │
│  │  agent/ (paid-MCP + paid-tool + delegation + reputation  │    │
│  │          + negotiator + escrow + session + pricing + card)│    │
│  │  payrouter/ + spacerouter/ + ap2/ + policy/ + settlement/│    │
│  │  + bazaar/ + aave/ + index.ts + middleware.ts + types.ts │    │
│  │                                                            │    │
│  │  Public API: fetchWithPayment() + createPaywall() +      │    │
│  │              paidTool().publishTo([])                     │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                  │
│  AGENT-SIDE COMPOSITION (the Confidential AI stack)              │
│  ─────────────────────────────────────────────────                │
│  Layer 1: Cloud Confidential MCP = OPAQUE 3.0 + Anthropic        │
│           Managed Agents Self-Hosted Sandbox                     │
│  Layer 2: On-chain audit = Flare FCC Songbird (Jul 13-14 vote)  │
│  Layer 3: Cross-chain settlement = XRPL XLS-65 + Wormhole NTT   │
│           + x402 on Base                                          │
│  Layer 4: Agentic-payment = n-payment paid-MCP + payment-skill  │
│                                                                  │
└────────────────────────────────────────────────────────────────┘
```

### Public API contract (the unified product surface)

```typescript
// SELLER-SIDE (agent producer) — used by Bootcamp Stage 1 cohort, 
// Vietnamese DevRel pipeline, hypermove.dev/portal wizard
import { createPaywall, paidTool } from 'n-payment';

const paywall = createPaywall({
  asset: 'USDC',            // or 'RLUSD', 'iUSD', 'MGUSD', 'USDT'
  chain: 'base',            // or 'xrpl', 'flare', 'goat', 'stellar', ...
  price: 0.01,              // USD-denominated
  recipient: '0x...',       // optional; defaults to OWS wallet
  policy: {
    maxPerTx: 1.0,
    chain: { allow: ['base', 'xrpl', 'flare'] },
    dailyBudget: 100.0,
  },
});

// Optional cross-publishing to 12+ marketplaces in ONE OSS MIT call:
await paidTool({
  name: 'en-vi-translator',
  description: 'Translate English text to Vietnamese',
  inputSchema: { type: 'object', properties: { text: { type: 'string' } } },
  paywall,
}).publishTo([
  'smithery',
  'coinbase-app-store',
  'circle-marketplace',
  'anthropic-skills',
  'cursor-mcp',
  'kiro',
  'plugin-marketplace',
  'agentcash',
  'blockrun',
  'toku',
  'okx-app',  // NEW Jun 30 2026
  'paid-mcp.phamnim.dev',
]);

// BUYER-SIDE (agent consumer) — used by Claude Code, Cursor, Codex, 
// Kiro, Gemini, OpenCode, Hermes, Factory + any Anthropic Skills host
import { fetchWithPayment } from 'n-payment';

const response = await fetchWithPayment('https://x402.phamnim.dev/translate?text=...');
// Auto-detects HTTP 402, signs EIP-3009 + AP2 verifiable intent + 
// ERC-8004 dual-emit, retries with proof — across any of 27 chains
```

## 2. Daily routine (~30 min/day)

### Morning sweep (06:00-06:10 ICT)

- ☐ Check `https://api.paid-mcp.phamnim.dev/v1/health` (federator uptime)
- ☐ Check hypermove.dev/dashboard (overnight traffic + payouts)
- ☐ Read overnight cross-product daily briefings (XRPL + Flare + GOAT + cross-product if cadenced)
- ☐ Flag any Critical signals affecting Layer 1-4 Confidential AI stack composition

### Midday execute (12:00-12:10 ICT)

- ☐ Respond to n-payment GitHub issues + paid-mcp.phamnim.dev partner inquiries
- ☐ Approve/reject hypermove.dev/portal cohort registrations (Bootcamp Stage 1 + Vietnamese DevRel)
- ☐ Run xrpl-builder MCP smoke against latest commit (post-Songbird canary + post-XLS-65 SAV)

### Evening retro (20:00-20:10 ICT)

- ☐ Log Day-N metrics:
  - n-payment npm DLs/week (target: 765 → 5000 by Day-90)
  - hypermove.dev/portal registrations (target: 0 → 100 dApps by Day-90)
  - paid-mcp.phamnim.dev federator cross-listings (target: 0 → 200 by Day-90)
  - OpenX paid_calls Day-N (target: 250 → 1000/mo by Day-90)
  - GMV Day-N (target: $250 → $1K/mo by Day-90)
  - Active sellers on OpenX (target: 5 → 5+ external by Day-90)
- ☐ Update knowledge base (`bd-team` workspace) if any major signals catch

## 3. Weekly cadence (~6h/week additional on top of daily)

### Monday (cadence anchor)

- 09:00 ICT: Weekly Monday calendar trigger review (per all daily prompts: Rule #4 + Rule #14 + Rule #17 + Rule #16 + STP.13 monitoring + ...)
- 14:00 ICT: Substack/DM execute (1 outbound DM + 1 substack-draft revision pass)
- 20:00 ICT: First weekly Monday Rule #11 (CC industry-week) + Rule #12 (Confidential MCP composition) sweep across XRPL + Flare + GOAT briefings

### Tuesday-Thursday

- Free for ad-hoc triggers + sprint W-N execution
- Sun off-cadence rest

### Wednesday (in-cadence primary)

- Daily briefing (rotating XRPL/Flare/GOAT/cross-product based on schedule)
- Ship-day for n-payment v0.30 sprint W-N

### Friday (in-cadence primary)

- Daily briefing + paid-mcp.phamnim.dev federator partner outreach
- Federation cross-listing applications submitted (1-2/week)

### Sunday (weekly catch-up)

- Cross-product briefing weekly catch-up (all 4 surfaces)
- Vietnamese tutorial Week-N publish (1-2 hours)
- Substack #N draft pass

## 4. Monthly cadence (~10h/month additional)

### 1st Monday

- Monthly first-Mon competitive sub-prompt (Coinbase Payments API expansion + Cloudflare AI Agents SDK + flare-ai-kit release-tag explicit cadence check + Apple PCC × MCP + OKX AI Marketplace traction watch)
- FAssets Incentive Program / SCF / XRPL Grants quarterly application review

### Last Friday

- Monthly retro:
  - 10 KPIs tracked
  - 4-Layer Confidential AI stack composition health (Layer 1 OPAQUE + Anthropic; Layer 2 Flare FCC; Layer 3 XRPL + Wormhole; Layer 4 paid-MCP server)
  - 5-axis structural moat verification (each axis still defensible vs incumbent moves)
- Substack #N publish (cadence-aligned)
- Day-30 retro of prior month

## 5. Q3 2026 sprint plan (Jul 1 — Sep 28)

| Week | Sprint | Key deliverable | Pham hours |
|---|---|---|---|
| **W1** (Jul 1-7) | n-payment v0.30 G1 — real AP2/Voucher/Intent cryptographic signatures | `tests/crypto/sig-roundtrip.test.ts` passes; AP2 v3 spec compliance | 18h |
| **W2** (Jul 8-14) | n-payment v0.30 G2 — `paidTool({}).publishTo([])` multi-marketplace federator + paid-mcp.phamnim.dev hosted catalog | hypermove.dev/portal wizard + federator dashboard | 18h |
| **W3** (Jul 15-21) | n-payment v0.30 G3 — `@n-payment/onramp-coinflow` buyer-side fiat onramp adapter (OSS MIT; same Privy+Coinflow integration OpenX PRD-K K1 shipped Jun 29) | `npm i @n-payment/onramp-coinflow` shipped | 16h |
| **W4** (Jul 22-28) | n-payment v0.30 G4 — framework wrappers (`/langchain` + `/vercel-ai` + `/crewai` + `/agentkit-migrator` for AgentKit-sunset cohort) + paid-mcp.phamnim.dev GA | OpenAI AgentKit migration cohort captured | 17h |
| **W5** (Jul 29 - Aug 4) | n-payment v0.30 G5 — AdapterRegistry refactor + chain-name fuzzy hints + `usd()` helper + secret redaction | v0.30.0 release tag | 16h |
| **W6** (Aug 5-11) | `@n-payment/ripple-payments-eu` adapter (post-MiCA Jul 1 + Songbird canary if approved Jul 13-14) | EU MiCA-compliant RLUSD payment rail | 12h |
| **W7-W8** (Aug 12-25) | hypermove.dev Sprint 1+2 — landing skeleton + live-agent cinematic demo + portal wizard | hypermove.dev S1+S2 GA | 22h |
| **W9** (Aug 26-Sep 1) | hypermove.dev Sprint 3 — Mode B hosted-proxy + registry + dashboard | hypermove.dev S3 GA | 14h |
| **W10** (Sep 2-7) | n-payment v0.27 FCC adapter sprint (Flare FCC Songbird canary deployment ready post Jul 13-14; assumes Songbird success) | n-payment v0.27.0 release tag with FCC | 14h |
| **W11** (Sep 8-14) | xrpl-builder MCP v0.26 ship (23 → 30 tools: +xrpl_sav_deposit + xrpl_sav_withdraw + xrpl_reserve_slot + xrpl_query_reserved_slots + apify_x402_call + flare_fcc_attest + flare_fcc_query) | xrpl-builder v0.26.0 | 10h |
| **W12** (Sep 15-21) | hypermove.dev Sprint 4 — GA + Substack #20 retro + Vietnamese tutorial #12 | hypermove.dev S4 GA + 100-buyer push end-of-Q3 | 12h |
| **Q3 buffer** (Sep 22-28) | Day-90 retro + 100-buyer push + 5-seller activation | Day-90 KPIs validated; Year-1 ARR run-rate calculated | 8h |

**Total Q3 Pham hours**: ~177h over 12 weeks + 1 buffer week = **~14h/week** within 60h/week cap.

## 6. Year-1 Roadmap (Q4 2026 — Q2 2027)

| Quarter | Theme | Primary deliverable | ARR target |
|---|---|---|---|
| **Q4 2026** (Oct 1 - Dec 31) | **Top-1 by chain count + marketplace count** | n-payment 30 chains + paid-mcp.phamnim.dev federator 15+ marketplaces + 1 enterprise pilot signed $2-10K/mo | $50-100K MRR run-rate |
| **Q1 2027** (Jan 1 - Mar 31) | **Stripe Sessions 2027 featured + APAC DevRel team scale** | Pham featured at Stripe Sessions 2027 + 2-3 APAC DevRel hires + Vietnamese tutorial 24-post pipeline | $100-200K MRR run-rate |
| **Q2 2027** (Apr 1 - Jun 30) | **Year-1 ARR $1.5-3M + Top-1 web3 agentic payment confirmed** | $1.5-3M ARR (combination of marketplace federator + Pro subs + white-label + enterprise pilots) + Top-1 by volume + chain count + marketplace count + sustained CC composition leader | $1.5-3M Year-1 ARR closed |

## 7. Year-2 roadmap (Q3 2027 — Q2 2028)

| Quarter | Theme | Primary deliverable | ARR target |
|---|---|---|---|
| **Q3 2027** | First non-Pham contributor lands MIT PR | OSS community traction; bus-factor risk mitigated | $300-500K MRR run-rate |
| **Q4 2027** | Stripe Sessions 2027 featured speaker | Pham keynote slot at Stripe Sessions 2027 + new $1.5M Series A discovery | $400-700K MRR run-rate |
| **Q1 2028** | 10+ enterprise contracts signed | Healthcare + Legal + Finance verticals via OpenX-S Stellar-native | $700K-1.2M MRR run-rate |
| **Q2 2028** | **Top-1 confirmed by 3rd-party analyst** | Tiger Research / Galaxy Research / Messari / Chainalysis name n-payment + HyperMove as Top-1 web3 agentic payment by volume + chain count + marketplace count + customer count | **$5-15M Year-2 ARR closed** |

## 8. Pipeline KPIs (Day-30 / Day-90 / Day-180 / Day-365)

| KPI | Day-30 (Jul 30) | Day-90 (Sep 28) | Day-180 (Dec 28) | Day-365 (Jun 30 2027) |
|---|---|---|---|---|
| **n-payment npm DLs/week** | 1,200 | 5,000 | 15,000 | 50,000 |
| **n-payment Pro subs ($19/mo)** | 5 | 25 | 75 | 250 |
| **paid-mcp.phamnim.dev federator cross-listings** | 50 | 200 | 600 | 2,500 |
| **hypermove.dev/portal registered dApps** | 25 | 100 | 250 | 1,000 |
| **Mode B hosted-proxy active dApps** | 10 | 75 | 200 | 750 |
| **Coinbase x402 reference adapter customers using n-payment** | 1-2 (Apify pilot) | 3-4 | 6 (all named) | 15+ (cohort growth) |
| **OpenX active buyers** | 25 | **100** | 500 | 2,500 |
| **OpenX paid_calls/month** | 250 | **1,000** | 10,000 | 50,000 |
| **OpenX external sellers** | 2 | **5+** | 25 | 100+ |
| **GMV/month (combined)** | $250 | $1K | $10K | $50-100K |
| **Year-1 ARR** | $5K | $50-100K | $300-500K | **$1.5-3M** |
| **APAC DevRel team headcount** | 1 (Pham) | 1 (Pham) | 1-2 (PT hire) | 2-3 (PT + 1 FT) |

## 9. The 4 KILLER moats (defense narrative)

Per [`02-competitive-landscape.md`](./02-competitive-landscape.md):

1. **5-axis structural moat** (agent-as-buyer + chain-agnostic + multi-marketplace federation + OSS MIT + APAC-Vietnamese-DevRel-first) = 18-36 months replication for any incumbent
2. **4-Layer Confidential AI Stack** (OPAQUE 3.0 + Anthropic Self-Hosted Sandbox + Flare FCC Songbird + n-payment paid-MCP) = <3 teams worldwide have all 4 wired
3. **27-chain reach + 6-customer Coinbase reference adapters** = chain-agnostic abstraction Coinbase cannot ship
4. **Institutional pivot point** ($16T Ripple + $114T DTCC + 9-pillar CC + Bootcamp Stage 1 cohort distribution) = only chain-agnostic agentic rail spanning all 4 macros

End of unified product PRD. For OpenX 100-buyer plan → [`04-openx-100-buyer-plan.md`](./04-openx-100-buyer-plan.md).
