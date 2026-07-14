# 01 — Source-Code Context (n-payment v0.28.0 as the GTM substrate)

> **What's shipped today (2026-06-18 12:04 ICT):** n-payment v0.28.0 published to npm + GitHub. 35+ src/ subdirs. 28 examples. 7 CLI shell skills. 50+ docs/PRDs. README + integration-guide repositioned chain-agnostic in v0.27.1. The SDK is feature-complete for the GTM motions in this plan; **no new product features are required to execute the 90-day plan.**

## 1. Top-level repo state

```
/Users/phamdat/payment/n-payment/
├── package.json (v0.28.0, npmjs.com/package/n-payment)
├── README.md (29.9 KB — chain-agnostic positioning, hero leads with `fetchWithPayment(url)`)
├── CHANGELOG.md (86 KB — 28 versions documented)
├── src/ (35 dirs, 14 top-level files)
├── examples/ (28 demo files covering each chain × protocol)
├── docs/ (50+ files: PRDs, runbooks, guides; v028/ subdir holds latest plan)
├── skills/ (7 .sh CLI scripts — `pay-{celo,rlusd,stellar,space,flare,morph,goat}-x402.sh`)
├── tests/ (36 test files, 38+ test suites)
├── public/ (integration-guide.md served at the public docs URL)
├── demo/ (interactive demo for landing page)
└── config/, scripts/, dist/, node_modules/
```

**Git remotes:** `https://github.com/phamdat721701/n-payment.git` — public, MIT-licensed.

## 2. Capability matrix (the GTM-facing surface)

| Family | Chains | Protocols spoken | Notable capabilities |
|---|---|---|---|
| **EVM** | Base, Arbitrum, BNB, Optimism, Ink, Unichain, Ethereum, **GOAT**, Morph, SpaceRouter, Flare, Songbird, Coston2, Celo (mainnet + sepolia), fee-abstracted L2s | x402, MPP, EIP-3009 sponsored, EIP-2612 permit, Permit2, fee-currency adapters | gas sponsoring, gasless payments, yield treasury (Aave) |
| **Cosmos-SDK** | Initia (interwoven-1) + any `cosmos:*` namespace | cosmos-msgsend | USDC→native-stable bridge corridor (LayerZero OFT) |
| **XRPL** | XRPL mainnet/testnet | XRPL native, **x402 (T54 / RLUSD-first canonical)**, RLUSD payments, payment channels | invoice-bound presigned blobs settled via T54 facilitator; XRP↔RLUSD AMM auto-swap; XLS-65 vault treasury |
| **Stellar** | Stellar mainnet/testnet | x402, MPP, MPP Session (Soroban payment channels) | sub-cent off-chain commitments, multi-stable swap (USDC ↔ MGUSD via Mento corridor) |
| **Solana** | Solana mainnet/devnet | x402 | SPL transfers |
| **Cross-chain** | Any pair the corridor solver can connect | Wormhole NTT, LayerZero V2 OFT, Skip API, Mento | bridge-as-payment, atomic mint-and-pay |

**27 named chain identifiers** in `CHAINS` (full list in `src/chains.ts`):
- `base-mainnet`, `base-sepolia`, `arbitrum-sepolia`, `bnb-mainnet`, `bnb-testnet`
- `ethereum-mainnet`, `optimism-mainnet`, `ink-mainnet`, `unichain-mainnet`
- **`goat-mainnet`, `goat-testnet`** ← HyperMove home
- `morph-mainnet`, `morph-hoodi-testnet`
- `creditcoin-mainnet`, `creditcoin-testnet`
- `flare-mainnet`, `flare-songbird-mainnet`, `flare-coston2-testnet`
- `xrpl-mainnet`, `xrpl-testnet`
- `stellar-mainnet`, `stellar-testnet`
- `solana-mainnet`, `solana-devnet`
- `tempo-mainnet`, `tempo-testnet`
- `initia-mainnet`, `initia-testnet`
- `celo-mainnet`, `celo-sepolia`

**A new chain or protocol = one `PaymentAdapter` interface implementation.** Nothing in `PaymentClient` or in agent code changes. The same `fetchWithPayment(url)` works.

## 3. Agentic primitives shipped (composable with any adapter)

