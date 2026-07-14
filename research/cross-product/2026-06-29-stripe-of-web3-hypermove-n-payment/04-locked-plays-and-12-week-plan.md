# 04 — Locked Plays + 12-Week Sprint Plan

> Top 3 anchors (A1 Connect + A2 Agent Operator OS + A3 Compliant Authorization-as-a-Service) executed across 12 weeks Oct 1 – Dec 21 2026. Pham hours ~180-200h total at ~16h/week (within 60h/week cap). 12-month combined ARR target $1.5-3M.

## 1. Sprint summary

| Anchor | Window | Weeks | Pham hours | Day-90 floor MRR |
|---|---|---|---|---|
| **A1** — n-payment Connect (Marketplace Federator) | Oct 1 – Oct 28 | W1-W4 | ~50h | $5K MRR |
| **A2** — Agent Operator OS (Atlas + Issuing + Treasury bundle) | Oct 29 – Dec 2 | W5-W9 | ~80h | $2K MRR |
| **A3** — Compliant Authorization-as-a-Service (Identity + Radar bundle) | Dec 3 – Dec 21 | W10-W12 | ~60h | $1K MRR |
| **Total** | Oct 1 – Dec 21 | 12 weeks | **~190h** | **$8K MRR Day-90 floor** |

**12-month ARR projection**:
- Day-90 floor: $8K MRR × 12 = **$96K ARR run-rate** (low end)
- Day-180 stretch: $43K MRR × 12 = **$516K ARR run-rate**
- Day-365 target: **$1.5-3M ARR**

## 2. Anchor A1 — `n-payment Connect` (Oct 1 – Oct 28, ~50h)

### What ships

The Marketplace Federator from Jun 29 PRIMARY play, productized to Stripe-Connect-grade DX:

```typescript
// New top-level n-payment API
import { paidTool } from "@n-payment/sdk";

const tool = paidTool({
  name: "translate-en-vi",
  price: { amount: "0.05", currency: "USDC", chain: "base-sepolia" },
  endpoint: "https://my-agent.example.com/translate",
  // ...standard paidTool config
});

// NEW: publishTo() method — cross-list to 10+ marketplaces
await tool.publishTo([
  "smithery",
  "coinbase-app-store",
  "circle-marketplace",
  "anthropic-skills",
  "cursor-mcp",
  "kiro",
  "anthropic-plugin-marketplace",
  "agentcash",
  "blockrun",
  "toku",
  "paid-mcp.phamnim.dev"  // our own catalog
]);
```

### Hosted layer: `paid-mcp.phamnim.dev`

- **Free tier**: List up to 3 tools; basic stats
- **Pro tier $19/mo**: Unlimited cross-listings + advanced stats + priority support
- **Enterprise white-label $499/mo**: Custom domain + branded landing + dedicated infra
- **Federator rake**: 0.5% on routed volume

### Implementation tasks (50h breakdown)

| Week | Days | Tasks | Hours |
|---|---|---|---|
| **W1 Oct 1-7** | Mon-Fri | Build `paidTool().publishTo([])` core in n-payment v0.30; 10 marketplace adapters | 15h |
| **W2 Oct 8-14** | Mon-Fri | Hosted `paid-mcp.phamnim.dev` Next.js app + dashboard + Pro tier billing via Stripe | 15h |
| **W3 Oct 15-21** | Mon-Fri | White-label v1: subdomain + custom branding + per-tier feature gates | 12h |
| **W4 Oct 22-28** | Mon-Fri | Substack #22 launch + 8 outbound DMs (10 marketplaces) + Vietnamese tutorial Week-22 | 8h |

### Day-30 KPI (Oct 28)
- ≥50 cross-listings posted
- ≥5 Pro subs ($95 MRR)
- ≥0 white-label partners (Day-30 too early for first WL close)
- ≥$2K routed volume
- ≥1 marketplace partnership confirmed (Smithery / Anthropic Skills / Coinbase App Store)

