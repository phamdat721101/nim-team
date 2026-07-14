# 01 — n-payment v0.19 Architecture Map (and what changed since v0.11)

**Generated:** 2026-06-01
**Source:** `/Users/phamdat/payment/n-payment` at tag `v0.19.0` (May 30 2026)
**Method:** `code` operation `generate_codebase_overview` + manual read of `src/index.ts`, `src/types.ts`, `src/client.ts`, `src/middleware.ts`, all adapters, all module index files

---

## TL;DR

In 5 weeks (May 1 → May 30) the SDK shipped **8 net-new top-level modules**, **1 new chain ecosystem** (Flare: Coston2 + Songbird + mainnet), **1 new EVM chain** (BNB), **2 new payment protocols** (`flare-fxrp`, `flare-x402`), and the **paid MCP server** the prior session flagged as a roadmap item.

The product reality has moved faster than the public pitch. The Notion 1-pager is now closer to **v0.4-era** than v0.19. The May 27 "pitch-vs-reality" gap is wider, not narrower.

---

## A1. Numbers, then evidence

| Surface | v0.11 (May 27) | v0.19 (May 30) | Delta |
|---|---:|---:|---|
| `src/` subdirectories | ~22 | **31** | +9 (`agent`, `aave`, `flare`, `morph`, `spacerouter`, plus 4 misc) |
| `ChainKey` entries | 17 | **22** | +5 (`bnb-mainnet`, `bnb-testnet`, `flare-coston2-testnet`, `flare-songbird-mainnet`, `flare-mainnet`) |
| `ProtocolType` entries | 9 | **11** | +2 (`flare-fxrp`, `flare-x402`) |
| Distinct exports from `src/index.ts` | ~80 | **~180** | +100 (Aave, Flare, Acquisition Router, MCP, settlement primitives) |
| `peerDependencies` (optional) | 9 | **11** | +2 (`@layerzerolabs/oft-evm`, `@stellar/mpp`) |
| Lines in `PaymentClient` constructor | ~120 | **~250** | +130 |
| Bundle size — `dist/index.mjs` | ~150KB | **~265KB** | +75% |

Source: `package.json`, `src/types.ts:5-30`, `src/index.ts`, `dist/` listing.

---

## A2. The 8 net-new modules

### v0.13 — Aave Treasury (`src/aave/`)

`AaveTreasuryManager`, `AaveClient`, `YieldManager`, `GhoManager`, `VaultManager`, `FlashMintBatcher`, `DelegationBridge`, `AaveGhoAdapter`. Auto-yield on idle USDC, GHO stablecoin payments with EIP-2612 gasless permits, Flash Mint batch settlement, ERC-4626 vaults, credit delegation for multi-agent teams. Hardcoded GHO + Aave Pool addresses for Base mainnet.

> **What this unlocks:** the agent's wallet is no longer a liability cost while idle. 2-6.5% APY runs underneath every payment. Multi-agent teams can share one credit line.

### v0.14 — XRPL RLUSD + XLS-65 Treasury (`src/xrpl/`)

`XrplSwapClient` does atomic XRP→RLUSD on the XRPL native AMM with a slippage budget. `XrplTreasuryManager` mirrors the Aave manager's interface but for XLS-65 vaults. `XrplClient.health()` adds a preflight. Per-wallet mutex prevents nonce races. Testnet RLUSD issuer fix.

> **What this unlocks:** XRPL agents can hold XRP and pay RLUSD without a separate funding step. The treasury manager enables the same yield-parity story Aave does on EVM.

### v0.15 — Flare FXRP Direct-Minting Bridge (`src/flare/bridge.ts`, `direct-minting.ts`, `state.ts`)

One XRPL `Payment` to the FAssets Core Vault with a 32-byte memo and the caller's auto-resolved Flare PersonalAccount receives FXRP. Fire-and-forget, viem-based, no operator self-host required. `FlareBridgeClient` facade. Coston2 testnet only at v0.15; Flare mainnet added at v0.19.

