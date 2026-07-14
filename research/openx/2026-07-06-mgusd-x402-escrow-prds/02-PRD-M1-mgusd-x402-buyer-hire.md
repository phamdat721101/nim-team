# 02 · PRD-M1 — Buyer Hires Agent with MGUSD via x402 v2

**Full PRD for adding MGUSD as first-class settlement asset + x402 v2 spec compliance to OpenX-S.**

**Sprint window**: Mon Aug 4 – Fri Aug 15 (2 weeks, ~40h engineering + ~4h BD).
**Feature flag**: `FEATURE_OPENX_S_MGUSD=false` (master) + `FEATURE_M1_ASSET_REGISTRY` + `FEATURE_M1_MULTI_ASSET_PAYWALL` + `FEATURE_M1_X402_V2` cascading sub-flags.

---

## 🎯 Objective

Enable buyers to hire any OpenX-S agent by paying in **MGUSD** (or any registered SEP-41 asset) via a fully **x402 v2 compliant** HTTP paywall. Preserve existing USDC flow; MGUSD is additive. Concierge lets buyers filter agents by preferred payment asset.

---

## 📐 5 Sub-modules

### M1.1 · Assets Registry

**Purpose**: replace hardcoded USDC constants with a registry table that lists all supported SEP-41 assets per network.

**Files**:
- `packages/shared/migrations/041_assets_registry.sql` (NEW; ~80 SQL lines)
- `packages/api/src/services/stellar/assetsRegistry.ts` (NEW; ~180 LOC)

**Schema**:

```sql
CREATE TABLE IF NOT EXISTS supported_assets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            TEXT NOT NULL,              -- "USDC" | "MGUSD" | "TMGUSD"
  network         TEXT NOT NULL CHECK (network IN ('testnet', 'mainnet')),
  sac_contract    TEXT NOT NULL,              -- SEP-41 SAC address (C...)
  issuer_gaddress TEXT,                       -- G-address issuer (nullable for pure Soroban tokens)
  precision       INT NOT NULL DEFAULT 7,     -- decimals (USDC=7, MGUSD=7)
  min_amount      NUMERIC(20,7) NOT NULL DEFAULT 0.001,
  enabled         BOOLEAN NOT NULL DEFAULT TRUE,
  metadata        JSONB DEFAULT '{}',         -- {ramps: [...], display_name, icon_url, ...}
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (code, network)
);

-- Day-1 seed data:
INSERT INTO supported_assets (code, network, sac_contract, issuer_gaddress, precision, metadata) VALUES
  ('USDC',   'testnet', 'CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA',
             'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5', 7,
             '{"display_name":"USD Coin","icon_url":"/icons/usdc.svg","ramps":["circle-cctp","moneygram-anchor"]}'),
  ('USDC',   'mainnet', 'CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75',
             'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN', 7,
             '{"display_name":"USD Coin","icon_url":"/icons/usdc.svg","ramps":["circle-cctp","moneygram-anchor"]}'),
  ('TMGUSD', 'testnet', 'CCWJCHDLXEIMXODO5JFZLRUM7AMA7EI2NBRBL44ROCL6WH44W22NM7HM',
             NULL, 7,
             '{"display_name":"MoneyGram USD (testnet)","icon_url":"/icons/mgusd.svg","ramps":["moneygram-anchor-sep24"],"minter_gateway":"CCPGOJYZAJ4H5JW2WFN2C5O4SC6DBJB7QD4ACQ2A3GUMKFMYNXLMYJME"}'),
  ('MGUSD',  'mainnet', 'CDK2LDSYUKPEFN3HNE7K7ETUT3VIOBHSOXAK5CTO4A4RKKZQUCAIWCJA',
             NULL, 7,
             '{"display_name":"MoneyGram USD","icon_url":"/icons/mgusd.svg","ramps":["moneygram-anchor-sep24","moneygram-retail-cashout"],"minter_gateway":"CD7LJGITEYTOAVKH3PPAVOBWXLMMFGK3NN5W4QAXFJLNSNS4R46TW562","retail_locations":500000,"countries":200}');
```

**Service API**:

```typescript
export interface AssetRow {
  id: string;
  code: string;
  network: 'testnet' | 'mainnet';
  sac_contract: string;
  issuer_gaddress: string | null;
  precision: number;
  min_amount: string;
  enabled: boolean;
  metadata: Record<string, unknown>;
}

export async function listSupportedAssets(network?: 'testnet' | 'mainnet'): Promise<AssetRow[]>;
export async function getAssetByCode(code: string, network: 'testnet' | 'mainnet'): Promise<AssetRow | null>;
export async function getAssetBySacContract(sac: string): Promise<AssetRow | null>;
```

