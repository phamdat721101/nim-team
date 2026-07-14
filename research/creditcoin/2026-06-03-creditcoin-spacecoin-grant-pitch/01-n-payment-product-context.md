# 01 — n-payment SDK Product Context (refreshed for the Creditcoin × SpaceCoin grant lens)

**Generated:** 2026-06-03
**Source:** `/Users/phamdat/payment/n-payment` at v0.19.0 (May 30 2026), package.json + src/* re-read
**Method:** `code` operation `generate_codebase_overview` + manual read of chains.ts, spacerouter/*, adapters/spacerouter.ts, package.json. Cross-referenced against the prior session [`../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md) for delta.

This file is the **product context the agent needs** to talk credibly with Credit Labs / Tae's office about n-payment. It is shorter than the full architecture map (which lives in `../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`) and reframed to surface the **Creditcoin- and SpaceRouter-relevant** facts.

---

## A1. Surface area (June 2026)

| Surface | Number | What that means for the CEIP pitch |
|---|---:|---|
| `ChainKey` entries | **22** | Creditcoin counts as **2 of those 22** (mainnet + testnet). It is fully first-class. |
| `ProtocolType` entries | **11** | `spacerouter` is one of them — currently the only proxy protocol in the SDK. |
| Distinct payment flows | **13** | Creditcoin + SpaceRouter is **the residential-proxy flow** — different from x402, MPP, EIP-3009 sponsored, gasless forwarder, etc. |
| `src/` subdirectories | **31** | 1 of 31 = `src/spacerouter/` — full module, not a stub. |
| Top-level exports | **~180** | `SpaceRouterClient`, `SpaceRouterEscrowClient`, `SpaceRouterGatewayClient`, `SpaceRouterReceiptScheduler`, `SpaceRouterSigner` (+ Keypair / OWS / Browser variants), `SpaceRouterAdapter`, `spaceRouterDomain`, error types — all at root. |
| package.json keywords | 39 | Includes: `creditcoin`, `spacecoin`, `spacerouter`, `residential-proxy`, `agentic-bandwidth`. **The README already markets this integration.** |
| Public peer-deps | 11 (optional) | `@spacenetwork/spacerouter` is a documented optional peer-dep. |

The integration is **product-grade**, not a demo. Compare the prior n-payment session's audit — `SpaceRouterClient` (~290 LOC), `SpaceRouterEscrowClient` (~210 LOC), `SpaceRouterGatewayClient` (~270 LOC), 3 signers (~150 LOC each + EIP-712 typed data) — totaling **>1,200 LOC of dedicated SpaceRouter code**.

---

## A2. The exact Creditcoin + SpaceRouter wiring (verbatim from `chains.ts`)

```ts
'creditcoin-mainnet': {
  chainId: 102030,
  caip2: 'eip155:102030',
  name: 'Creditcoin',
  rpcUrl: 'https://mainnet3.creditcoin.network',
  protocols: ['spacerouter'],
  tokens: {
    SPACE: '0x7ab7C6A935Ab2D1437398790C9C0660af62A80b9',  // 18 decimals
    CTC: '0x0000000000000000000000000000000000000000',     // native gas
  },
  facilitator: 'https://gateway.spacerouter.org',
},
'creditcoin-testnet': {
  chainId: 102031,
  caip2: 'eip155:102031',
  name: 'Creditcoin CC3 Testnet',
  rpcUrl: 'https://rpc.cc3-testnet.creditcoin.network',
  protocols: ['spacerouter'],
  tokens: {
    SPC: '0x0000000000000000000000000000000000000000',     // override via SpaceRouterConfig.tokenAddress
    CTC: '0x0000000000000000000000000000000000000000',
  },
  facilitator: 'https://gateway.spacerouter.org',
},
```

**Implication for the CEIP pitch:** when a builder writes `chain: 'creditcoin-mainnet'` in their n-payment config, the SDK **already knows** the chainId, RPC, token address, and gateway endpoint. There is zero glue code between Creditcoin and any other chain in the SDK. **No one else has this.**

---

## A3. The SpaceRouter module — what each piece does

```
src/spacerouter/
├── index.ts          ← public API surface (re-exported from root)
├── client.ts         ← high-level SpaceRouterClient (orchestrator)
├── escrow.ts         ← SpaceRouterEscrowClient (TokenPaymentEscrow lifecycle)
├── gateway.ts        ← SpaceRouterGatewayClient + ReceiptScheduler
└── signer.ts         ← SpaceRouterSigner trio (Keypair / OWS / Browser)

src/adapters/spacerouter.ts  ← SpaceRouterAdapter (ProxyAdapter — auto-fallback)
```

| File | What it does | Why it matters for the grant |
|---|---|---|
| `client.ts` | Composes signer + escrow + gateway + scheduler + lazy `@spacenetwork/spacerouter` peer-dep. Public methods: `fetch(url, init?, {region, ipType})`, `withRouting()`, `deposit()`, `syncReceipts()`, `close()`. Auto-balance ensure + auto-buffer leg-1 receipts. | "One-line install, two-prompt agent UX" is the pitch; this file is what makes it true. |
| `escrow.ts` | viem-based on-chain client for `TokenPaymentEscrow` at `0xC130F5D76f0b4Ce8FE2ceA0D2C2b8f53A39a5cd0` (mainnet v1.5). Methods: `deposit`, `getBalance`, `getMaxRatePerGB`, `initiateWithdrawal`, `getWithdrawalRequest` (+ unlocked computation), `executeWithdrawal`, `cancelWithdrawal`. **Handles 5-day timelock semantics correctly**. Dedicated error types (`EscrowEmptyError`, `WithdrawalLockedError`, `WithdrawalAlreadyPendingError`). Per-wallet allowance check before approving. | Operational hardness signal. CEIP committee values "live or clear roadmap"; this file is shipped, with error types you don't write at v0. |
| `gateway.ts` | Mgmt-API client + `SpaceRouterReceiptScheduler`. Mgmt endpoints: `GET /auth/challenge`, `POST /leg1/submit`, `POST /leg1/sync`. Scheduler: buffer + flush on `claimThreshold` count or `syncIntervalMs` interval, idempotent `close()`, retry-safe (re-enqueues failed batch). EIP-712 receipt build helper. | This is the "two-leg payment never tracked manually" UX. Every SpaceRouter call is auto-batched and pushed on-chain — operators don't lose their money. |
| `signer.ts` | EIP-712 receipt signing for the `SpaceRouterReceipt` type (`consumer`, `gateway`, `requestUuid`, `bytesServed`, `priceWei`, `expiresAt`). Three flavors: `Keypair` (Node), `OWS` (Open Wallet Standard), `Browser` (Freighter-style). Domain separator builder `spaceRouterDomain(chainId, escrowContract)`. | Ships **every wallet UX** an agent might be in (Node CLI, hosted server, browser extension). 3-flavor coverage is rare at v0. |
| `adapters/spacerouter.ts` | `SpaceRouterAdapter implements ProxyAdapter`. Detection: `ctx.proxy === 'spacerouter'` OR `ctx.proxy === 'auto'` AND a 403/429/503 with `cf-ray` header (or 451 legal-block). Static `shouldFallback(response)` for use without an instance. | **The killer UX move.** Agent gets a Cloudflare bot block → SDK auto-routes the next try through SpaceRouter. Zero config. |

---

## A4. Public-facing proof (already shipped)

1. **Substack post (May 19 2026):** [Pay-Per-Call AI Agents on SpaceCoin in One Line](https://phamnim.substack.com/p/pay-per-call-ai-agents-on-spacecoin) — full mainnet walkthrough with the exact contract addresses, four new tools (`spacerouter_pay`, `spacerouter_escrow`, `spacerouter_sync_receipts`, `spacerouter_admin`), and a 6-step quickstart.
2. **Skill repo:** [github.com/phamdat721101/payment-skill](https://github.com/phamdat721101/payment-skill) — 27 tools, MCP-native, single binary, auto-detects every popular AI host.
3. **package.json keywords (excerpt):** `"creditcoin"`, `"spacecoin"`, `"spacerouter"`, `"residential-proxy"`, `"agentic-bandwidth"` — already discoverable on npm by anyone searching.
4. **Tested CONNECT-header behavior:** EIP-712 signed receipt headers land on the proxy CONNECT, not the inner request — meaning the inner TLS tunnel stays private and the gateway can read the signed accounting.

---

## A5. What is **not yet shipped** (the grant funds these)

This is the honest gap analysis. CEIP committees can spot vapor.

| Not shipped | Why it matters | Grant-funded fix |
|---|---|---|
| Hosted gateway demo (`agents.spacerouter.run`) | Today, every builder must self-host. A hosted demo turns "look at my GitHub" into "click and try". | Cloudflare Worker / Bun server, $19/$49/$99/mo SaaS, 0.5% volume fee. |
| Lighthouse paid MCPs that bill in $SPACE | The ecosystem flywheel only spins when paid sellers exist. | Ship 3-5: Creditcoin Research MCP, SpaceRouter Provider Onboarding MCP, AP2-Mandate Notary MCP, USC Cross-Chain State Reader MCP, Spacecoin Satellite Telemetry MCP. |
| USC integration | A single Creditcoin contract that reads ERC-8004 reputation across chains is a unique product axis no other agent-payment SDK has. | Build `n-payment/usc` module — a Solidity USC contract that exposes a **read-only "agent reputation oracle"** callable from any other contract on Creditcoin. |
| Operational telemetry on $SPACE volume through the SDK | We can't pitch "2K $SPACE / month flowing through SDK" if we don't measure. | Hook `analytics.ts` to emit per-chain volume, surface a public dashboard. |
| Co-published skill in SpaceCoin's `skills/space-router/` directory | Two-sided distribution: SpaceCoin gets a polished skill, n-payment gets ecosystem placement. | Submit PR upstream, signed by Pham, referencing the n-payment SDK. |

---

## A6. How this differs from the v0.19 architecture map

The prior session ([`../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md)) covers the full SDK across 22 chains. This document **isolates the Creditcoin + SpaceRouter slice** for two specific readers:

1. **The grant committee.** They don't need the BNB Chain x402 details. They need to know that Creditcoin is first-class, SpaceRouter is hardened, and the integration is real.
2. **The agent (you) when answering follow-up questions.** When Tae's office or Credit Labs asks "what does your SpaceRouter integration actually do?", paste §A3 verbatim. When they ask "what about Creditcoin specifically?", paste §A2 verbatim. When they ask "is this real or vaporware?", paste §A4. When they ask "what would the grant fund?", paste §A5.

---

## A7. The 3 SDK keywords for the BD pitch

When you have 30 seconds with someone in Tae's office, lead with these three (in order):

1. **"22 chains, 11 protocols, 13 payment flows — Creditcoin and SpaceRouter are first-class."** (Establish breadth + signal we're not a one-protocol toy.)
2. **"Public Substack walkthrough May 19 2026 — pay-per-call AI agents on $SPACE in one line."** (Establish proof + recency.)
3. **"USC integration on the roadmap — turn Creditcoin into the agent-reputation oracle for every chain."** (Establish where we go next, in their narrative.)

---

## Cross-references

- Full architecture: [`../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md)
- v1.0 hardening plan: [`../../n-payment/2026-06-01-sdk-v019-deep-dive/03-architecture-security-upgrade.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/03-architecture-security-upgrade.md)
- Coinbase MCP competitive context: [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/)
- Code: `src/chains.ts` (lines for `creditcoin-mainnet` / `creditcoin-testnet`), `src/spacerouter/` (full module), `src/adapters/spacerouter.ts`