> **What this unlocks:** XRP-side balances can flow into Flare-side smart accounts without a centralized bridge operator. Fits the "agentic XRP" thesis Ripple is pushing.

### v0.16 — Paid MCP Server (`src/agent/mcp-server.ts`)

`createPaidMcpServer({...})` returns a JSON-RPC 2.0 MCP server (protocol version `2025-11-25`) with `initialize`, `tools/list`, `tools/call`, `ping`, `notifications/*`. `tools/call` returns JSON-RPC error code **`-32402` (custom code, "Payment Required")** with `data.paymentRequired` carrying the base64 x402 envelope. Supports Fetch-API (`server.handle(req)` for Workers/Bun/Deno), Express (`server.toExpressMiddleware()`), and standalone Node (`server.listen(port)`).

The same `AgentProvider` powers the HTTP middleware **and** the MCP server — the 402-issuance and tool-execution code is reused unchanged. SOLID-clean separation; this is the prettiest module in the codebase.

> **What this unlocks:** **this is the most important module shipped since v0.11.** Per agentic-market-research, MCP is the swing vote in the standards war. The fact that n-payment ships a one-file paid MCP server in `n-payment/mcp` while no competitor does is a real and currently undefended position. See [`04-revenue-use-cases-beachhead.md`](./04-revenue-use-cases-beachhead.md).

### v0.17 — GOAT USDC Acquisition Router (`src/goat/acquisition.ts`, `src/goat/paths.ts`)

`UsdcAcquisitionRouter` chooses cheapest of three rails on a 402 challenge:

1. **Path A — `swap`:** in-GOAT PegBTC→USDC via OKU/Uniswap V3 (fastest)
2. **Path B — `oft`:** LayerZero V2 OFT from Base/Polygon/Arbitrum/Optimism/BSC/Metis
3. **Path C — `pegin`:** BTC L1 → BitVM peg-in → PegBTC (slowest, lowest fee)

Strategy: `BalanceSheetStrategy` looks at the agent's holdings and picks. Presets: `safeDefaults`, `swapOnly`, `aggressive`, `testnet`. Operational hardening: per-wallet mutex (no concurrent acquisitions), idempotency cache (no double-funding), dry-run mode, partial-fill handling, **PSBT-tampering guard** (independent re-validation of bridge outputs before signing). Mock adapters ship deterministic receipts for testnet/CI without external endpoints. Caps via `SpendingGuard.checkAcquisition()`.

> **What this unlocks:** the agent self-funds. The buyer's experience is "call paid API"; the SDK figures out the optimal path to USDC underneath. **This is the operationally-hardest code in the SDK** (BTC PSBT, cross-chain, mutex, idempotency, fee budgeting). It is a strong proof-of-work artifact for engineering-led BD conversations.

### v0.18 — Morph Hoodi Facilitator (`src/morph/facilitator.ts`, `src/morph/eip3009.ts`)

`createMorphHoodiFacilitator({usdcAddress, publicClient, sponsorClient, sponsorAddress})` returns an Express handler that exposes `/x402/v2/{supported,verify,settle}`. **Buyer agents transact with zero ETH** — sponsor pays gas, buyer signs EIP-3009 `transferWithAuthorization`. USDC is operator-supplied at `0x7433b41C6c5e1d58D4Da99483609520255ab661B` on Hoodi (chainId 2910). Custom EIP-712 domain support added to handle non-Circle USDC deployments (Hoodi USDC reports `name() = 'USDC'` not `'USD Coin'`).

> **What this unlocks:** consumer-grade UX on testnet (zero gas cost for the buyer), self-hostable so the merchant or sponsor controls the gas budget. Closes the "buyer must hold gas token" gap that has been blocking real-world stablecoin agent flows.

### v0.19 — Flare x402 + Gasless FXRP (`src/flare/x402.ts`, `src/flare/gasless.ts`, `src/flare/client.ts`)

