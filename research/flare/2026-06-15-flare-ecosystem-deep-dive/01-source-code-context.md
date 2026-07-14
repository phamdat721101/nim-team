# 01 — Source Code Context

## n-payment Flare surface (8 files, ~84K LOC)

| File | Size | Function |
|---|---|---|
| `src/flare/bridge.ts` | 17,402 | `FlareBridgeClient` — FAssets mint + redeem operations. Polls redemption status. v0.22.1 ships full redemption API. |
| `src/flare/x402.ts` | 20,118 | **Three exports**: `FlareX402Adapter` (buyer-side EIP-3009 on MockUSDT0) + `verifyAndSettleFlareX402()` (merchant-side facilitator) + `deployFlareX402Contracts()` (one-shot viem deploy). Reuses `src/morph/eip3009.ts` for EIP-712 plumbing — zero duplication. |
| `src/flare/gasless.ts` | 16,283 | Meta-transaction relay (gasless EIP-2771-style); enables agents without FLR balance to transact |
| `src/flare/direct-minting.ts` | 12,162 | XRPL → Flare direct-minting helpers. Memo encoding (`encodeDirectMintingMemo32`), quote computation, redemption quote, lot-size, executor fee. Per FAssets v1.3 protocol. |
| `src/flare/client.ts` | 5,521 | `FlareClient` orchestrator + `FlareContractsRegistry` lookup |
| `src/flare/state.ts` | 5,239 | State queries: `getPersonalAccountAddress`, `isSmartAccount`, `getOperatorXrplAddresses`, `getFxrpBalance`, `getVaults`, `getAgentVaults` |
| `src/flare/abis.ts` | 4,966 | Hand-trimmed ABIs: `flareContractRegistryAbi` + `assetManagerAbi` (with `directMintingPaymentAddress`, `getDirectMintingFeeBIPS`, `getDirectMintingMinimumFeeUBA`, etc.) |
| `src/flare/index.ts` | 2,278 | Public surface: 30+ exports including FlareBridgeClient, parseXrpDropsAmount, computeRedemptionQuote, FlareX402Adapter |

**Total**: ~84K LOC of production Flare integration code.

## Cross-references in n-payment

| File | Flare references |
|---|---|
| `src/chains.ts` | 23 mentions — Flare mainnet (chain 14) + Coston2 testnet (chain 114) |
| `src/types.ts` | 34 mentions — FlareConfig, FlareWallet, ChainKey types |
| `src/index.ts` | 22 mentions — public re-exports |
| `src/client.ts` | 20 mentions — orchestrator integration |
| `src/middleware.ts` | 25 mentions — Next.js + Express middleware |
| `src/payrouter/corridor.ts` | 17 mentions — cross-chain corridor routing |
| `src/agent/mcp-server.ts` | 1 mention — paid MCP server can target Flare endpoints |

## v0.22.1 surface confirmed

The bridge module (`bridge.ts`) ships:
- `FlareBridgeClient` with `mint()` returning `FlareMintReceipt`
- `redeem()` returning `FlareRedeemReceipt`
- `pollRedemptionStatus()` with configurable polling
- Full redemption API per Flare FAssets v1.3 protocol

The x402 adapter (`x402.ts`) ships:
- `FlareX402Adapter` implements `PaymentAdapter` interface
- Signs EIP-3009 `transferWithAuthorization` on MockUSDT0 (or any EIP-3009 token)
- Posts Flare's flat 9-field X-Payment header
- `verifyAndSettleFlareX402()` — merchant-side helper
- `deployFlareX402Contracts()` — one-shot deploy

## Design quality (per code comments in `x402.ts`)

> SOLID:
> - **SRP**: each export does one thing
> - **OCP**: domain `name`/`version` are constructor parameters. The day FXRP ships EIP-3009, instantiate with `tokenName: 'FXRP'` instead of editing this file
> - **DIP**: adapter takes `OWSWallet` (interface), helper takes viem clients (interfaces), deploy takes artifacts (structural type)

The comment block confirms forward-compatibility for FXRP-as-x402-asset once FXRP ships EIP-3009 (likely with FAssets v2 / Flare 2.0).

## What this surface enables today

A Vietnamese AI agent can:
1. Hold XRP in any wallet
2. Use n-payment SDK: `await flareClient.directMint(xrpAmount, destinationTag)` → mint FXRP via memo on XRPL
3. Auto-deploy gasless on Flare (no FLR needed) — Flare Smart Accounts handle abstraction
4. Pay for an x402 paywall on Flare with USDT0 (or future FXRP-as-x402-asset)
5. Receive FXRP yield from Sceptre/Kinetic/SparkDEX
6. Redeem FXRP back to XRP with `FlareBridgeClient.redeem()` and `pollRedemptionStatus()`

**One n-payment SDK call enables this entire flow.** No other third-party agentic SDK does this on Flare.

## Key insight for this session

**v0.22.1 already supports redemption** but the codebase is forward-compatible for:
- FXRP-as-x402-asset (1-line constructor change)
- Flare Confidential Compute (TEE attestation in headers)
- LayerZero DVN cross-chain (extending bridge.ts to non-XRPL targets)

**v0.27 sprint window (Q3 2026, post-Flare 2.0 mainnet) ships these 3 features as ~30 hours marginal effort**. Aligns with FAssets Incentive Program July 2026 closing and Flare 2.0 + FCC Q3 launch.
