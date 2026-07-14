# 01 — Source-code context — n-payment v0.29.1 as of Jun 29 2026

> The "learn-the-product" deliverable. Sourced from a fresh re-scan of `/Users/phamdat/payment/n-payment/` on Mon Jun 29 2026. Every claim ties to a file path. Use this when onboarding a new agent (or a new collaborator) to what n-payment IS today.

## 1. Top-line state

| Fact | Value | Source |
|---|---|---|
| **Latest npm version** | `0.29.1` | `package.json` (2026-06-21) |
| **Test status** | 672 / 674 passing | `CHANGELOG.md` v0.29.1 |
| **Top-level description** | *"Chain-agnostic SDK for agentic payments. One `fetchWithPayment(url)` call auto-detects HTTP 402 challenges across any supported chain or protocol (x402, MPP, payment channels, on-chain settle, cross-chain corridors), signs with a CAIP-2 multichain wallet, retries with proof — and enforces spend policy, batch + streaming settlement, AP2 verifiable intent, yield-bearing treasury, and paid-MCP server primitives so agents can buy, sell, and earn over HTTP without chain branching in agent code."* | `package.json` `description` |
| **Brand** | **HyperMove** (GOAT 2nd Builder Grant ratified Jun 16) | `bd-team/research/n-payment/2026-06-18-gtm-onboarding-plan/` |
| **Public surface site** | `hypermove.dev` (Vercel) | `bd-team/research/hypermove/2026-06-24-deep-research-and-prd-package/` |
| **Lighthouse customer** | `signal.overguild.com/?mode=tokens` (Kinetic prediction-card protocol) — uses n-payment under the hood for Bedrock LLM paid calls | GOAT Jun 16 article |
| **Weekly npm downloads** | ~765 (last measured Jun 18) | bd-team GTM session |

## 2. Public-API surface (the "byte-identical contract")

`src/index.ts` re-exports a stable surface that consumers compile against. Source: `/Users/phamdat/payment/n-payment/src/index.ts` (~210 names + ~140 types).

### Core entry points (4)

```ts
import {
  createPaymentClient,       // PaymentClient factory
  createPaywall,             // x402 paywall middleware
  createMppPaywall,          // Stellar MPP paywall middleware
  createHealthEndpoint,      // health/readiness for paywall
} from 'n-payment';
```

### Wallet — OWS (Open Wallet Standard) primitives (v0.27)

```ts
import { OWSWallet, ows } from 'n-payment';

// CAIP-2 native — any of 11 chain families:
//   eip155:* / solana:* / xrpl:* / cosmos:* / bip122:* / sui:* /
//   tron:* / ton:* / spark:* / filecoin:* / near:*
const w = new OWSWallet({ wallet: 'agent-treasury' });
await w.getAddress('xrpl:mainnet');
await w.signMessage('solana:mainnet', 'hello');
await w.signAndSend('cosmos:interwoven-1', tx);

// Full 25-method lifecycle facade:
await ows.createWallet({ name: 'agent-treasury', chains: ['eip155:8453', 'xrpl:mainnet'] });
const policy = await ows.createPolicy({ allowChains: ['eip155:8453'], maxValuePerTx: '5.00 USD' });
const key = await ows.createApiKey({ name: 'sub-agent-A', wallets: ['agent-treasury'], policy });
```

### Chain & protocol registry

```ts
import { CHAINS, getChain, getChainsForProtocol } from 'n-payment';
// CHAINS: 27 entries — base / arbitrum / optimism / unichain / ink / ethereum-mainnet /
//                       solana-mainnet / xrpl-mainnet / xrpl-testnet / xrpl-devnet /
//                       stellar-mainnet / stellar-testnet /
//                       celo-mainnet / celo-sepolia / initia-mainnet / initia-testnet /
//                       flare-mainnet / flare-testnet (coston2) /
//                       morph-mainnet / morph-testnet /
//                       goat-mainnet / goat-testnet /
//                       creditcoin-mainnet / spacecoin-testnet / etc.
```

### Payment primitives — buyer side

```ts
import { paidTool, AgentProvider, createAgentProvider } from 'n-payment';

// One call covers ALL 14+ protocols on ALL 27 chains:
const client = createPaymentClient({
  chains: ['base', 'xrpl-mainnet', 'celo-mainnet', 'initia-mainnet', 'flare-mainnet'],
  ows: { wallet: 'agent-treasury' },     // single CAIP-2-native wallet
  policy: { maxPerTx: '5.00 USD', maxDailySpend: '50.00 USD' },
});
const resp = await client.fetchWithPayment('https://api.example.com/data');
```