- `FlareX402Adapter` — buyer EIP-3009 against MockUSDT0 with on-chain `X402Facilitator`. Override-able EIP-712 domain (`tokenName`, `tokenVersion`).
- `FlareGaslessForwarderClient` — sends FXRP gaslessly via custom EIP-712 forwarder (`PaymentRequest` typed-data, **not** EIP-3009) + relayer.
- `createPaywall({...routes}, flareDeps)` extension lets a merchant accept Flare x402 alongside Base x402, MPP, Morph, XRPL on the same Express app.
- One-shot viem deploy helpers for MockUSDT0, X402Facilitator, GaslessPaymentForwarder.
- Standalone Express relayer (`examples/flare-gasless-relayer.ts`).
- Three Flare networks: Coston2 testnet, Songbird mainnet, Flare mainnet.

> **What this unlocks:** Flare becomes a first-class agentic-payment chain. Gasless FXRP is a different EIP-712 type than EIP-3009, so the gasless adapter is genuinely new code, not a port.

### v0.10 (refresh) — Stellar Agentic Stack (`src/stellar/`)

(Already existed in v0.11 but worth re-mapping.) `StellarSessionClient` / `Server` for off-chain MPP Session payment channels via the `one-way-channel` Soroban contract — true sub-cent micropayments without per-call gas. `FreighterStellarSigner` for browser. `OpenZeppelin Channels` integration via `StellarChannelsClient`.

---

## A3. Architecture as it stands

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            n-payment v0.19                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  Caller surface                                                              │
│     fetchWithPayment(url, init, ctx)                                         │
│     createPaymentClient(config)                                              │
│     createPaywall(routes, flareDeps?)         ← merchant Express middleware  │
│     createPaidMcpServer(config)               ← MCP server (v0.16)           │
│     createAgentProvider(config)               ← HTTP agent provider          │
│     createAgentClient(config)                 ← agent-to-agent client        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Cross-cutting                                                               │
│     PolicyEngine + AuditLog + SpendingGuard                                  │
│     AnalyticsEmitter (single emit point)                                     │
│     OWSWallet (signer abstraction; viem-backed when privateKey present)      │
├─────────────────────────────────────────────────────────────────────────────┤
│  Adapter layer (11 PaymentAdapter + 1 ProxyAdapter)                          │
│     X402Adapter        MppAdapter        GoatAdapter                         │
│     XrplAdapter        StellarX402Adapter   StellarMppAdapter                │
│     CircleGatewayAdapter   SolanaX402Adapter   MorphX402Adapter              │
│     FlareX402Adapter   AaveGhoAdapter        SpaceRouterAdapter (proxy)      │
├─────────────────────────────────────────────────────────────────────────────┤
│  Treasury / yield / acquisition primitives                                   │
│     AaveTreasuryManager (v0.13)    XrplTreasuryManager (v0.14)               │
│     UsdcAcquisitionRouter (v0.17)  BtcLendingVault (GOAT)                    │
│     BatchSettlementManager / StreamingPaymentManager / Permit2Signer         │
├─────────────────────────────────────────────────────────────────────────────┤
│  Discovery + identity                                                        │
│     BazaarClient (mock catalog v0.4)   GoatIdentity (ERC-8004 wired)         │
│     AgentCard (.well-known/agent.json) ReputationRouter / DelegationManager  │
├─────────────────────────────────────────────────────────────────────────────┤
│  Standards integrations                                                      │
│     AP2 protocol (CheckoutMandate / PaymentMandate / VerifiableIntent)       │
│     ERC-8004 identity + reputation (GOAT)                                    │
│     EIP-3009 transferWithAuthorization (X402, MorphHoodi, FlareX402)         │
│     EIP-712 forwarder (FlareGasless)                                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Single-responsibility map

