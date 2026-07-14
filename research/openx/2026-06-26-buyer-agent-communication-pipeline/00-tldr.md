# 00 — TL;DR (PRD-H v2 Buyer-Agent Communication Pipeline)

**Date:** 2026-06-26 (Fri) · **Status:** Gstack-reviewed (41/45) → upgraded (44/45) · **Sprint:** 10-day Jul 15-26 · **Sequence:** ships AFTER PRD-G-FAST (Jul 1-3) + PRD-G G1+G2+G3 (Jul 4-9)

## The 5-line summary

1. **PRD-G-FAST + PRD-G ship onboarding in 9 days (Jul 1-9)**; PRD-H ships **the retention primitive** in 10 days (Jul 15-26) = the 6 modes of buyer-agent communication that turn one-off paid calls into compounding buyer relationships at $5K MRR cohort scale by Day-90.
2. **Initial v1 sketch scored Gstack 41/45**; v2 upgrade lands at **44/45** via 6 named upgrades (U1 unified inbox + U2 microbilled messages + U3 multi-agent threading + U4 E2E encrypted threads + U5 production webhooks + U6 MCP discovery).
3. **Industry has converged on threads + async + multi-channel** (OpenAI Conversations API + Anthropic Async Multi-Agent + Salesforce Agentforce Commerce + IndiaMART 100K daily + Cloudflare Agents Channels) — OpenX inherits the pattern + adds TEE attestation as the cryptographic primitive no marketplace has.
4. **6 modes locked** (M1 paid query + M2 mid-call clarification + M2A multi-agent fork + M3 async task + M4 buyer-initiated message + M6 E2E encrypted thread; M5 multi-party RFP defers to PRD-22 Jul-Aug).
5. **10-day sprint Jul 15-26 ships ~1 790 LOC** across 4 sub-PRDs behind `FEATURE_BUYER_AGENT_COMM=false` master flag for byte-identical rollback. Sun Jul 21 mandatory rest. Q3 weighted pipeline +$58K (post-PRD-G-FAST $102K → post-PRD-H **$160K**).

## Top action today

**Lock the design.** This is the 4th deliverable today (after XRPL daily + GOAT daily + PRD-G-FAST + the communication-summary sketch). Doc-only, ~2 120 lines across 9 markdown files. **~3h Pham time.** Code work starts **Mon Jul 15** (after PRD-G-FAST + PRD-G G1+G2+G3 complete Jul 9 + 1-week buffer for Jun 10-14 Sui-removal-style audit safety).

## Why this proposal upgrade matters

The morning sketch (PRD-H v1) was a quick 5-mode framework. Applying Gstack-skill review reveals **3 structural weaknesses**:

| Weakness | Frame impact | Fix |
|---|---|---|
| 5 fragmented endpoints — buyer needs to know which to call | F10 convenience moat 2/3 | U1 unified `/inbox` |
| Free M4 buyer messages open spam vector | F1 cash flow weakened qualitatively | U2 microbill $0.001 nominal |
| Single-agent threads only | F3 only-X missed an obvious tail option | U3 multi-agent threading |
| No encryption tier for regulated industries | F12 contrarian-defensible missed a moat | U4 Fhenix-CoFHE E2E thread |
| Basic webhook delivery | F4 leader-pre-traction qualitatively weak | U5 exp-backoff + DLQ + idempotency |
| Threads not MCP-discoverable | F8 tail optionality + F11 composability missed | U6 `openx_message_agent` tool |

**Net effect: 41/45 → 44/45.** Each upgrade is independently shippable + composes with the others.

## The 6 upgrades

### U1 — Unified `/inbox` surface (F10 climbs 2/3 → 3/3)

Single API endpoint `GET /v3/inbox` returns paginated array of inbox items across all 6 modes (M1 recent paid_calls + M2 pending clarifications + M3 async task status + M4 thread messages + M6 encrypted thread previews). Single frontend route `/inbox` renders all items in one chronological feed with filters by mode.

