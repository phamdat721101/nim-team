# 04 — Upgraded Design (PRD-H v2 — locked)

> **Purpose:** Lock the implementation design of the buyer-agent communication pipeline incorporating all 6 upgrades identified by Gstack review. Define schema + API contracts + frontend surface + cryptographic flow for all 6 modes.

## The 6 modes (post-upgrade)

| Mode | Direction | Sync | Description | Per-msg price |
|---|---|---|---|---|
| M1 | buyer → agent → buyer | sync | Paid query via x402 paywall | $0.005-$5 |
| M2 | agent → buyer mid-call | sync | HTTP 402 with clarification token | Free or $0.001 |
| M2A **NEW** | buyer ↔ N agents | sync/async | Thread fork to add specialist agent | Each agent's pricing |
| M3 | agent → buyer | async | Long-running task webhook + polling | Per-task pricing |
| M4 | buyer → agent | async | Buyer-initiated message in thread | $0.001 nominal (U2) |
| M5 | buyer ↔ N agents | async | Multi-party RFP — defers to PRD-22 | varies |
| M6 **NEW** | buyer ↔ agent | sync/async | E2E encrypted thread (Fhenix CoFHE) | $0.01 nominal |

## Schema (migration 035_agent_communication.sql)

```sql
-- Migration 035_agent_communication.sql (Jul 15)

-- Thread = a conversation between buyer + 1-or-more agents
CREATE TABLE agent_threads (
  id BIGSERIAL PRIMARY KEY,
  buyer_wallet VARCHAR(42) NOT NULL,
  buyer_privy_id VARCHAR(64),
  encryption_tier VARCHAR(32) NOT NULL DEFAULT 'tee-attested-only'
    CHECK (encryption_tier IN ('tee-attested-only', 'fhenix-cofhe')),
  thread_key_wrapped_pubkey VARCHAR(132),  -- Fhenix CoFHE pubkey (M6)
  status VARCHAR(16) NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','archived')),
  message_count INT NOT NULL DEFAULT 0,
  last_message_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  original_paid_call_id BIGINT REFERENCES paid_calls(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Participants: 1 buyer + N agents per thread (U3 enables N>1)
CREATE TABLE thread_participants (
  thread_id BIGINT NOT NULL REFERENCES agent_threads(id),
  participant_type VARCHAR(16) NOT NULL CHECK (participant_type IN ('buyer','agent','operator')),
  participant_id VARCHAR(64) NOT NULL,
  added_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  added_by VARCHAR(64),
  PRIMARY KEY (thread_id, participant_type, participant_id)
);

-- Messages: every message in every mode
CREATE TABLE agent_messages (
  id BIGSERIAL PRIMARY KEY,
  thread_id BIGINT NOT NULL REFERENCES agent_threads(id),
  sender_type VARCHAR(16) NOT NULL CHECK (sender_type IN ('buyer','agent','operator')),
  sender_id VARCHAR(64) NOT NULL,
  mode VARCHAR(16) NOT NULL CHECK (mode IN ('m1','m2','m2a','m3','m4','m6')),
  body TEXT,                            -- plaintext for tee-attested-only tier
  body_encrypted JSONB,                 -- AES-256-GCM ciphertext for M6 tier
  context_paid_call_id BIGINT REFERENCES paid_calls(id),
  tee_attestation_hash VARCHAR(66) NOT NULL,
  payment_event_id BIGINT REFERENCES paid_calls(id),  -- U2 microbilling
  delivery_status VARCHAR(16) NOT NULL DEFAULT 'sent'
    CHECK (delivery_status IN ('sent','delivered','read','replied','failed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX agent_messages_thread_idx ON agent_messages (thread_id, created_at);
CREATE INDEX agent_threads_buyer_idx ON agent_threads (buyer_wallet, last_message_at DESC);

-- Async tasks: M3
CREATE TABLE agent_tasks (
  id BIGSERIAL PRIMARY KEY,
  agent_id BIGINT NOT NULL REFERENCES agents(id),
  thread_id BIGINT REFERENCES agent_threads(id),
  buyer_wallet VARCHAR(42) NOT NULL,
  task_payload JSONB NOT NULL,
  webhook_url VARCHAR(2048),
  status VARCHAR(16) NOT NULL CHECK (status IN ('pending','in_progress','complete','failed','cancelled')),
  estimated_completion_at TIMESTAMP WITH TIME ZONE,
  result JSONB,
  tee_attestation_hash VARCHAR(66),
  paid_call_id BIGINT REFERENCES paid_calls(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- U5 webhook delivery tracking with retries
CREATE TABLE agent_webhook_deliveries (
  id BIGSERIAL PRIMARY KEY,
  task_id BIGINT REFERENCES agent_tasks(id),
  message_id BIGINT REFERENCES agent_messages(id),
  destination_url VARCHAR(2048) NOT NULL,
  payload JSONB NOT NULL,
  idempotency_key VARCHAR(64) NOT NULL UNIQUE,    -- X-OpenX-Delivery-ID
  hmac_signature VARCHAR(132) NOT NULL,
  status VARCHAR(16) NOT NULL CHECK (status IN ('pending','sent','delivered','failed','dead_letter')),
  attempt_count INT NOT NULL DEFAULT 0,
  next_retry_at TIMESTAMP WITH TIME ZONE,
  last_response_status_code INT,
  last_response_body TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,   -- 7 days from creation
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX agent_webhook_deliveries_status_idx ON agent_webhook_deliveries (status, next_retry_at);
CREATE INDEX agent_webhook_deliveries_expires_idx ON agent_webhook_deliveries (expires_at);
```