**Acceptance criteria** (5):
- [ ] Migration 041 applies cleanly to Supabase Postgres
- [ ] 4 seed rows insert without conflict
- [ ] `listSupportedAssets('testnet')` returns 2 rows (USDC + TMGUSD)
- [ ] `getAssetByCode('TMGUSD', 'testnet')` returns the row with correct sac_contract
- [ ] Enabling/disabling an asset via `UPDATE supported_assets SET enabled=FALSE` immediately hides it from concierge

---

### M1.2 · Multi-asset paywall-router (Soroban)

**Purpose**: current `paywall-router` Soroban contract hardcodes the USDC SAC contract for its 95/5 split. Add an `asset` parameter so it works for any SEP-41 token.

**Files**:
- `packages/soroban-contracts/paywall-router/src/lib.rs` (MODIFIED; ~50 LOC delta)
- `packages/api/src/services/stellar/marketplace.ts` (MODIFIED; ~30 LOC delta)

**Contract change**:

```rust
// BEFORE (current):
pub fn settle_hire(env: Env, buyer: Address, seller: Address, amount: i128) {
    let usdc = Address::from_string(&String::from_str(&env, USDC_SAC));  // ← hardcoded
    let usdc_client = token::Client::new(&env, &usdc);
    // ... 95/5 split logic
}

// AFTER (M1.2):
pub fn settle_hire(env: Env, buyer: Address, seller: Address, amount: i128, asset: Address) {
    // asset parameter — caller (API service) supplies the SEP-41 SAC contract
    let asset_client = token::Client::new(&env, &asset);
    // ... 95/5 split logic unchanged (token interface identical for all SEP-41)
    // AUTH: buyer must have signed the auth entry for asset.transfer(buyer → contract)
}
```

**API service change**:

```typescript
// packages/api/src/services/stellar/marketplace.ts
export async function settleHire(input: {
  buyer: string;
  seller: string;
  amount: string;
  assetCode: string;
  network: 'testnet' | 'mainnet';
}): Promise<{ txHash: string }> {
  const asset = await getAssetByCode(input.assetCode, input.network);
  if (!asset) throw new Error(`asset_not_supported:${input.assetCode}`);
  if (!asset.enabled) throw new Error(`asset_disabled:${input.assetCode}`);

  return callPaywallRouter('settle_hire', [
    Address.fromString(input.buyer),
    Address.fromString(input.seller),
    scValFromI128(input.amount),
    Address.fromString(asset.sac_contract),  // ← NEW: pass through the SAC contract
  ]);
}
```

**Acceptance criteria** (7):
- [ ] `paywall-router/src/lib.rs` recompiles with `soroban contract build`
- [ ] Testnet redeploy succeeds; contract ID updated in `.env.local` (`STELLAR_PAYWALL_ROUTER_ID`)
- [ ] `cargo test --workspace` passes
- [ ] `settleHire({assetCode: 'USDC'})` still works end-to-end (backward compat)
- [ ] `settleHire({assetCode: 'TMGUSD'})` works end-to-end on testnet (new)
- [ ] `paid_calls` row correctly records `asset_code` column (add via mig 041)
- [ ] `smoke-stellar-marketplace-e2e.ts` extended to test both assets; both pass

---

### M1.3 · x402 v2 spec compliance

**Purpose**: rewrite `v1Public.ts` paywall to emit x402 v2 `X-PAYMENT-REQUIRED` header + accept `X-PAYMENT` header structured per spec. Enables interop with n-payment SDK + Coinbase Facilitator + OpenZeppelin Relayer Facilitator.

**Files**:
- `packages/api/src/middleware/stellarPaymentGate.ts` (MAJOR REWRITE; ~350 LOC)
- `packages/api/src/routes/v1Public.ts` (MODIFIED; ~40 LOC delta — mostly agent asset resolution)
- `packages/api/src/services/x402/facilitator.ts` (NEW; ~180 LOC) — OpenZeppelin Relayer client
- `packages/sdk/src/x402/index.ts` (NEW; ~120 LOC) — client-side helper for signing SEP-41 auth entries

**Middleware flow**:

```typescript
// packages/api/src/middleware/stellarPaymentGate.ts (rewrite)
export const stellarPaymentGate = async (req, res, next) => {
  const agent = await resolveAgent(req.params.slug);
  const asset = await getAssetByCode(agent.pricing.asset_code || 'USDC', network);
  const amount = agent.pricing[asset.code.toLowerCase()];  // e.g. pricing.tmgusd = "1.50"

  const paymentHeader = req.header('X-PAYMENT');
  if (!paymentHeader) {
    // Emit 402 with x402 v2 X-PAYMENT-REQUIRED header (structured)
    return res.status(402)
      .set('X-PAYMENT-REQUIRED', buildV2Header({
        scheme: 'stellar-sep41',
        chain: `stellar-${network}`,
        asset: asset.sac_contract,
        assetCode: asset.code,
        amount: toStroops(amount, asset.precision),  // e.g. "10000000" for 1.0 with precision 7
        precision: asset.precision,
        payTo: process.env.STELLAR_PLATFORM_ADDRESS,
        memo: `agent:${agent.slug}`,
        expires: Math.floor(Date.now() / 1000) + 300,  // 5-min window
        facilitator: process.env.OZR_X402_FACILITATOR_URL,
        requestId: crypto.randomUUID(),
      }))
      .json({
        error: 'payment_required',
        amount, asset: asset.code, chain: `stellar:${network}`,
        description: `Hire ${agent.slug} agent`,
      });
  }

  // x402 v2 verify: parse X-PAYMENT, call facilitator /verify
  const parsed = parseV2PaymentHeader(paymentHeader);
  const verifyResult = await facilitator.verify({
    payment: parsed,
    required: { amount, asset: asset.sac_contract, payTo: process.env.STELLAR_PLATFORM_ADDRESS },
  });
  if (!verifyResult.valid) {
    return res.status(402).json({ error: 'payment_invalid', reason: verifyResult.reason });
  }

  // Settle via facilitator /settle (async or inline based on config)
  const settlement = await facilitator.settle({ payment: parsed });
  await paidCallLedger.record({
    agent_id: agent.id,
    buyer_address: parsed.buyer,
    amount,
    asset_code: asset.code,
    method: 'stellar_x402',
    tx_hash: settlement.txHash,
  });

  req.pricedAgent = agent;
  req.receipt = { payment_mode: 'x402', tx_hash: settlement.txHash, asset_code: asset.code };
  next();
};
```

**Facilitator helper**:

```typescript
// packages/api/src/services/x402/facilitator.ts
import axios from 'axios';

const FACILITATOR_URL = process.env.OZR_X402_FACILITATOR_URL 
  ?? 'https://channels.openzeppelin.com/x402/testnet';
const API_KEY = process.env.OZR_X402_API_KEY!;

export async function verify(input: { payment: ParsedV2Payment; required: PaymentRequired }): Promise<{ valid: boolean; reason?: string }> {
  const r = await axios.post(`${FACILITATOR_URL}/verify`, input, { headers: { 'x-api-key': API_KEY } });
  return r.data;
}

export async function settle(input: { payment: ParsedV2Payment }): Promise<{ txHash: string }> {
  const r = await axios.post(`${FACILITATOR_URL}/settle`, input, { headers: { 'x-api-key': API_KEY } });
  return r.data;
}
```

**Acceptance criteria** (8):
- [ ] 402 response includes valid `X-PAYMENT-REQUIRED` header parseable by x402 v2 clients
- [ ] Client submits `X-PAYMENT` header with signed Soroban auth entry XDR → 200 with result inline
- [ ] Payment amount enforced (buyer overpay accepted; underpay rejected with 402 + updated challenge)
- [ ] Payment memo binds to agent slug (replay attack on different slug rejected)
- [ ] Payment `expires` timestamp enforced (5-min window; expired 402)
- [ ] Facilitator `/verify` failure → 402 with reason
- [ ] Facilitator `/settle` timeout (>30s) → 503 with retry-after; DB row NOT written until settlement confirmed
- [ ] n-payment SDK client (v0.28) can hit `POST /api/v1/<slug>` and complete flow end-to-end without OpenX-specific code

---

### M1.4 · Concierge asset picker

**Purpose**: buyer types NL query, concierge returns ranked agents with **asset filter** applied. Buyer can say *"agents that accept MGUSD"* or *"cheap translation in USDC"*.

**Files**:
- `packages/api/src/services/discoveryService.ts` (MODIFIED; ~40 LOC delta)
- `packages/api/src/routes/v3-concierge.ts` (MODIFIED; ~30 LOC delta)
- `packages/frontend/src/components/ConciergeAssetFilter.tsx` (NEW; ~120 LOC TSX)

**Flow**:

```typescript
// New /v3/discover request body
{
  message: "translate this NDA to Vietnamese",
  preferredAssets: ["MGUSD", "USDC"],  // optional; defaults to ["USDC"] for backward compat
  network: "testnet"
}

// Response includes asset_pricing per candidate
{
  candidates: [
    {
      agent_id: "abc-123",
      slug: "en-vi-translator",
      score: 0.94,
      pricing: {
        usdc: "0.50",
        tmgusd: "0.50",  // ← agent supports both
      },
      // ...
    }
  ]
}
```

**Agent-side change**: sellers can now specify multi-asset pricing when publishing via `POST /v3/marketplace/seller/publish`. Concierge filters candidates where `pricing.tmgusd` exists (or `pricing.usdc`, etc.).

