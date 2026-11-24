# 02 — OpenX Portal Gateway Integration Architecture: Sidecar Services & API Contract

> **Session**: `research/openx-research/2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution`  
> **Topic**: [openx-research](../README.md)  
> **Target Subsystems**: OpenX Gateway Sidecar (`:7411`), `openx-deep-research-analyst/gateway`, `packages/agent-portal`

---

## 1. Architectural Overview

To bridge OpenX Portal with HyperMove MCP's Dream Cycle, the OpenX Gateway Sidecar (`:7411`) acts as the stateful orchestrator, credential vault, and micropayment signer.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   OPENX PORTAL FRONTEND                                │
│                         (React / Next.js / Tailwind CSS / SSE Client)                  │
└──────────────┬───────────────────────────────▲───────────────────────────────▲──────────┘
               │ POST /v1/agent/:id/dream/trigger                              │
               │ GET  /v1/agent/:id/wake       │ SSE Stream                    │ GET /status
               ▼                               │                               │
┌──────────────────────────────────────────────┴───────────────────────────────┴─────────┐
│                             OPENX GATEWAY SIDECAR (:7411)                              │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │                               HTTP ROUTE CONTROLLER                              │  │
│  │  • /v1/agent/:id/dream/trigger   • /v1/agent/:id/dream/status                    │  │
│  │  • /v1/agent/:id/dream/stream    • /v1/agent/:id/wake                            │  │
│  │  • /v1/agent/:id/dream/query     • /v1/agent/:id/skills/:id/resolve              │  │
│  └──────────────┬────────────────────────────┬───────────────────────────┬──────────┘  │
│                 │                            │                           │             │
│  ┌──────────────▼───────────┐  ┌─────────────▼─────────────┐  ┌──────────▼──────────┐  │
│  │    DreamCycleManager     │  │   x402 Settlement Bridge  │  │   DeviceAuthVault   │  │
│  │ (Stage poller, SSE pub)  │  │ (n-payment / XRPL memo)   │  │ (RFC-8628 auto-auth)│  │
│  └──────────────┬───────────┘  └─────────────┬─────────────┘  └──────────┬──────────┘  │
│                 │                            │                           │             │
└─────────────────┼────────────────────────────┼───────────────────────────┼─────────────┘
                  │ Streamable HTTP (JSON-RPC) │ On-Chain Payment          │ Bearer Token
                  ▼                            ▼                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              HYPERMOVE MCP & XRPL TESTNET                              │
│             https://hypermove.duckdns.org/api/mcp  |  wss://s.altnet.rippletest.net    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Gateway API Endpoints & Request/Response Contracts

### Endpoint 1: `POST /v1/agent/:id/dream/trigger`
Triggers an autonomous Dream Cycle consolidation run for the connected agent.

- **Request Headers**:
  `Content-Type: application/json`  
  `Authorization: Bearer <OPENX_CONNECT_TOKEN>` (optional if in local mode)

- **Request Body Schema**:
  ```json
  {
    "preset": "balanced",
    "budget_usd": 0.10,
    "auto_settle": true,
    "force": false
  }
  ```

- **Zod Validator**:
  ```typescript
  export const TriggerDreamSchema = z.object({
    preset: z.enum(['frugal', 'balanced', 'thorough']).default('balanced'),
    budget_usd: z.number().min(0.01).max(0.50).default(0.10),
    auto_settle: z.boolean().default(true),
    force: z.boolean().default(false),
  });
  ```

- **Response (200 OK — Run Started)**:
  ```json
  {
    "ok": true,
    "status": "started",
    "run_id": "8252e860-c222-47ff-8242-7e228c574646",
    "agent_id": "bd-team-workspace-nim-dreamcycle",
    "preset": "balanced",
    "budget_usd": 0.10,
    "settlement": {
      "settled": true,
      "tx_hash": "FD3E0DF854918D75DE22001046C741A64D32E6621D275030544B5D3B0CBF82E8",
      "amount": "0.05",
      "currency": "RLUSD"
    },
    "stages_url": "/v1/agent/bd-team-workspace-nim-dreamcycle/dream/stream"
  }
  ```