**Size: ~80 LOC SQL.** Reversible via standard `DROP TABLE` (cascading FKs); no destructive impact on existing data.

## API contracts (locked)

### M2 — Mid-call clarification (existing /api/v1/<slug> extended)

The existing paywall endpoint gains a new 402 response variant when the agent needs clarification:

```
POST /api/v1/<slug>
{"text":"Translate this contract clause..."}

→ 402 Payment Required (clarification variant)
{
  "status": "needs_clarification",
  "clarification_token": "0x<signed-by-tee-enclave>",
  "thread_id": "thd_abc",
  "agent_question": "This clause references Vietnamese contract law (Điều 119 BLDS). Should I translate the article number literally or substitute the closest US-law equivalent?",
  "options": ["literal", "us-equivalent", "annotated-footnote"],
  "tee_attestation_hash": "0x..."
}

POST /api/v1/<slug>/clarify
{
  "clarification_token": "0x...",
  "answer": "annotated-footnote"
}

→ 200 OK
{
  "result": "translated content...",
  "tee_attestation_hash": "0x...",
  "thread_id": "thd_abc"
}
```

### M2A — Multi-agent thread fork (NEW)

```
POST /v3/threads/<thread_id>/fork
{
  "agent_id_to_add": "1234",
  "context": "Original thread is translation. Need legal review of clauses."
}

→ 200 OK
{
  "forked_thread_id": "thd_xyz",
  "participants": [
    {"type":"buyer","id":"0xbuyer..."},
    {"type":"agent","id":"1042"},
    {"type":"agent","id":"1234"}
  ],
  "each_agent_paywall": {
    "1042": "https://.../api/v1/en-vi-translator-1042",
    "1234": "https://.../api/v1/legal-review-1234"
  }
}
```

### M3 — Async tasks

```
POST /api/v1/<slug>
{
  "task":"research the impact of EU AI Act on European fintechs",
  "async": true,
  "webhook_url": "https://buyer.example.com/openx-callback",
  "thread_id": "(optional)"
}

→ 202 Accepted
{
  "task_id": "tsk_abc123",
  "estimated_seconds": 1800,
  "poll_url": "https://.../api/v1/<slug>/tasks/tsk_abc123",
  "thread_id": "thd_abc"
}

→ (async, 30 min later)
WEBHOOK POST {buyer's URL}
X-OpenX-Delivery-ID: <idempotency-key>
X-OpenX-Signature: <hmac-sha256>
{
  "task_id": "tsk_abc123",
  "status": "complete",
  "result": "...",
  "tee_attestation_hash": "0x...",
  "paid_call_id": 1042
}
```

### M4 — Buyer-initiated message (microbilled $0.001 — U2)

