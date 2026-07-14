# 01 — Current State + Gap Analysis

> **Purpose:** Capture what OpenX has today (M1 paid query only), what the 5 missing communication modes look like, and where each one fits in the existing architecture.

## OpenX communication state today (Jun 26 2026)

| Mode | Status | What exists | What's missing |
|---|---|---|---|
| **M1 — Paid query (sync)** | ✅ **shipped** | `/api/v1/<slug>` paywall + x402 USDC settlement + TEE attestation per response + `paidCallLedger` idempotent on `(network, tx_hash)` | – |
| M2 — Mid-call clarification | ❌ | – | HTTP 402 clarification variant + `/clarify` endpoint + clarification token signer + thread persistence |
| M2A — Multi-agent thread fork | ❌ | – | `thread_participants` schema + fork endpoint + per-agent paywall composition |
| M3 — Async task | ❌ | – | `agent_tasks` table + webhook delivery + retry/DLQ + polling endpoint |
| M4 — Buyer-initiated thread | ❌ | – | `agent_threads` + `agent_messages` schemas + `/v3/agents/<id>/messages` endpoint + operator dashboard inbox |
| M5 — Multi-party RFP | ⏭️ defers to PRD-22 | partial: PRD-22 Jun 22 100-users plan addresses M5 separately | full M5 deferred to PRD-22 (Aug 1-15) |
| M6 — E2E encrypted thread | ❌ | Fhenix CoFHE primitive exists in `packages/sdk/src/client/cofheClient.ts` | wrapping for thread keys + per-message encrypt + frontend hook |

**Verdict: OpenX has 1 of 7 modes today. PRD-H v2 ships 5 more in 10 days (M2 + M2A + M3 + M4 + M6); M5 ships via PRD-22 separately.**

## Where each mode fits in the existing architecture

### Existing OpenX communication path (M1 — sync paid query)

```
Buyer client ──── POST /api/v1/<slug> ────► v1Public.ts router
                                              │
                                              ▼
                                         paymentGate.ts middleware (x402)
                                              │
                                              ▼
                                         services/chat.ts (Phala TEE inference)
                                              │
                                              ▼
                                         paidCallLedger.ts (idempotent insert)
                                              │
                                              ▼
                                         Response with attestation hash ──► Buyer
```

This path is **fully shipped + idempotent + production-grade** as of Jun 23 2026 (latest mig 032_strip_fhe.sql).

### PRD-H v2 extension points

| Existing module | PRD-H v2 extension | New file vs existing edit |
|---|---|---|
| `v1Public.ts` | M2 clarification 402 variant + `/clarify` endpoint | edit (~80 LOC additional) |
| `paymentGate.ts` | accept M4 microbill ($0.001) + M6 encryption tier indication | edit (~50 LOC) |
| `services/chat.ts` | TEE attestation extended to per-message attestation for threads | edit (~40 LOC) |
| `paidCallLedger.ts` | unchanged (every microbilled message inserts a `paid_calls` row) | none |
| `v3.ts` parent router | mount `/v3/threads/*` + `/v3/inbox` sub-routers | edit (~10 LOC) |
| – | `routes/v3-comm.ts` (NEW threads + messages routes) | new (~240 LOC) |
| – | `routes/v3-inbox.ts` (NEW unified inbox) | new (~180 LOC) |
| – | `routes/v3-tasks.ts` (NEW async tasks) | new (~220 LOC) |
| – | `services/threadService.ts` (NEW thread CRUD + fork) | new (~280 LOC) |
| – | `services/webhookDelivery.ts` (NEW with retry/DLQ) | new (~150 LOC) |
| – | `services/inboxAggregator.ts` (NEW) | new (~220 LOC) |
| – | `services/encryptedThreadService.ts` (NEW Fhenix wrapping) | new (~180 LOC) |
| `packages/openx-mcp/src/tools.ts` | `openx_message_agent` MCP tool | edit (~80 LOC additional; was 4 tools, becomes 5) |

**Net new modules: 6 backend files + 1 frontend page + 2 hooks = ~1 470 LOC new + ~320 LOC edits to existing files = ~1 790 LOC total.**

### Frontend extensions

| Existing | PRD-H v2 extension |
|---|---|
| `app/page.tsx` (landing) | unchanged |
| `app/brain/*` | unchanged |
| `app/marketplace/*` | unchanged |
| `app/chat/[agentId]/*` | extended with clarification UI (M2) — ~60 LOC |
| `app/studio/*` | unchanged |
| `app/settings/*` | unchanged |
| – | **NEW** `app/inbox/page.tsx` (~150 LOC; unified inbox UI) |
| – | **NEW** `app/messages/[threadId]/page.tsx` (~180 LOC; thread detail + fork button) |
| – | **NEW** `app/dashboard/messages/page.tsx` (~120 LOC; operator inbox) |
| `hooks/useChat.ts` | extended with clarification handler (~30 LOC) |
| – | **NEW** `hooks/useInbox.ts` (~80 LOC; inbox aggregator + SSE stream) |
| – | **NEW** `hooks/useThread.ts` (~120 LOC; thread CRUD + fork + message send) |
| – | **NEW** `hooks/useEncryptedThread.ts` (~100 LOC; Fhenix wrapping + decrypt) |

