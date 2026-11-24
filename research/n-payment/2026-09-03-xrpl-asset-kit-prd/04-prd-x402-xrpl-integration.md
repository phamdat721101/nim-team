# 04 — PRD: x402 + XRPL Asset Kit Integration

> **Module:** `src/xrpl/asset-kit/x402.ts` · **Est.:** ~500 LOC + 200 tests · **Version:** n-payment v0.28

## 1. Overview

Integrate the HTTP 402 Payment Required protocol with the XRPL AssetClient, enabling AI agents to autonomously pay for API resources using **any** XRPL asset (XRP, RLUSD/IOUs, MPTs) with zero configuration. Merchants can create paywalled endpoints accepting multiple XRPL assets in 5 lines of code.

## 2. x402 Protocol Flow on XRPL

```
┌──────────┐    GET /api/data    ┌──────────┐
│ AI Agent │ ──────────────────→ │ Merchant │
│ (Buyer)  │                     │ (Seller) │
│          │ ←────────────────── │          │
│          │  HTTP 402 + headers │          │
│          │  X-Price: 0.50      │          │
│          │  X-Destination: rM… │          │
│          │  X-Facilitator: …   │          │
│          │                     │          │
│          │  Sign XRPL Payment  │          │
│          │  (memo = quote nonce)│          │
│          │                     │          │
│          │ ──────────────────→ ┌────────────┐
│          │  POST /verify       │ Facilitator│
│          │  { tx_blob }        │ (T54)      │
│          │ ←────────────────── │            │
│          │  { receipt }        └────────────┘
│          │                     │          │
│          │  GET /api/data      │          │
│          │  X-Payment: receipt │          │
│          │ ──────────────────→ │          │
│          │ ←────────────────── │          │
│          │  200 OK + data      │          │
└──────────┘                     └──────────┘
```

## 3. Buyer SDK (Agent Side)

```typescript
class X402Client {
  constructor(
    private assetClient: AssetClient,
    private wallet: Wallet,
    private config?: X402Config
  ) {}

  /**
   * One-liner: pay for any 402-protected resource
   * Auto-handles the full 402 → payment → verify → retry flow
   */
  async payFor<T>(url: string, opts?: RequestInit): Promise<T> {
    const response = await fetch(url, opts);
    if (response.status !== 402) return response.json();

    const challenge = this.parseChallenge(response.headers);
    const asset = this.assetClient.resolve(challenge.asset || 'XRP');

    // Pre-flight: can we afford this?
    const preflight = await asset.preflight(challenge.destination, challenge.price);
    if (!preflight.canTransfer) {
      throw new InsufficientFundsError(preflight);
    }

    // Pay
    const tx = await asset.transfer(challenge.destination, challenge.price, {
      memo: challenge.quoteNonce,
    });

    // Verify with facilitator
    const receipt = await this.verify(challenge.facilitatorUrl, tx.hash);

    // Retry original request with receipt
    return fetch(url, {
      ...opts,
      headers: { ...opts?.headers, 'X-Payment': receipt.token },
    }).then(r => r.json());
  }

  /**
   * Intercept 402 without auto-settling (inspect before paying)
   */
  async intercept402(url: string): Promise<X402Challenge | null> {
    const response = await fetch(url, { method: 'HEAD' });
    if (response.status !== 402) return null;
    return this.parseChallenge(response.headers);
  }

  /**
   * Settle a previously intercepted 402 challenge
   */
  async settle(challenge: X402Challenge): Promise<X402Receipt> {
    const asset = this.assetClient.resolve(challenge.asset || 'XRP');
    const tx = await asset.transfer(challenge.destination, challenge.price, {
      memo: challenge.quoteNonce,
    });
    return this.verify(challenge.facilitatorUrl, tx.hash);
  }
}

interface X402Config {
  defaultAsset?: string;           // default payment asset (e.g., 'RLUSD')
  maxPaymentPerCall?: string;      // spending cap per request
  budgetTotal?: string;            // total session budget
  facilitatorOverride?: string;    // override facilitator URL
  autoApprove?: boolean;           // auto TrustSet if needed
}

interface X402Challenge {
  price: string;
  asset: string;
  destination: string;
  facilitatorUrl: string;
  quoteNonce: string;
  expiresAt: string;
}
```

### Agent Usage Example