| Module | Responsibility | LOC | OK? |
|---|---|---:|---|
| `src/client.ts` PaymentClient | adapter wiring, fetchWithPayment orchestration, policy enforcement, analytics emission | ~530 | **No** — too many responsibilities, see [§03](./03-architecture-security-upgrade.md) |
| `src/types.ts` | type definitions | ~700 | OK; could be split per-domain |
| `src/middleware.ts` createPaywall | dual/triple/quad 402 challenge issuance + verification routing | ~280 | OK; protocol-handler pattern is clean |
| `src/agent/paid-tool.ts` AgentProvider | paid tool registry + 402 issuance + handler execution + Express middleware | ~210 | OK — transport-agnostic core, thin transports on top |
| `src/agent/mcp-server.ts` McpServer | JSON-RPC 2.0 MCP wire format only | ~270 | **Excellent** — depends only on AgentProvider's public surface |
| `src/policy/index.ts` | rules engine + audit log + spending guard | ~430 | OK; pre-pay vs post-pay split is awkward (see §03) |
| `src/goat/acquisition.ts` | UsdcAcquisitionRouter + 3 path adapters + presets + mock | ~570 | OK; densest file but single-purpose |

---

## A4. Pitch-vs-reality gap (refreshed)

The May 27 session showed the Notion page underselling by ~70%. The gap has widened.

| Notion says | Code at v0.19 actually ships |
|---|---|
| "Payment Services as Native Agent-Skills" (x402, MPP) | x402 + MPP + GOAT x402 + Stellar x402 + Stellar MPP (Charge + Session) + XRPL RLUSD + Morph HMAC + **Morph Hoodi sponsored** + SpaceRouter + Circle Nanopayments + Solana x402 + **Flare x402 + Flare Gasless** — **13 distinct payment flows** |
| "Cross-chain Liquidity & XRP Bridging" | 22 chains, **Flare FXRP direct-minting bridge**, **GOAT USDC Acquisition Router (3 rails: in-GOAT swap / LayerZero OFT / BitVM peg-in)**, XRPL XRP→RLUSD AMM auto-swap, unified `ChainKey` typing |
| "Smart Capital: Earn Yield While Awaiting Execution" | **Aave auto-yield treasury (2-6.5% APY)**, **Aave GHO payments + Flash Mint batch settlement**, **Aave credit delegation for multi-agent teams**, **XRPL XLS-65 vault treasury yield-parity**, BTC Lending vault on GOAT, Trustless Work escrow on Stellar, DIA oracle, off-ramp scaffolding |
| (not mentioned) | **Paid MCP server out of box** (`n-payment/mcp`) — Claude / Cursor / AWS Bedrock / Codex / ChatGPT compatible |
| (not mentioned) | **Self-hostable Morph Hoodi facilitator** — sponsored payments, $0 ETH for buyers |
| (not mentioned) | **Self-hostable Flare gasless forwarder + relayer** — $0 FLR for FXRP transfers |
| (not mentioned) | **Policy engine** — spending limits per tx/hour/day, rate limiting, blocklist, **bandwidth limits**, **region/IP-type filters**, full audit logs with **acquisition-path tracking** |
| (not mentioned) | **AP2 protocol** (Google/FIDO) — `CheckoutMandate`, `PaymentMandate`, `VerifiableIntent` |
| (not mentioned) | **ERC-8004 identity + reputation** — `GOAT_IDENTITY_REGISTRY` + `GOAT_REPUTATION_REGISTRY` |
| (not mentioned) | **Settlement primitives** — `BatchSettlementManager`, `StreamingPaymentManager`, `Permit2Signer` |
| (not mentioned) | **Agent Commerce v0.5** — `paidTool`, `AgentProvider`, `AgentClient`, `PricingEngine` (DemandStrategy, ReputationStrategy, OutcomeStrategy), `PaymentNegotiator`, `ReputationRouter`, `DelegationManager`, `AgentCard` |

The Notion page now describes ~25-30% of the SDK. **The new positioning needs to be product-led, not aspirational.** The product has answers; the page just has gestures.

---

## A5. Quality observations (per-module)

### Strong code