### Payment primitives — seller side

```ts
import { createPaywall } from 'n-payment';

// One middleware function covers x402 + MPP + payment channels + on-chain settle:
const paywall = createPaywall({
  routes: {
    '/quote': {
      pricing: { amount: 0.01, asset: 'USDC', chain: 'base' },
    },
    '/expensive': {
      pricing: { amount: 0.50, asset: 'RLUSD', chain: 'xrpl-mainnet' },
      xrpl: { payTo: 'rsKXt...', sourceTag: 804681468 },
    },
  },
  xrpl: { seed: process.env.XRPL_RECEIVER_SEED },  // v0.29 — auto-trustline
});
app.use(paywall);
```

### Paid-MCP primitive (for AI agents earning revenue)

```ts
import { paidTool, createAgentProvider } from 'n-payment';

const tool = paidTool({
  name: 'rlusd-quote',
  description: 'Returns the live RLUSD/USDC mid-market quote',
  pricing: { amount: 0.01, currency: 'USDC', chain: 'base' },
  handler: async (req) => ({ price: 1.0001 }),
});

const provider = createAgentProvider({ tools: [tool] });
provider.serve();   // exposes JSON-RPC 2.0 MCP server with -32402 paywall code
```

### Cross-chain corridor router (PayRouter v4)

```ts
import { selectIusdCorridor, selectRlusdCorridor } from 'n-payment';

const route = selectIusdCorridor({
  source: { chain: 'base-mainnet', asset: 'USDC' },
  target: { chain: 'initia-mainnet', asset: 'iUSD' },
  amount: 100,
});
// → { kind: 'skip-api', steps: [...], estimatedTime: 30 }
```

### Agentic-commerce primitives (v0.5+)

```ts
import { AP2Client, VerifiableIntentSigner, BatchSettlementManager, EscrowManager } from 'n-payment';
```

