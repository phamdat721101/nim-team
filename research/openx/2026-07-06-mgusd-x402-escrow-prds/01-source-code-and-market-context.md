# 01 · Source-code + Market Context

**Ground-truth state of OpenX-S as of Jul 6 2026 + MGUSD contract addresses verified + x402 v2 spec locked.**

---

## 🏗️ Source-code re-scan: OpenX-S current state (Jul 2 last commit)

Read from `/Users/phamdat/openx/stellar-openx/` on Mon Jul 6 21:30 VN. All claims verified against source.

### 📦 Package layout

`packages/{soroban-contracts, circuits, api, frontend, sdk, shared}` — 6 workspace packages.

### 🔗 Soroban contracts (all deployed testnet)

| Contract | Testnet Address | LOC | Role |
|---|---|---|---|
| **agent-registry** | `CCZHK4EI…4WBH` | ~150 Rust | agent slug + price + seller + manifest hash |
| **paywall-router** | `CCGK4WJF…4QMV` | ~200 Rust | Public-tier 95/5 split settlement (USDC only) |
| **paid-call-ledger** | `CCLYNEHM…T2DF` | ~180 Rust | per-agent revenue tracking + seller withdrawal |

Plus **Nethermind Privacy Pool (5 external audited contracts)** and **Trustless Work per-hire deployed escrows** (each hire spawns a fresh Soroban contract via TW API).

### 🗄️ Migrations (42 total, latest Jul 2)

- `037_credit_system.sql` — credit pool for buyer-side topup
- `038_strip_fhe_add_stellar.sql` — Stellar-native pivot (dropped Fhenix CoFHE)
- `039_zk_commitment.sql` + `039_hire_escrows.sql` — Private + Escrow tiers
- `040_paid_calls_add_escrow.sql` — extended paid_calls method enum

### 🌐 API routes

- `v1Public.ts` — `POST /api/v1/<slug>` paywall (x402-ish; needs v2 spec compliance for MGUSD support)
- `v3-marketplace.ts` (30K LOC) — marketplace + escrow management endpoints
- `v3-concierge.ts` — NL-to-agent concierge
- `credits-topup.ts` — buyer credit topup via Coinflow/anchor

### 🛠️ Services

- `stellar/client.ts` — Stellar Horizon client
- `stellar/marketplace.ts` (9K LOC) — Soroban contract invocations
- `stellar/privacyPool.ts` (5.9K LOC) — Privacy Pool integration
- `stellar/anchorOnramp.ts` — SEP-24 anchor client
- `trustlessWork/escrowService.ts` (20K LOC) — TW single-release escrow lifecycle
- `trustlessWork/client.ts` (8K LOC) — TW HTTP transport
- `zk/verifier.ts` — Groth16 verifier
- `paidCallLedger.ts` — paid_calls table writes
- `sellerPublishService.ts` — publish agent flow
- `conciergeOnboardService.ts` (18K LOC) — NL onboarding + concierge

### 💵 Current settlement asset (single, USDC-only)

- **USDC SEP-41 SAC contract (testnet)**: `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`
- **USDC issuer G-address (testnet)**: `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`
- **USDC SEP-41 SAC contract (mainnet)**: `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75`
- Hardcoded in `escrowService.ts` (`USDC_ISSUERS` map) + `stellar/client.ts` (`USDC_CONTRACT`)

### 🎨 Frontend

- Next.js 14 · Freighter/Albedo/Hana wallet support · SEP-41 auth-entry signing
- `/studio` — buyer inbox + seller queue + agent management
- `/api/v1/<slug>` — HTTP paywall entrypoint

### 🧪 Regression tests

- `smoke-stellar-marketplace-e2e.ts` — Public tier
- `smoke-stellar-privacy-pool-e2e.ts` + `smoke-zk-e2e.ts` — Private tier
- `smoke-trustless-escrow-e2e.ts` — Escrow tier
- `smoke-coinflow-stellar-e2e.ts` — Fiat onramp
- `smoke-translator-e2e.ts` — Lighthouse agent (EN→VI translator)
- All pass Jul 2 baseline.

### 📈 What's proven at scale

- ✅ **Public tier**: paywall-router 95/5 split working; sub-cent gas; ~5s settlement
- ✅ **Private tier**: Groth16 proof verified server-side + agent-bound + replay-proof (`paid_calls.zk_commitment UNIQUE`)
- ✅ **Escrow tier**: TW single-release lifecycle full 8-state machine + self-healing (queries USDC SAC balance on every read)
- ✅ **3-wallet support**: Freighter (browser extension) + Albedo (web) + Hana (mobile) all auth-entry signing capable

### 📉 What's the gap

- ❌ **All 3 tiers hardcoded USDC** — asset address is a constant, not a parameter
- ❌ **`v1Public.ts` paywall is NOT x402 v2 spec-compliant** — uses ad-hoc paywall challenge, not the standardized `X-PAYMENT-REQUIRED` header format
- ❌ **No multi-asset paywall-router** — 95/5 split logic only works for USDC SAC contract
- ❌ **No BudgetVault contract** — each hire = fresh wallet signature; no deposit-once-hire-many flow
- ❌ **Concierge ranks agents without asset filter** — buyer can't say "show me agents priced in MGUSD"

