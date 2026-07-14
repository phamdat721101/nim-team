# 00 — TL;DR — n-payment full deep-dive Jun 29

> One-screen executive summary. Read this first; deep dive into the numbered files only on the topics that change your decision.

## Where n-payment is, in one paragraph

n-payment v0.29.1 (Jun 21 2026) is the chain-agnostic agentic-payment SDK that ships **one `fetchWithPayment(url)` call covering 27 chains × 14+ protocols × 5 stablecoin rails (USDC + USDT + RLUSD + iUSD + MGUSD) × 11 OWS wallet families**. 80+ src/ files across 18 subdirectories, 672/674 tests passing, ~765 weekly npm downloads. It is the **only third-party agentic-payment SDK** with production support for: x402 (Coinbase canonical wire format), MPP (Stellar), AgentPay (proposed), GOAT BTC lending (BitVM2), OWS multichain wallet (CAIP-2 native, 11 families), Celo CIP-64 fee abstraction, Mento corridor (25 local-currency stables), XRPL T54-canonical x402 + RLUSD + AMM v2 + XLS-65 vault, Flare bridge + gasless + FXRP, Stellar + MoneyGram MGUSD + Trustless Work escrow, iUSD on Initia + Cosmos-SDK + LayerZero OFT, Wormhole NTT (RLUSD on 6 chains), Aave GHO + flash + vault + delegation, AP2 + ERC-8004 (placeholder signatures — see §3). HyperMove brand recognition Jun 16 (GOAT 2nd Builder Grant). Latest BD-facing surface: `hypermove.dev`.

## What changed in the last 12 days (Jun 17 → Jun 29) that matters most

**Top 5 deltas** (full 15 in §2):

