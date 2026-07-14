# 04 — n-payment × NEAR upgrade: Intents as rail #6 + IronClaw paid-MCP runtime

> **Owner:** Pham · **Priority:** P0 (revenue line for n-payment grant ask) · **Build days:** 6
> **Frames driven:** 1 (cash flow), 6 (reflexive loop), 11 (composability)
> **Builds on:** prior n-payment sessions (2026-05-27 SDK + 7-week hackathons; 2026-06-01 sdk-v019 deep dive; 2026-06-02 mcp-base competitive intel; 2026-06-04 v021-stellar-mgusd PRDs)
> **Codebase:** `/Users/phamdat/payment/n-payment/`

## 1. Problem

n-payment v0.21 (June 2026) ships 5 payment rails: x402, mpp, sui-usdc, Stellar SEP-24, GOAT BTC lending. None of them route value back to a deflationary L1 token by protocol design. Every other rail benefits the chain operator (Coinbase / Mysten / Stellar / GOAT) but none are *aligned with the n-payment SDK's adoption*. Adding NEAR Intents as rail #6 makes n-payment **the only multi-rail SDK where one rail is engineered to enrich token holders on every transaction**.

## 2. Goal

Ship `@n-payment/near-rail` as rail #6:
- NEAR Intents-native for cross-chain agent payments (35+ chains in one call)
- Confidential Intents mode for privacy-preserving agent payments
- IronClaw-hosted paid MCP runtime so paid-MCP operators get TEE-sandboxed credential isolation
- ERC-8004 KYA layer compatible (existing n-payment identity)
- Reuses existing PayRouter dispatcher pattern (no new abstraction)

## 3. What we do NOT build