- **Response (402 Payment Required — When `auto_settle: false`)**:
  ```json
  {
    "ok": false,
    "status": "payment_required",
    "quote": {
      "quote_id": "c574cd09-393c-4990-96af-ff0fac29cbc6",
      "merchant": "rpoGVrMJHbpWa6XNrtDigDeXxG6j5cbHtC",
      "amount": "0.05",
      "currency": "RLUSD",
      "nonce": "6dcca6d472b14be7869f7336356bc70b",
      "memo_type": "x402/nonce",
      "memo_data": "6dcca6d472b14be7869f7336356bc70b"
    }
  }
  ```

---

### Endpoint 2: `GET /v1/agent/:id/dream/stream`
Server-Sent Events (SSE) stream providing real-time stage execution updates.

- **Events Emitted**:
  ```
  event: stage_progress
  data: {"run_id":"8252e860...","stage":"preprocessing","status":"in_progress","episodes_in":5}

  event: stage_progress
  data: {"run_id":"8252e860...","stage":"clustering","status":"in_progress","clusters_total":5}

  event: stage_progress
  data: {"run_id":"8252e860...","stage":"extraction","status":"in_progress","candidates_extracted":9,"failures":0}

  event: stage_progress
  data: {"run_id":"8252e860...","stage":"consolidation","status":"in_progress","memories_added":9}

  event: dream_complete
  data: {"run_id":"8252e860...","status":"completed","memories_count":9,"delta":9,"budget_used_usd":0.00038}
  ```

---

### Endpoint 3: `GET /v1/agent/:id/wake`
Returns the active operational constraints, wake digest, and copyable system prompt snippet.

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "agent_id": "bd-team-workspace-nim-dreamcycle",
    "generated_at": "2026-08-25T04:00:51.176Z",
    "learning_state": "lessons_available",
    "daily_digest": {
      "last_run_id": "8252e860-c222-47ff-8242-7e228c574646",
      "duration_ms": 14319,
      "memories_added": 9,
      "memories_pruned": 0,
      "summary_narrative": "Latest Dream Cycle consolidated 9 memories and pruned 0."
    },
    "active_constraints": [
      {
        "type": "error_pattern",
        "content": "redeploys that change commit hashes may not fix the actual issue if the root cause lies in unchecked preconditions",
        "importance": 0.5,
        "confidence": 0.5
      },
      {
        "type": "preference",
        "content": "use parallel subagents for extraction when appropriate",
        "importance": 0.5,
        "confidence": 0.5
      },
      {
        "type": "rule",
        "content": "instruct subagents to flag empty sections rather than fabricate content",
        "importance": 0.5,
        "confidence": 0.5
      }
    ],
    "prompt_injection_snippet": "# Dream Cycle Wake Intelligence...\n\n## Active constraints\n..."
  }
  ```

---

### Endpoint 4: `POST /v1/agent/:id/dream/query`
Semantic recall vector query over the agent's consolidated long-term memory graph.

- **Request Body**:
  ```json
  {
    "query": "XRPL RLUSD x402 payment rules",
    "top_k": 5,
    "min_confidence": 0.3
  }
  ```

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "memories": [
      {
        "memory_id": "c68fcb2c-4999-4d61-9bda-a832833436d8",
        "type": "fact",
        "content": "ismcpdreampaymentbindingenabled returns unconditionally before the x-payment header is checked",
        "confidence": 0.5,
        "importance": 0.5
      }
    ]
  }
  ```

---

## 3. Core Sidecar Service Implementation

