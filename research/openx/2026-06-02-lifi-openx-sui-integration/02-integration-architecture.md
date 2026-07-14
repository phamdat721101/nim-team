# 02 — Integration Architecture: LiFi × OpenX on Sui

**Generated:** 2026-06-02
**Lens:** `/value-proposition` + `/opportunity-solution-tree` (Gstack)

---

## TL;DR

OpenX-on-Sui's payment substrate is `n-payment` PayRouter. LiFi plugs in as one of PayRouter's flows (Track A: native Sui via LiFi Intents; Track B: EVM-aggregated + Wormhole final hop). The Sui-side Move policy `seal_approve_brain_query` verifies the payment receipt — *the receipt source is what differs between Track A and Track B*. The brain-release flow is identical regardless. ~250 LOC of net new code, all on the n-payment side via existing adapter patterns.

---

## A. The full architecture (substrate stack)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  BUYER SIDE (any chain)                                                 │
│   - holds USDC on Polygon / Base / Arbitrum / Solana / Optimism         │
│   - calls openx.so/api/v1/brains/:id/ask via @openx/sdk                 │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  @openx/sdk → calls @openx/payment (n-payment-backed PayRouter)         │
├─────────────────────────────────────────────────────────────────────────┤
│  PayRouter detects: buyer chain ≠ Sui mainnet                           │
│   → routes via the LiFi adapter (flow #14 in n-payment v1.0)            │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  Track A path (LiFi-Sui native)                                  │   │
│  │   1. LiFi Intents: Compact-lock buyer USDC on Polygon            │   │
│  │   2. Solver fills: any-chain USDC → Sui-native USDC              │   │
│  │   3. calls-on-delivery: invoke seal_approve_brain_query on Sui   │   │
│  │   4. SEAL releases brain key atomically                          │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  Track B path (LiFi-Sui not yet live; ship today)                │   │
│  │   1a. LiFi: aggregate Polygon/Base/Arb/Solana → Polygon-USDC     │   │
│  │   1b. Wormhole Portal: Polygon-USDC → Sui-USDC                   │   │
│  │   2. Sui mainnet tx: deposit Sui-USDC into BrainEscrow Move obj  │   │
│  │   3. Move event triggers seal_approve_brain_query verification   │   │
│  │   4. SEAL releases brain key                                     │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  SUI MAINNET (the execution layer, identical for Track A & B)           │
├─────────────────────────────────────────────────────────────────────────┤
│   seal_approve_brain_query Move policy:                                 │
│     - check brain ownership cap                                         │
│     - check payment receipt (event from Track A or BrainEscrow obj)     │
│     - check KYA tier attestation                                        │
│   → release SEAL key share                                              │
│                                                                          │
│   SEAL key servers verify policy → release decryption key               │
│   → @openx/sdk reads encrypted brain chunks from Walrus                 │
│   → decrypts in Phala TEE → returns answer with attestation             │
└─────────────────────────────────────────────────────────────────────────┘
```

The right-side stack (Sui mainnet) is **identical for Track A and Track B.** Only the buyer-side payment delivery differs. This is the architectural decoupling that makes the 3-track plan ship — the work to support multiple tracks happens entirely inside `n-payment` PayRouter.

---

## B. Track A — LiFi Intents native (Sui supported)

### B1. Sequence diagram

```
Buyer Agent                  PayRouter                 LiFi Intents API           Sui Mainnet
    │                            │                            │                       │
    │  ask brain id=42, $0.01    │                            │                       │
    │───────────────────────────▶│                            │                       │
    │                            │                            │                       │
    │                            │  POST /quote                                       │
    │                            │   fromChain=Polygon, USDC                          │
    │                            │   toChain=Sui-MoveVM, USDC                         │
    │                            │   callOnDelivery: invoke                           │
    │                            │     seal_approve_brain_query(42, qHash)            │
    │                            │   lockType: Compact (reusable)                     │
    │                            │───────────────────────────▶│                       │
    │                            │                            │                       │
    │                            │  ◀────  {intentId, solver, expectedFill: 8s}        │
    │                            │                            │                       │
    │                            │  submit intent (gasless)                           │
    │                            │───────────────────────────▶│                       │
    │                            │                            │                       │
    │                            │                            │   solver fills        │
    │                            │                            │   USDC delivered Sui  │
    │                            │                            │──────────────────────▶│
    │                            │                            │   call seal_approve   │
    │                            │                            │──────────────────────▶│
    │                            │                            │                       │
    │                            │                            │                       │  policy verifies:
    │                            │                            │                       │   - brain cap ✓
    │                            │                            │                       │   - payment ✓
    │                            │                            │                       │   - KYA ✓
    │                            │                            │                       │  → emit
    │                            │                            │                       │    SealApproved event
    │                            │                            │                       │
    │                            │                            │  ◀────  fillTx hash    │
    │                            │  ◀────  {receipt}           │                       │
    │  ◀────  {brainKey, content}│                            │                       │
```

### B2. Code shape (n-payment adapter)

```ts
// src/adapters/lifi-intents-sui.ts (Track A path)
export class LifiIntentsSuiAdapter implements PaymentAdapter {
  protocol: ProtocolType = 'lifi-intents-sui';
  
  async pay(challenge: PaymentChallenge): Promise<PaymentReceipt> {
    const intent = await this.lifi.createIntent({
      fromCompactLock: this.compactLock,
      fromChain: challenge.buyerChain,    // e.g. eip155:137 Polygon
      toChain: 'sui:mainnet',              // assumes LiFi has Sui chainType
      toToken: SUI_USDC_ADDRESS,
      amount: challenge.amount,
      callOnDelivery: {
        target: SEAL_APPROVE_PACKAGE_ID,
        function: 'seal_approve_brain_query',
        args: [challenge.brainId, challenge.queryHash, challenge.kyaAttestation],
      },
      lockType: 'Compact',
    });
    
    const result = await this.lifi.submitIntent(intent);
    return {
      txHash: result.fillTx,
      callsOnDeliveryExecuted: result.callsResult,
      protocol: 'lifi-intents-sui',
    };
  }
}
```

### B3. Compact lock benefits

Per `cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/02-two-agentic-patterns.md` §B:
- Buyer funds Compact once with $1 USDC → 1000 brain queries × $0.001 each
- 600× cheaper than naive cross-chain micropays
- Sub-cent unit economics enable the AI-Memory-Agentic pattern at production scale

---

## C. Track B — LiFi EVM aggregation + Wormhole final hop (default today)

### C1. Sequence diagram

```
Buyer Agent       PayRouter        LiFi Classic        Wormhole Portal       Sui Mainnet
    │                 │                 │                    │                      │
    │  ask brain 42   │                 │                    │                      │
    │────────────────▶│                 │                    │                      │
    │                 │                 │                    │                      │
    │                 │  GET /quote (Polygon→Polygon-USDC)   │                      │
    │                 │────────────────▶│                    │                      │
    │                 │ ◀────  {tx}      │                    │                      │
    │                 │  exec → confirm │                    │                      │
    │                 │                 │                    │                      │
    │                 │  bridge USDC Polygon→Sui via Portal  │                      │
    │                 │──────────────────────────────────────▶│                      │
    │                 │                 │                    │  ~10 min settlement  │
    │                 │                 │                    │  USDC arrives on Sui │
    │                 │                 │                    │─────────────────────▶│
    │                 │                 │                    │                      │
    │                 │  Sui tx: deposit USDC to BrainEscrow obj                    │
    │                 │─────────────────────────────────────────────────────────▶│  policy verifies
    │                 │                 │                    │                      │  → SEAL release
    │                 │ ◀─── brainKey + content                                     │
    │ ◀─── content    │                 │                    │                      │
```

**Latency:** ~10 minutes end-to-end (dominated by Wormhole bridge). Acceptable for a brain query that's an explicit user action; **not** acceptable for the AI-Memory-Agentic 1000-query loop.

### C2. Code shape (Track B)

```ts
// src/adapters/lifi-wormhole-sui.ts (Track B path)
export class LifiWormholeSuiAdapter implements PaymentAdapter {
  protocol: ProtocolType = 'lifi-wormhole-sui';
  
  async pay(challenge: PaymentChallenge): Promise<PaymentReceipt> {
    // Step 1: LiFi aggregates buyer's source chain → Polygon USDC
    const lifiTx = await this.lifi.swap({
      fromChain: challenge.buyerChain,
      fromToken: challenge.buyerToken,
      toChain: 'eip155:137',  // Polygon
      toToken: POLYGON_USDC_ADDRESS,
      amount: challenge.amount,
    });
    await this.confirmTx(lifiTx);
    
    // Step 2: Wormhole Portal bridge Polygon USDC → Sui USDC
    const portalTx = await this.wormhole.transferTokens({
      fromChain: 'polygon',
      toChain: 'sui',
      tokenAddress: POLYGON_USDC_ADDRESS,
      amount: challenge.amount,
      recipient: this.suiBuyerAddress,
    });
    await this.wormhole.waitForFinality(portalTx); // ~10 min
    
    // Step 3: Deposit Sui USDC to BrainEscrow Move obj on Sui mainnet
    const suiTx = await this.suiClient.executeMoveCall({
      target: `${BRAIN_ESCROW_PACKAGE}::escrow::deposit`,
      arguments: [challenge.brainId, challenge.amount, challenge.queryHash],
    });
    
    return {
      txHash: suiTx.digest,
      protocol: 'lifi-wormhole-sui',
      // Implicit: BrainEscrow's Move event will trigger SEAL key release
    };
  }
}
```

### C3. The Wormhole config

| Parameter | Value |
|---|---|
| Bridge | Wormhole Portal (canonical EVM ↔ Sui) |
| Wrapped USDC contract on Sui | `0x...::usdc::USDC` (resolved at runtime via Wormhole's `getWrappedAsset`) |
| Polygon-side bridge address | `0x...` (Wormhole TokenBridge on Polygon) |
| Avg settlement time | ~10 min Polygon → Sui finality |
| Bridge fee | ~$0.10 per transfer |

OpenX wraps this in a single PayRouter flow; the buyer doesn't see "two transactions" — only one `pay()` call returning a single receipt.

---

## D. The Sui-side Move policy (identical for both tracks)

The `seal_approve_brain_query` function is the integration's **trust anchor**. It runs on Sui mainnet regardless of how payment arrived.

### D1. Move function signature

```move
// modules/seal_policy.move
module openx::seal_policy {
    use sui::object::{UID, ID};
    use sui::tx_context::TxContext;

    /// Verifies (a) brain ownership cap, (b) payment receipt, (c) KYA attestation
    /// Returns the SEAL session ID that key servers use to release the key share
    public fun seal_approve_brain_query(
        brain_id: ID,
        payment_receipt: vector<u8>,    // bridge attestation OR Compact-fill proof
        query_hash: vector<u8>,
        kya_attestation: vector<u8>,
        ctx: &mut TxContext,
    ): vector<u8> {
        // Check 1 — buyer holds a query-allowed cap for this brain
        assert!(verify_query_cap(brain_id, ctx), E_NOT_AUTHORIZED);
        
        // Check 2 — payment receipt is valid
        // For Track A: receipt is from LiFi solver fill (verifies on-chain)
        // For Track B: receipt is from BrainEscrow deposit event
        assert!(verify_payment(brain_id, payment_receipt), E_INVALID_PAYMENT);
        
        // Check 3 — KYA tier attestation
        assert!(verify_kya(kya_attestation, ctx.sender()), E_INVALID_KYA);
        
        // Emit event for SEAL key servers to monitor
        sui::event::emit(SealApproved {
            brain_id,
            query_hash,
            buyer: ctx.sender(),
        });
        
        // Return SEAL session ID
        compute_seal_session_id(brain_id, query_hash)
    }
}
```

### D2. The receipt-source switch

This is the only line that differs between Track A and Track B:

```move
// In verify_payment helper:
fun verify_payment(brain_id: ID, receipt: vector<u8>): bool {
    let receipt_type = parse_receipt_type(&receipt);
    
    if (receipt_type == RECEIPT_LIFI_INTENT) {
        // Track A: receipt is a LiFi solver-fill attestation
        // Verify the fill happened by checking solver's signature
        verify_lifi_solver_signature(receipt)
    } else if (receipt_type == RECEIPT_BRAIN_ESCROW) {
        // Track B: receipt is a BrainEscrow deposit event reference
        // Verify the deposit Move event exists on-chain
        verify_brain_escrow_event(receipt, brain_id)
    } else {
        false
    }
}
```

**Both receipt types live in the same Move module.** Switching tracks doesn't require new code on the Sui side — only a different receipt format from the buyer side.

---

## E. PayRouter wiring (n-payment side)

PayRouter (existing in n-payment v0.19) selects the right adapter based on chain pair.

### E1. Adapter selection logic

```ts
// src/payment-router.ts (n-payment, simplified)
class PayRouter {
  selectAdapter(challenge: PaymentChallenge): PaymentAdapter {
    const isToSui = challenge.toChain === 'sui:mainnet';
    
    if (!isToSui) {
      return this.selectNonSuiAdapter(challenge); // existing logic
    }
    
    // To Sui — Track A or B?
    if (this.lifiSuiAvailable && this.preferIntentsForMicropays(challenge.amount)) {
      return this.adapters['lifi-intents-sui']; // Track A
    } else {
      return this.adapters['lifi-wormhole-sui']; // Track B
    }
  }
  
  private async checkLifiSuiAvailability(): Promise<boolean> {
    // Daily check: does LiFi expose Sui in /v1/chains?
    const chains = await fetch('https://li.quest/v1/chains').then(r => r.json());
    return chains.chains.some(c => c.chainType === 'MoveVM' || c.key === 'sui');
  }
}
```

### E2. Auto-upgrade logic

When Track A becomes available (LiFi exposes Sui), PayRouter **automatically upgrades** without OpenX needing a redeploy:
- Daily availability check sets `this.lifiSuiAvailable = true`
- New brain queries go through Track A
- Existing buyer Compact locks (if any from Track B) continue working
- No buyer-side code change needed

---

## F. The 5 components that must ship

For OpenX-on-Sui's LiFi integration, these are the 5 net-new pieces:

| # | Component | Lines | Where it lives | Track A | Track B |
|---:|---|---:|---|:-:|:-:|
| 1 | **`seal_approve_brain_query` Move policy** | ~150 | `openx/move/openx/sources/seal_policy.move` | ✅ | ✅ |
| 2 | **`BrainEscrow` Move object** (Track B receipt source) | ~80 | `openx/move/openx/sources/brain_escrow.move` | ❌ | ✅ |
| 3 | **`lifi-intents-sui` adapter** (n-payment) | ~250 | `n-payment/src/adapters/lifi-intents-sui.ts` | ✅ | ❌ |
| 4 | **`lifi-wormhole-sui` adapter** (n-payment) | ~200 | `n-payment/src/adapters/lifi-wormhole-sui.ts` | ❌ | ✅ |
| 5 | **PayRouter chain-pair logic** | ~50 | `n-payment/src/payment-router.ts` (extension) | ✅ | ✅ |

**Track B-only minimum (today):** components 1, 2, 4, 5 = ~480 LOC.
**Track A-only (when LiFi-Sui ships):** components 1, 3, 5 = ~450 LOC.
**Both tracks shipped:** all 5 = ~730 LOC.

The Tatum × Walrus deadline (June 6) requires only Track B + components 1-2-4-5 to be code-complete.

---

## G. Calls-on-delivery deep dive (Track A's killer feature)

Track A's advantage over Track B is **calls-on-delivery** — the LiFi solver atomically invokes `seal_approve_brain_query` on Sui after delivering the payment. This collapses 3 separate steps (pay, wait, request key) into 1.

### G1. The atomic guarantee

In Track A:
- If `seal_approve_brain_query` reverts (e.g., KYA fails), the LiFi solver's fill is reverted via the intent's settlement layer
- Buyer gets full refund automatically
- No "I paid but didn't get the brain" failure mode

In Track B:
- If buyer pays via Wormhole bridge but then `seal_approve_brain_query` reverts, buyer's Sui USDC is stuck in `BrainEscrow` until manual refund
- More edge cases, manual recovery scripts needed
- Production-ready but messier

### G2. Why this matters for hackathon judging

Walrus track judges (OtterSec auditors, Mysten engineers) will ask: *"What happens if the payment succeeds but the Move policy reverts?"* Track A has a one-sentence answer (atomic refund via solver settlement). Track B has a paragraph (`BrainEscrow` exposes a `refund()` function callable after a 24h timeout, etc.).

**Track A's elegance is a real judging-credibility lift.** Worth pursuing via Track C BD outreach even if Track B ships first.

---

## H. The unified PayRouter API surface (what OpenX SDK sees)

Regardless of which track is active, OpenX's `@openx/sdk` calls a single API:

```ts
import { PayRouter } from '@openx/payment';

const result = await payRouter.pay({
  buyerChain: 'eip155:137',           // Polygon
  buyerToken: POLYGON_USDC,
  amount: 10000n,                      // $0.01
  toChain: 'sui:mainnet',
  toAddress: SUI_OPENX_TREASURY,
  brainId: 42,
  queryHash: '0x...',
  kyaAttestation: '0x...',
});
// → result.brainKey (decryption key) + result.content
```

The SDK consumer doesn't know whether Track A or Track B fulfilled the request. **This is the key abstraction.** Engineers writing OpenX product code never care; researchers writing Sui Overflow pitches just say "uses LiFi cross-chain liquidity" and reference the underlying adapter.

---

## I. The verification flow during Tatum × Walrus sprint

Per the README's Track A/B/C decision tree, here's the daily check during the Day 1-5 sprint:

```bash
# Day 1 morning (Jun 2):
# Run the Track-A trigger check
curl -s "https://li.quest/v1/chains" | jq '[.chains[] | select(.chainType != "EVM")] | length'
# If > 0 → check for Sui specifically; if found, proceed Track A
# If 0 → continue Track B path

# Run BD outreach (Track C) regardless
curl -X POST https://li.fi/contact-sales -d @lifi-outreach.json

# Day 2-5:
# Repeat the API check daily
# If LiFi BD responds with partner-portal access → switch to Track A mid-sprint
```

The integration architecture supports mid-sprint Track switches because the Move policy + n-payment adapters are independent. **No re-architecture cost** if Track A becomes available later.

---

## J. Cross-references

- Session README + 3-track frame: [`README.md`](./README.md)
- LiFi-Sui chain coverage anatomy: [`01-lifi-sui-chain-coverage.md`](./01-lifi-sui-chain-coverage.md)
- Hackathon deliverables (per-Track shipping plan): [`03-hackathon-deliverables.md`](./03-hackathon-deliverables.md)
- Sprint plan + pre-mortem: [`04-sprint-plan-and-pre-mortem.md`](./04-sprint-plan-and-pre-mortem.md)
- OpenX Tatum × Walrus PRD package (Move policy + SEAL substrate): [`../2026-06-01-tatum-walrus-memwal-prds/01-prd-walrus-trustless-tier.md`](../2026-06-01-tatum-walrus-memwal-prds/01-prd-walrus-trustless-tier.md)
- n-payment v0.19 architecture (PayRouter + adapter pattern): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md)
- LiFi Intents agentic patterns (Compact lock + calls-on-delivery): [`../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/02-two-agentic-patterns.md`](../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/02-two-agentic-patterns.md)
- Wormhole Portal Sui docs: https://docs.wormhole.com/wormhole/blockchain-environments/evm/sui
- LiFi Intents API: https://docs.li.fi/lifi-intents/introduction