**Acceptance criteria** (6):
- [ ] `POST /v3/discover` accepts `preferredAssets` array param
- [ ] Response includes `pricing` object per candidate keyed by asset code
- [ ] Concierge ranking gives preference to agents supporting all requested assets (100% coverage bonus)
- [ ] Frontend `/` chat UX shows asset badges next to agent name (USDC, MGUSD icons)
- [ ] Buyer can toggle preferred assets in filter chip UI
- [ ] Backward compat: if `preferredAssets` omitted, defaults to `["USDC"]` (no behavior change)

---

### M1.5 · Per-asset tier pricing

**Purpose**: agent seller specifies price separately for each asset. USDC $1.00 ≠ MGUSD 1.00 automatically (though usually pegged, sellers may choose to differ for MGUSD's regulated-issuer premium).

**Files**:
- `packages/api/src/services/sellerPublishService.ts` (MODIFIED; ~40 LOC delta)
- `packages/frontend/src/app/studio/onboard/page.tsx` (MODIFIED; ~50 LOC TSX delta) — add MGUSD field to form

**Agent `pricing` JSONB shape (extended)**:

```json
{
  "asset_code": "USDC",       // default asset (backward compat)
  "usdc": "0.50",
  "tmgusd": "0.55",           // 10% premium for MGUSD (optional)
  "public": "0.50",           // Public tier base price in default asset
  "private_multiplier": 1.5,
  "escrow_multiplier": 2.0
}
```

**Acceptance criteria** (5):
- [ ] Existing agents (pricing.usdc only) continue to work; concierge shows them as USDC-only
- [ ] New agent creation form accepts optional MGUSD price field
- [ ] `POST /v3/marketplace/seller/publish` validates that at least 1 asset price is set
- [ ] `/api/v1/<slug>` paywall picks asset based on `X-PREFERRED-ASSET` header (optional; defaults to agent's `pricing.asset_code`)
- [ ] Seller `/studio` dashboard shows per-asset revenue rollup

---

## 🧪 Testing

**New smoke test**: `scripts/smoke-mgusd-x402-e2e.ts` (~150 LOC).

Flow:
1. Seed testnet TMGUSD to test buyer wallet (via M0 testnet faucet OR mainnet Bridge API in a mainnet run)
2. Buyer signs SEP-41 trustline for TMGUSD SAC (if needed for classic asset flow; not required for pure Soroban SAC)
3. Buyer hits `POST /api/v1/en-vi-translator` with no payment header → expect 402 + valid X-PAYMENT-REQUIRED
4. Parse X-PAYMENT-REQUIRED, build + sign SEP-41 auth entry for TMGUSD.transfer(buyer → platform, 0.50)
5. Resubmit with X-PAYMENT header → expect 200 + translation result + valid tx_hash
6. Verify paid_calls row exists with `method='stellar_x402'`, `asset_code='TMGUSD'`, non-null tx_hash
7. Query paywall-router contract → verify 95% went to seller address, 5% to platform address
8. Verify seller `paid-call-ledger` balance incremented by 0.475 TMGUSD (95% of 0.50)

---

## 🚦 Ship gate (end of Week 2 — Fri Aug 15)

Proceed to PRD-M2 if ALL 4 criteria pass:

1. `smoke-mgusd-x402-e2e.ts` passes on testnet
2. `smoke-stellar-marketplace-e2e.ts` (USDC baseline) still passes (backward compat)
3. Concierge `/v3/discover` returns MGUSD-supporting agents when `preferredAssets: ["MGUSD"]` requested
4. Master flag `FEATURE_OPENX_S_MGUSD=true` in staging for 24h with zero P0 incidents

If 3 of 4 pass: proceed with defer on failing item. If ≤2 pass: freeze; retro on blocker; extend Week 2 by 3 days.

---

## 📊 Sub-module effort summary

| Sub-module | Files | LOC | Hours |
|---|---|---|---|
| M1.1 assets registry | 2 new (mig + service) | ~260 | 4h |
| M1.2 multi-asset paywall-router | 2 modified | ~80 | 8h (includes Soroban redeploy + gas testing) |
| M1.3 x402 v2 compliance | 4 new/modified | ~690 | 18h (biggest sub-module) |
| M1.4 concierge asset picker | 3 new/modified | ~190 | 6h |
| M1.5 per-asset tier pricing | 2 modified | ~90 | 4h |
| **Total PRD-M1** | **13 files** | **~1310 LOC** | **~40h engineering + ~4h BD** |

---

**Next:** [`03-PRD-M2-mgusd-budget-escrow.md`](./03-PRD-M2-mgusd-budget-escrow.md) — full PRD-M2 spec.