## 3. Anchor A2 — `Agent Operator OS` (Oct 29 – Dec 2, ~80h)

### What ships

5-minute wizard at `hypermove.dev/start`:

```
Step 1 (1 min): Choose operator name + agent type
  → Validates name available, generates operator slug

Step 2 (1 min): Incorporate
  → Wyoming LLC ($50 state fee) via Stripe Atlas API OR Doola partnership
  → Returns EIN + bank routing within 4-24 hours

Step 3 (30 sec): Open USDC vault
  → Generates CAIP-2 OWS wallet across Arbitrum + Base + Optimism + Stellar
  → Treasury auto-funded with $5 USDC seed faucet (testnet) or via Coinflow ($10 minimum)

Step 4 (1 min): Issue Agent Virtual Card
  → Bridge × Visa partnership (or Privy fallback)
  → Card spends from OWS vault; auto-converts USDC → USD at point of sale

Step 5 (30 sec): Register ERC-8004 KYA identity
  → Deploys agent identity on Celo + Arbitrum + Base
  → Links to operator LLC EIN

Step 6 (30 sec): Open hypermove.dev/operator/[name] storefront
  → Auto-generated landing page with agent catalog
  → x402 paid endpoints + publishTo([]) federator pre-wired
```

**Pricing tiers**:
- **Free**: Self-serve wizard; LLC fee passthrough; no support
- **Pro $99/mo**: Concierge incorporation review + multi-jurisdiction tax help + premium support + first $500 in Visa card transactions free
- **Enterprise $499/mo**: Custom legal structure + SOC 2 audit support + dedicated AM

### Partnerships required