- **`McpServer`** — exemplary. JSON-RPC dispatch, batching, notifications, custom -32402 code, multi-runtime (`handle(req)` Fetch-API, `toExpressMiddleware()`, `listen()` Node). Reuses `AgentProvider` unchanged. Open-Closed: adding a method is one switch case. **This is the model the rest of the SDK should aspire to.**
- **`AgentProvider`** — transport-agnostic `handleToolCall` that returns `ToolCallResult` (status/body/headers). Express middleware and MCP server both delegate to it. This is what "designed for multiple transports" looks like.
- **`UsdcAcquisitionRouter`** — operationally serious. Mutex, idempotency cache, dry-run, PSBT-tampering re-validation, fee/slippage budgets. The fact that this exists and is tested (`tests/goat-acquisition.test.ts`, 14KB) is the strongest piece of engineering evidence in the SDK.
- **`X402Adapter`** — clean EIP-3009 sign + base64 envelope. Hardcoded EIP-712 domains for known USDC deployments avoid one `eth_call` per payment. WebCrypto for nonce randomness (works in Workers/Deno/Node 19+).
- **`createPaywall`** — protocol-handler chain (Flare → x402 → MPP → XRPL → Morph) with explicit early returns. Each protocol's challenge-builder is one self-contained block.

### Weak code

See [`03-architecture-security-upgrade.md`](./03-architecture-security-upgrade.md) §B for the full list. Highlights:

- `PaymentClient` constructor: ~250 LOC of conditional adapter wiring, with the *same* "warn-and-skip on missing creds vs throw on strict" pattern repeated 5 times (XRPL, Stellar, Morph, SpaceRouter, Flare). The repetition signals a missing abstraction, not 5 incidental coincidences.
- Hardcoded EIP-712 USDC domain table in `X402Adapter` — already had to be overridden for Morph Hoodi (which reports `name() = 'USDC'` not `'USD Coin'`). One more chain like that and the table becomes a forward-compat liability. There is a `tokenName`/`tokenVersion` override path in `MorphConfig` but not in `X402Adapter` itself.
- Pre-payment policy check in `fetchWithPayment` uses `amount: 0n` because the amount is unknown before the 402 round-trip — the cap is enforced *after* payment is signed and broadcast. `extractChallengeAmount` is best-effort base64 JSON parsing; a malformed header silently returns `0n` and the cap is bypassed (the post-pay check still runs but the audit log records the wrong amount).
- 11 optional peer dependencies. The DX win is real but the failure modes are confusing — installing the wrong combination prints warnings, not errors. Worth thinking about whether v1.0 should split into `n-payment-core` + per-protocol packages.

---

## A6. What this means for the BD pitch

Three updates to the May 27 outreach materials:

1. **Add the MCP server to every cold message.** "We ship a paid MCP server in `n-payment/mcp` — every Claude/Cursor/Bedrock/ChatGPT user can pay for your tools today" is a *better* hook than "we wrap 10 protocols" for any AI-tooling target.
2. **The acquisition router is the engineering credibility artifact.** Anyone who has shipped cross-chain BTC infrastructure knows the PSBT-tampering guard + mutex + idempotency cache combo is the work. Lead with it for engineering-led foundations (XRPL, Flare, GOAT, Stellar).
3. **Replace "v0.11" framing with "10K+ LOC, 22 chains, 11 protocols, 8 modules, MIT-licensed."** The version number undersells. Use surface-area metrics.

## Cross-references

- Market intelligence (where the gaps are): [`02-market-intelligence-2026-06.md`](./02-market-intelligence-2026-06.md)
- Architecture upgrade plan to v1.0: [`03-architecture-security-upgrade.md`](./03-architecture-security-upgrade.md)
- Beachhead use case: [`04-revenue-use-cases-beachhead.md`](./04-revenue-use-cases-beachhead.md)
- Source files referenced: `src/client.ts:1-540`, `src/types.ts:1-700`, `src/agent/mcp-server.ts:1-270`, `src/agent/paid-tool.ts:1-210`, `src/goat/acquisition.ts`, `src/policy/index.ts`, `src/middleware.ts`
