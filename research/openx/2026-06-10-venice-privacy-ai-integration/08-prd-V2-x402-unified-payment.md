# 08 — PRD-V2: Unified x402 wallet payment (anchor)

> One buyer SIWE signature on Base atomically pays Venice's compute escrow and OpenX's seller royalty in a single split-x402 envelope. Eliminates the 2-wallet/2-signature friction that would otherwise kill the integration's conversion rate.

## Problem

Without this PRD, the buyer flow looks like:
1. Buyer signs SIWE for OpenX (`useFherc20Pay` flow).
2. Buyer pays OpenX seller royalty in USDC.
3. *Behind the scenes*, OpenX calls Venice and pays Venice compute fee from the platform's own treasury (margin loss to OpenX).

This works for v0.27 but creates two structural issues:
- OpenX subsidizes Venice compute on every query → unsustainable at scale.
- OpenX cannot expose "the buyer paid X for compute and Y to the seller" transparently.

PRD-V2 fixes both with one change: the buyer's single SIWE signature is interpreted by OpenX's `paymentGate` as authorization to settle two x402 legs (Venice + OpenX) atomically.

## Goal

Buyer signs **one** SIWE-on-Base message. OpenX's `x402Splitter.ts` decomposes the buyer's `X-PAYMENT` envelope into:
- Leg A: USDC transfer to Venice escrow `0x2670B922ef37C7Df47158725C0CC407b5382293F`
- Leg B: USDC transfer to OpenX `paidCallLedger` (subsequently distributed to seller via existing `WrappedStablecoin` flow)

Both legs settle in the same block. Failure-recovery is reservation-then-commit pattern.

## Non-goals

- Replace x402 standard with a custom multipayee scheme. (We sit on top of x402; the protocol stays vanilla.)
- Solana split. (Defer.)
- DIEM payment as a settlement currency. (Venice consumes DIEM internally; OpenX seller royalty stays USDC.)

## Architecture

```
Buyer browser
   │
   │  ① Build x402 envelope:
   │     - Total: $0.10 USDC
   │     - Venice leg: $0.04 to 0x2670...293F
   │     - OpenX leg:  $0.06 to <openx_paywall_contract>
   │     - Single SIWE signature on Base
   │
   ▼
POST /v3/agents/:slug/chat
   X-PAYMENT: <base64-encoded combined envelope>
   X-Sign-In-With-X: <base64 SIWE>
   │
   ▼
paymentGate.ts (existing, extended)
   │
   │  ① Parse X-PAYMENT, detect "split" hint
   │  ② Hand to x402Splitter.ts
   │
   ▼
services/x402Splitter.ts (NEW)
   │
   │  ① Validate both legs share the same SIWE signer
   │  ② Reserve venice_x402_settlements row in 'pending' state
   │  ③ Settle Leg B (OpenX) first via existing paidCallLedger.insert
   │     (idempotent on tx_hash; retries safe)
   │  ④ Forward Leg A to Venice as a top-up, then a chat call:
   │     POST https://api.venice.ai/api/v1/x402/top-up
   │       X-402-Payment: <leg-A-only header>
   │     → returns success once Venice escrow settles
   │  ⑤ Update settlement row to 'both_settled'
   │
   ▼
chat.ts → veniceInference.ts → response stream
```

## Settlement state machine

```
[idle]
   │ buyer submits split envelope
   ▼
[pending]
   │ openx leg succeeds
   ▼
[openx_settled]
   │ venice leg succeeds
   ▼
[both_settled] ← terminal success state
   │
   │ (any leg fails)
   ▼
[failed] ← terminal failure state
   │
   │ recovery: refund openx leg from settlement row;
   │ surface 4xx to buyer with deterministic error code
   │
```

Edge case: OpenX settles but Venice rejects (e.g., model unavailable). Recovery path automatically refunds the OpenX leg via existing `WrappedStablecoin` admin function (governed; gated behind ops dashboard). Logged in `12-self-review.md` as the largest correctness risk.

## Wire format

The split is implemented as a **vendor-extension** on the x402 envelope. Vanilla x402 v2 supports one `paymentRequired` per envelope; we add a `split` array that wraps two `paymentRequired` entries:

```json
{
  "x402_version": 2,
  "payer": {
    "address": "0xBUYER...",
    "signature": "<EIP-712 sig>",
    "chainId": 8453
  },
  "split": [
    {
      "label": "venice_compute",
      "scheme": "exact",
      "network": "base",
      "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      "payTo": "0x2670B922ef37C7Df47158725C0CC407b5382293F",
      "amount": "40000",                          // $0.04 USDC, 6 decimals
      "maxTimeoutSeconds": 300
    },
    {
      "label": "openx_royalty",
      "scheme": "exact",
      "network": "base",
      "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      "payTo": "0xOPENX_PAYWALL_CONTRACT",
      "amount": "60000",                          // $0.06 USDC
      "maxTimeoutSeconds": 300
    }
  ]
}
```

The buyer's EIP-712 signature is a single signature over the entire `split` payload (digest = keccak256 of canonical-encoded JSON). This means one sign-prompt, two settlements — same UX as today's single-rail x402 flow.

## Data model

Migration `027` adds `venice_x402_settlements` (defined in master PRD §Migration sequence).

## Service: `packages/api/src/services/x402Splitter.ts`

```typescript
export interface SplitEnvelope {
  payer: { address: string; signature: string; chainId: 8453 };
  split: [VeniceLeg, OpenXLeg];
}

export interface SplitSettlementResult {
  state: 'both_settled' | 'failed';
  paid_call_id: number;
  venice_tx_hash?: string;
  openx_tx_hash?: string;
  error?: string;
}

export class X402Splitter {
  async settle(envelope: SplitEnvelope, brainSlug: string, modelId: string): Promise<SplitSettlementResult> {
    // 1. Verify EIP-712 signature covers BOTH legs
    const signer = await verifySplitSignature(envelope);
    if (signer !== envelope.payer.address.toLowerCase()) {
      throw new Error('split signature mismatch');
    }
    
    // 2. Reserve settlement row
    const settlement = await db.insert('venice_x402_settlements', {
      buyer_address: signer,
      total_amount_usdc: envelope.split[0].amount.add(envelope.split[1].amount),
      venice_amount_usdc: envelope.split[0].amount,
      seller_amount_usdc: envelope.split[1].amount,
      state: 'pending',
    }).returning('id');
    
    try {
      // 3. Settle OpenX leg first (cheaper; idempotent)
      const openxResult = await paidCallLedger.insertSplit({
        buyer: signer,
        agent_slug: brainSlug,
        amount_usdc: envelope.split[1].amount,
        x402_envelope: envelope.split[1],
      });
      
      await db.update('venice_x402_settlements', settlement.id, {
        state: 'openx_settled',
        openx_tx_hash: openxResult.tx_hash,
      });
      
      // 4. Settle Venice leg (top-up + retain top-up tx hash for refund path)
      const veniceResult = await veniceClient.topUpFromHeader({
        envelope: envelope.split[0],
        signature: envelope.payer.signature,
      });
      
      await db.update('venice_x402_settlements', settlement.id, {
        state: 'both_settled',
        venice_tx_hash: veniceResult.tx_hash,
        settled_at: new Date(),
      });
      
      return {
        state: 'both_settled',
        paid_call_id: openxResult.paid_call_id,
        venice_tx_hash: veniceResult.tx_hash,
        openx_tx_hash: openxResult.tx_hash,
      };
    } catch (err) {
      await db.update('venice_x402_settlements', settlement.id, {
        state: 'failed',
      });
      
      // Manual ops review for partial-state recoveries
      logger.error({ settlement_id: settlement.id, err }, 'x402 split failed');
      
      return { state: 'failed', paid_call_id: -1, error: String(err) };
    }
  }
}
```

## SDK: `packages/sdk/src/payment/x402Splitter.ts`

Browser-side helper that builds the split envelope from buyer pricing context.