```typescript
import { AssetClient, X402Client } from 'n-payment/xrpl';

const kit = AssetClient.create(connection, wallet);
const x402 = new X402Client(kit, wallet, {
  defaultAsset: 'RLUSD',
  maxPaymentPerCall: '1.00',
  budgetTotal: '50.00'
});

// One line — handles 402 → RLUSD payment → verify → get data
const data = await x402.payFor('https://api.example.com/premium-data');
```

## 4. Merchant SDK (Seller Side)

```typescript
/**
 * Create a paywall middleware for Express/Fetch API endpoints
 */
function createPaywall(config: PaywallConfig): Middleware {
  return async (req, res, next) => {
    const receipt = req.headers['x-payment'];
    if (receipt && await verifyReceipt(receipt, config.facilitatorUrl)) {
      return next();
    }

    return res.status(402).json({
      error: 'Payment Required',
      price: config.price,
      asset: config.acceptedAssets[0],
      destination: config.destination,
      facilitator: config.facilitatorUrl,
      nonce: generateNonce(),
      accepted: config.acceptedAssets,
    });
  };
}

interface PaywallConfig {
  price: string;
  acceptedAssets: string[];     // ['XRP', 'RLUSD', 'MPT:000...']
  destination: string;          // merchant's XRPL r-address
  facilitatorUrl: string;       // T54 or self-hosted
  pricing?: 'fixed' | 'dynamic' | 'karma-tiered';
}
```

### Merchant Usage Example

```typescript
import express from 'express';
import { createPaywall } from 'n-payment/xrpl';

const app = express();

app.get('/api/premium', createPaywall({
  price: '0.50',
  acceptedAssets: ['RLUSD', 'XRP'],
  destination: 'rMyMerchantAddress...',
  facilitatorUrl: 'https://facilitator.t54.ai',
}), (req, res) => {
  res.json({ data: 'Premium content' });
});
```

## 5. Facilitator Integration

| Facilitator | Status | Use Case |
|-------------|--------|----------|
| T54 (t54.ai) | Production | Primary XRPL facilitator |
| Self-hosted | Template provided | Custom verification rules |
| Coinbase CDP | EVM only | Cross-chain (via bridge) |

```typescript
// Facilitator client
class FacilitatorClient {
  async verify(facilitatorUrl: string, txHash: string): Promise<X402Receipt>;
  async checkStatus(facilitatorUrl: string, receiptId: string): Promise<ReceiptStatus>;
}
```

## 6. Mastercard Verifiable Intent

```typescript
interface VerifiableIntent {
  spendingLimit: string;        // max per transaction
  purchaseCategory: string;     // e.g., 'api-access', 'compute'
  agentId: string;              // agent identity
  policyHash: string;           // cryptographic policy proof
}

// Attach intent to x402 payments
const tx = await x402.payFor(url, {
  verifiableIntent: {
    spendingLimit: '5.00',
    purchaseCategory: 'premium-research',
    agentId: 'my-agent-001',
    policyHash: '0xabc...'
  }
});
```

## 7. Security Model

| Layer | Mechanism |
|-------|-----------|
| Key storage | `~/.n-payment/xrpl-seed.txt` (mode 0600) or `XRPL_SEED` env var |
| Runtime injection | `Wallet` object passed at construction time |
| Browser safety | **Never** expose master key — use Gateway Sidecar pattern |
| Spending caps | `maxPaymentPerCall` + `budgetTotal` enforced client-side |
| Memo binding | Quote nonce in memo field prevents replay attacks |

## 8. Mapping to Existing n-payment

| Existing | Reuse |
|----------|-------|
| `AgentProvider` | x402 challenge evaluation logic |
| `PaymentAdapter` | XRPL adapter for settlement |
| `nPaymentXrplWallet` | Seed file management |
| `McpServer` | 402 / -32402 challenge header generation |

## 9. Test Plan

- Full 402 flow (buyer + merchant + facilitator): 10 e2e tests
- Challenge parsing: 8 unit tests
- Multi-asset acceptance: 6 tests (XRP, RLUSD, MPT)
- Budget enforcement: 5 tests
- Receipt verification: 5 tests
- **Total**: ~34 tests, ~200 LOC

## 10. Success Metrics

| Metric | Target |
|--------|--------|
| 402 → settlement → access | ≤5s end-to-end |
| Zero-config agent setup | `payFor(url)` works with just wallet + URL |
| Multi-asset settlement | XRP, RLUSD, any IOU, any MPT |
| Builder time to paywall | ≤5 minutes from `npm install` |