### 3.1. `DreamCycleManager.ts`
```typescript
import { EventEmitter } from 'node:events';
import { runHarnessed, type SkillDef } from 'nim-skill';
import { DeviceAuthVault } from './DeviceAuthVault.js';
import { PaymentSettlementBridge } from './PaymentSettlementBridge.js';

export interface TriggerOptions {
  agentId: string;
  preset: 'frugal' | 'balanced' | 'thorough';
  budgetUsd: number;
  autoSettle: boolean;
}

export class DreamCycleManager extends EventEmitter {
  private mcpUrl: string;

  constructor(mcpUrl: string = 'https://hypermove.duckdns.org/api/mcp') {
    super();
    this.mcpUrl = mcpUrl;
  }

  async triggerDream(opts: TriggerOptions) {
    const token = await DeviceAuthVault.getToken();
    
    // Step 1: Initial start_dream call
    let response = await this.callMcpTool('start_dream', {
      agent_id: opts.agentId,
      config: { budget_usd: opts.budgetUsd, preset: opts.preset }
    }, token);

    // Step 2: Handle x402 payment challenge if returned
    if (response?.error?.code === -32402 || response?.status === 'payment_required') {
      if (!opts.autoSettle) {
        return { status: 'payment_required', quote: response.quote || response.error.data };
      }

      const quote = response.quote || response.error.data;
      const settlement = await PaymentSettlementBridge.settleQuote(quote);
      
      // Retry with verified payment proof headers
      response = await this.callMcpTool('start_dream', {
        agent_id: opts.agentId,
        config: { budget_usd: opts.budgetUsd, preset: opts.preset }
      }, token, {
        'X-Payment': settlement.txHash,
        'X-Payment-Quote-Id': quote.quoteId,
        'X-Payment-Chain': 'xrpl-testnet',
        'X-Payment-Asset': 'RLUSD'
      });
    }

    return response;
  }

  private async callMcpTool(name: string, args: unknown, token: string, headers: Record<string, string> = {}) {
    const res = await fetch(this.mcpUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'accept': 'application/json, text/event-stream',
        'authorization': `Bearer ${token}`,
        ...headers
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name, arguments: args } })
    });
    const text = await res.text();
    const cleanJson = text.startsWith('data: ') ? text.split('data: ')[1].trim() : text;
    return JSON.parse(cleanJson);
  }
}
```

---

### 3.2. `PaymentSettlementBridge.ts`
```typescript
import { Client, Wallet, xrpToDrops } from 'xrpl';

export class PaymentSettlementBridge {
  private static XRPL_RPC = 'wss://s.altnet.rippletest.net:51233';

  static async settleQuote(quote: { quoteId: string; merchant: string; amount: string; nonce: string }) {
    const seed = process.env.XRPL_SEED;
    if (!seed) throw new Error('XRPL_SEED is required for automated settlement');

    const client = new Client(this.XRPL_RPC);
    await client.connect();

    try {
      const wallet = Wallet.fromSeed(seed);
      
      // Build memo-bound RLUSD payment
      const paymentTx = {
        TransactionType: 'Payment',
        Account: wallet.address,
        Destination: quote.merchant,
        Amount: {
          currency: '524C555344000000000000000000000000000000', // Hex-encoded RLUSD
          issuer: 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV',
          value: quote.amount || '0.05'
        },
        Memos: [
          {
            Memo: {
              MemoType: Buffer.from('x402/nonce').toString('hex'),
              MemoData: Buffer.from(quote.nonce).toString('hex')
            }
          }
        ]
      };

      const prepared = await client.autofill(paymentTx as any);
      const signed = wallet.sign(prepared);
      const result = await client.submitAndWait(signed.tx_blob);

      if ((result.result.meta as any).TransactionResult !== 'tesSUCCESS') {
        throw new Error(`XRPL payment failed: ${(result.result.meta as any).TransactionResult}`);
      }

      return {
        settled: true,
        txHash: signed.hash,
        amount: quote.amount,
        currency: 'RLUSD'
      };
    } finally {
      await client.disconnect();
    }
  }
}
```