```typescript
export interface BuildSplitInput {
  totalUsdc: bigint;          // micro-USDC (6 decimals)
  veniceShareUsdc: bigint;
  veniceEscrow: string;       // Venice payTo
  openxPaywall: string;       // OpenX paywall contract
  buyer: { address: string; signMessage: (msg: string) => Promise<string> };
}

export async function buildSplitEnvelope(input: BuildSplitInput): Promise<SplitEnvelope> {
  const split = [
    {
      label: 'venice_compute',
      scheme: 'exact',
      network: 'base',
      asset: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      payTo: input.veniceEscrow,
      amount: input.veniceShareUsdc.toString(),
      maxTimeoutSeconds: 300,
    },
    {
      label: 'openx_royalty',
      scheme: 'exact',
      network: 'base',
      asset: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      payTo: input.openxPaywall,
      amount: (input.totalUsdc - input.veniceShareUsdc).toString(),
      maxTimeoutSeconds: 300,
    },
  ];
  
  const digest = canonicalDigest({ split, payerAddress: input.buyer.address });
  const signature = await input.buyer.signMessage(digest);
  
  return {
    x402_version: 2,
    payer: { address: input.buyer.address, signature, chainId: 8453 },
    split: split as [VeniceLeg, OpenXLeg],
  };
}
```

## Pricing logic

Default price split is set per-listing by the seller (in PRD-V1's wizard step 5):

```
Listing: "MarketingExpertGPT"
  Total per query: $0.10
  Venice compute share: 40% ($0.04)  ← seller picks; locked between 30% and 50%
  Seller royalty: 60% ($0.06)
```

The 30%-50% Venice share band is enforced server-side. Reasoning: <30% leaves Venice underwater; >50% leaves seller economics weak. Sweet spot is ~40% based on Venice's actual model pricing.

## Failure modes & recovery

| Failure | Detection | Recovery |
|---|---|---|
| OpenX leg succeeds, Venice rejects (model unavailable) | Venice 5xx | Refund OpenX leg via `WrappedStablecoin` admin tx (ops dashboard). Settlement row → `failed`. Buyer gets HTTP 503 + refund confirmation. |
| Both legs in-flight, network partition mid-flight | Timeout on Venice leg (>30s) | Settlement row stays `openx_settled`; cron job at 10-min mark either auto-retries Venice settlement OR auto-refunds OpenX leg if buyer confirms via wallet. |
| Buyer signature replay attempt | Nonce reuse detected | 409 Conflict. Idempotency on `(buyer, brainSlug, nonce)` via unique constraint. |
| Insufficient USDC at settlement time | EIP-3009 transferWithAuthorization fails | 402 Payment Required with `accepts` array showing top-up requirements. |
| Venice escrow address rotates | Cache miss + admin-confirmed update | Hot-reloadable config; ops dashboard surfaces "Venice escrow rotated, action required." |

## Smoke test (`scripts/smoke-x402-splitter.ts`)

```typescript
// 1. Set up test buyer wallet on Base (anvil fork or testnet)
// 2. Build split envelope: $0.10 total, 40/60 split
// 3. Submit to /v3/agents/test-agent/chat with stub Venice mock
// 4. Assert:
//    - settlement row reaches 'both_settled'
//    - paid_calls row created
//    - Venice mock received correct top-up amount
//    - buyer balance dropped by $0.10 exactly
//    - venice_tx_hash + openx_tx_hash both populated
//    - response stream returns
// 5. Cleanup: revert anvil snapshot
```

## KPIs

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Settlements reaching 'both_settled' | ≥99% | ≥99.5% | ≥99.9% |
| Mean settlement time | <2.5s | <2s | <1.5s |
| Failed-state recoveries (refunds) | <1% of settlements | <0.5% | <0.1% |
| GMV through unified x402 | $50 | $1k | $10k |

## Open questions

1. Should the split percentage be encoded on-chain in `WrappedStablecoin` for additional verifiability? (Defer; would require contract change.)
2. Should we offer "let buyer choose model AND share" pricing? (Defer; YOPO+model-choice is enough complexity for v0.27.)
3. Should Venice's `X-Balance-Remaining` header feed back to OpenX's UI for buyer experience? (Yes, low cost, ship in v0.27.)