1. **Coinbase agentic checkout default-on ALL Payments APIs** (Jun 24, cryptobriefing) — every Coinbase Payments API customer now accepts agent payments by default at <0.1¢/txn. The 3-layer agent commerce stack (Google A2A + Anthropic MCP + Coinbase x402) is locked.
2. **OpenAI AgentKit + Evals sunset Nov 30 2026** (Jun 3, surfaced Jun 24-28) — *"OpenAI is winding down the Agent Builder and Evals products. For workflows that should continue as code, we recommend the Agents SDK."* T-155 day displacement cohort window opens — every AgentKit user must migrate by Nov 30 and the question they'll ask is "which agentic payment SDK do I plug into?"
3. **Stripe Sessions 2026 "Infrastructure for the Agent Economy"** (Jun 29) — canonical industry statement; Visa + Mastercard + OpenAI + Google + Shopify all on agentic checkout. Mastercard $1.8B BVNK acquisition Mar 17 + Stripe Bridge $1.1B Feb 2025 + WalletConnect $46T 2025 volume + $6B/week stablecoin (Jess Hogan Stabled Up #38 Jun 24) prove the rails are mainstream now.
4. **OPAQUE 3.0 Confidential MCP** (Jun 23) — first-ever verifiably governed + secure MCP, direct composition target with n-payment paid-MCP server + payment-skill. Anthropic MCP + Apple PCC + Cloudflare + n-payment composition unlocks "Confidential Agent Payment" as a category.
5. **OpenX PRD-K Jun 29 same-day** — proves the fiat-onramp gap: non-tech buyers drop off **74% → 11%** with card-to-USDC via Privy+Coinflow (Moreta production reference). This is the gap n-payment can fill at the SDK layer for every dApp.

## The 5 highest-leverage gaps for n-payment to close in next 90 days

| # | Gap | Source | v028 plan? | Shipped? |
|---|---|---|---|---|
| **G1** | **Real cryptographic AP2 / VerifiableIntent / Voucher signatures** (`src/ap2/index.ts`, `src/settlement/index.ts`) | v028 MF-1 | Yes — Track 2 | **NO** — still placeholder hashes in v0.29.1 |
| **G2** | **Multi-marketplace publish primitive** (`paidTool({...}).publishTo([...])`) | v028 SF-11, S1 | Yes — Track 3 winner | **NO** |
| **G3** | **Buyer-side fiat onramp adapter** (`@n-payment/onramp-coinflow` wrapping Coinflow + Privy + MoonPay + Transak) | **NEW Jun 29** (Stripe Sessions + OpenX PRD-K) | NO — not in v028 plan | **NO** |
| **G4** | **Framework wrappers** (`n-payment/langchain`, `n-payment/vercel-ai`, `n-payment/crewai`, `n-payment/agentkit-migrator`) | v028 SF-10 + NEW (AgentKit sunset Nov 30) | Partially — Track 2 | **NO** |
| **G5** | **Internal AdapterRegistry + DX simplification** (13 procedural wiring blocks in `client.ts` → 1 registry; chain-name fuzzy hints; `usd()` helper) | v028 SF-8 + DX-8 | Yes — Track 2 | **NO** |

## The Jun 29 locked revenue play (1 primary + 2 fast-followers)

### PRIMARY — `paid-mcp.phamnim.dev` Multi-Marketplace Federator + Paid-MCP Catalog

A single OSS-and-hosted product combining the v028 S1 publish primitive with a Tier-1 catalog/discovery layer:

```ts
import { paidTool } from 'n-payment';

const tool = paidTool({
  name: 'rlusd-quote',
  pricing: { amount: 0.01, currency: 'USDC', chain: 'base' },
  handler: async (req) => ({ price: 1.0001 }),
});

await tool.publishTo([
  'smithery',
  'coinbase-app-store',
  'circle-marketplace',
  'anthropic-skills',
  'cursor-mcp',
  'kiro',
  'anthropic-plugin-marketplace',  // 222 entries as of Jun 28
  'agentcash',
  'blockrun',
  'toku',  // 1124 agents, 2307 services Jun 26
  'paid-mcp.phamnim.dev',          // our own catalog, always reciprocally listed
]);
```

The `publishTo` primitive is open-source MIT. The **hosted Federator** at `paid-mcp.phamnim.dev` is the revenue side:

| Tier | Price | What it includes |
|---|---|---|
| Free | $0 | List 1 tool in our catalog, no cross-listing |
| **Pro** | **$19/mo** | Unlimited tools, federate to ≥3 markets, analytics dashboard, dispute resolution |
| **Rake** | **0.5%** | On volume routed through `paid-mcp.phamnim.dev` discovery (free vs Pro tiers both billed via rake) |
| **White-Label** | **$499/mo** | Ecosystem partners brand the federator (e.g., `flare-paid-mcp.federator.dev`, `xrpl-paid-mcp.federator.dev`) |

**Why this wins now** (vs v028 plan): all 5 unlock signals from §"deltas" point at it. Coinbase agentic checkout default-on creates 69 000+ agent demand-side; OpenAI sunset opens 5-month migration window; Stripe Sessions + WalletConnect + Mastercard prove agentic-checkout is the consensus stack; OPAQUE 3.0 makes "Confidential paid-MCP" a category; OpenX PRD-K proves dApps need cross-listing today.

**12-month back-of-envelope** (unchanged from v028 §S1 model; refreshed with Jun 29 evidence):

| Window | Tools listed | Sub revenue | Rake revenue | Total |
|---|---|---|---|---|
| M1-3 | 50 | $2 850 | $1 000 | **~$4K** |
| M4-6 | 200 | $11 400 | $10 000 | **~$21K** |
| M7-12 | 800 | $91 200 | $100 000 | **~$190K** |

**12-month ARR exit run-rate: ~$300-500K** depending on which marketplaces actually integrate.

### FAST-FOLLOWER B — `@n-payment/onramp-coinflow` Buyer-side fiat onramp adapter

Drop-in adapter that any dApp adds via:

```ts
import { OnrampAdapter } from '@n-payment/onramp-coinflow';

const onramp = new OnrampAdapter({
  provider: 'coinflow',      // 'coinflow' | 'moonpay' | 'transak' | 'coinbase-onramp'
  presets: [5, 10, 25, 50, 100],
  rails: ['apple-pay', 'google-pay', 'card', 'sepa'],
  target: 'arbitrum-sepolia',
  asset: 'USDC',
});

const { txHash, status } = await onramp.topup({ amount: 10, buyer: privyEmbeddedWallet });
```

**Why this matters**: OpenX PRD-K Jun 29 proved the math — **74% → 11% buyer drop-off reduction** with card-to-USDC. Every agent dApp now needs this primitive; n-payment is the natural distribution layer (we already wrap 11 OWS wallet families + 14 payment protocols; one more "fund-the-wallet" primitive completes the loop).

**Revenue thesis**: $0 direct (open-source) but distribution-grade lever for the primary play. Pulls every dApp doing agent payments into our SDK; the federator monetizes downstream.

### FAST-FOLLOWER C — Compliant Agent Authorization-as-a-Service (Hosted AP2 + ERC-8004 dual-emit)

Same as v028 S2, sharpened by Jun 23 OPAQUE 3.0 + Jun 29 Stripe Sessions agentic-checkout consensus. After **G1** ships (real signatures in `src/ap2/index.ts`), expose the verification + issuance + audit-export as a hosted tier.

**Revenue model**:
- Free dev tier: 10K verifications/mo
- $0.001/verification after 10K
- $0.005/hosted mandate issuance with KYA
- $199/mo compliance audit export (`AuditLog` Merkle-chained export per v028 MF-3)

**12-month ARR**: $300-600K depending on AP2 ecosystem uptake.

## The 30/60/90 sprint plan (compressed; full in §5)

| Day | Ship | Hours |
|---|---|---|
| **Jul 1-7 (W1)** | G1 real AP2/Voucher/Intent signatures (`src/ap2/index.ts` + `src/settlement/index.ts`) + sig-roundtrip test + AuditLog Merkle chain + crypto-real `EscrowManager` ABI | ~28h |
| **Jul 8-14 (W2)** | G5 AdapterRegistry refactor + chain-name fuzzy hints + `usd()` helper + 21 peer-dep tightening + base64 cross-runtime helper + secret redaction | ~24h |
| **Jul 15-21 (W3)** | G4 framework wrappers (`/langchain` + `/vercel-ai` + `/crewai` + NEW `/agentkit-migrator` for AgentKit-sunset cohort) | ~18h |
| **Jul 22-28 (W4)** | G2 `publishTo([])` primitive + `n-payment/marketplace` sub-package + 7 registry adapters (Smithery + Coinbase + Circle + Anthropic Skills + Cursor MCP + Kiro + Anthropic Plugin Marketplace) | ~30h |
| **Jul 29 — Aug 4 (W5)** | Lighthouse: cross-list 10 reference tools from our own workspace (xrpl-builder, payment-skill, ows skill, n-payment-quote-tool, etc.) on Day-1 → 7-day soak | ~12h |
| **Aug 5-11 (W6)** | G3 `@n-payment/onramp-coinflow` adapter (Coinflow + Privy + MoonPay multi-provider routing) + reference integration in `hypermove.dev` | ~22h |
| **Aug 12-18 (W7)** | `paid-mcp.phamnim.dev` hosted federator beta — Stripe Connect + analytics dashboard + 50 paid tools cross-listed | ~26h |
| **Aug 19-25 (W8)** | Substack #18 launch post + 8 outbound DMs (Smithery, Coinbase, Circle, Anthropic, Cursor, Kiro, Toku, Anthropic Plugin Marketplace) + Vietnamese tutorial #4 | ~16h |
| **Aug 26 — Sep 1 (W9)** | Public launch + first paid customers + Hosted AP2 (Fast-Follower C) goes live | ~14h |
| **Sep 2-29 (W10-12)** | Iterate Pro pricing + onboard first 25 paid Pro subs + 3 white-label ecosystem partners (Flare hub + XRPL hub + Stellar hub) | ~30h |

**Total Pham hours: ~220 over 90 days = ~17h/week** — additive to existing GOAT bootcamp + Vietnamese DevRel + daily briefings. **Within 60h/week budget.**

## Day-30 / 60 / 90 KPIs

| Metric | Day-30 (Jul 28) | Day-60 (Aug 28) | Day-90 (Sep 27) |
|---|---|---|---|
| Tools cross-listed via `publishTo` | 10 (Pham seed) | 50 | 200 |
| Pro subscribers | 0 | 5 | 25 |
| White-label ecosystem partners | 0 | 1 (Flare or XRPL) | 3 |
| Total weekly npm downloads | 1 500 | 3 000 | 5 000 |
| `paid-mcp.phamnim.dev` MAU | 100 | 1 000 | 5 000 |
| Routed volume via federation rake | $1K | $25K | $200K |
| MRR | $0 | $1 200 | $5 000 |
| Pipeline (weighted) | $50K | $130K | $250K |

## Pre-mortem (5 Tigers — full version in §7)

| # | Failure mode | Likelihood | Impact | Mitigation |
|---|---|:-:|:-:|---|
| **T1** | Coinbase / Circle ships federator first (mirroring v028 PM-2) | Med | Med | Ship in 4 weeks; OSS license + Day-1 reciprocal listing makes federation pre-built before incumbents notice |
| **T2** | AP2 reference impl breaks mid-cycle | Low | High | Pin AP2 v0.2.0 spec exactly; G1 ships as additive sub-package not in main barrel |
| **T3** | Pham calendar overflow across Q3 (HyperMove + APAC + GOAT bootcamp + Vietnamese DevRel + daily briefings) | High | Med | Already-defined plan reduces marginal work to 17h/week; this is additive to bd-team Studio agent-OS that ships Aug |
| **T4** | Onramp Coinflow availability denied to OSS use case | Med | Med | Multi-provider routing from Day-1 — Coinflow + MoonPay + Transak + Coinbase Onramp all wrapped; one adapter pattern; degrades gracefully |
| **T5** | Day-30 conversion <5 tools | Med | High | Pham seeds 10 reference tools from existing workspace on Day-1; lighthouse demand-side flowed from Substack #18 + Hypermove Sprint 1 launch (Aug 1) |

**Weighted risk score: 5.05/15** — within the workspace ship-it threshold (6/15).

## Today's action (Day-1 = Mon Jun 29 evening / Tue Jun 30)

1. **Verify v028 plan status** — read `docs/v028/00-ROADMAP-v028.md` to confirm exactly which W1.D1..D11 and W2.D1..D12 items shipped. Mark each as ✅ done / ⏳ in flight / ❌ not started. (30 min)
2. **Send DM to Coinflow** (`coinflow.cash/contact`) — request OSS partnership terms for the `@n-payment/onramp-coinflow` adapter. (15 min)
3. **Reserve domain** — `paid-mcp.phamnim.dev` subdomain DNS entry + Vercel project skeleton with `app/page.tsx` stub. (30 min)
4. **Draft v0.30 PRD** at `payment/n-payment/docs/v030/00-PRD-v030-master.md` consolidating G1-G5 + this session's primary play. (60 min)
5. **Update bd-team workspace README.md** with this session's row + locked sentence. (15 min)

**Total Mon Jun 29 PM + Tue Jun 30 AM: ~2.5 hours.**

If only one of these gets done today: **#3** (reserve the domain). The first-mover narrative for the federator depends on the URL being claimed and visible.
