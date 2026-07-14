# 01 — Source-code context (v0.30.0, re-scanned Jul 11 2026)

> Grounded in a direct scan of `/Users/phamdat/payment/n-payment/src/` (124 TS files, 18 subdirs) + `package.json` + the barrel `src/index.ts` + the `ap2/index.ts` signature path.

## Version + shape

- **Version**: `0.30.0` (per `package.json`; shipped Jul 6 2026)
- **Files**: 124 `.ts` files across 18 subdirectories
- **Public surface**: one `fetchWithPayment(url)` / `PaymentClient` + `createPaywall` + agent-commerce primitives + per-chain modules
- **Package description** (verbatim, `package.json`): *"Chain-agnostic SDK for agentic payments. One fetchWithPayment(url) call auto-detects HTTP 402 challenges across any supported chain or protocol... signs with a CAIP-2 multichain wallet, retries with proof — and enforces spend policy, batch + streaming settlement, AP2 verifiable intent, yield-bearing treasury, and paid-MCP server primitives so agents can buy, sell, and earn over HTTP without chain branching in agent code."*
- **Subpath exports**: `.` (main barrel) + `./spacerouter` + `./mcp` (the paid-MCP server). **No `./marketplace`, no `./onramp`, no `./langchain`/`/vercel-ai`/`/crewai` exports** — confirming the Jun 29 gaps G2/G3/G4 are unshipped.

## What's built — the primitive inventory (by subdir)

| Subdir | Files | What it provides |
|---|---|---|
| `agent/` | 12 | **The agent-commerce core** — `paidTool`, `AgentProvider`, `AgentClient`, `PricingEngine` (Demand/Reputation/Outcome strategies), `SessionManager`, `EscrowManager`, `PaymentNegotiator`, `ReputationRouter`, `DelegationManager`, `AgentCard`, `mcp-server` |
| `adapters/` | 16 | x402, MPP, Solana-x402, Stellar-x402, Stellar-MPP, Morph-x402, XRPL, Circle Gateway, Wormhole NTT, Aave GHO, Celo fee-abstracted, RLUSD-exact, SpaceRouter, GOAT, Initia-iUSD |
| `xrpl/` | 10 | client, wallet, connection, payments (RLUSD + trustline), swap (AMM v2), vault (XLS-65), treasury, oracle (DIA), utils, **x402-scheme** (T54-canonical) |
| `flare/` | 8 | bridge, direct-minting, gasless, x402, state, client, abis + FAssets redemption (v0.22.1) |
| `stellar/` | 9 | wallet, signer, assets (MGUSD + multi-stable), kya, session, asset-router, escrow-manager, **trustless-work**, channels-client |
| `offramp/` | 4 | **`stellarAgentKit`** (SEP-31 + SEP-38 MoneyGram-on-Stellar) + `StellarAnchorClient` + mock-moonpay + client — **the fiat off-ramp (v0.30)** |
| `goat/` | 7 | client, identity (ERC-8004), auth, lending (BitVM2 BTC), acquisition (USDC router), paths, types |
| `aave/` | 7 | GHO, flash, vault, yield, delegation, client — yield-bearing treasury |
| `ows/` | 6 | CAIP-2-native multichain wallet, lifecycle, cli-driver, caip2, types — 11 chain families |
| `initia/` | 5 | iUSD + Cosmos-SDK + LayerZero OFT corridor |
| `celo/` | 5 | CIP-64 fee abstraction + Mento corridor + Agent Visa |
| `spacerouter/` | 5 | SpaceCoin agent proxy |
| `wormhole/` | 4 | NTT (RLUSD on 6 chains) |
| `payrouter/` | 3 | cross-chain corridor routing (RLUSD) |
| `bazaar/` | 3 | discovery client + mock catalog (a *client* of marketplaces, not a marketplace) |
| `ap2/` | 1 | **AP2Client + VerifiableIntentSigner — signatures are PLACEHOLDER** |
| `settlement/` | 1 | BatchSettlementManager + StreamingPaymentManager + Permit2Signer |
| `policy/` | 1 | PolicyEngine + AuditLog + SpendingGuard |

**Read the inventory this way**: the *earn* side (`paidTool`), the *route* side (16 adapters × 27 chains), and now the *cash-out* side (`stellarAgentKit` MGUSD off-ramp) are all present. What's missing is the **accounting/payout glue** that turns those three into a monetizable rail — plus real AP2 crypto and distribution wrappers.

## What shipped since Jun 29 (v0.29.1 → v0.30.0)

The one substantive addition, visible in the barrel:

```ts
// ─── Off-Ramp ──────────────────────────────────────────────
export {
  StellarAnchorClient, DefaultAnchorRegistry, stellarAgentKit,
  ...OffRampInitiateInput, OffRampHandle, OffRampQuoteInput,
  OffRampQuoteResult, OffRampB2BInput, OffRampB2BHandle,
} from './offramp/index.js';
```

`stellarAgentKit` = the MoneyGram-on-Stellar facade: **SEP-38** (FX pre-flight quote) + **SEP-31** (direct cross-border payout to a recipient's fiat account) + MGUSD as the settlement asset. Plus **FAssets redemption** (`computeRedemptionQuote`, `getRedemptionFees`, `getLotSize`) on the Flare side (v0.22.1, the XRPFi reverse leg).

**Strategic read**: v0.30 built a *payout-rail building block* (fiat cash-out via MoneyGram). That is exactly the piece the revenue play in [`04`](./04-revenue-play-agent-payout-rail.md) turns into money — but the *accounting + rake + unified `agentPayout()` primitive* on top of it was not built.

## The 5 Jun 29 gaps — re-verified Jul 11

| Gap (Jun 29 label) | Jun 29 status | Jul 11 re-verified status |
|---|---|---|
| **G1** real AP2/VerifiableIntent signatures | placeholder | **STILL PLACEHOLDER — confirmed.** `src/ap2/index.ts` line 122-125: `private sign(data: string): string { // Placeholder — real impl uses signingKey with EIP-712 or Ed25519` then a djb2 string-hash `(h << 5) - h + charCodeAt`. Both `AP2Client.sign()` and `VerifiableIntentSigner.sign()` use it. |
| **G2** `paidTool().publishTo([...])` marketplace primitive | not shipped | **not shipped** — no `marketplace/` dir, no `publishTo` in the barrel |
| **G3** buyer-side fiat **onramp** adapter | not shipped | **not shipped** — but the **offramp** side shipped in v0.30 (`stellarAgentKit`). The loop is now half-closed. |
| **G4** framework wrappers (langchain/vercel-ai/crewai/agentkit-migrator) | not shipped | **not shipped** — no framework-wrapper exports |
| **G5** AdapterRegistry DX refactor | not shipped | **not shipped** |

## Implications for "what to build next"

1. **The earn side and the cash-out side both exist** (paidTool + stellarAgentKit). The **missing middle is the money**: an earning ledger + payout primitive + rake. That's the highest-ROI next build because it composes shipped pieces rather than adding new chains.
2. **AP2 is still cosmetic** — the compliance-as-a-service revenue tier is blocked until `sign()` is real (EIP-712 / Ed25519). This is a discrete, well-scoped fix (the placeholder even names the intended implementation).
3. **The federation primitive (G2) is now a distribution lever, not the revenue play** — see [`02`](./02-market-intelligence.md) for why the marketplace layer is crowded.
4. **v0.30's Stellar MGUSD off-ramp is the single most strategically valuable thing shipped since Jun 29** — because it's the cash-out endpoint that makes the payout rail differentiated (no competitor cashes out agent earnings to physical fiat).