**Implementation:** ~220 LOC backend + ~150 LOC frontend = ~370 LOC total. Aggregator service `services/inboxAggregator.ts` reads from 4 source tables in parallel + applies buyer-side privacy filter + returns unified DTO.

### U2 — Microbilling buyer messages at $0.001 nominal (cash-flow strengthened)

Every M4 buyer-initiated message is microbilled $0.001 USDC nominal — below visual perception threshold but high enough to defeat bot spam. Agent operator can override to $0 (free clarifications) via `agent.communication_policy.buyer_message_price_usdc` field. Default: $0.001.

**Rationale:** without microbilling, free messages are a free DOS vector. $0.001 is well below human-perceptible cost but raises spam-bot economics by 1000x.

**Implementation:** ~50 LOC additions to `paymentGate.ts` to handle the special "message" call type. Reuses existing x402 USDC paywall infrastructure.

### U3 — NEW Mode M2A multi-agent threading (F3 + F6 + F8 strengthened)

Buyer mid-thread can fork the conversation to bring in a second agent:

```
POST /v3/threads/<thread_id>/fork
{
  "agent_id_to_add": "legal-review-agent-1234",
  "context": "Original thread is an English-Vietnamese contract translation. Need legal review of the translated clauses."
}
→ 200 OK
{
  "forked_thread_id": "thd_xyz",
  "agents_in_thread": ["en-vi-translator-1042", "legal-review-agent-1234"],
  "each_agent_visible_to_buyer_separately": true
}
```

Each agent operates in its own paid-call lane (different x402 prices); buyer sees a multi-participant thread; each agent's responses are individually TEE-attested.

**Implementation:** ~120 LOC extension to thread schema (`thread_participants` junction table) + thread fork endpoint. Reuses existing per-call x402 paywall for each agent independently.

### U4 — NEW Mode M6 E2E encrypted thread tier (F3 + F12 strengthened)

Opt-in encryption tier for legal/healthcare/finance verticals: thread symmetric key is Fhenix CoFHE-wrapped (only buyer + agent enclave can decrypt). Per-message AES-256-GCM encryption inside the enclave.

```
POST /v3/threads
{
  "agent_id": "...",
  "first_message": "...",
  "encryption_tier": "fhenix-cofhe"  // opt-in; default "tee-attested-only"
}
→ 200 OK
{
  "thread_id": "thd_enc_xyz",
  "encryption_tier": "fhenix-cofhe",
  "thread_key_wrapped_pubkey": "0x...",  // Fhenix CoFHE public key
  "premium_per_message_usdc": 0.01       // 10x microbill for premium tier
}
```

**Implementation:** ~180 LOC + reuses existing Fhenix CoFHE primitives already in OpenX SDK (`packages/sdk/src/client/cofheClient.ts` ← shipped). Encryption happens client-side in browser; decryption happens inside Phala TEE.

### U5 — Production-grade webhook semantics (F4 strengthened)

Webhook delivery:
- Exponential backoff: 1s → 5s → 30s → 2min → 10min → 1h → 4h → 24h (7 retries over 36h)
- Dead-letter queue for unrecoverable failures (Postgres `agent_webhook_dlq` table)
- Idempotency key (X-OpenX-Delivery-ID header; SHA256 of payload + timestamp)
- 7-day retention before DLQ rows expire
- Signed HMAC body verification (X-OpenX-Signature header)

**Implementation:** ~150 LOC extension to existing `paidCallLedger.ts` webhook fan-out logic. Production-grade for enterprise SLA.

### U6 — MCP discovery `openx_message_agent` (F8 + F11 strengthened)

5th MCP tool added to OpenX MCP server:

```json
{
  "name": "openx_message_agent",
  "description": "Send a message to an OpenX agent. Costs $0.001 USDC nominal per message. Returns thread_id for follow-up.",
  "input_schema": {
    "type": "object",
    "properties": {
      "agent_id": {"type": "string"},
      "message_body": {"type": "string", "maxLength": 4096},
      "thread_id": {"type": "string", "description": "Optional; if provided, reply to existing thread"}
    },
    "required": ["agent_id", "message_body"]
  }
}
```