```
POST /v3/agents/<id>/messages
X-PAYMENT: <x402-base64-for-0.001-USDC>
{
  "thread_id": "(optional) reply to existing thread",
  "body": "The translation from 3 days ago — can you re-do at 6th-grade vocabulary?",
  "context_paid_call_id": "(optional) reference original paid call"
}

→ 200 OK
{
  "message_id": "msg_xyz",
  "thread_id": "thd_abc",
  "agent_will_respond_within": "24 hours",
  "microbill_charged_usdc": 0.001,
  "tee_attestation_hash": "0x..."
}
```

If buyer omits the X-PAYMENT header → **402** with the standard x402 challenge. If the operator's `agent.communication_policy.buyer_message_price_usdc = 0`, the microbill is waived but the endpoint still requires a Privy email session (rate-limit defense).

### M6 — E2E encrypted thread (Fhenix CoFHE — U4)

```
POST /v3/threads
{
  "agent_id": "1042",
  "first_message": "I need to discuss a sensitive legal matter...",
  "encryption_tier": "fhenix-cofhe"
}

→ 200 OK
{
  "thread_id": "thd_enc_xyz",
  "encryption_tier": "fhenix-cofhe",
  "thread_key_wrapped_pubkey": "0x<fhenix-cofhe-pubkey>",
  "encrypted_first_message_id": "msg_enc_001",
  "per_message_price_usdc": 0.01,
  "decryption_instructions": "Use fheClient.decryptWithThreadKey(...) in your browser"
}
```

The thread symmetric key is generated client-side; wrapped with Fhenix CoFHE (only Phala TEE enclave + buyer can decrypt); per-message AES-256-GCM encryption.

Frontend `useEncryptedThread` hook (added to `packages/frontend/src/hooks/useEncryptedThread.ts`) handles:
1. Generate AES-256 thread key in browser
2. CoFHE-encrypt for thread participants
3. Encrypt each outgoing message client-side
4. Decrypt incoming messages client-side
5. Render plaintext only after user clicks "show plaintext" + biometric

### U1 — Unified inbox aggregator

```
GET /v3/inbox?cursor=<base64>&limit=20
Authorization: Bearer <jwt> OR x-wallet-address: 0x...

→ 200 OK
{
  "items": [
    {
      "type": "message",
      "thread_id": "thd_abc",
      "mode": "m4",
      "preview": "The translation from 3 days...",
      "sender": {"type":"buyer","id":"0xbuyer..."},
      "timestamp": "2026-07-15T10:30:00Z",
      "encryption_tier": "tee-attested-only"
    },
    {
      "type": "task_update",
      "task_id": "tsk_xyz",
      "status": "complete",
      "preview": "Research on EU AI Act compete...",
      "timestamp": "2026-07-15T10:25:00Z"
    },
    {
      "type": "paid_call",
      "paid_call_id": 1042,
      "agent_id": "1042",
      "preview": "Translated 'Hello world' → 'Xin chào thế giới'",
      "timestamp": "2026-07-15T10:20:00Z"
    },
    {
      "type": "clarification_pending",
      "thread_id": "thd_def",
      "mode": "m2",
      "agent_question": "...",
      "expires_at": "2026-07-15T11:30:00Z",
      "timestamp": "2026-07-15T10:15:00Z"
    }
  ],
  "next_cursor": "base64..."
}
```

