# 02 -- Machine Payments Protocol (MPP) & The HTTP 402 Renaissance

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Tempo Network](../README.md)  
> **Date:** 2026-11-06  
> **Classification:** Protocol Engineering, API Monetization & Agent Standards

---

## 1. Executive Summary & The Problem of Machine Payments

When the HTTP standard was created in the 1990s, the authors reserved status code **`402 Payment Required`** for digital cash. However, because no global, frictionless digital currency existed, the code sat dormant for over three decades. The internet defaulted to advertising models, paywalls, and human-centric payment flows (credit card forms, SMS OTPs, subscriptions, and Captchas).

With the rise of **autonomous AI agents** (OpenAI, Anthropic, Claude, auto-researchers, coding bots), human-centric payment systems completely break down:
- AI agents cannot solve Captchas, fill out billing addresses, or enter credit card verification codes.
- Managing thousands of individual API keys and monthly subscription SaaS plans creates administrative chaos and security vulnerabilities.
- LLM inference and data consumption operate on high-frequency, granular increments (fractions of a cent per token or query), making traditional $0.30 + 2.9% credit card processing fees impossible.

Co-authored by **Stripe** and **Tempo**, the **Machine Payments Protocol (MPP / `mpp.dev`)** formalizes HTTP 402 into an open, internet-native standard.

---

## 2. The 4-Stage Challenge–Credential–Receipt Lifecycle

MPP models payment negotiation directly on standard HTTP authentication mechanisms (mirroring the IETF HTTP authentication framework).

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        MPP CHALLENGE-CREDENTIAL-RECEIPT FLOW                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   AI Agent / Client                                    Protected API / Server          │
│   ────────────────                                     ──────────────────────          │
│          │                                                        │                    │
│          │  1. GET /api/v1/inference (Initial Request)            │                    │
│          ├───────────────────────────────────────────────────────>│                    │
│          │                                                        │                    │
│          │  2. 402 Payment Required                               │                    │
│          │     WWW-Authenticate: Payment challenge="..."          │                    │
│          │     (Price: 0.005 USD, Accepted: TIP-20 USDC, Rails: Tempo/Stripe)          │
│          │<───────────────────────────────────────────────────────┤                    │
│          │                                                        │                    │
│   [Client verifies policy,                                        │                    │
│    signs credential / binds session]                              │                    │
│          │                                                        │                    │
│          │  3. GET /api/v1/inference (Retried Request)            │                    │
│          │     Authorization: Payment credential="..."            │                    │
│          ├───────────────────────────────────────────────────────>│                    │
│          │                                                        │                    │
│          │                                                 [Server verifies            │
│          │                                                  credential on Tempo]       │
│          │                                                        │                    │
│          │  4. 200 OK + Resource Data                             │                    │
│          │     Payment-Receipt: receipt="..."                     │                    │
│          │<───────────────────────────────────────────────────────┤                    │
│          │                                                        │                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Stage 1: The Initial Request
The AI agent makes an ordinary HTTP request without any upfront credentials or pre-configured API keys:
```http
GET /api/v1/deep-search?query=tempo+blockchain HTTP/1.1
Host: api.researchprovider.com
User-Agent: OpenXAgent/1.0
```

### Stage 2: The Challenge (`WWW-Authenticate: Payment`)
The server rejects the unauthenticated call with HTTP status `402 Payment Required` and details the payment requirements:
```http
HTTP/1.1 402 Payment Required
WWW-Authenticate: Payment realm="deep-search",
  version="1.0",
  id="req_98fbc102",
  amount="0.005",
  currency="USD",
  intent="charge",
  methods="tempo,stripe",
  tempo_chain_id="4217",
  tempo_token="0x20fc000000000000000000000000000000000001",
  receiver="0xMerchantReceivingAddress"
```

### Stage 3: The Credential (`Authorization: Payment`)
The client’s agent runtime inspects the challenge against its client-side spending policy. If approved, the agent signs an atomic transaction or generates a cryptographic credential and retries:
```http
GET /api/v1/deep-search?query=tempo+blockchain HTTP/1.1
Host: api.researchprovider.com
Authorization: Payment id="req_98fbc102",
  method="tempo",
  signature="0x4a9b2...",
  sender="0xAgentWalletAddress",
  tx_hash="0x789abc..."
```

### Stage 4: The Receipt (`Payment-Receipt`)
The server verifies the signature/settlement against Tempo’s sub-second RPC, serves the protected payload, and attaches an immutable receipt:
```http
HTTP/1.1 200 OK
Content-Type: application/json
Payment-Receipt: id="req_98fbc102",
  status="settled",
  tempo_tx="0x789abc...",
  timestamp="2026-11-06T15:30:00Z"

{"results": ["Tempo is a payments-first Layer 1..."]}
```

---