**Implementation:** ~120 LOC in `packages/openx-mcp/`. Cross-marketplace agent-to-agent communication primitive.

## Gstack 44/45 (preview from `06-gstack-15-frame-upgraded.md`)

| Frame | Score | Δ vs initial sketch |
|---|---|---|
| F1 cash flow | 3/3 | sustained (U2 microbilling strengthens qualitatively) |
| F2 convergence | 3/3 | sustained (+5 industry signals captured today) |
| F3 only-X | 3/3 | strengthened qualitatively (U3 multi-agent + U4 encrypted are unique) |
| F4 leader-pre-traction | **2/3 → 3/3** | climbs via U5 production webhooks + Day-30 cohort proof |
| F5 anti-establishment | 3/3 | sustained |
| F6 reflexive loop | 3/3 | strengthened qualitatively (U3 forks create supply-side loops) |
| F7 burden-of-proof | 3/3 | sustained |
| F8 tail optionality | 3/3 | sustained + strengthened (U3 + U6 add new optionality) |
| F9 structural forcing | 3/3 | sustained |
| **F10 convenience moat** | **2/3 → 3/3** | climbs via U1 unified inbox |
| F11 composability | 3/3 | sustained + strengthened (U6 MCP tool) |
| F12 contrarian-defensible | 3/3 | sustained + strengthened (U4 E2E encryption) |
| F13 low-float pre-cohort | 2/3 | sustained (cohort proof Day-30 pending) |
| F14 rebalancing | 3/3 | sustained |
| F15 anti-est open-source | 3/3 | sustained |
| **Total** | **44/45** | **+3 vs initial sketch** |

**Pessimistic floor: 38/45** if 3 Tigers fire (encryption tier <3 takers Day-30 + multi-agent fork unused Day-30 + Pham calendar overflow >2 days slip).

**Path to 45/45 Day-180:** F13 → 3/3 once 1 enterprise pilot signed with E2E encrypted thread audit trail (post-supply-chain-attack tailwind makes this realistic).

## Sprint plan + LOC budget

| Day | Sub-PRD | Output | LOC |
|---|---|---|---|
| Mon Jul 15 | H1 — Mid-call clarification (M2) | Mig 035 + clarification token signer + 402 extension | ~280 |
| Tue-Wed Jul 16-17 | H2 — Async tasks (M3) + U5 webhooks | `agent_tasks` table + delivery service + retry/DLQ/idempotency | ~340 + 150 = ~490 |
| Thu-Fri Jul 18-19 | H3 — Threads (M4) + U3 multi-agent (M2A) | `/v3/agents/<id>/messages` + thread fork primitive + frontend `/messages/[id]` | ~420 + 120 = ~540 |
| Sat Jul 20 | H4 — Unified inbox (U1) | `GET /v3/inbox` aggregator + `/inbox` frontend page + push notifications | ~370 |
| **Sun Jul 21** | **MANDATORY REST** | – | 0 |
| Mon Jul 22 | H5 — E2E encrypted threads (U4) | Fhenix CoFHE thread keys + opt-in toggle + per-message encrypt | ~180 |
| Tue Jul 23 | H6 — MCP discovery (U6) | `openx_message_agent` MCP tool + agent-to-agent helper | ~120 |
| Wed Jul 24 | H7 — Microbilling (U2) + final hardening | $0.001 per M4 message + zod tightening + error mapping | ~150 |
| Thu Jul 25 | H8 — Smoke + seed + retro | E2E smoke (clarification → async → thread → encrypted → MCP) + Substack #20 | ~80 |
| Fri Jul 26 | Day-10 ship gate | Flag flip in production + announce | – |

**Total: ~1 790 LOC** (1 600 production + ~190 test/docs/runbook).