**This is exactly what PRD-M1 + PRD-M2 fix.**

---

## 💵 MGUSD contract addresses (VERIFIED Jul 6 2026)

Source: [docs.m0.org/resources/addresses/mgusd-platform](https://docs.m0.org/resources/addresses/mgusd-platform) — canonical.

### 🌟 Testnet (asset code: **TMGUSD**)

| Contract | Address | Explorer |
|---|---|---|
| **MGUSD Minter Gateway** | `CCPGOJYZAJ4H5JW2WFN2C5O4SC6DBJB7QD4ACQ2A3GUMKFMYNXLMYJME` | [stellar.expert](https://stellar.expert/explorer/testnet/contract/CCPGOJYZAJ4H5JW2WFN2C5O4SC6DBJB7QD4ACQ2A3GUMKFMYNXLMYJME) |
| **MGUSD SAC** (SEP-41) | `CCWJCHDLXEIMXODO5JFZLRUM7AMA7EI2NBRBL44ROCL6WH44W22NM7HM` | [stellar.expert](https://stellar.expert/explorer/testnet/contract/CCWJCHDLXEIMXODO5JFZLRUM7AMA7EI2NBRBL44ROCL6WH44W22NM7HM) |

### 🌟 Mainnet (asset code: **MGUSD**)

| Contract | Address | Explorer |
|---|---|---|
| **MGUSD Minter Gateway** | `CD7LJGITEYTOAVKH3PPAVOBWXLMMFGK3NN5W4QAXFJLNSNS4R46TW562` | [stellar.expert](https://stellar.expert/explorer/public/contract/CD7LJGITEYTOAVKH3PPAVOBWXLMMFGK3NN5W4QAXFJLNSNS4R46TW562) |
| **MGUSD SAC** (SEP-41) | `CDK2LDSYUKPEFN3HNE7K7ETUT3VIOBHSOXAK5CTO4A4RKKZQUCAIWCJA` | [stellar.expert](https://stellar.expert/explorer/public/contract/CDK2LDSYUKPEFN3HNE7K7ETUT3VIOBHSOXAK5CTO4A4RKKZQUCAIWCJA) |

### 🏗️ MGUSD architecture (per M0 docs)

- **Stellar Asset Contract (SAC)** = holds balances, handles standard SEP-41 transfers
- **Minter Gateway** = Soroban smart contract; sole authority for supply changes + yield accrual + compliance controls
- **Bridge (Stripe co)** = regulated USD reserves + fiat rails
- **Fireblocks** = MPC custody for issuer + operational wallets
- **MoneyGram distribution** = 500K retail agents + non-custodial wallet in MoneyGram app

**For OpenX-S integration**: we only interact with the **SAC contract** (standard SEP-41 transfer + auth entry signing). Minter Gateway is issuer-authority-only; we don't call it directly.

---

## 🔧 x402 v2 spec (locked from stellar.org + Coinbase docs)

Sources: [developers.stellar.org/docs/build/agentic-payments/x402](https://developers.stellar.org/docs/build/agentic-payments/x402) + [ai-agent-economy.hashnode.dev](https://ai-agent-economy.hashnode.dev/x402-v2-complete-guide-no-more-version-confusion) + [x402.org spec](https://www.x402.org/).

### 📤 x402 v2 flow on Stellar

**Step 1**: client requests resource (no payment header):
```http
POST /api/v1/en-vi-translator HTTP/2
Host: api.openx-s.example
Content-Type: application/json

{"question": "Translate 'hello' to Vietnamese"}
```

**Step 2**: server returns 402 with `X-PAYMENT-REQUIRED` header (v2 structured format):
```http
HTTP/2 402 Payment Required
X-PAYMENT-REQUIRED: v=2;scheme=stellar-sep41;
  chain=stellar-testnet;
  asset=CCWJCHDLXEIMXODO5JFZLRUM7AMA7EI2NBRBL44ROCL6WH44W22NM7HM;
  asset-code=TMGUSD;
  amount=1000000;
  precision=7;
  payTo=GAMURX2WC7IUYREU374TEPDLGV3YLK6HUVNTJBP5HYLTQHOCS4A4L5QZ;
  memo=agent:en-vi-translator;
  expires=1780000000;
  facilitator=https://channels.openzeppelin.com/x402/testnet;
  request-id=abc123
Content-Type: application/json

{
  "error": "payment_required",
  "amount": "0.10",
  "asset": "TMGUSD",
  "chain": "stellar:testnet",
  "description": "Hire en-vi-translator agent — 1 task"
}
```

**Step 3**: client signs SEP-41 auth entry (via Freighter/Albedo/Hana) and resubmits:
```http
POST /api/v1/en-vi-translator HTTP/2
X-PAYMENT: <base64-encoded signed Soroban auth entry XDR>
Content-Type: application/json

{"question": "Translate 'hello' to Vietnamese"}
```

**Step 4**: server verifies + settles via OpenZeppelin Relayer Facilitator → 200 with result inline.

### 🔑 x402 v2 vs v1 breaking changes (relevant for OpenX-S)

| Aspect | v1 | v2 |
|---|---|---|
| Payment header | `X-PAYMENT` base64 JSON | `X-PAYMENT` structured binary/XDR |
| Required response header | body-only JSON | `X-PAYMENT-REQUIRED` structured header |
| Facilitator model | single hardcoded facilitator | multi-facilitator + discovery |
| Signature scheme | ad-hoc | EIP-712 typed data (EVM) / SEP-41 auth entry (Stellar) |
| Token support | USDC on Base only | any SEP-41 on Stellar / any ERC-20 on EVM |
| Settlement | immediate | deferred (batch mode) option |

### 🛠️ Facilitator options for OpenX-S

- **Coinbase x402 Facilitator** — Stellar testnet ONLY (sponsored fees); good for pre-launch dev
- **OpenZeppelin Relayer x402 Plugin** — testnet + mainnet; supports x402 v2; used in production; requires API key from `channels.openzeppelin.com/gen`

**Decision for PRD-M1**: use OpenZeppelin Relayer for both testnet (`channels.openzeppelin.com/x402/testnet`) and mainnet (`channels.openzeppelin.com/x402`). Fall back to direct SAC transfer if Facilitator is down.

---

## 🎁 Trustless Work integration (verified Jul 6)

Source: [docs.trustlesswork.com](https://docs.trustlesswork.com) + existing `escrowService.ts` implementation.

### 🔑 Key facts

- **API endpoint (testnet)**: `https://dev.api.trustlesswork.com`
- **API endpoint (mainnet)**: `https://api.trustlesswork.com`
- **Model**: each hire = fresh Soroban contract deployed via TW API
- **Asset-agnostic**: TW accepts any Soroban SAC contract as the deposit asset — swap USDC SAC for MGUSD SAC = 1-line config change
- **Lifecycle**: 8-state machine (`deploying → funded → answered → approved → released` OR `→ disputed → resolved`)
- **Buyer signs 4 tx**: deploy · fund · approve · release (or dispute)
- **Self-healing**: escrowService polls USDC SAC balance on every read; if 0 → row auto-transitions

### 📊 What PRD-M2 does differently from PRD-T (existing TW single-release)

- **PRD-T** = single-release escrow (1 hire = 1 escrow contract = 4 buyer signatures + full lifecycle per hire)
- **PRD-M2** = **budget escrow** (1 vault contract = many hires = 1 deposit signature upfront + 1 withdrawal signature at end + server-side per-hire deductions)

PRD-T stays live for **high-value single hires** where buyer wants full lifecycle control per hire. PRD-M2 layers on top for **multi-hire budget management** where per-hire signature UX is friction.

**They coexist. Same DB table (`hire_escrows`) tracks both; new column `vault_id` FK-references `budget_vaults.id` when hire came from a vault. NULL for direct-hire escrows.**

---

## 🌐 x402 + MGUSD unblock check

**Question**: does x402 on Stellar accept MGUSD as SEP-41 asset without protocol modifications?

**Answer**: **YES**. Per stellar.org/docs/build/agentic-payments/x402:
> *"x402 on Stellar supports any SEP-41 compliant token. The default is USDC."*

MGUSD SAC (`CCWJCHDLX…7HM` testnet · `CDK2LDSY…WCJA` mainnet) is a fully SEP-41-compliant Stellar Asset Contract. Zero protocol modifications required. OpenZeppelin Relayer Facilitator accepts arbitrary SEP-41 asset addresses via the `asset` parameter in facilitator config.

---

## 🎯 Summary: 3 unblock signals + 4 gaps + 2 PRDs

**Unblocked**:
- ✅ MGUSD SEP-41 addresses live (testnet TMGUSD SAC · mainnet MGUSD SAC)
- ✅ x402 v2 spec supports any SEP-41 on Stellar
- ✅ Trustless Work SDK is asset-agnostic (Soroban SAC swap only)

**Gaps in OpenX-S today**:
- 🔴 All 3 tiers hardcoded USDC (paywall-router + paid-call-ledger + escrowService)
- 🔴 v1Public.ts paywall not x402 v2 spec-compliant (ad-hoc format)
- 🔴 No BudgetVault contract (per-hire signature UX)
- 🔴 Concierge doesn't filter by asset

**2 PRDs close all 4 gaps**:
- **PRD-M1** (Aug 4-15) fills gaps 1-2 (multi-asset paywall + x402 v2 compliance) + gap 4 (concierge asset filter)
- **PRD-M2** (Aug 18 – Sep 5) fills gap 3 (BudgetVault + deposit-once-hire-many)

---

**Next:** [`02-PRD-M1-mgusd-x402-buyer-hire.md`](./02-PRD-M1-mgusd-x402-buyer-hire.md) — full PRD-M1 spec.