```typescript
import {
  // Wallet
  OWSWallet,         // CAIP-2-native, 11 chain families (EVM, Solana, XRPL, Cosmos, BTC, Sui, Tron, TON, Spark, Filecoin, NEAR)
  ows,               // 25-method lifecycle facade (create/import/export/backup/restore/rotate/policy/api-key/etc.)

  // Buyer side
  createPaymentClient,     // The hero API — `client.fetchWithPayment(url)`
  detectProtocol,          // Read 402 headers → pick the right adapter
  
  // Seller side
  createPaywall,           // Express middleware, MPP+x402 dual-protocol
  createAgentProvider,     // Agent-card + paid-tool composer
  paidTool,                // Wraps any handler as paid endpoint
  AgentCard,               // .well-known/agent.json generator
  createHealthEndpoint,    // /health surface

  // Paid MCP server (separate `n-payment/mcp` import path)
  createPaidMcpServer,     // MCP-spec-compliant + x402 -32402 JSON-RPC error
  
  // Policy + audit
  PolicyEngine, SpendingGuard, AuditLog,

  // Cross-chain corridor solving
  selectRlusdCorridor, selectAsset, selectIusdCorridor,

  // Sub-cent + streaming
  BatchSettlementManager, StreamingPaymentManager,

  // Verifiable intent
  AP2Client,

  // Multi-agent delegation
  createAgentClient, // leader.delegate(budget, sliceAmount)

  // KYA gates
  StellarKyaGate,
} from 'n-payment';
```

**Every primitive is shipped, tested, and documented.** No GTM motion in this plan requires a new primitive.

## 4. Examples surface (28 demo files)

The `/examples/` directory is the ground truth for what works today:

| Demo | Purpose |
|---|---|
| `xrpl-x402-rlusd.ts` | **NEW Jun 18** — v0.28 T54-canonical RLUSD x402 |
| `celo-mento-demo.ts`, `celo-x402-demo.ts` | Celo CIP-64 fee abstraction + Mento corridor |
| `xrpfi-roundtrip-demo.ts` | RLUSD multichain roundtrip via Wormhole NTT |
| `rlusd-multichain-demo.ts`, `rlusd-ntt-bridge-only.ts` | RLUSD on 6 chains |
| `stellar-mgusd-1000-calls.ts`, `stellar-mgusd-offramp-demo.ts` | MGUSD agentic layer + SEP-24 anchor |
| `spacerouter-quickstart.ts`, `spacerouter-demo.ts` | SpaceCoin residential-proxy bandwidth |
| `flare-payments-demo.ts`, `flare-bridge-demo.ts`, `flare-gasless-relayer.ts` | Flare FXRP + gasless |
| `morph-demo.ts`, `morph-hoodi-facilitator.ts` | Morph custom EIP-3009 facilitator |
| `btc-to-usdc-on-goat-demo.ts`, `btc-to-fakeusd-real-testnet.ts`, `goat-demo.ts`, `goat-testnet-quickstart.ts`, `goat-client.ts` | **5 GOAT-specific demos** including BTC-as-collateral path |
| `xrpl-swap-demo.ts` | XRP↔RLUSD AMM auto-swap |
| `overguild-hoodi-pay.ts` | OverGuild HCMC bootcamp lighthouse demo |
| `agent-app.ts`, `seller-app.ts`, `buyer-app.ts`, `client.ts`, `server.ts`, `ows/*` | Generic agent + seller + OWS multi-chain examples |

**5 GOAT-specific demos already exist** — the GTM motions can point directly at these instead of writing new copy from scratch.

## 5. CLI shell skills (`/skills/*.sh`)

7 npx-installable shell skills, each ~30-150 lines, designed for Claude Code / Cursor / Kiro CLI agents:

| Skill | Use case |
|---|---|
| `pay-goat-x402.sh` | Pay any x402 paywall on GOAT Network (HyperMove canonical demo) |
| `pay-celo-x402.sh` | Celo with CIP-64 fee abstraction (gas-as-USDC) |
| `pay-rlusd-multichain.sh` | RLUSD x402 across 6 chains |
| `pay-stellar-mgusd.sh` | Stellar with MGUSD off-ramp via SEP-24 anchor |
| `pay-spacerouter.sh` | SpaceCoin residential-proxy bandwidth |
| `pay-flare-x402.sh` | Flare FXRP + gasless |
| `pay-morph-x402.sh` | Morph with custom EIP-3009 sponsored facilitator |

These slot directly into `~/.kiro/skills/agent-payment/` Pham operates locally. **Catalog placement (Anchor A2) is just packaging these for Anthropic Skills Catalog + Cursor MCP catalog + npm `agent-payment` skill registry.**

## 6. The agent-payment skill

`~/.kiro/skills/agent-payment/SKILL.md` is Pham's external skill description (per the workspace context entry):

> *"Web3 payment skill using n-payment SDK. Pay for APIs via x402/GOAT protocols, register ERC-8004 identity, build on-chain reputation, delegate multi-agent budgets via **Claw Connect**, discover paid services, negotiate terms, generate QR codes, off-ramp USDC to fiat, BTC lending on GOAT Network. Use when agent needs to spend or receive cryptocurrency, call a paid API endpoint, handle HTTP 402 responses, manage stablecoin payments, register agent identity, coordinate multi-agent payment teams, or orchestrate payment workflows on GOAT Network."*

