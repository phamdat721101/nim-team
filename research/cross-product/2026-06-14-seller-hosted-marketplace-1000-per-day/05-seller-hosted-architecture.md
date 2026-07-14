# 05 · Seller-hosted agent architecture — the pivot

> The single architectural change of this session: **stop hosting sellers' agents on the marketplace API; let sellers host their own and become the catalog instead.** This file is the implementation spec.

## A · The single-paragraph technical pivot

Today's `arb-mem` runs the inference (`packages/api/src/services/chat.ts`) for every published agent. The seller pays nothing; the platform pays Phala TEE + Bedrock + AWS bandwidth + AWS compute + Postgres for every buyer query. **This puts the marketplace's gross margin at risk and locks the seller into our compute provider choices.** Tomorrow's `arb-mem` stores `{slug, endpoint_url, manifest_hash, payment_terms, seller_wallet, verification_tier}` instead of the manifest+brain runtime. The seller deploys a `web-mcp`-emitted endpoint to their own Vercel/Cloudflare/AWS/VPS, pays a $50-200/mo subscription for the Silver/Gold tier, and pockets 100% of the buyer's x402-USDC payment minus the marketplace's optional 5% receipt-based take. The platform owns distribution + reputation + escrow; the seller owns compute + model + privacy.

## B · The 6 file edits in `arb-mem` (~1 100 LOC + ~340 LOC tests)

### Edit 1 · Migration 027 — `seller_endpoints` extension

```
packages/shared/migrations/027_seller_hosted_endpoints.sql
```

```sql
-- Migration 027: seller-hosted endpoint registry
-- Additive only; existing system-hosted agents remain valid (endpoint_kind='hosted-by-system')

ALTER TABLE agents
  ADD COLUMN IF NOT EXISTS endpoint_kind TEXT NOT NULL DEFAULT 'hosted-by-system'
    CHECK (endpoint_kind IN ('hosted-by-system', 'hosted-by-seller')),
  ADD COLUMN IF NOT EXISTS endpoint_url TEXT,
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT NOT NULL DEFAULT 'free'
    CHECK (subscription_tier IN ('free', 'silver', 'gold')),
  ADD COLUMN IF NOT EXISTS subscription_period_end TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verification_tier TEXT NOT NULL DEFAULT 'basic'
    CHECK (verification_tier IN ('basic', 'verified', 'kya', 'tee'));

CREATE INDEX IF NOT EXISTS agents_endpoint_kind_idx ON agents (endpoint_kind, published)
  WHERE endpoint_kind = 'hosted-by-seller';

-- Seller-hosted call receipts (the buyer doesn't transit our API but seller still posts back)
CREATE TABLE IF NOT EXISTS seller_hosted_receipts (
  id              BIGSERIAL PRIMARY KEY,
  agent_id        UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  seller_wallet   TEXT NOT NULL,
  buyer_wallet    TEXT NOT NULL,
  receipt_hash    TEXT NOT NULL UNIQUE,  -- prevents replay
  tx_hash         TEXT NOT NULL,
  network         TEXT NOT NULL,
  amount_usdc     NUMERIC(20,8) NOT NULL,
  marketplace_fee_usdc NUMERIC(20,8) NOT NULL DEFAULT 0,  -- the 5% take
  signature       TEXT NOT NULL,  -- seller's signature over receipt_hash
  ts              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shr_agent_idx ON seller_hosted_receipts (agent_id, ts DESC);
CREATE INDEX IF NOT EXISTS shr_buyer_idx ON seller_hosted_receipts (buyer_wallet, ts DESC);
```

### Edit 2 · `sellerPublishService.ts` extension

`packages/api/src/services/sellerPublishService.ts` — extend the publish transaction to accept `endpoint_kind` + `endpoint_url`:

```typescript
export interface PublishOpts {
  // ... existing fields
  endpointKind?: 'hosted-by-system' | 'hosted-by-seller';
  endpointUrl?: string;            // required when endpointKind='hosted-by-seller'
  subscriptionTier?: 'free' | 'silver' | 'gold';
}

// Inside publish() transaction:
if (opts.endpointKind === 'hosted-by-seller') {
  if (!opts.endpointUrl) throw httpErr('endpoint_url required for hosted-by-seller', 400);
  // Verify the URL responds with a valid web-mcp manifest at /.well-known/web-mcp.json
  const manifest = await verifyWebMcpManifest(opts.endpointUrl);
  if (!manifest) throw httpErr('endpoint_url not a valid web-mcp endpoint', 400);
  // Free tier: only 1 hosted-by-seller agent allowed; Silver: 5; Gold: unlimited
  await enforceSubscriptionLimit(client, sellerId, opts.subscriptionTier);
}
// ... rest of existing publish logic
```

~80 LOC + ~40 LOC tests.

### Edit 3 · `routes/v3-marketplace.ts` extension — seller-receipt webhook

`packages/api/src/routes/v3-marketplace.ts` — add `POST /v3/marketplace/seller/receipt`:

```typescript
v3marketplace.post('/seller/receipt', async (req, res) => {
  const { agentId, buyerWallet, txHash, network, amountUsdc, signature } = req.body;
  // 1. Verify signature is from the agent's seller_wallet
  // 2. Verify tx_hash exists on chain (network-aware verifier)
  // 3. Insert into seller_hosted_receipts (idempotent on receipt_hash)
  // 4. Update ERC-8004 reputation (positive review unless dispute filed)
  // 5. Optionally pull marketplace_fee_usdc from a 0xSplits PullSplit
  res.json({ ok: true, receipt_id: hash });
});
```

~120 LOC + ~60 LOC tests.

### Edit 4 · `routes/v3-marketplace.ts` extension — buyer endpoint resolver

`packages/api/src/routes/v3-marketplace.ts` — add `GET /v3/marketplace/agent/:slug/endpoint`:

```typescript
v3marketplace.get('/agent/:slug/endpoint', async (req, res) => {
  const agent = await getAgentBySlug(req.params.slug);
  if (!agent) return res.status(404).json({ error: 'not_found' });
  if (agent.endpoint_kind === 'hosted-by-system') {
    return res.json({ endpoint_url: `${BASE_URL}/api/v1/${req.params.slug}`, kind: 'system' });
  }
  return res.json({
    endpoint_url: agent.endpoint_url,
    kind: 'seller',
    seller_wallet: agent.seller_wallet,
    payment_terms: { ... },
    manifest_hash: agent.manifest_hash,
    verification_tier: agent.verification_tier,
    marketplace_fee_bps: 500  // 5%
  });
});
```

~60 LOC + ~30 LOC tests.

### Edit 5 · `discoveryService.ts` extension

`packages/api/src/services/discoveryService.ts` — extend the LLM concierge to surface the `endpoint_kind` in the result, so the buyer's MCP tool knows whether to hit `/api/v1/<slug>` or the seller's URL:

```typescript
export interface DiscoveryResult {
  // ... existing fields
  endpoint_kind: 'hosted-by-system' | 'hosted-by-seller';
  endpoint_url: string;   // resolved URL
  verification_tier: string;
}
```

~40 LOC.

### Edit 6 · `services/sellerSubscriptionService.ts` (NEW)

`packages/api/src/services/sellerSubscriptionService.ts` — new service for monthly subscription billing:

```typescript
// Two settlement options:
// (a) x402-recurring: seller signs a 30-day permit; we charge from their wallet monthly
// (b) Stripe Connect: credit card; instant cash; +2.9% fee
export async function chargeSellerSubscription(sellerId: string, tier: 'silver'|'gold') {
  // ...
}
export async function verifyActiveSubscription(sellerId: string): Promise<{tier, periodEnd}> {
  // ...
}
```

~280 LOC + ~140 LOC tests.

