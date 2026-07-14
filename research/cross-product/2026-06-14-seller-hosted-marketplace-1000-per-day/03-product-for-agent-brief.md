# 03 · Product-for-agent learning brief — what the AI agent should learn

> Pham asked us to "update latest context for project to learn product for agent". This file is the **canonical brief** that should be installed in `bd-team/_brain/product/` and every product monorepo's `_brain/`. It's the "if you read one file before working, read this" file.

## The product (one paragraph, locked sentence)

**OpenX is the privacy-first marketplace for AI agents on the multichain web3 economy. Sellers host their own AI agents — wrapping their service in `@phamnim/web3-webmcp` to get a paid x402-USDC endpoint with FHE/MPC privacy as needed — and register the endpoint URL on OpenX. The marketplace catalog stores the metadata, the buyer concierge picks the right agent, the buyer signs one EIP-712 + Permit2 (or one PTB on Sui) to pay the seller's wallet directly, and the marketplace earns from a Silver/Gold subscription tier for sellers (verification + discovery + ERC-8004 reputation + escrow option). Settlement runs on XRPL + Flare for the top-priority agentic-RWA channel, GOAT + Initia for BTC/iUSD self-funding agents, and Arbitrum + Sui for the marketplace platform itself. The only marketplace where (a) the seller owns their compute and their model provider, (b) the buyer prompt is FHE-encrypted into a Phala TEE the seller chose, and (c) settlement defaults to RLUSD on XRPL with sub-cent gas.**

## The 3 monorepos

| Monorepo | Path | Role | Agent should know |
|---|---|---|---|
| `arb-mem` | `/Users/phamdat/privacy/arb-mem` | Arbitrum-side **catalog + buyer concierge + reputation engine + receipt verifier**. NOT the seller's compute. | 31 surfaces shipped; `services/discoveryService.ts` is the LLM concierge; `routes/v3-marketplace.ts` is the wizard endpoint; `sellerPublishService.ts` is the single insertion point; gasless onboard via PRD-19 `chain-relayer` worker; permit-auth via PRD-18 `mintOnboardPermit`. |
| `fhe-ai-context` | `/Users/phamdat/privacy/fhe-ai-context` | Sui-side sister of arb-mem. Same role, Sui Move + Walrus + Seal stack. Cherry-pick after arb-mem ships. | Mirrors arb-mem; new Supabase migration Jun 14; OpenLoop v0.1 PRD package contains the Sui Move module spec for the Sui-side equivalent. |
| `web-mcp` | `/Users/phamdat/pqd/web-mcp` | The seller's SDK. **Not the marketplace.** Sellers `npm i @phamnim/web3-webmcp` to wrap their service in a paid x402 MCP endpoint. v0.1.0-alpha shipped 2026-06-14. | 15 web3 primitives; 4 wallet adapters; MCP emitter; freemium $5 USDC/mo; 56/56 tests; embedded-postgres for one-command dev; Docker Compose for deploy; ≤268 LOC per file. |

## The 3 priority chain pairs (ranked)

### Top-1: XRPL + Flare

- **Why:** XLS-x402-on-XRPL Anchor A standard (44/45 Gstack); MPT v0.26 PRD (45/45 single-play workspace top); RLUSD institutional anchor (~$275M weekly net inflow); Flare FAssets + FXRP wraps XRP into ERC-20 → composable with arb-mem's EVM contracts; **empty Vietnamese-language XRPL ambassador surface**; Wave 9 Grants ($25-200K); Tenity XRPL Accelerator ($200K cohort × 2/year); XRPL Japan Community Day Jun 21 ($10K demo prize, **1 week away from this session**).
- **What ships:** seller wraps their XRPL or Flare service in `@phamnim/web3-webmcp`; buyer pays in RLUSD (XRPL) or USDC.e (Flare); marketplace records receipt via XLS-x402 envelope (XRPL native) or x402 EIP-3009 (Flare EVM).
- **Q3 weighted pipeline:** $245K floor / $610K with pilots.