- A NEAR-native fork of n-payment (still TS SDK; NEAR is just one rail backend)
- Custom NEAR account creation (use NEAR FastAuth for chain-abstracted UX)
- Modified Intents protocol (use upstream Intents API only)
- Modified IronClaw (deploy our paid-MCP runtime *inside* IronClaw, don't fork)

## 4. Architecture (rail-additive, no breaking changes)

```
                           ┌──────────────────┐
                           │  PayRouter       │
                           │  (dispatcher)    │
                           └────────┬─────────┘
                                    │
      ┌──────────┬──────────┬───────┼───────────┬─────────┬───────┐
      ▼          ▼          ▼       ▼           ▼         ▼       ▼
┌─────────┐┌─────────┐┌─────────┐┌─────────┐┌─────────┐┌────────┐┌──────────┐
│  x402   ││   mpp   ││sui-usdc ││ Stellar ││  GOAT   ││ NEAR ★ ││ FHE-pay  │
│ Base    ││ Coinbase││ Sui     ││ SEP-24  ││ BTC     ││ Intents││ (private)│
│ Sepolia ││  EVM    ││ USDC    ││ MGUSD   ││ lending ││ 35+ chs││ overlay  │
└─────────┘└─────────┘└─────────┘└─────────┘└─────────┘└────────┘└──────────┘
                                                          NEW
```

Rails 1–5 untouched. Rail #6 added behind a `--rail near-intents` flag in CLI + adapter constructor option in SDK.

## 5. Lighthouse use cases — top 5

### 5.1 Use case A — Paid agent calls, settled cross-chain via Intents

Agent in Buenos Aires pays an MCP service in Singapore. Today: requires both to hold matching stablecoin on matching chain. With NEAR Intents: agent expresses intent ("I want to pay 0.05 USDC for this MCP call from my Solana balance"), solver competes, NEAR settles, MCP operator receives USDC on whichever chain they prefer. **One call, zero bridge UX.**

### 5.2 Use case B — Confidential agent payments

Buyer's agent doesn't want to leak which seller's MCP it called (competitive intel concern). Confidential Intents hides the route. Premium pricing tier. n-payment rail #6 makes this one-line: `payRouter.pay({ rail: 'near-intents', confidential: true })`.

### 5.3 Use case C — IronClaw-hosted paid MCP runtime

The `@n-payment/monetize-service` skill (existing — see SKILL list) lets devs deploy a paid API that other agents pay to use via x402. Today this runs in vanilla containers. **With NEAR**: deploy *inside* IronClaw on NEAR AI Cloud. Credentials never leave TEE. Even if the operator is compromised, paid-API secrets stay safe. **Perfect for high-value paid MCPs (e.g. financial data providers, exclusive research APIs).**

### 5.4 Use case D — Universal off-ramp via Intents

n-payment v0.21 already adds Stellar Anchor SEP-24 off-ramp. NEAR Intents adds a *better* off-ramp: any EVM/Solana/Cosmos payment → Intents → output USDC on Stellar → SEP-24 → fiat. **One rail, all chains in, all chains out.**

### 5.5 Use case E — Agent-to-Agent commerce via NEAR commercial intent

Sal Telo's quote: *"I want to deliver steel to this factory for this build."* Real-world commercial intent. n-payment SDK becomes the rail through which an agent representing a factory pays an agent representing a steel supplier. NEAR Intents settles. Confidential Intents preserves negotiated terms.

This is the largest TAM. n-payment becomes **the SDK that turns NEAR Intents from "crypto-to-crypto swaps" into "real-economy intent settlement"** — exactly Arthur Hayes's framing.

## 6. SDK additions (`packages/sdk/src/`)

```ts
// New rail adapter
import { NearIntentsAdapter } from '@n-payment/near-rail'

const router = createPayRouter({
  rails: [
    'x402', 'mpp', 'sui-usdc', 'stellar-sep24', 'goat',
    new NearIntentsAdapter({
      network: 'mainnet',          // or 'testnet'
      account: 'pham.near',
      privateKey: process.env.NEAR_PRIVATE_KEY!,
      defaultMode: 'public',       // or 'confidential' for Confidential Intents
      defaultGasToken: 'NEAR',     // or 'USDC' (Intents abstracts gas)
    }),
  ],
})

// One-line cross-chain payment
await router.pay({
  rail: 'near-intents',
  to: '0xrecipient...',           // arbitrary EVM/Solana/Sui address
  toChain: 'arbitrum',             // any of 35+ supported
  amount: '0.05',
  asset: 'USDC',
  confidential: false,             // or true for premium privacy tier
  attestation: 'optional',         // request NEAR AI Cloud TEE attestation
})
```

Returns:
```ts
{
  rail: 'near-intents',
  intent_id: '0xab...',
  settled_tx_hashes: { source: '0x...', near_settlement: '0x...', destination: '0x...' },
  fee_paid_usdc: '0.0003',
  near_buyback_attribution_usdc: '0.00015',  // your contribution to NEAR's buyback
  attestation_hash: '0x...',                  // if requested
}
```

The `near_buyback_attribution_usdc` is the killer feature — every n-payment user can see how much NEAR they helped buy back. **Reflexive loop visible at the SDK level.**

## 7. Backend integrations

### 7.1 Intent-submission flow

```
n-payment SDK
    │
    │  1. Build intent payload (signed by sender NEAR account)
    ▼
NEAR Intents API
    │
    │  2. Solver auction (off-chain)
    ▼
Solver wins, posts bond
    │
    │  3. Source chain transfer initiated
    ▼
NEAR settlement (cross-chain coordinator)
    │
    │  4. Destination chain transfer completed
    ▼
Receipt + attestation returned to SDK caller
```

n-payment SDK abstracts all 4 steps. User code calls one `router.pay()`.

### 7.2 IronClaw-hosted paid MCP

```
Dev runs `@n-payment/monetize-service deploy --runtime ironclaw`
    │
    ▼
n-payment CLI builds Docker image with paid-MCP service
    │
    ▼
Pushes to NEAR AI Cloud IronClaw registry
    │
    ▼
NEAR AI Cloud spins TEE; deploys MCP service inside
    │
    ▼
Service URL returned: https://<svc-id>.ironclaw.near.ai
    │
    ▼
Dev configures n-payment paywall (existing); points at IronClaw URL
    │
    ▼
Buyer agents pay → x402 voucher validated → MCP runs inside TEE → response signed by IronClaw attestation
```

## 8. Files (additions to n-payment repo)

| File | Purpose |
|---|---|
| `packages/sdk/src/rails/nearIntents/adapter.ts` | Main adapter class |
| `packages/sdk/src/rails/nearIntents/intentBuilder.ts` | Intent payload construction |
| `packages/sdk/src/rails/nearIntents/solverPolling.ts` | Wait for solver fulfillment |
| `packages/sdk/src/rails/nearIntents/attestation.ts` | NEAR AI Cloud attestation verifier |
| `packages/sdk/src/rails/nearIntents/types.ts` | Public types |
| `packages/cli/src/commands/deploy-ironclaw.ts` | New CLI: deploy paid MCP to IronClaw |
| `packages/cli/src/commands/intent-status.ts` | New CLI: track intent fulfillment |
| `scripts/smoke-near-intents.ts` | Smoke test (10 cases) |
| `docs/rails/near-intents.md` | Rail documentation |
| `docs/runtime/ironclaw-deployment.md` | IronClaw deployment guide |

## 9. The 6-day build plan

| Day | Deliverable | Frame driven |
|---|---|---|
| **D1** | NearIntentsAdapter skeleton + intent-payload signing with @near-js/keystores | 11 (composability) |
| **D2** | PayRouter integration + first end-to-end test on testnet | 1 (cash flow) |
| **D3** | Solver polling + retry/timeout handling + structured Pino logs | — |
| **D4** | Confidential Intents mode + attestation hash verification | 7 |
| **D5** | IronClaw deployment CLI + Dockerfile templates + NEAR AI Cloud registry integration | 6 |
| **D6** | Smoke test (10 cases) + docs + 1 lighthouse customer onboarding | 14 |

## 10. KPIs (Day 30 / 60 / 90)

| KPI | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Apps using NEAR rail | 3 | 15 | 50 |
| Intents-routed payments via n-payment | 50 | 1,000 | 10,000 |
| Cumulative USDC volume routed via NEAR rail | $25 | $1,000 | $25,000 |
| NEAR buyback attribution | $0.10 | $5 | $125 |
| Paid MCPs deployed in IronClaw | 1 | 5 | 20 |
| Confidential Intents % of NEAR-rail volume | 5% | 15% | 30% |

## 11. Pre-mortem

| Risk | Probability | Mitigation |
|---|---|---|
| NEAR Intents API has rate limits / breaks | Low | Solver auction is decentralized; multiple solvers compete |
| Confidential Intents API not stable | Medium | Fall back to vanilla Intents; flag toggle |
| IronClaw deployment too complex for devs | High | Provide Dockerfile templates + 3 example apps in docs |
| User UX needs NEAR account | High | Use NEAR FastAuth (Privy/MetaMask SSO style) — no friction |
| Solver fees eat into n-payment margin | Low | NEAR's solver fees are the *revenue* that becomes buybacks; align with NEAR not extract from |

## 12. Grant pitch (NEAR Foundation)

> *"n-payment is the only agent-payment SDK that, by design, contributes to NEAR's deflationary buyback mechanism. Every transaction we route through Intents = direct NEAR token buy pressure. We're shipping rail #6 — NEAR Intents — alongside our existing 5 rails. By Day 90 we'll have routed $25K USDC through Intents, contributing $125 to NEAR's buyback. By Day 365 we expect $250K through 50 active developer integrations. We're requesting $150K to fund the rail-#6 build and developer evangelism."*

This pitch hits Frames 1 (cash flow), 4 (leader-in-growing-space), 6 (reflexive loop), 11 (composability) — four max frames in one paragraph.

## 13. Cross-references

- 01 — NEAR deep dive (Intents mechanics + 35-chain reach)
- 02 — Gstack scorecard (frames 1, 6, 11 explicitly)
- 03 — OpenX × NEAR (calls into this rail for OpenX NEAR-tier marketplace settlement)
- 05 — Kinetic × NEAR (also uses this rail; Kinetic is upstream consumer)
- 06 — Cross-product roadmap (combined NEAR Foundation grant)
- Prior session 2026-06-04 v021-stellar-mgusd-prds (n-payment v0.21 baseline)
- Prior session 2026-06-02 mcp-base-competitive-intelligence (paid-MCP-as-a-service beachhead)
- Prior session 2026-06-01 sdk-v019-deep-dive (architecture baseline)
- Repo: `/Users/phamdat/payment/n-payment/`
- Related SKILLs: `@kiro/agent-payment`, `@kiro/monetize-service`, `@kiro/x402`
