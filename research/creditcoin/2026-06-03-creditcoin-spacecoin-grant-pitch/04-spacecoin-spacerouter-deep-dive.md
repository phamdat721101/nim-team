# 04 — Spacecoin / SpaceRouter Deep-Dive (DePIN + $SPACE + Agent Surface)

**Generated:** 2026-06-03
**Sources:** spacecoin.org, spacerouter.org, docs.spacecoin.org, github.com/space-labs (SDK + node), TechCrunch (Oct 2025), CoinMarketCap, Bitrue, Forbes, Pulse2 founder interview, taelimoh.com, prior Substack walkthrough by Pham (May 19 2026)
**Method:** brain-skill ingest + targeted `web_search` + cross-reference `n-payment/src/spacerouter/` + n-payment Substack walkthrough (the most authoritative single source on the on-chain mechanics of $SPACE × SpaceRouter from a builder's perspective)

---

## A. The Spacecoin thesis in 3 lines

1. **There are 2.9 billion people without internet.** That's 36% of humanity.
2. **Centralized telcos and Starlink solve it expensively.** They depend on managed networks, payment infrastructure that doesn't reach the unbanked, and centralized control.
3. **Spacecoin proposes a decentralized LEO-satellite + crypto-native payments alternative.** Tokenized access. Pay with $SPACE. Operators stake. Builders read on-chain telemetry.

It's the most ambitious DePIN in the agent-relevance lane (alongside Helium, Hivemapper, Render, Akash). And **it's already in orbit**.

---

## B. The hardware milestones (this matters for the BD pitch)

| Date | Milestone | Source |
|---|---|---|
| Dec 2024 | **CTC-0 launches** (built by Endurosat) on **SpaceX Bandwagon-2** | TechCrunch Oct 2 2025 |
| Oct 2025 | **CTC-0 beams encrypted blockchain transaction Chile → Portugal** | TechCrunch + X video |
| (status today) | **4 satellites in orbit** | spacerouter.org "Satellite Internet" track |
| Q3-Q4 2026 | **CTC-1 (3 more satellites)** planned, larger spacecraft | TechCrunch + spacecoin.org roadmap |
| 2026 | **"Starmesh" encrypted internet traffic network** | TechCrunch + spacecoin.org |
| 2026 | **User-launched satellites service** | spacecoin.org roadmap |

**Why the hardware milestones matter for an agent-payment SDK pitch:** they prove the parent project is shipping at the *physical* layer, not just the software layer. The grant committee sees one project that already crossed the hardest engineering bar (sending a blockchain tx through a small sat in LEO orbit and out the other side). They will trust the software roadmap more.

---

## C. $SPACE token — the precise economic primitive

| Property | Value |
|---|---|
| **Total supply** | **21,000,000,000 (21B)** — fixed |
| **Decimals** | **18** (vs USDC's 6) — **important footgun for SDK builders** |
| Mainnet contract | **`0x7ab7C6A935Ab2D1437398790C9C0660af62A80b9`** (on Creditcoin chainId 102030) |
| TGE | **Jan 23 2026** |
| Circulating at TGE | 2,150,000,000 (10.25%) |
| Monthly airdrop | 1,050,000,000 (5%) for 4 months Feb-April 2026 |
| Team / investor | 24% with **12-36 month cliffs** |
| Utility (1) | **Bandwidth payments** — agents and end-users pay $SPACE for SpaceRouter + (future) satellite bandwidth |
| Utility (2) | **Operator staking** — node operators stake $SPACE to join the network and earn rewards |
| Utility (3) | **Governance** — token holders vote on protocol parameters |
| Where to acquire | Listed on supported exchanges (per docs.spacecoin.org/usdspace-token/token-overview-and-utility) |

### C1. The "18 decimals" footgun (critical for any SDK builder)

USDC = **6 decimals**. SPACE = **18 decimals**. Hardcoded `parseUnits(amount, 6)` calls anywhere in your stack break silently when SPACE replaces USDC. n-payment SDK already abstracts this: every chain-aware tool (`check_balance`, `generate_qr`, `create_paywall`) auto-derives token decimals from `paymentToken`. **No special-casing leaked into agents.** This is the kind of small-but-correct detail that signals engineering quality to a grant committee.

---

## D. The Spacecoin-on-Creditcoin design (the architecture)

```
                      End user / AI agent
                             │
                             ▼
                  ┌─────────────────────┐
                  │   SpaceRouter SDK   │
                  │  (JS or Python)     │
                  └─────────┬───────────┘
                            │ gateway.spacerouter.org
                            ▼
                  ┌─────────────────────┐
                  │  SpaceRouter        │
                  │  Gateway (port 443) │
                  │  + Mgmt API (8081)  │
                  └─────────┬───────────┘
                            │ EIP-712 signed receipt
                            │ "Leg 1 = Consumer→Gateway"
                            ▼
                  ┌─────────────────────┐
                  │  TokenPaymentEscrow │
                  │  0xC130F5D7...     │
                  │  (Creditcoin L1)    │
                  │  5-day timelock     │
                  └─────────┬───────────┘
                            │ Provider claim
                            │ "Leg 2 = Gateway→Provider"
                            ▼
                  ┌─────────────────────┐
                  │  Provider node      │
                  │  (home computer)    │
                  │  staked $SPACE      │
                  └─────────┬───────────┘
                            │ Residential IP
                            ▼
                          Target API
```

### D1. Two-leg payment, single-token settlement

- **Leg 1: Consumer → Gateway.** Consumer signs an EIP-712 typed-data receipt for `(consumer, gateway, requestUuid, bytesServed, priceWei, expiresAt)`. Buffered in the SDK. Pushed to mgmt API via `/leg1/sync` on threshold or interval.
- **Leg 2: Gateway → Provider.** Gateway claims earned $SPACE from the on-chain escrow on the provider's behalf. The SDK never touches Leg 2 — the provider is paid by the gateway.

This is the **"two-leg" UX** the n-payment Substack post explains. From the agent's POV: deposit $SPACE → make calls → withdraw any unused balance (5-day timelock).

### D2. Why the 5-day timelock matters

It is **not arbitrary**. It serves as a settlement window: provider receipts have time to finalize before the consumer pulls escrow. **Consumer can't accidentally drain escrow before bills clear.** A grant committee sees this and reads "thoughtful product design".

### D3. The $SPACE economy — a thought experiment

Assume:
- 1,000 active agents using SpaceRouter (very rough)
- Average 1GB/month per agent (web-scraping use case)
- $5/GB equivalent in $SPACE

That's $5K MRR flowing through the escrow. n-payment Gateway 0.5% volume fee = $25/mo from this slice — small, but **the unit economics work and they grow**. With Halliday-equivalent agent activity (~10K agents × 5GB/mo × $5/GB = $250K MRR through escrow), the volume fee is $1.25K/mo and the gateway is the discoverability layer.

**Key insight:** the volume fee scales with the SpaceRouter ecosystem. n-payment is **bullish on $SPACE** in the most direct way — the SDK's revenue is a function of $SPACE economic throughput.

---

## E. SpaceRouter — the three product paths

Per spacerouter.org, there are **3 user paths into the same network**:

### E1. Path 01 — Bandwidth (LIVE)

**For:** node operators (anyone with home internet).

**How:**
- **Stake at least 1 $SPACE**
- Run the desktop app on a home machine
- Contribute bandwidth
- Earn rewards proportional to bytes served

**Both stake AND active node required.** Neither alone qualifies.

**n-payment angle (operator):** the SDK could ship a **provider onboarding flow** — a paid MCP that walks an operator through staking, app install, and verification. Charging $5 in $SPACE for the onboarding service is a clean lighthouse use case (see §05).

### E2. Path 02 — Agents (LIVE)

**For:** developers, businesses, and AI agents that get blocked from datacenter IPs.

**How:**
- API key
- Single proxy URL
- Python or JavaScript SDK
- Geo-targeting by country (ISO-3166)
- 4 IP types: residential / mobile / business / hosting

**This is the path n-payment integrates today.** `SpaceRouterClient.fetch(url, init?, {region, ipType})` is the one-line surface; everything underneath (escrow, EIP-712, scheduler, fallback) is hidden.

### E3. Path 03 — Privacy (Open Testing)

**For:** anyone who wants to browse privately.

**Mechanics:**
- 3-hop onion-routing
- On-chain node verification (chain-verified, not a volunteer directory)
- QUIC transport
- Drop-in SOCKS5 for any app
- Desktop app + browser extension

**n-payment angle:** Path 03 is not the agent surface — but a *future* paid-call use case is **"agent calls API that requires privacy"** (e.g. competitive intelligence, geo-restricted research). Pricing is per-call in $SPACE; the same `SpaceRouterClient` surface should generalize. Long-tail roadmap, not Day 1.

---

## F. Run-a-node mechanics (for the operator flywheel)

Per spacerouter.org:

| Requirement | Detail |
|---|---|
| Minimum stake | **1 $SPACE** |
| Minimum hardware | Home machine + desktop app |
| Active contribution | Required (stake-only doesn't earn) |
| Earnings | Proportional to bandwidth relayed |
| Slashing / penalties | (Per docs; not yet detailed in public summaries) |

**Implication for n-payment Gateway:** if we power the **provider onboarding** (Path 01) and the **consumer integration** (Path 02), we touch both sides of the flywheel. A provider-onboarding flow paid in $SPACE creates a tiny but real revenue stream while priming new providers — they get $SPACE-paid onboarding help, then earn $SPACE serving traffic. **Two-sided distribution.**

---

## G. Spacecoin's own "AI skill" surface (the docs hint)

Per docs.spacecoin.org:

> *"Today, the most immediate way to interact with the Spacecoin ecosystem is through SpaceRouter, a product designed to give developers and partners programmable access to connectivity infrastructure."*

And from the prior n-payment Substack walkthrough:

> *"SpaceCoin already maintains a `skills/space-router/` AI skill directory."*

**Implication:** there is a canonical place to publish a community skill that the SpaceCoin org maintains. n-payment-skill should be co-published into that directory, with an upstream PR signed by Pham. **Two-sided distribution + ecosystem placement.**

---

## H. SpaceRouter Proxy (the commercial product the SDK targets)

### H1. Endpoints (verbatim from `n-payment/src/spacerouter/gateway.ts`)

```
GET  /auth/challenge?consumer=0x...
     → { challenge, gateway, requestUuid, expiresAt, priceWeiPerGB, bytesEstimate }

POST /leg1/submit
     → { accepted: boolean }

POST /leg1/sync
     → { accepted: string[], rejected: string[], pending_count: number }
```

### H2. Error semantics (from `gateway.ts` errorCodeFor)

| HTTP | Meaning | n-payment error code |
|---|---|---|
| 402 | Escrow empty | `SR_ESCROW_EMPTY` |
| 407 | Auth failed | `SR_AUTH_FAILED` |
| 429 | Rate limited | `SR_RATE_LIMITED` |
| 503 | No providers matching region/ipType | `SR_NO_PROVIDERS` |
| 502 / 504 | Provider unreachable | `SR_PROVIDER_UNREACHABLE` |

The SDK ships **named error codes** for every gateway failure mode. This level of operational detail is the credibility artifact for engineering-led BD conversations.

### H3. EIP-712 receipt typing

```
domain: { name: 'SpaceRouter', version: '1', chainId, verifyingContract: escrowContract }
type:   { Receipt: [
            { name: 'consumer',     type: 'address' },
            { name: 'gateway',      type: 'address' },
            { name: 'requestUuid',  type: 'bytes16' },
            { name: 'bytesServed',  type: 'uint256' },
            { name: 'priceWei',     type: 'uint256' },
            { name: 'expiresAt',    type: 'uint256' },
        ] }
```

**On-the-CONNECT footgun:** the receipt headers must land on the proxy CONNECT method, NOT the inner request inside the TLS tunnel. The wrapped `@spacenetwork/spacerouter` SDK handles this — but a builder writing it from scratch would get it wrong on first attempt. n-payment abstracts this completely.

### H4. The smart-fallback heuristic (n-payment-only)

`SpaceRouterAdapter.shouldFallback(response)` returns `true` when:

- Status is **403** AND `cf-ray` header present (Cloudflare bot block)
- Status is **429** AND `cf-ray` header present (Cloudflare rate-limit)
- Status is **503** AND `cf-ray` header present
- Status is **451** (legal blocking — geo-route may help)

**This is unique to n-payment.** No other SDK we've audited automatically detects "you got Cloudflare-blocked, retry through residential proxy". The agent literally doesn't know it should try a different path; the SDK knows for it.

---

## I. Open SDK + node code — what's public

| Repo | URL | Notes |
|---|---|---|
| `space-labs/space-router-sdk` | https://github.com/space-labs/space-router-sdk | The JS SDK n-payment wraps lazily |
| `space-labs/space-router-node` | https://github.com/space-labs/space-router-node | Provider node code — open source |
| `phamdat721101/payment-skill` | https://github.com/phamdat721101/payment-skill | Pham's wrapper skill that consumes both n-payment and the SpaceRouter SDK |
| `phamdat721101/n-payment` | https://github.com/phamdat721101/n-payment | The SDK itself, MIT-licensed |

---

## J. Tokenomics → SDK volume hypothesis

This is the **inverse-thesis** for the grant pitch. The grant committee likely cares about Spacecoin token economics flowing through more dApps. n-payment's SDK volume is a leading indicator of $SPACE utility demand.

**Modeled assumptions (illustrative, not predictions):**

- 30 days post-grant: 5 paid MCPs published × 100 calls/day each × $0.05 in $SPACE = **$0.025 / day per MCP × 5 = $1.25 / day in SPACE volume = ~$37.50 / month**
- 60 days post-grant: 10 paid MCPs × 1K calls/day × $0.05 = **$15 / day = $450 / month**
- 90 days post-grant: 15 paid MCPs × 5K calls/day × $0.05 = **$3.75K / day = $112.5K / month** in $SPACE volume routed through the n-payment SDK

These numbers are aggressive but **measurable**. The grant deliverable should include a **public dashboard** showing $SPACE volume routed through n-payment v0.20+ — that's a credibility multiplier for any future re-up conversation.

---

## K. Where SpaceRouter is weak (the honest assessment)

A grant pitch that overstates the partner's product loses trust. Be candid:

1. **Provider count is small.** spacerouter.org references 3+ residential nodes. Coverage is thin. Pitch must address this — "we help SpaceRouter recruit providers via the onboarding paid MCP".
2. **Gateway is centralized today.** A single `gateway.spacerouter.org` URL. Decentralization roadmap exists but is future. n-payment's role is to be ready when multi-gateway lands.
3. **Onion network is in open testing only.** Privacy use case is real but not commercial today. Don't anchor pitch on Onion path.
4. **$SPACE volatility risk.** Pricing in $SPACE makes provider economics shaky if token whipsaws. n-payment can ship a **price-quote-in-USDC, settle-in-SPACE** UX layer to dampen this. Long-tail.
5. **Documentation depth.** docs.spacecoin.org is decent but thin in places. n-payment's published Substack walkthrough literally fills a documentation gap.

These weaknesses are **opportunities** for n-payment to add value, not arguments against the partnership.

---

## L. The Spacecoin × Creditcoin design implications for the grant pitch

| Design choice | What it tells the grant committee |
|---|---|
| Spacecoin uses Creditcoin USC for cross-chain payments without bridging | The Tae stack design treats USC as the strategic moat. Anyone who builds *with USC* compounds that moat. |
| $SPACE settles on Creditcoin (chainId 102030) | A grant for an SDK that drives $SPACE volume IS a grant for Creditcoin volume. |
| Buy Now Pay Later via Credal for internet fees | The "agent BNPL" composability story is real — agents can defer bandwidth bills. Future product. |
| On-Chain Credit for unbanked users | Credit-history infrastructure compounds with agent identity (ERC-8004 + USC reputation). Long-tail, but on-thesis. |

**Best lines for the CEIP application (pulled from spacecoin.org & creditcoin.org):**

- *"Spacecoin's internet infrastructure would run on the Creditcoin blockchain, which would let customers pay internet fees and conduct other financial transactions."* (TechCrunch quote of Tae)
- *"With Creditcoin's built-in Universal Smart Contract layer, it enables Spacecoin users to pay their internet fees with on-chain assets across multiple networks, without the need for bridging."* (spacecoin.org)
- *"Bridges break. Build without them."* (creditcoin.org tagline)

---

## M. Five mini-product opportunities the SpaceRouter surface enables

These feed into §05 (integration thesis) and §06 (90-day plan) directly.

1. **Provider Onboarding MCP** — paid call: `onboard_provider`, $5 in $SPACE, walks operator through stake + install + verify.
2. **Geo-Routed Web Search MCP** — paid call: `search(query, region)`, $0.05 / call, routes through SpaceRouter + caches results.
3. **Cloudflare-Block Bypass MCP** — paid call: `fetch_with_fallback(url)`, $0.10 / call, auto-routes via SpaceRouter when datacenter blocked.
4. **Agent Geo-Verification MCP** — paid call: `verify_location(agent_id)`, $0.50 / call, uses SpaceRouter Provider geo-IP signals + (long-tail) Tae's Proof of Location patent.
5. **Spacecoin Satellite Telemetry MCP** — paid call: `query_satellite(satId, field)`, $0.20 / call, returns last-seen position / health for CTC-0/1/2/3.

All five compose with n-payment's `createPaidMcpServer({...})`. None require building from scratch.

---

## Cross-references

- Spacecoin docs: https://docs.spacecoin.org
- SpaceRouter docs: https://docs.spacecoin.org/spacerouter-proxy/overview
- $SPACE token spec: https://docs.spacecoin.org/usdspace-token/token-overview-and-utility
- Pay-with-SPACE v1.5: https://docs.spacecoin.org/spacerouter-proxy/service-user-guide/pay-with-space-v1.5
- SDK reference: https://docs.spacecoin.org/spacerouter-proxy/reference
- Pham's Substack walkthrough: https://phamnim.substack.com/p/pay-per-call-ai-agents-on-spacecoin
- Founder interview: https://pulse2.com/spacecoin-profile-tae-oh-interview/
- Press: https://techcrunch.com/2025/10/02/spacecoin-beams-blockchain-transaction-through-space-in-bid-for-decentralized-internet/
- Run-a-node: https://spacerouter.org (Bandwidth section)