### Top-2: GOAT + Initia

- **Why:** `agent-payment` skill already ships GOAT BTC lending tools (BTC LP, lending, withdraw); Initia v0.23 iUSD self-funding loop in PRD with $100K Foundation grant + LayerZero Mosaic $25K + Cabal/Echelon partner DMs queued. Both unlock the BTC-native and Cosmos-native agent-payment flows that XRPL doesn't.
- **What ships:** seller deploys an Initia-MoveVM or GOAT-EVM service; pays in iUSD or BTC-LP yield; marketplace records receipt via x402 + Initia Cosmos-msgsend or GOAT EVM transferWithAuthorization.
- **Q3 weighted pipeline:** $130K floor / $200K with pilots.

### Top-3: Arbitrum + Sui

- **Why:** the marketplace platform itself runs on Arbitrum (arb-mem) + Sui (fhe-ai-context). This is foundation, not new cash.
- **What ships:** the marketplace catalog. Already in production.
- **Cash line:** subscription revenue from sellers + 5% take from buyer flows; this is the *base* revenue, not the priority deals.

## The seller-hosted-agent flow (one diagram)

```
                  ┌────────────────────────────────────────────────┐
                  │            Seller (any developer)              │
                  │   1. npm i @phamnim/web3-webmcp                │
                  │   2. Wrap service: definePrimitive(...)        │
                  │   3. emit-mcp -o ./mcp-server.ts (optional)    │
                  │   4. Deploy to Vercel/Cloudflare/AWS/own VPS   │
                  │   5. Pay $5 USDC/mo upgrade to Pro tier        │
                  └────────────────────┬───────────────────────────┘
                                       │
                                       │ (registers endpoint URL)
                                       ▼
        ┌──────────────────────────────────────────────────────────────┐
        │  OpenX marketplace (arb-mem on Arbitrum + fhe-ai-context Sui) │
        │  Stores: { slug, endpoint_url, manifest_hash, payment_terms,  │
        │            seller_wallet, verification_tier }                 │
        │  Buyer concierge picks right agent (LLM-ranked)              │
        │  Marketplace fee: $50-200/mo Silver/Gold seller subscription │
        └──────────────────────────────────────────────────────────────┘
                                       │
                                       │ (concierge returns endpoint URL)
                                       ▼
                  ┌────────────────────────────────────────────────┐
                  │            Buyer (any AI agent or user)        │
                  │   1. POST seller_endpoint with x402 payload    │
                  │   2. Sign EIP-712 + Permit2 (or PTB on Sui)    │
                  │   3. USDC/RLUSD/iUSD goes to seller_wallet     │
                  │   4. Get response with tee_attestation +       │
                  │      receipt_id                                │
                  └────────────────────┬───────────────────────────┘
                                       │
                                       │ (signed receipt to marketplace)
                                       ▼
                       ERC-8004 reputation update
                       paid_calls.endpoint_kind='hosted-by-seller'
```

## What the agent should NOT do (anti-patterns to avoid)

1. ❌ Don't run inference on the marketplace API. The marketplace is a catalog, not a runtime.
2. ❌ Don't add new chain integrations to `web-mcp` without first checking `n-payment` adapter coverage. `n-payment` is the truth for chain coverage; `web-mcp` wraps it.
3. ❌ Don't add new endpoints to `arb-mem` API for seller-hosted flows; extend `routes/v3-marketplace.ts` (that's the single insertion point).
4. ❌ Don't add new contracts to `arb-mem` for the pivot beyond `SellerEndpointRegistry.sol`. Keep the Solidity surface tight.
5. ❌ Don't break byte-identical rollback. Every new feature ships behind a feature flag (`FEATURE_SELLER_HOSTED=false` is the new flag for this session's pivot).
6. ❌ Don't write per-package loggers, per-package error classes, ORMs, axios. Follow `web-mcp/AGENTS.md` golden rules: one Primitive base, one WalletAdapter, one error class, files <200 LOC.