### Edit 7 (bonus, frontend) · `seller/onboard/page.tsx` extension

`packages/frontend/src/app/seller/onboard/page.tsx` — extend the 5-step wizard to a **6-step** wizard adding "Choose hosting":

- Step 0 (new): "Choose how you host your agent"
  - [○] **Marketplace-hosted** (we run the inference for you, brain stored in our Postgres + Walrus, free)
  - [●] **You host your own** (deploy with @phamnim/web3-webmcp, we register the URL, $50/mo Silver tier)
- Step 1: listing
- Step 2: profile
- Step 3: privacy
- Step 4: kind
- Step 5 (new): endpoint URL + manifest hash verification
- Step 6: pricing
- Success card: pay-Silver-tier CTA via x402 USDC or Stripe

~520 LOC TSX + ~70 LOC tests.

## C · The 1 new contract — `SellerEndpointRegistry.sol`

`packages/contracts/contracts/arbloop/SellerEndpointRegistry.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SellerEndpointRegistry {
  struct Endpoint {
    address seller;
    string  slug;
    string  endpointUrl;
    bytes32 manifestHash;
    uint8   verificationTier;  // 0=basic, 1=verified, 2=kya, 3=tee
    uint8   subscriptionTier;  // 0=free, 1=silver, 2=gold
    uint64  subscriptionExpiry;
    bool    active;
  }

  mapping(bytes32 => Endpoint) public endpoints;        // slug => Endpoint
  mapping(address => bytes32[]) public sellerSlugs;     // seller wallet => slugs

  event EndpointRegistered(bytes32 indexed slug, address indexed seller, string endpointUrl, bytes32 manifestHash);
  event SubscriptionRenewed(bytes32 indexed slug, uint8 tier, uint64 expiry);
  event EndpointArchived(bytes32 indexed slug);

  function register(string calldata slug, string calldata endpointUrl, bytes32 manifestHash) external { ... }
  function renewSubscription(bytes32 slug, uint8 tier) external payable { ... }
  function archive(bytes32 slug) external { ... }
  function getEndpoint(bytes32 slug) external view returns (Endpoint memory) { ... }
}
```

~340 LOC Solidity + ~180 LOC Hardhat tests. Deployed on Arbitrum Sepolia first.

## D · The web-mcp side — 0 changes

The `web-mcp` SDK already does exactly what's needed:

1. Seller calls `npm i @phamnim/web3-webmcp`.
2. Seller wraps their service with `definePrimitive(spec)`.
3. Seller calls `npx web3-webmcp emit-mcp -o ./mcp-server.ts` → gets a Node MCP server.
4. Seller deploys to Vercel/Cloudflare/AWS.
5. Seller's web-mcp host serves `/.well-known/web-mcp.json` (the manifest) — `arb-mem` reads this URL on register.
6. Seller's host enforces x402-USDC payment via `n-payment` middleware on every paid tool call.

**Net change in web-mcp: zero.** The pivot is fully accommodated by extending arb-mem. We just need to update `web-mcp`'s emitter to also emit a `/.well-known/web-mcp.json` route — that's a 1-line addition to the existing emitter template, ~5 LOC.

## E · The buyer flow (the new x402 round-trip)

```
1. Buyer asks concierge: "Find me a Vietnamese-language XRPL helper"
   POST arb-mem/v3/discover  →  returns agent.slug + endpoint_kind='hosted-by-seller'
                                + endpoint_url='https://xrpl-helper.phamnim.dev/mcp'

2. Buyer's MCP host calls seller endpoint:
   POST https://xrpl-helper.phamnim.dev/mcp { jsonrpc: '2.0', method: 'tools/call', ... }
   Response: HTTP 402 Payment Required
             WWW-Authenticate: x402-USDC realm="..." treasury="0x..." amount="0.05" asset="USDC@xrpl"

3. Buyer signs EIP-712 (or XRPL XLS-x402 envelope) → submits payment tx to seller_wallet

4. Buyer retries the call with X-PAYMENT base64 envelope
   Response: HTTP 200 + agent_response + tee_attestation

5. Seller posts signed receipt back to arb-mem:
   POST arb-mem/v3/marketplace/seller/receipt
   Body: { agentId, buyerWallet, txHash, network, amountUsdc, signature }
   arb-mem updates: seller_hosted_receipts + ERC-8004 reputation + (optional) 5% PullSplit pull

6. Buyer's history dashboard shows the receipt at /tasks (PRD-21 already shipped)
```