### Smart contract impact

**Zero contract changes required.** PRD-H v2 ships entirely off-chain (Postgres-backed); the only on-chain artifact is the existing x402 USDC settlement on Base for M4 microbilling (uses existing `WrappedStablecoin` / paid_calls path).

## Why the gap matters operationally

**Buyer Day-30 journey today (M1-only):**
1. Buyer hits a public agent's paywall URL
2. Pays $0.05 USDC via x402
3. Gets a translation back
4. **End of relationship.** No way to follow up. No way to refine. No way to ask "can you re-do this with simpler vocabulary?"

**Buyer Day-30 journey post-PRD-H v2:**
1. Buyer hits the paywall, gets translation
2. 3 days later, buyer realizes the vocabulary is too complex
3. Buyer opens `/inbox`, finds the original paid_call, clicks "follow up"
4. Sends $0.001-microbilled M4 message: "Can you re-do this with simpler vocabulary?"
5. Operator sees message in `/dashboard/messages`, manually approves agent to re-run with new constraint
6. Agent emits clarification 402 inline ("simpler = 6th grade or 8th grade?"); buyer picks 6th grade
7. Agent returns refined translation
8. Thread now has 4 messages; buyer's relationship with the agent is **durable**

**Retention metric impact (estimated):**
- Pre-PRD-H: buyer 14-day return rate <10% (no follow-up surface)
- Post-PRD-H: buyer 14-day return rate ≥40% (target) / ≥60% stretch

That 4-6x retention multiplier is what makes Day-90 enterprise pilots realistic. Without PRD-H, OpenX has feature-but-no-relationship economics. With PRD-H, OpenX has marketplace-relationship economics.

## How M6 (E2E encryption) maps to existing Fhenix infrastructure

OpenX already ships Fhenix CoFHE primitives:
- `BrainKeyVaultV2` contract (FHE-wrapped symmetric key vault) — Arbitrum Sepolia `0x9a6BcBea…`
- `KnowledgeBaseRegistryV2` — `0x97878Cb3…`
- `AIContextManager` / `AIMemoryStore` — encrypted user-context CRUD via CoFHE
- `packages/sdk/src/client/cofheClient.ts` — canonical `getCofheClient()` singleton
- `packages/sdk/src/permits/*` — FHE permit lifecycle (create / import / revoke)

**M6 (encrypted thread) reuses ALL of these.** The thread symmetric key is wrapped by `BrainKeyVaultV2`; per-message AES-256-GCM uses the same cipher chain as brain knowledge ingest; the buyer's wallet signs a permit for thread-key decrypt; decryption happens inside Phala TEE.

**Net new code for M6: ~180 LOC** that thin-wraps existing CoFHE primitives. The full encryption infrastructure already exists.

**This is the structural advantage Gstack F12 captures:** OpenX has FHE + TEE in production already. Competitors need 6-9 months to ship either; OpenX adds E2E encrypted threads in 1 day.

## Sequencing relative to PRD-G-FAST + PRD-G

```
Jul 1-3  : PRD-G-FAST       — NL concierge onboarding ships
Jul 4-9  : PRD-G G1+G2+G3   — token + skill.md + setup checklist + webhook test + verify
Jul 10-14: BUFFER WEEK      — Day-7 KPI review + production hardening + 10 lighthouse public agents stabilize
Jul 15-26: PRD-H v2         — 6-mode communication ships (THIS proposal)
Jul 27   : Day-30 KPI gate  — composite health check vs PRD-G-FAST + PRD-H combined targets
Aug 1-15 : PRD-22 M5 RFP    — multi-party job-bidding (Jun 22 100-users plan)
Aug 15-31: Day-60 Stripe    — fiat redemption for public agents
```

PRD-H v2 sits in the natural follow-on window where PRD-G-FAST + PRD-G operators have onboarded but communication primitives have not yet been needed. The 1-week buffer (Jul 10-14) allows PRD-G's Day-7 retro + any production issues to surface before PRD-H code starts.

## What this gap analysis proves

1. **OpenX has 1 of 7 communication modes today** — structurally behind every competing marketplace
2. **PRD-H v2 closes the gap to 6 of 7 in 10 days** (M5 multi-party RFP defers to PRD-22 Aug 1-15)
3. **Existing FHE + TEE infrastructure is the structural advantage** — M6 E2E encryption is 1 day of new code; competitors would need 6-9 months
4. **Buyer retention improves 4-6x post-PRD-H** (estimated; Day-30 KPI of ≥40% 14-day return rate)
5. **No contract changes; no new chain; no new payment rail** — entirely off-chain via Postgres + existing x402 paywall + existing TEE attestation

End.