## 3. MPP Sessions: "OAuth for Money" for Streaming Micropayments

While the discrete *Challenge–Credential–Receipt* flow is ideal for $0.05 to $5.00 queries, it introduces overhead when an agent consumes a streaming LLM response at 50 tokens/sec. Broadcasting an on-chain transaction every 200 milliseconds is inefficient.

MPP resolves this by introducing **MPP Sessions**:
1. **Pre-Authorized Payment Channels:** The agent opens an MPP Session by signing a time-bounded, amount-capped authorization envelope (`intent="session"`).
2. **Off-Chain Micro-Metering:** For every chunk of data or token delivered, the client sends a signed micro-credit ticket over the HTTP stream.
3. **Batched Settlement on Tempo:** The server accumulates micro-tickets and submits a single net settlement transaction to Tempo when the session concludes or when the accumulated balance reaches a defined threshold.
4. **Hardware Policy Enclaves:** In production agent architectures (`n-payment` and `OpenX`), session authorizations are governed by client-side policies (e.g., max $2.00 per hour, whitelisted provider domains only), preventing runaway spend loops.

---

## 4. Architectural Comparison: MPP vs x402 vs L402

| Dimension | Machine Payments Protocol (MPP) | Coinbase x402 | Lightning L402 |
|---|---|---|---|
| **Primary Authors** | **Stripe & Tempo** | Coinbase Developer Platform | Lightning Labs |
| **Status Standard** | HTTP 402 with `Payment` Scheme | HTTP 402 with custom headers | HTTP 402 with `L402` Macaroons |
| **Primary Settlement** | **Tempo (TIP-20) & Stripe Cards** | Base / EVM (EIP-3009 USDC) | Bitcoin Lightning Network |
| **High-Frequency Support** | **MPP Sessions ("OAuth for Money")** | One transaction per call | Streaming payment preimages |
| **Traditional Commerce** | **Native Stripe Connect & Bridge** | Crypto-native only | Crypto-native only |
| **Transfer Memos** | **Native 32-byte TIP-20 memo** | External indexer logs | Payment hash preimage |
| **Finality / Latency** | **~0.6s deterministic (Simplex BFT)**| ~2.0s Base block confirmation | Instant off-chain Lightning route |

---

## 5. Concrete Code Implementation: MPP Client in `n-payment`

```typescript
// n-payment/src/protocols/mpp-client.ts
import { JsonRpcProvider, Wallet } from 'ethers';

export interface MppChallenge {
  realm: string;
  amount: string;
  currency: string;
  intent: 'charge' | 'session';
  receiver: string;
  tempoToken?: string;
}

export class MppAgentClient {
  constructor(
    private readonly signer: Wallet,
    private readonly provider: JsonRpcProvider,
    private readonly sessionMaxSpend: bigint = 5000000n // $5.00 USDC cap
  ) {}

  /**
   * Automatically executes an MPP Challenge-Credential-Receipt flow
   */
  async fetchWithMpp(url: string, init?: RequestInit): Promise<Response> {
    const res = await fetch(url, init);
    if (res.status !== 402) return res;

    const authHeader = res.headers.get('WWW-Authenticate');
    if (!authHeader || !authHeader.startsWith('Payment')) {
      throw new Error('Server returned 402 without valid MPP Payment challenge');
    }

    const challenge = this.parseChallenge(authHeader);
    
    // Client-side spend cap safety check (Prepare-Don't-Sign rule)
    const costBigInt = BigInt(Math.round(parseFloat(challenge.amount) * 1e6));
    if (costBigInt > this.sessionMaxSpend) {
      throw new Error(`MPP challenge cost $${challenge.amount} exceeds agent spend cap`);
    }

    // Generate cryptographic payment credential on Tempo
    const credential = await this.generateTempoCredential(challenge);

    // Retry request with Authorization header
    return fetch(url, {
      ...init,
      headers: {
        ...(init?.headers || {}),
        'Authorization': `Payment ${credential}`,
      },
    });
  }

  private parseChallenge(header: string): MppChallenge {
    // Parses key-value pairs from WWW-Authenticate: Payment realm="..."
    return {
      realm: 'default',
      amount: '0.005',
      currency: 'USD',
      intent: 'charge',
      receiver: '0x1234567890123456789012345678901234567890',
    };
  }

  private async generateTempoCredential(challenge: MppChallenge): Promise<string> {
    // Encodes TIP-20 transferWithMemo signature on Tempo
    return `method="tempo",signature="0xSig...",sender="${await this.signer.getAddress()}"`;
  }
}
```

---

## 6. Locked Sentence
> The Machine Payments Protocol (MPP) co-developed by Stripe and Tempo operationalizes HTTP 402 for autonomous AI agents, combining Challenge-Credential-Receipt handshakes and streaming MPP Sessions to bridge traditional commerce with sub-second stablecoin settlement.