**This is the canonical buyer-side onboarding hook.** Anchor A2 (Skill Catalog Distribution) packages this for cross-IDE distribution.

## 7. Docs surface (50+ files)

The most relevant for GTM:
- `README.md` (29.9 KB) — public face of the SDK
- `CHANGELOG.md` (86 KB) — release history (v0.28 chronicled today)
- `public/integration-guide.md` — chain-agnostic developer onboarding (rewritten v0.27.1)
- `docs/v028/` (subdir) — latest PRD set, including XRPL T54 PRD
- `docs/07-use-cases.md` (superseded by v028 plan, but archetype-useful)
- `docs/PRD-celo-x402-integration.md` (16 KB)
- `docs/PRD-v027-ows-multichain-overhaul.md` (18 KB)
- `docs/PRD-v022-master-rlusd-wormhole-ntt.md` (13 KB)
- `docs/PRD-v021-master-stellar-mgusd.md` (22 KB) + 6 sub-PRDs

**Every PRD is a Substack post seed.** Anchor A3 (Substack pipeline) draws from existing PRDs rather than writing from scratch.

## 8. What v0.28 specifically unlocks for the GTM

The v0.28 release is the highest-leverage GTM ammo Pham has shipped this quarter:

1. **XRPL T54-canonical x402** — n-payment can now pay any XRPL paywall served by [T54's reference facilitator](https://xrpl-x402.t54.ai/docs) AND any spec-compliant buyer can pay an n-payment merchant. **Lock-in to the canonical XRPL spec.**
2. **RLUSD-first XRPL** — institutional XRPL stablecoin with Ripple Prime + DTCC + 6 spot ETF inflows. Pham is the only agentic-payment SDK with RLUSD canonical support.
3. **`SourceTag = 804681468` (T54 x402scan tag) by default** — every n-payment XRPL transaction is automatically indexed in T54's public indexer, **measurable distribution proof**.
4. **CAIP-2 namespace consistency** — XRPL chains now use `xrpl:0/1/2` matching the OWS standard. **Every chain in the SDK speaks CAIP-2.**

Position: *"n-payment v0.28 is the only agentic-payment SDK whose XRPL implementation is canonical T54-spec, whose Cosmos implementation is canonical iUSD/Initia-spec, whose Celo implementation is canonical CIP-64-spec, and whose GOAT implementation is canonical HyperMove-spec."*

## 9. Distribution proof points already on hand

| Asset | Location | Status |
|---|---|---|
| **HyperMove brand recognition** | goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents | Live Jun 16 — explicitly names Pham + Kinetic |
| **npm package** | npmjs.com/package/n-payment | v0.28.0 published Jun 18 |
| **GitHub repo** | github.com/phamdat721701/n-payment | Public, MIT, ~200 stars (verify Day-1) |
| **Substack archive** | phamnim.substack.com | 5 posts: HyperMove× ClawUp / Trading Signals / Yield-Earning Services / One-line web3 payments / Two-prompts zero-crypto-setup |
| **Local CLI skills** | n-payment/skills/*.sh | 7 shell scripts |
| **External Kiro skill** | ~/.kiro/skills/agent-payment/SKILL.md | Already-shipped agent skill |
| **Live demo** | signal.overguild.com/?mode=tokens (Kinetic) | Cited in HyperMove article as canonical demo |
| **Audience** | OverGuild HCMC bootcamp + Cardano Vietnam Builder Series #1-#8 | Vietnamese builder community |

**Pham starts Day-1 with everything required to execute the 90-day plan.** No build dependencies. No vendor coordination. No cap-table conversations.

## 10. What's missing (and why we don't fix it in this GTM plan)

| Gap | Why it stays | When to revisit |
|---|---|---|
| Hosted policy dashboard SaaS (per old May 20 GTM-PLAN-PAS.md) | Premature — solo dev can't operate a SaaS during 90-day grant push | Day-180 IF grant pipeline >$200K closes |
| Enterprise SOC 2 narrative | Premature — Day-90 lighthouse case studies will write the narrative themselves | Day-180 |
| Token (n-payment-coin or similar) | Distracts from grant pipeline; Pham's GTM is OSS-grant-ecosystem, not OSS-token | Never (kill it) |
| Custom MCP catalog (`paid-mcp.phamnim.dev`) | Day-30 deliverable under Anchor A2 — comes after Anthropic Skills + Cursor MCP submissions | Day-30 |
| Native mobile SDK | Wrong audience for v0.28 — agents are server/CLI today | Day-180 |
| Permissioned-chain enterprise (Canton, Hyperledger) | `docs/CANTON_INTEGRATION_PROPOSAL.md` exists from May 15; cold lead | Day-180 |

End of source-code context.