## F · The new pricing model

| Tier | Price | What sellers get | What sellers don't get |
|---|---|---|---|
| Free | $0 | 1 hosted-by-seller agent listing; basic discovery; no verification badge | No KYA/TEE badges; no priority discovery; no escrow |
| **Silver** | **$50/mo** | 5 hosted-by-seller agent listings; `verified` badge; ERC-8004 reputation feed; basic priority in discovery; CSV dashboard | TEE attestation; multi-author payment splits; enterprise SLA |
| **Gold** | **$200/mo** | Unlimited listings; `kya` + `tee` badges; Phala TEE attestation pass-through; 0xSplits PullSplit composer; priority discovery; enterprise SLA; custom domain | – |

Hosted-by-system agents stay on a separate **per-call 5% take** model with no monthly subscription (this is the legacy revenue line).

**Day-30 target: 30 Silver + 5 Gold = $1 500 + $1 000 = $2 500 MRR.**
**Day-90 target: 100 Silver + 15 Gold = $5 000 + $3 000 = $8 000 MRR.**
(Plus the 5% take from buyer flows — small but compounding.)

## G · Risks and mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Seller doesn't post receipt back → marketplace can't track or take fee | High | Marketplace gives sellers 5 receipts free per month before suspending; receipt-pay is a Silver/Gold benefit |
| Seller spoofs receipt with fake tx_hash | Medium | On-chain verifier (`fherc20Verifier.ts` already exists; extend for native USDC tx verification) |
| Seller endpoint goes down → buyer pays but doesn't get response | High | Marketplace caches last 24h uptime check per endpoint; if endpoint is down, buyer gets 402 with `endpoint_unavailable` body before payment |
| Seller's web-mcp version is buggy → wrong/missing tools | Medium | Manifest hash check on register + monthly re-verification cron |
| Sub-cent transaction fees + chain congestion eat the marketplace fee | Low | Set marketplace fee floor: min 0.001 USDC per call; only takes when buyer payment ≥0.05 USDC |

## H · Mon Jun 16 ship-day commit

**The three things that must be on `mcp.phamnim.dev` Mon EOD:**

1. `https://mcp.phamnim.dev/portal` — the web-mcp portal serving the wizard (already in `apps/portal`, deploy via Caddyfile).
2. `https://mcp.phamnim.dev/api/v1/auth/privy` — auth endpoint live, real Privy keys, real x402 webhook URL configured.
3. `https://mcp.phamnim.dev/health` returning `{ok: true}` with valid HTTPS.

**The four things that must be in the arb-mem repo Mon EOD (PRs merged):**

1. Migration 027 + `sellerPublishService` extension committed.
2. `routes/v3-marketplace.ts` `/seller/receipt` + `/agent/:slug/endpoint` committed.
3. `SellerEndpointRegistry.sol` deployed on Arbitrum Sepolia.
4. Frontend wizard step-0 (hosting choice) shipped behind `FEATURE_SELLER_HOSTED=false`.

**The single thing that must be public Mon EOD:**

Substack #14 published with title: *"You host your own AI agent. We just help buyers find it. — A new privacy-first agent marketplace where the seller owns the compute, the privacy stack, and the model."*

If all 8 ship Mon Jun 16: Tue Jun 17 starts the lighthouse-customer DM rotation. If any one of the 8 doesn't ship: Tue is a recovery day, not a sales day.
