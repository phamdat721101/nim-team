# 00 — TL;DR: HyperMove Dream Cycle Trigger & OpenX Portal Dashboard Integration

> **Session**: `research/openx-research/2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution`  
> **Topic**: [openx-research](../README.md)  
> **Status**: Verified & Actionable Integration Blueprint  
> **Dependencies**: HyperMove MCP (`v0.1.0`), OpenX Gateway Sidecar (`:7411`), OpenX Portal (`packages/agent-portal`), `n-payment` (`v0.30.1`), `nim-skill` (`v0.10.0`)

---

## The Core Problem

OpenX Portal provides an Agent Studio (`/studio/[agentId]`) with a Dream Cycle / REM tab, but today it functions as a **read-only static/mock display**:
1. **No Trigger Path**: Operators cannot trigger an on-demand Dream Cycle from the Portal UI; there is no endpoint on the Gateway (`:7411`) connecting user intent to HyperMove MCP's `start_dream`.
2. **Missing x402 Payment Orchestration**: HyperMove MCP's `start_dream` enforces a `-32402 payment_required` x402 challenge (0.05 RLUSD on XRPL Testnet with memo-bound nonce). The Portal UI lacks the client/gateway wallet signing bridge to settle quotes automatically.
3. **Static Wake Intelligence**: Portal displays static mock metrics rather than live `get_wake_context` active constraints, real-time stage progression (`preprocessing` → `morning_brief`), and vector memory recall (`query_dream`).
4. **Disconnected Agent Namespace**: Portal agents (`uuid`) are not automatically provisioned with or bound to HyperMove Dream namespaces (`hypermove_dream_agent_id`) with authenticated session tokens.

---

## The Complete Solution

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                   OPENX PORTAL UI                                       │
│  ┌─────────────────────────┐  ┌───────────────────────────┐  ┌───────────────────────┐  │
│  │   Dream Trigger Modal   │  │   Live 7-Stage Stepper    │  │ Wake Intelligence Box │  │
│  │ (Budget, Preset, Rail)  │  │ (Preprocessing -> Brief)  │  │ (Constraints & Prompt)│  │
│  └───────────┬─────────────┘  └─────────────▲─────────────┘  └───────────▲───────────┘  │
└──────────────┼──────────────────────────────┼────────────────────────────┼──────────────┘
               │ POST /v1/agent/:id/dream/trigger                          │ GET /v1/agent/:id/wake
               ▼                              │ SSE / Stream               │
┌─────────────────────────────────────────────┴────────────────────────────┴──────────────┐
│                              OPENX GATEWAY SIDECAR (:7411)                              │
│  ┌───────────────────────┐  ┌───────────────────────────┐  ┌─────────────────────────┐  │
│  │ Dream Cycle Manager   │  │  x402 Settlement Bridge   │  │   Device Auth Vault     │  │
│  │ (Orchestrator/Poller) │  │  (n-payment / XRPL memo)  │  │  (.nim/hypermove-auth)  │  │
│  └───────────┬───────────┘  └─────────────┬─────────────┘  └─────────────▲───────────┘  │
└──────────────┼────────────────────────────┼──────────────────────────────┼──────────────┘
               │ JSON-RPC (Streamable HTTP / SSE)                          │ Bearer Token
               ▼                                                           │
┌──────────────────────────────────────────────────────────────────────────┴──────────────┐
│                                    HYPERMOVE MCP                                        │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │ start_dream ──> [Preprocess] ──> [Cluster] ──> [Extract] ──> [Consolidate]        │  │
│  │                 ──> [Prune] ──> [Skillify] ──> [Morning Brief]                    │  │
│  │ get_wake_context / query_dream / get_dream_stats / resolve_dream_skill_proposal   │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4 Key Deliverables

1. **Gateway Trigger & Telemetry Service (`/v1/agent/:id/dream/*`)**:
   - `POST /v1/agent/:id/dream/trigger`: Accepts `{ preset, budget_usd, auto_settle }`, obtains quote from HyperMove MCP `start_dream`, executes memo-bound settlement via `n-payment`, and initiates consolidation.
   - `GET /v1/agent/:id/dream/stream`: Server-Sent Events stream reporting live stage transitions and token metrics.
   - `GET /v1/agent/:id/wake`: Introspection endpoint delivering live constraints and system prompt injection snippets.
2. **Automated x402 XRPL Settlement Engine**:
   - Parses `-32402` JSON-RPC error payload (`quoteId`, `amount: "0.05"`, `currency: "RLUSD"`, `nonce`).
   - Builds signed XRPL payment transaction with `MemoType='x402/nonce'` and `MemoData=hex(nonce)` to payee `rpoGVrMJHbpWa6XNrtDigDeXxG6j5cbHtC`.
   - Retries `start_dream` with headers `X-Payment`, `X-Payment-Quote-Id`, `X-Payment-Chain`, `X-Payment-Asset`.
3. **Portal Dashboard UX Upgrade (`portal/src/components/dream-cycle/`)**:
   - **Trigger CTA & Modal**: One-click "Trigger Dream Cycle" with preset selector (Frugal/Balanced/Thorough) and spending cap confirmation.
   - **Real-Time Consolidation Progress**: Visual stepper showing active phase, cluster extraction pass/fail rates, and promoted candidate counts.
   - **Wake Intelligence Card**: Interactive tab showing Active Rules, Preferences, Error Patterns, and copyable System Prompt Injection block.
   - **Memory Explorer**: Live natural-language recall search powered by `query_dream`.
4. **Resilient Harness & Anti-Regression Architecture**:
   - Wrapped in `nim-skill` `runHarnessed()` with strict Zod schema validation, exponential-jitter backoff retries, and cumulative budget gate ($5 lifetime ceiling).