## The 5 things every agent should know how to find quickly

| Need | File path |
|---|---|
| Seller-onboarding 5-step wizard logic | `arb-mem/packages/frontend/src/app/seller/onboard/page.tsx` |
| Atomic seller publish (DB transaction) | `arb-mem/packages/api/src/services/sellerPublishService.ts` |
| Buyer concierge LLM-ranking | `arb-mem/packages/api/src/services/discoveryService.ts` |
| x402 paywall middleware | `arb-mem/packages/api/src/middleware/x402.ts` |
| MCP tools registry (the agent-readable surface) | `arb-mem/packages/sdk/src/mcp/tools.ts` |

## The 5 things web-mcp ships that arb-mem does not

| Capability | Where in web-mcp |
|---|---|
| `definePrimitive` base for new tools | `packages/shared/src/primitive.ts` |
| 4 wallet adapters (wagmi/walletconnect/privy/rainbowkit) | `packages/sdk/src/adapters/*.ts` |
| MCP server emitter (filters by `serverCompatible`) | `packages/sdk/src/emitter/index.ts` |
| Static-fetch website scanner (15 detectors, <1s p95) | `packages/scanner/src/*.ts` |
| Atomic Postgres `consume_free_quota(uuid)` SQL function | `supabase/migrations/20260614000001_init.sql` |

## The 5 things arb-mem ships that web-mcp does not

| Capability | Where in arb-mem |
|---|---|
| Buyer-side LLM concierge | `packages/api/src/services/discoveryService.ts` |
| 8 settlement rails (x402 + mpp + sui_usdc + RLUSD + iUSD + MGUSD + Stripe Connect + Permit2) | `packages/sdk/src/payment/*.ts` |
| Fhenix CoFHE FHE-wrapped key custody | `packages/contracts/contracts/v2/BrainKeyVaultV2.sol` |
| L1-L5 cognitive memory schema | `packages/api/src/services/cognitiveMemoryService.ts` |
| ERC-8004 KYA header parser middleware | `packages/api/src/middleware/agent-kya.ts` |

## The 5 things bd-team ships (this session changes 2 of them)

| Capability | Where in bd-team |
|---|---|
| 30-day research history, 25 sessions | `bd-team/research/<topic>/<YYYY-MM-DD-slug>/` |
| brain-skill ingestion of sources | `bd-team/_ingest/` |
| Gstack 15-frame application | `_templates/` + every session's frame mapping file |
| **Cross-product brain federation (NEW this session)** | `bd-team/_brain/federation/` (to install Mon Jun 16) |
| **lighthouse-pipeline tracker (NEW this session)** | `bd-team/_brain/sales/lighthouse-pipeline.md` (to install Mon Jun 16) |

## The single instruction every agent must follow when adding to the marketplace

**Read `arb-mem/docs/PROJECT_CONTEXT.md` BEFORE writing code.** That file is the 31-surface lifecycle table; every new feature must (a) cite an existing surface or (b) declare itself as a new entry with stage = `stub` → `shipped` lifecycle. No surface changes are allowed without a corresponding `PROJECT_CONTEXT.md` patch in the same PR.

## When in doubt

1. Refer to `web-mcp/PRODUCT.md` for the locked product thesis.
2. Refer to `web-mcp/AGENTS.md` for the contributor rules.
3. Refer to `arb-mem/docs/PROJECT_CONTEXT.md` for the lifecycle ground truth.
4. Refer to `bd-team/research/cross-product/2026-06-14-seller-hosted-marketplace-1000-per-day/` (this session) for the BD ground truth.
5. Refer to `bd-team/research/cross-product/2026-06-09-ai-native-upgrade-plan/` for the workflow upgrade plan (Theo Taba 3 primitives).

The product wins by being **deployable in `docker compose up`**, **understandable in 5 minutes**, and **callable by any AI agent in 1 line of MCP** — not by being feature-rich. Every PR should remove more code than it adds when possible.