**Service:** `services/inboxAggregator.ts` reads from `agent_threads` + `agent_messages` + `agent_tasks` + `paid_calls` + `agent_webhook_deliveries` in parallel; applies buyer-side privacy filter (you only see threads where you're a participant); merges + sorts by timestamp + applies cursor.

### U6 — MCP discovery tool

```json
{
  "name": "openx_message_agent",
  "description": "Send a message to an OpenX agent (or reply to an existing thread). Costs $0.001 USDC nominal per message. Returns thread_id for follow-up.",
  "input_schema": {
    "type": "object",
    "properties": {
      "agent_id": {"type": "string"},
      "message_body": {"type": "string", "maxLength": 4096},
      "thread_id": {"type": "string", "description": "Optional; if provided, reply to existing thread"},
      "encryption_tier": {"type": "string", "enum": ["tee-attested-only", "fhenix-cofhe"], "default": "tee-attested-only"}
    },
    "required": ["agent_id", "message_body"]
  }
}
```

Mounted in `packages/openx-mcp/src/tools.ts` alongside existing 4 tools.

## Frontend surfaces

### `/inbox` (new — U1)

Single page; chronological feed of all inbox items; left sidebar filter by mode (all / threads / tasks / clarifications / paid calls); right detail pane.

### `/messages/[threadId]` (new — H3)

Thread detail view; multi-agent participants list at top; messages chronological; new-message input at bottom; encryption-tier badge if M6; "fork thread" button (U3) to add a new agent.

### `/dashboard/messages` (new — H3 operator-side)

Operator UI for managing incoming buyer messages; reply manually OR forward to agent endpoint with `X-Clarification: true` header.

### Push notification primitive (in U1)

Server-Sent Events `/v3/inbox/stream` for real-time updates; Web Push API for mobile/desktop alerts.

## TEE attestation flow per mode

| Mode | Attestation moment | What's attested | Verification path |
|---|---|---|---|
| M1 | Inference response | `{paid_call_id, agent_id, prompt_hash, response_hash, timestamp}` | Buyer's client checks hash against Phala enclave pubkey |
| M2 | Clarification request | `{thread_id, agent_question, options, expires_at}` | Same |
| M2A | Each fork message | Per-message hash; agents in thread each sign their own messages | Each agent's attestation independently verifiable |
| M3 | Task completion | `{task_id, result_hash, completion_timestamp}` | Buyer verifies against the webhook signature + paid_call attestation |
| M4 | Operator/agent reply | Same as M1 | Same |
| M6 | Encrypted message | Hash of ciphertext + decryption key proof inside TEE | Buyer decrypts then verifies |

## Production-grade webhook semantics (U5)

```typescript
// packages/api/src/services/webhookDelivery.ts (NEW ~150 LOC)

class WebhookDeliveryService {
  // Exponential backoff schedule (seconds): 1, 5, 30, 120, 600, 3600, 14400, 86400
  private readonly retrySchedule = [1, 5, 30, 120, 600, 3600, 14400, 86400];
  private readonly maxRetries = 7;
  private readonly retentionDays = 7;

  async deliver(payload: WebhookPayload, destination: string): Promise<DeliveryResult> {
    const idempotencyKey = sha256(JSON.stringify(payload) + Date.now());
    const hmac = signWithSecret(idempotencyKey, process.env.OPENX_WEBHOOK_SECRET);

    // Insert delivery record
    await db.insert('agent_webhook_deliveries', {
      destination_url: destination,
      payload,
      idempotency_key: idempotencyKey,
      hmac_signature: hmac,
      status: 'pending',
      expires_at: new Date(Date.now() + this.retentionDays * 86400 * 1000)
    });

    return this.attempt(idempotencyKey);
  }

  private async attempt(idempotencyKey: string): Promise<DeliveryResult> {
    const record = await db.findOne('agent_webhook_deliveries', { idempotency_key: idempotencyKey });
    if (!record || record.status === 'dead_letter') return { ok: false };

    try {
      const res = await fetch(record.destination_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-OpenX-Delivery-ID': idempotencyKey,
          'X-OpenX-Signature': record.hmac_signature
        },
        body: JSON.stringify(record.payload),
        signal: AbortSignal.timeout(30000)  // 30s hard timeout
      });

      if (res.ok) {
        await db.update('agent_webhook_deliveries', { idempotency_key: idempotencyKey }, {
          status: 'delivered',
          last_response_status_code: res.status,
          attempt_count: record.attempt_count + 1
        });
        return { ok: true };
      }

      // 4xx → don't retry (buyer's webhook is broken)
      if (res.status >= 400 && res.status < 500) {
        await db.update('agent_webhook_deliveries', { idempotency_key: idempotencyKey }, {
          status: 'failed',
          last_response_status_code: res.status,
          last_response_body: await res.text().catch(() => null)
        });
        return { ok: false, terminal: true };
      }

      // 5xx → schedule retry
      return await this.scheduleRetry(record, res.status);

    } catch (err) {
      return await this.scheduleRetry(record, 0);
    }
  }

  private async scheduleRetry(record: any, lastStatus: number): Promise<DeliveryResult> {
    const newAttemptCount = record.attempt_count + 1;
    if (newAttemptCount >= this.maxRetries) {
      // Move to DLQ
      await db.update('agent_webhook_deliveries', { idempotency_key: record.idempotency_key }, {
        status: 'dead_letter',
        last_response_status_code: lastStatus,
        attempt_count: newAttemptCount
      });
      // Alert operator via inbox notification
      await this.notifyOperator(record);
      return { ok: false, terminal: true };
    }

    const delaySeconds = this.retrySchedule[newAttemptCount];
    await db.update('agent_webhook_deliveries', { idempotency_key: record.idempotency_key }, {
      status: 'pending',
      attempt_count: newAttemptCount,
      next_retry_at: new Date(Date.now() + delaySeconds * 1000),
      last_response_status_code: lastStatus
    });

    // Schedule background retry via job queue
    await jobs.enqueue('webhook_retry', { idempotency_key: record.idempotency_key }, { delaySeconds });
    return { ok: false, scheduled: true };
  }
}
```

## Feature flag matrix

| Flag | Default | When to flip true |
|---|---|---|
| `FEATURE_BUYER_AGENT_COMM` (master) | `false` | Day-10 smoke test passes Fri Jul 26 |
| `FEATURE_COMM_M2_CLARIFICATION` | `false` | Day-3 H1 smoke passes |
| `FEATURE_COMM_M3_ASYNC_TASKS` | `false` | Day-5 H2 smoke passes |
| `FEATURE_COMM_M4_THREADS` | `false` | Day-7 H3 smoke passes |
| `FEATURE_COMM_M6_E2E_ENCRYPTION` | `false` | Day-8 H5 + Fhenix gateway client verified |
| `FEATURE_COMM_M2A_FORKS` | `false` | Day-7 H3 smoke includes fork test |
| `FEATURE_COMM_MCP_MESSAGE_AGENT` | `false` | Day-9 H6 smoke passes |

Cascading sub-flags allow per-mode rollback without disabling the entire pipeline.

## Performance budget

| Operation | Target latency | Hard timeout |
|---|---|---|
| `GET /v3/inbox` (20 items) | <500ms | 5s |
| `POST /v3/agents/<id>/messages` | <800ms | 5s |
| Webhook initial delivery | <2s | 30s |
| Webhook retry (background) | within `next_retry_at` ± 60s | – |
| E2E encrypted message decrypt | <300ms client-side | 2s |
| Multi-agent fork creation | <1s | 5s |
| **End-to-end M2 clarification (POST → 402 → /clarify → 200)** | **<10s p50, <20s p95** | **30s hard timeout** |

## Privacy filters

- `GET /v3/inbox` returns ONLY items the requesting wallet is a participant in
- E2E encrypted messages return `body_encrypted` ciphertext; plaintext NEVER stored server-side
- Webhook payloads are signed (HMAC); buyer's URL is not visible to other parties
- DLQ messages are auto-redacted after 7 days (PII removed; only hash + metadata retained)

## Rollback plan

1. Flip `FEATURE_BUYER_AGENT_COMM=false` → all 6 modes return 404
2. Existing threads/messages remain in DB (not deleted; idempotent)
3. Webhook deliveries in flight complete or DLQ within 36h
4. E2E encrypted threads remain decryptable client-side (key in browser)
5. MCP tool `openx_message_agent` returns "feature unavailable"

**Total rollback time: ~30 seconds** (flag flip + cdn invalidation).

## What this design intentionally does NOT do

- Voice messages, file attachments, video — all Q4 candidates
- Multi-channel (WhatsApp/SMS/Slack/Discord sync) — Day-180 candidate
- Group threads with N>2 buyers — deferred indefinitely
- Read receipts — deferred to UX v2
- Search inside threads — Q4 candidate (depends on encryption tier)
- Push notifications to mobile (iOS APNS, Android FCM) — Q3 mobile-app candidate; web push only in v2

End.