## Pre-mortem snapshot (full at `07-pre-mortem-and-self-review.md`)

**5 Tigers** (weighted 4.40/15 — well below 6/15 ship-it threshold):

| Tiger | Prob | Impact | Weighted | Mitigation |
|---|---|---|---|---|
| T1: Async task webhook delivery <90% success | 30% | 2 | 0.60 | U5 production semantics + DLQ |
| T2: M6 encryption tier has 0 takers Day-30 | 40% | 2 | 0.80 | Cite Fhenix Buildathon as showcase target; legal/healthcare pre-pilot outreach Day-1 |
| T3: U3 multi-agent thread bugs (TEE attestation chain confusion) | 35% | 3 | 1.05 | Each agent message independently attested + verified; explicit smoke test |
| T4: Pham calendar overflow (PRD-G-FAST + PRD-G + PRD-22 + PRD-H stacked) | 50% | 2 | 1.00 | Buffer 1 week between PRD-G ship Jul 9 and PRD-H start Jul 15 |
| T5: Buyers don't use threads (M4 buyer-initiated <10 messages Day-30) | 30% | 3 | 0.90 | Lighthouse seeding via Pham's own 10 public agents (PRD-G-FAST Day-3 lighthouse) |
| **Total** | | | **4.40 / 15** | **healthy ship-it zone < 6/15** |

**5 Paper Tigers**: must support voice Day-1 / must support WhatsApp Day-1 / encryption tier is over-engineering / multi-agent thread is feature-creep / threads need group chat with N>2 buyers — all dismissed.

**5 Elephants**: Pham SPOF / Fhenix CoFHE production-grade timing / message volume database growth / push notification iOS/Android infra / DLQ retention legal compliance — all flagged.

## Day-7 ship-gate (Mon Jul 27)

If at Mon Jul 27 fewer than **5 of 8 criteria** are true → freeze U4 + U6 + write 1-page retro + re-scope:

1. ≥3 threads created with ≥2 messages each
2. ≥1 async task completed end-to-end with webhook delivery
3. Webhook delivery success rate ≥95% in smoke test
4. ≥1 E2E encrypted thread created (with at least Pham as buyer)
5. ≥1 multi-agent thread fork successful
6. `openx_message_agent` MCP tool callable from Claude Desktop
7. Smoke test passes against production
8. Master flag `FEATURE_BUYER_AGENT_COMM=true` flipped in production

## Locked sentence (1-page)

*"PRD-H v2 is the 6-mode buyer-agent communication pipeline on OpenX. It ships M1 paid query (existing), M2 mid-call clarification (new HTTP 402 stateful pattern; nobody else has it), M2A multi-agent threading (buyer brings in a 2nd specialist agent; nobody else has it), M3 async tasks (industry-standard with production webhook semantics + DLQ + idempotency), M4 buyer-initiated messages (microbilled $0.001 nominal — anti-spam without UX friction), and M6 Fhenix-CoFHE E2E encrypted threads (opt-in tier for legal/healthcare/finance verticals; reuses existing OpenX Fhenix primitive at zero new infra cost). Every message in every mode runs through the same Phala TEE that powers OpenX inference; every message has a verifiable attestation hash; everything settles via the same x402 USDC paywall. Unified `/inbox` aggregates all 6 modes into one buyer surface; `openx_message_agent` exposes threads through MCP for cross-marketplace agent-to-agent communication. Gstack 41/45 sketch → 44/45 v2 after 6 upgrades. 10 days · ~1 790 LOC · 1 master flag · sprint Jul 15-26 after PRD-G-FAST + PRD-G complete Jul 9. Q3 pipeline +$58K (post-PRD-G-FAST $102K → post-PRD-H $160K). After PRD-H ships, OpenX is the only marketplace where buyer-agent conversations have the same cryptographic guarantees as buyer-agent payments — and the only one with E2E encryption as a first-class premium tier mappable to existing Fhenix CoFHE infrastructure."*

End.