⚠️ **WARNING** — these classes are exported with full type signatures but **`sign()` returns a placeholder hash**, not a real EIP-712 / Ed25519 signature. See [`03-architecture-security-review.md` §G1](./03-architecture-security-review.md#g1).

## 3. File-level inventory — what's in each src/ subdirectory

Source: `ls /Users/phamdat/payment/n-payment/src/` re-scan Jun 29.

| Subdir | Files | LOC (approx) | Most recent commit | Purpose |
|---|---|---|---|---|
| `xrpl/` | 11 (client, payments, swap, treasury, vault, oracle, x402-scheme, utils, etc.) | ~28K | Jun 21 (T54 fixes) | XRPL T54-canonical x402 + RLUSD + AMM + XLS-65 vault + DIA oracle + trustline auto |
| `ows/` | 7 (wallet, lifecycle, caip2, cli-driver, types, index, errors) | ~17K | Jun 12 (v0.27 ship) | CAIP-2 native multichain wallet covering 11 chain families |
| `adapters/` | 14 (x402, xrpl, stellar-x402, stellar-mpp, morph-x402, celo-fee-abstracted, initia-iusd, rlusd-exact, wormhole-ntt, goat, mpp, solana-x402, circle-gateway, aave-gho, spacerouter) | ~13K | Jun 21 | Per-protocol adapters implementing `PaymentAdapter` interface |
| `flare/` | 8 (bridge, direct-minting, gasless, x402, state, client, abis, index) | ~12K | Jun 07 | FXRP bridge + direct mint + gasless EIP-712 + Flare x402 |
| `goat/` | 7 (paths, acquisition, lending, identity, client, auth, types) | ~10K | May 28 | BTC lending vault + BitVM2 bridge + USDC acquisition router |
| `stellar/` | 10 (session, kya, asset-router, assets, signer, channels-client, escrow-manager, trustless-work, wallet) | ~9K | Jun 04 | Stellar MPP + Trustless Work + KYA gate + MGUSD + asset-routing |
| `agent/` | 13 (mcp-server, paid-tool, index, card, client, delegation, reputation-router, negotiator, escrow, session, pricing, types) | ~7K | May 27 | Paid-MCP server + delegation + reputation + negotiation + escrow |
| `initia/` | 6 (corridor, client, assets, types, index) | ~6K | Jun 07 | iUSD on Initia + Cosmos SDK + LayerZero + Skip API |
| `morph/` | 4 (client, facilitator, eip3009, auth) | ~5K | May 29 | Morph testnet x402 facilitator |
| `aave/` | 7 (delegation, flash, vault, gho, yield, client, index) | ~4K | May 21 | Aave V4 GHO + flash loans + vault + yield streaming |
| `spacerouter/` | 5 (gateway, client, escrow, signer, index) | ~4K | Jun 03 | CreditCoin SpaceRouter proxy + escrow + signer |
| `wormhole/` | 4 (ntt-client, deployments, types, index) | ~3K | Jun 07 | Wormhole NTT for RLUSD on 6 chains |
| `celo/` | 5 (fee-abstraction, mento, mento-broker, agent-visa, index) | ~3K | Jun 10 | Celo CIP-64 fee abstraction + Mento corridor + Agent Visa tracker |
| `offramp/` | 4 (stellar-anchor, client, mock-moonpay, index) | ~3K | Jun 04 | Stellar SEP-24 anchor off-ramp |
| `policy/` | 1 (index) | ~2K | May 28 | `PolicyEngine` + `AuditLog` (rolling window, in-memory) |
| `payrouter/` | 3 (corridor, types, index) | ~1.5K | Jun 07 | Cross-chain corridor router |
| `ap2/` | 1 (index) | ~1K | May 14 | AP2 client (⚠️ placeholder signatures) |
| `settlement/` | 1 (index) | ~1K | May 14 | Batch + streaming settlement (⚠️ placeholder signatures) |
| `bazaar/` | 3 (client, mock-catalog, index) | ~0.5K | May 04 | Mock service discovery (no real registry yet) |

**Top-level files**: `client.ts` (29K LOC — PaymentClient class), `middleware.ts` (25K LOC — paywall), `types.ts` (30K LOC — all interface declarations), `chains.ts` (15K — CHAINS registry), `detect.ts`, `transactor.ts`, `errors.ts`, `analytics.ts`, `faucet.ts`, `config.ts`.

**Total**: ~80+ source files × ~155 KLOC across 18 subdirectories.

## 4. ChainKey × ProtocolType matrix (the "what works where" table)

Source: cross-reference `src/chains.ts` CHAINS registry × `src/adapters/*` × test files.

| Chain | Native gas-less | x402 | MPP | Payment channels | Cross-chain corridor | Wallet primitive | Production status |
|---|:-:|:-:|:-:|:-:|:-:|:-:|---|
| `base` | — | ✅ | — | — | ✅ | OWS eip155 | Lighthouse |
| `arbitrum` | — | ✅ | — | — | ✅ | OWS eip155 | Production |
| `optimism` | — | ✅ | — | — | ✅ | OWS eip155 | Production |
| `unichain` | — | ✅ | — | — | ✅ | OWS eip155 | Wormhole NTT only |
| `ink` | — | ✅ | — | — | ✅ | OWS eip155 | Wormhole NTT only |
| `ethereum-mainnet` | — | ✅ | — | — | ✅ | OWS eip155 | Production |
| `solana-mainnet` | — | ✅ | — | — | ✅ | OWS solana | Adapter scaffolded (TODO real impl) |
| `xrpl-mainnet` | — | ✅ T54-canonical | — | — | ✅ AMM + Wormhole | OWS xrpl + xrpl-js | **Production, Jun 21** |
| `xrpl-testnet` | — | ✅ T54-canonical | — | — | ✅ | OWS xrpl + xrpl-js | **Production, Jun 21** |
| `stellar-mainnet` | — | ✅ | ✅ | ✅ Channels | ✅ Soroban | KeyPair + Freighter | Production |
| `stellar-testnet` | — | ✅ | ✅ | ✅ | ✅ | KeyPair | Production |
| `celo-mainnet` | ✅ CIP-64 | ✅ | — | — | ✅ Mento | OWS eip155 | **Production, Jun 10** |
| `celo-sepolia` | ✅ CIP-64 | ✅ | — | — | ✅ | OWS eip155 | Production |
| `initia-mainnet` | — | — | — | — | ✅ Skip API + LayerZero | `@cosmjs/stargate` | **Production, Jun 7** |
| `initia-testnet` | — | — | — | — | ✅ | `@cosmjs/stargate` | Production |
| `flare-mainnet` | ✅ Gasless meta-tx | ✅ | — | — | ✅ FXRP bridge | OWS eip155 | Production |
| `flare-testnet` (coston2) | ✅ | ✅ | — | — | ✅ | OWS eip155 | Production |
| `morph-mainnet` | — | ✅ | — | — | — | OWS eip155 | Adapter scaffolded |
| `morph-testnet` (hoodi) | — | ✅ | — | — | — | OWS eip155 | Production |
| `goat-mainnet` | — | ✅ | — | — | ✅ BitVM2 | OWS bitcoin + eip155 | **Production (HyperMove brand), May 28** |
| `goat-testnet` | — | ✅ | — | — | ✅ | OWS bitcoin + eip155 | Production |
| `creditcoin-mainnet` | — | ✅ SpaceRouter | — | — | ✅ | KeyPair | Production |
| `spacecoin-testnet` | — | ✅ | — | — | — | KeyPair | Adapter scaffolded |

**14 protocol families** detected by `src/detect.ts`: `x402` / `mpp` / `payment-channels` / `on-chain-settle` / `celo-fee-abstracted` / `cosmos-msgsend` / `circle-gateway` / `aave-gho` / `solana-x402` / `flare-gasless` / `flare-x402` / `morph-x402` / `goat-x402` / `spacerouter`.

## 5. Stablecoin rails inventory

| Stablecoin | Chains supported | Adapter |
|---|---|---|
| **USDC** | Base, Arbitrum, Optimism, Ethereum, Solana, Celo, Polygon (via Circle Gateway) | `adapters/x402.ts`, `adapters/circle-gateway.ts` |
| **USDT** | Celo, Ethereum, Tron (via OWS) | `adapters/x402.ts` + `celo/fee-abstraction.ts` |
| **RLUSD** | XRPL (T54-canonical), Ethereum, Base, Optimism, Ink, Unichain (via Wormhole NTT) | `xrpl/payments.ts` + `adapters/xrpl.ts` + `wormhole/ntt-client.ts` + `adapters/rlusd-exact.ts` |
| **iUSD** | Initia (1:1 backed by Agora AUSD bridged via LayerZero) | `initia/corridor.ts` + `adapters/initia-iusd.ts` |
| **MGUSD** | Stellar (MoneyGram dollar on 5-layer stack) | `stellar/assets.ts` + `stellar/session.ts` |
| **USDm** | Celo (CIP-66 self-fee-currency) | `celo/fee-abstraction.ts` |
| **cKES / cREAL** | Celo (Mento brand stables → USDC via Mento Broker) | `celo/mento.ts` + `celo/mento-broker.ts` |
| **GHO** | Aave V4 (Ethereum + Base) | `aave/gho.ts` |
| **XRP** | XRPL (XRP-drops path scaffolded, RLUSD-first in v0.29) | `xrpl/payments.ts` |
| **CELO / SOL / ETH / BTC** | native gas only — never required for an n-payment caller on supported chains (Celo / Flare gasless / OWS-driven) | various |

## 6. AI-agent surface (what an LLM agent invokes)

n-payment ships **two AI-native distribution channels**:

### A. Anthropic Skill — `~/.kiro/skills/agent-payment/SKILL.md`

Single Markdown file the agent reads on startup. Tells the agent:
- *"You have access to n-payment SDK for web3 payments"*
- *"When you encounter HTTP 402 or need to pay an API, use the payment-skill helper"*
- *"You can publish your own services to earn — see `pay-{chain}-x402.sh` skills"*

Bundled CLI helpers in `n-payment/skills/`:
- `pay-celo-x402.sh` (3.1K) — Celo CIP-64 fee-abstracted x402 payment
- `pay-rlusd-multichain.sh` (1.1K) — RLUSD on 6 chains
- `pay-stellar-mgusd.sh` (2.0K) — MGUSD Stellar
- `pay-spacerouter.sh` (3.9K) — CreditCoin SpaceRouter
- `pay-flare-x402.sh` (3.1K) — Flare x402
- `pay-morph-x402.sh` (3.0K) — Morph testnet
- `pay-goat-x402.sh` (1.5K) — GOAT/HyperMove BTC lending

Each emits a structured JSON contract: `{ "ok": bool, "txHash": "...", "amountUsd": ..., "chain": "..." }`. Mirrors the MCP `tools/call` response shape so any MCP-aware agent can compose them.

### B. MCP Server — `n-payment/mcp` sub-package

Source: `src/agent/mcp-server.ts` (11.2 KB). Exports `createPaidMcpServer()` factory that exposes any registered `paidTool({})` as a JSON-RPC 2.0 MCP method with paywall code `-32402` (the Anthropic MCP convention for "Payment Required").

```ts
import { createPaidMcpServer, paidTool } from 'n-payment';

const server = createPaidMcpServer({
  tools: [
    paidTool({
      name: 'translate',
      pricing: { amount: 0.05, asset: 'USDC', chain: 'base' },
      handler: async ({ text, from, to }) => ({ translated: '...' }),
    }),
  ],
});
server.listen(3000);
```

An Anthropic Claude / Cursor / Kiro agent calling `translate` over MCP will:
1. Receive `-32402 PaymentRequired` with the n-payment x402 envelope embedded in JSON-RPC error data
2. Sign EIP-3009 `transferWithAuthorization` via its OWS wallet
3. Retry with `X-PAYMENT` header
4. Receive `tools/call` response with `translated` content

## 7. dApp surface (what a project integrates)

A dApp builder adds n-payment in 3 places:

**Seller side** (`createPaywall`):
```ts
import { createPaywall } from 'n-payment';
app.use(createPaywall({ routes: { '/api/*': { pricing: { amount: 0.01, asset: 'USDC', chain: 'base' }}}}));
```

**Buyer side** (`fetchWithPayment`):
```ts
import { createPaymentClient } from 'n-payment';
const client = createPaymentClient({ chains: ['base'], ows: { wallet: 'agent-treasury' }});
const data = await client.fetchWithPayment('/api/quote').then(r => r.json());
```

**Paid-MCP side** (`createPaidMcpServer`):
```ts
import { createPaidMcpServer, paidTool } from 'n-payment/mcp';
createPaidMcpServer({ tools: [paidTool({ name: 'quote', pricing: {...}, handler: async () => {...} })]});
```

**5-line DX target met for x402 EVM today**; cross-chain corridor + paid-MCP + AP2 mandate emission still require more boilerplate (see `03-architecture-security-review.md` §G5).

## 8. Documentation surface

Source: `ls /Users/phamdat/payment/n-payment/docs/`.

- 56+ markdown files across `docs/` + `docs/v028/` + `docs/v029/` + `docs/posts/` + `docs/plans/`
- **`docs/v028/`** — the Jun 17 strategic upgrade plan (3 tracks: market intel, architecture audit, revenue use cases) + master PRD + roadmap
- **`docs/v029/PRD-xrpl-trustline.md`** — Jun 21 ship doc for v0.29
- **`docs/07-use-cases.md`** — superseded by v028 but still in tree
- **`README.md`** (30K LOC) — chain-agnostic positioning (v0.27.1 rewrite)
- **`public/integration-guide.md`** — chain-agnostic integration patterns
- **`CHANGELOG.md`** (92K LOC, 0.6.0 → 0.29.1) — 36 published versions

## 9. What n-payment is NOT (anti-claims)

- **NOT custodial.** Every signature originates with an OWS wallet the user controls (or an explicit privateKey escape hatch). Per v028 W-2.
- **NOT a fiat-onramp** (yet — see [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md) Fast-Follower B for the gap)
- **NOT a marketplace** (yet — see Fast-Follower A primary, the federator)
- **NOT a wallet UI.** The CLI helpers are agent-facing only; consumer UX is the consumer's responsibility.
- **NOT a chain or a token.** Picks-and-shovels SDK; no native token, no L2.
- **NOT real cryptographic AP2 + 8004 yet** — see §G1 of the architecture review.

## 10. Forward links

- The architecture upgrade list: [`03-architecture-security-review.md`](./03-architecture-security-review.md)
- The market intel deltas Jun 17 → Jun 29: [`02-market-intelligence-jun-29-update.md`](./02-market-intelligence-jun-29-update.md)
- The revenue plays: [`04-use-case-revenue-deep-dive.md`](./04-use-case-revenue-deep-dive.md)
- The locked Jun 29 sprint: [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md)