| Partner | What we need from them | Status |
|---|---|---|
| **Stripe Atlas** | API access for LLC incorporation | DM target (Day-1) |
| **Doola** (Stripe Atlas alternative) | Backup LLC incorporation | DM target if Atlas declines |
| **Bridge × Visa** | Card issuing for agent operators | DM target (Day-1) — critical |
| **Coinflow** | Fiat onramp integration (already done in OpenX PRD-K K1) | Existing relationship |
| **OWS (Pham's own)** | v0.27 multichain vault | Internal — Sep 22-28 sprint |
| **Mercury** | Bank account for non-US operators | DM target if Atlas can't reach |

### Implementation tasks (80h breakdown)

| Week | Days | Tasks | Hours |
|---|---|---|---|
| **W5 Oct 29-Nov 4** | Mon-Fri | Partnership setup (Stripe Atlas + Bridge × Visa + Coinflow + Doola backup); legal counsel review of operator agreement | 20h |
| **W6 Nov 5-11** | Mon-Fri | Backend wizard service: LLC incorporation API integration, OWS vault provisioning, Card issuance flow | 18h |
| **W7 Nov 12-18** | Mon-Fri | Frontend wizard UI (6 steps, mobile-responsive) at hypermove.dev/start | 16h |
| **W8 Nov 19-25** | Mon-Fri | Operator storefront generator: hypermove.dev/operator/[name] auto-generated landing page | 14h |
| **W9 Nov 26-Dec 2** | Mon-Fri | Thanksgiving week — polish + lighthouse operator (Pham personally sets up his own operator); Substack #23 + 8 DMs | 12h |

### Day-60 KPI (Dec 2)
- ≥10 operators onboarded (5 with paid Pro tier)
- ≥3 Bridge × Visa cards issued
- ≥1 enterprise lead in discovery
- ≥$500 in card transactions
- ≥5 operator storefronts live on hypermove.dev

## 4. Anchor A3 — `Compliant Authorization-as-a-Service` (Dec 3 – Dec 21, ~60h)

### What ships

Hosted API at `verify.hypermove.dev`:

```typescript
// Public API
const result = await fetch("https://verify.hypermove.dev/v1/verify-agent", {
  method: "POST",
  headers: {
    "Authorization": "Bearer <api_key>",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    agentId: "0x1234...",
    requestedAction: "execute-paid-tool",
    requestedValue: { amount: "5.00", currency: "USDC" },
    requestedJurisdictions: ["US-CA", "EU-DE"]
  })
});

const verdict = await result.json();
// {
//   "compliant": true,
//   "trustScore": 87,
//   "complianceProof": "0xab12...",  // cryptographic proof bundle
//   "jurisdictions": {
//     "US-CA": { ok: true, reason: "ERC-8004 KYA registered + AP2 verified" },
//     "EU-DE": { ok: true, reason: "MiCA-compliant via Stellar Anchor SEP-24" }
//   },
//   "agentMetadata": {
//     "kyaRegisteredChains": ["celo", "arbitrum", "base"],
//     "phalaAttested": true,
//     "openxRegistered": true,
//     "lastReputationUpdate": "2026-06-29T18:00:00Z"
//   },
//   "anomalyFlags": []
// }
```

**Pricing**:
- **Free tier**: 100 verify/mo
- **Per-verify**: $0.001 (first 100K free with Pro sub)
- **Per-issuance** (issue AP2 VerifiableIntent): $0.005
- **Monthly audit export**: $199/mo (one-click ZIP with all verify events + cryptographic proofs)
- **Enterprise SOC 2 bundle**: $1999/mo (audit export + SLA + dedicated AM + compliance review)

### What the API actually does

1. **Read ERC-8004 KYA registry** for agent (across Celo + Arbitrum + Base)
2. **Verify AP2 VerifiableIntent signature** (real cryptographic verification — fixes Jun 29 G1 gap)
3. **Check Phala TEE attestation** (was agent inference run in approved enclave?)
4. **Run agent-traffic fraud ML** (analyze recent paid-MCP calls for anomalies — sudden volume spikes, geographic mismatches, prompt-injection patterns)
5. **Apply jurisdiction policy** (MiCA / US sanctions / EU AI Act compliance)
6. **Emit verification event** to audit log (signed, timestamped, queryable for monthly export)

### Implementation tasks (60h breakdown)

| Week | Days | Tasks | Hours |
|---|---|---|---|
| **W10 Dec 3-9** | Mon-Fri | Backend: ERC-8004 KYA reader; real AP2 signature verification (fixes G1); Phala TEE attestation reader; jurisdiction policy engine | 22h |
| **W11 Dec 10-16** | Mon-Fri | Agent-traffic fraud-detection ML: simple anomaly detector over paid-MCP call logs (volume + geography + prompt patterns); audit log infrastructure | 20h |
| **W12 Dec 17-21** | Mon-Fri | Pricing tier + Stripe Connect billing; Substack #24 launch; 8 enterprise DMs (3 named EU clinics + 5 financial services + Pham's existing healthcare cohort from Jun 25 v3 plan); audit-export PDF generation | 18h |

### Day-90 KPI (Dec 21)
- ≥3 enterprise audit subscriptions ($597 MRR)
- ≥100K verify calls/mo ($100 MRR variable)
- ≥1 SOC 2 pilot in discovery (EU regulated industry)
- ≥1 enterprise sponsor commitment (Anthropic / Cloudflare / IBM)
- Compliance docs pack v1 published (white paper + API ref + sample audit export)

## 5. Resource budget across 12 weeks

### Pham hours

| Week | A1 hours | A2 hours | A3 hours | Total |
|---|---|---|---|---|
| W1 (Oct 1-7) | 15h | – | – | 15h |
| W2 (Oct 8-14) | 15h | – | – | 15h |
| W3 (Oct 15-21) | 12h | – | – | 12h |
| W4 (Oct 22-28) | 8h | – | – | 8h |
| W5 (Oct 29-Nov 4) | – | 20h | – | 20h |
| W6 (Nov 5-11) | – | 18h | – | 18h |
| W7 (Nov 12-18) | – | 16h | – | 16h |
| W8 (Nov 19-25) | – | 14h | – | 14h |
| W9 (Nov 26-Dec 2) | – | 12h | – | 12h |
| W10 (Dec 3-9) | – | – | 22h | 22h |
| W11 (Dec 10-16) | – | – | 20h | 20h |
| W12 (Dec 17-21) | – | – | 18h | 18h |
| **Total** | **50h** | **80h** | **60h** | **190h** |

**Avg ~16h/week.** Within 60h/week cap (allows 44h/week for other workspace projects: Kinetic ongoing + OpenX PRD-K maintenance + XRPL hub work + Substack/Vietnamese cadence + family life).

### External costs

| Item | Cost |
|---|---|
| LLC incorporation costs (subsidized for first 10 operators) | $500 (10 × $50 Wyoming filing fee) |
| Bridge × Visa partnership fees | $0 (revenue share model) |
| Stripe Atlas API access | $0-200/mo |
| AWS / Vercel hosting scale-up for paid-mcp.phamnim.dev + verify.hypermove.dev | $50-200/mo |
| Legal counsel for operator agreement review | $2-5K (one-time) |
| Audit export PDF generation infrastructure | $0 (Pham-built) |
| 12-week external cost total | **~$3-8K** |

**Self-fundable** from existing workspace cash flow or earned revenue from anchor A1.

## 6. Day-90 cumulative metrics target (Dec 21)

| Metric | Target |
|---|---|
| Active operators (A2) | 25 (5 paid Pro tier) |
| Cross-listings (A1) | 200 |
| Verify calls/month (A3) | 100K |
| MRR (across all 3 streams) | **$8K (floor) / $20K (stretch)** |
| Routed volume | $50K-200K |
| Bridge × Visa cards issued | 10-25 |
| Enterprise discovery conversations | 3-5 |
| Partner DMs sent | 30 (10 marketplaces + 10 enterprise + 10 founder friends) |
| Substack posts published | 4 (#21, #22, #23, #24) |
| Vietnamese tutorials | 4 (Week-21 through Week-24) |
| GitHub stars (n-payment + hypermove) | 500-1000 |
| Weekly npm downloads (n-payment) | 2-5K |

## 7. Stripe Bridge partnership strategy (the critical play)

**Position**: HyperMove + n-payment is the **agent-native + multi-marketplace OSS layer that Stripe Bridge cannot ship from inside Stripe.**

**Pitch framework**:
- Bridge: human merchants accepting stablecoins
- HyperMove + n-payment: AI agents acting as buyers across multi-marketplaces
- We can integrate Bridge × Visa cards into Agent Operator OS (A2)
- We can integrate Bridge stablecoin issuance into the OWS multichain vault
- We become the **canonical agent-side complement to Bridge** — every Bridge agent-side use case routes through us

**Outreach plan**:
1. **Day-1 (Tue Jun 30)**: Cold X reply to Patrick Collison's Stripe Sessions 2026 keynote tweet quoting our chain coverage advantage
2. **Day-7**: Cold DM to Bridge team via bridge.xyz/contact with concrete partnership proposal (Agent Operator OS + Bridge × Visa cards integration)
3. **Day-14**: Warm intro request to Stripe DevRel via Coinflow team (existing relationship via PRD-K K1)
4. **Day-30**: First Substack #22 publish with anchor A1 → email to Bridge team with traction data
5. **Day-60**: First Bridge × Visa card issued via Agent Operator OS → case study
6. **Day-90**: Formal partnership conversation with Stripe Bridge BD team
7. **Year-2**: Co-marketing announcement + featured at Stripe Sessions 2027

**If Stripe Bridge declines partnership**: Use Privy + Coinflow as Visa card fallback. Continue building. The partnership accelerates Day-180-365 path but isn't load-bearing for Day-90.

## 8. Cross-product synergies inside the workspace

| Synergy | How it shows up |
|---|---|
| **PRD-K K1 (OpenX, shipped today)** | Coinflow integration code reused in A2 Step 3 (fiat ramp); Privy embedded wallet reused in A2 Step 4 (Visa card fallback) |
| **n-payment v0.30 (Jul 1 – Sep 21)** | A1 builds DIRECTLY on v0.30 `paidTool({}).publishTo([])` primitive that ships in v0.30; v0.30 is the prerequisite for A1 |
| **OpenX-S Stellar-Native (Jul 1 – Sep 21)** | A2 Step 3 USDC vault can route through Stellar Anchor for EU operators (MiCA-compliant) |
| **OpenX × Stellar ZK (Jul 1 – Sep 21)** | A3 Authorization API uses Stellar Privacy Pool for jurisdiction-aware compliance proofs |
| **OWS v0.27 (Sep 22-28)** | A2 Step 3 USDC vault uses OWS CAIP-2-native wallet; A2 ships ON TOP of OWS v0.27 |
| **HyperMove Sprint 4 (Jul 29 – Aug 5)** | hypermove.dev landing/docs/portal is the brand surface for A1+A2+A3 |
| **Kinetic Somnia × LiFi** | Independent product; doesn't directly intersect with this Q4 sprint |
| **bd-team Studio agent-OS** | Workspace agents (lead-DM-replier + grant-drafter + Substack-drafter) execute the outreach + Substack posts for A1+A2+A3 |

## 9. Ship gates + rollback policy

### Ship gate 1 — End of W4 (Oct 28)

Must pass ≥4 of 6 criteria:
1. `paidTool().publishTo([])` shipped in n-payment v0.30+ npm
2. `paid-mcp.phamnim.dev` live + 50 cross-listings posted
3. ≥5 Pro subscriptions ($95 MRR)
4. ≥1 marketplace partnership confirmed
5. Substack #22 published + 8 outbound DMs sent
6. n-payment v0.30 main + Substack reach + Vietnamese tutorial Week-22 done

**If <4 pass**: freeze A2 launch; spend W5-W6 on A1 stabilization; A2 starts W7 with -2 week delay.

### Ship gate 2 — End of W9 (Dec 2)

Must pass ≥5 of 7 criteria:
1. Agent Operator OS wizard live at hypermove.dev/start
2. ≥10 operators onboarded
3. ≥3 Bridge × Visa cards issued
4. ≥1 partner confirmed (Bridge, Atlas, Doola, or Coinflow)
5. ≥$500 in card transactions cumulative
6. ≥5 operator storefronts live
7. Substack #23 + 8 enterprise DMs sent

**If <5 pass**: A3 ships in v1 minimum-viable form (verify + audit export only; defer fraud-ML + jurisdiction policy to Q1 2027).

### Ship gate 3 — End of W12 (Dec 21)

Must pass ≥6 of 8 criteria:
1. Compliant Authorization API live at verify.hypermove.dev
2. ≥3 enterprise audit subscriptions ($597 MRR)
3. ≥100K verify calls/mo cumulative
4. ≥1 SOC 2 pilot in discovery
5. Audit export PDF generation working
6. Substack #24 + 8 enterprise DMs sent
7. Vietnamese tutorials Week-23 + Week-24 published
8. Cumulative MRR across A1+A2+A3 ≥$8K

**If <6 pass**: 12-week sprint extends 2 more weeks (Dec 22 – Jan 5) to close gaps; Year-1 ARR target slips from $1.5-3M to $1-2M; remain on track.

## 10. Forward links

- The Stripe deep dive justifying these anchors: [`02-stripe-deep-dive.md`](./02-stripe-deep-dive.md)
- The 30-row gap matrix + 12 candidate plays Gstack-scored: [`03-gap-and-brainstorm.md`](./03-gap-and-brainstorm.md)
- Aggregate Gstack + pre-mortem: [`05-gstack-and-pre-mortem.md`](./05-gstack-and-pre-mortem.md)
