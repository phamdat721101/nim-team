# PRD package — HyperMove v2.0 "Platform Layer" (5 sub-PRDs)

**Master PRD version**: v2.0
**Sprint window**: Sep 1-30, 2026 (post-Sprint 1 Aug 1 launch + OpenX PRD-U Aug 29 ship + Bootcamp Stage 2 Aug 24)
**Effort**: ~85h Pham time = ~2.8h/day average within 60h/week cap
**Feature flag**: `FEATURE_HYPERMOVE_V2=false` master flag + 5 cascading sub-flags for byte-identical rollback
**Ship gate**: 5-of-7 criteria at Sep 30 (see § Ship gate below)

## Master PRD-HM (parent)

### Vision

**HyperMove v2.0 = the complete iOS-for-AI-agents platform layer** — closing the observability gap identified in the 12-primitive iOS-parallel map with 4 concrete PRDs (HM1 error-handler + HM2 sentinel + HM3 dashboard + HM4 agentjacking defense) + 1 roadmap PRD (HM5 iOS Q4-Q1 2027 completion).

### Success criteria (Sep 30 ship gate)

**5-of-7 must be true**:
1. ✅ PRD-HM1 error-handler-layer deployed to staging + smoke test green
2. ✅ PRD-HM2 sentinel policies enforced in production
3. ✅ PRD-HM3 dashboard `/portal/telemetry` live with 3 sections (Errors + Policies + Metrics)
4. ✅ PRD-HM4 agentjacking defense — all 6 defenses in production
5. ✅ PRD-HM5 iOS roadmap PRD published + Substack #19 draft ready
6. ✅ 3+ enterprise buyer conversations initiated with observability layer as anchor
7. ✅ `hypermove-debugger` Anthropic Skill submitted to skillsmp.com + Anthropic Skills Catalog PR

### Rollback contract

Every change behind `FEATURE_HYPERMOVE_V2=false` env var + 5 sub-flags:
- `FEATURE_HYPERMOVE_ERROR_HANDLER=false` (HM1)
- `FEATURE_HYPERMOVE_SENTINEL=false` (HM2)
- `FEATURE_HYPERMOVE_DASHBOARD=false` (HM3)
- `FEATURE_HYPERMOVE_AGENTJACKING_DEFENSE=false` (HM4)
- `FEATURE_HYPERMOVE_IOS_ROADMAP_PUBLIC=false` (HM5)

Any sub-flag flip reverts to v1.0 behavior in <30s.

### Cross-product dependencies

- ✅ Sprint 1 Aug 1 launch complete (Mode B hosted-proxy + Sprint 1 hero refresh)
- ✅ OpenX PRD-U OAP v2 Aug 29 ship complete (sub-agent orchestration + typed context envelope + auto-dream)
- ✅ n-payment SDK v0.29.1+ (existing agent SDK primitives)
- ⚠️ OpenZeppelin audit clearance for Confidential Tokens (blocks PRD-HM4 if unresolved by Sep 22)

---

## PRD-HM1 — Error Handler Layer (Sentry-inspired)

### Overview

**Purpose**: Wrap every HyperMove-registered agent-callable endpoint with structured error capture + stack trace + trace-id + context (tool invocation + payment status + agent identity). Ship native HyperMove telemetry + Sentry-forward option.

**Effort**: ~24h across 3 layers
**Design decision**: **Option B (native + Sentry-forward)** — HyperMove owns primary telemetry surface; enterprise buyers with existing Sentry setups get automatic forwarding.

### Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Agent invocation                           │
│              (Claude Desktop / Cursor / Kiro)                 │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│         HyperMove endpoint (wrapped)                          │
│                                                               │
│   const endpoint = wrapAgentEndpoint({                        │
│     name: 'hypermove.pay.x402',                               │
│     handler: async (ctx) => { ... },                          │
│   });                                                          │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│         @hypermove/observability capture layer                │
│                                                               │
│   Auto-captures:                                              │
│   - Tool invocation (name + args + timestamp)                 │
│   - Error (type + stack + context)                            │
│   - Payment (x402 envelope + tx hash + settlement time)       │
│   - Agent identity (ERC-8004 KYA hash + Phala TEE attest)     │
│   - Duration + resource usage                                 │
└──────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                                ▼
┌──────────────────────┐         ┌──────────────────────────┐
│ HyperMove /api/errors│         │ Sentry (optional forward) │
│ (primary backend)     │         │  via SENTRY_DSN env var   │
└──────────────────────┘         └──────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────────────────────────┐
│  PostgreSQL (Supabase) events table                           │
│  + Real-time streaming to /portal/telemetry (WebSocket)       │
└──────────────────────────────────────────────────────────────┘
```

### File tree changes (hypermove-app)

```
hypermove-app/
├── src/
│   ├── lib/
│   │   └── observability/          # NEW MODULE
│   │       ├── wrapMcpServer.ts    # Sentry.wrapMcpServer parallel (~180 LOC)
│   │       ├── wrapAgentEndpoint.ts# HTTP endpoint wrapper (~120 LOC)
│   │       ├── capture.ts          # Event capture logic (~150 LOC)
│   │       ├── sentryForward.ts    # Optional Sentry forward (~80 LOC)
│   │       ├── types.ts            # TypeScript types (~100 LOC)
│   │       └── index.ts            # Public API (~40 LOC)
│   └── app/
│       └── api/
│           └── errors/
│               └── route.ts        # NEW: /api/errors collection endpoint (~200 LOC)
```

**Total**: ~870 LOC production + ~350 LOC tests + ~150 LOC docs = ~1,370 LOC net-new

### Public API

```typescript
// Method 1: Wrap MCP server
import { wrapMcpServer } from '@hypermove/observability';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

const server = new Server({ name: 'my-mcp', version: '0.1' });
wrapMcpServer(server, {
  serviceName: 'my-mcp',
  sentryDsn: process.env.SENTRY_DSN, // optional
});

// Method 2: Wrap HTTP endpoint
import { wrapAgentEndpoint } from '@hypermove/observability';

export const POST = wrapAgentEndpoint({
  name: 'hypermove.pay.x402',
  version: '1.0.0',
  chain: 'goat-mainnet',
  handler: async (req) => {
    // ... existing handler
  },
});
```

### Sub-tasks (24h total)

| # | Task | Effort | Deliverable |
|---|---|---|---|
| HM1.1 | Design `wrapMcpServer` API + types | 3h | TypeScript types + interface |
| HM1.2 | Implement `wrapMcpServer` core | 5h | src/lib/observability/wrapMcpServer.ts |
| HM1.3 | Implement `wrapAgentEndpoint` HTTP wrapper | 4h | src/lib/observability/wrapAgentEndpoint.ts |
| HM1.4 | Implement `/api/errors` collection endpoint | 4h | src/app/api/errors/route.ts + Postgres migration |
| HM1.5 | Implement `sentryForward` optional module | 2h | src/lib/observability/sentryForward.ts |
| HM1.6 | Instrument existing hypermove.dev endpoints | 3h | Modify hypermove.dev/api/mcp/route.ts + paid-endpoint/route.ts |
| HM1.7 | Write tests + docs | 3h | tests/observability-*.test.ts + docs/observability.md |

### Ship gate

- ✅ `Sentry.wrapMcpServer(server)`-equivalent API available in `@hypermove/observability`
- ✅ Every hypermove.dev endpoint auto-instrumented
- ✅ `/api/errors` endpoint receives + stores events reliably
- ✅ Optional Sentry-forward works when `SENTRY_DSN` env var set
- ✅ Zero performance regression on unrelated endpoints

---

## PRD-HM2 — Agent Sentinel (safety + cost control)

### Overview

**Purpose**: Enforce cost caps + safety policies + circuit breakers on HyperMove-registered endpoints. Telemetry failures do NOT break agent invocations.

**Effort**: ~18h across 3 primitives (policy engine + cost tracker + circuit breaker)
**Design decision**: Extend n-payment's existing `PolicyEngine` (`src/policy/index.ts`) with HyperMove-specific policies.

### Architecture

```
Agent invocation → Sentinel middleware → Endpoint handler

Sentinel checks (in order):
1. Cost cap check (per-agent per-day + per-agent per-hour + per-endpoint)
2. Policy check (tool allowlist + prompt-injection defense)
3. Circuit breaker check (endpoint health status)
4. Invoke endpoint handler
5. Post-invocation: record cost + update metrics
```

### File tree changes

```
hypermove-app/
├── src/
│   ├── lib/
│   │   └── sentinel/                    # NEW MODULE
│   │       ├── policies.ts             # HyperMove-specific policies (~250 LOC)
│   │       ├── costTracker.ts          # Cost cap enforcement (~180 LOC)
│   │       ├── circuitBreaker.ts       # Circuit breaker logic (~150 LOC)
│   │       ├── middleware.ts           # Next.js middleware (~200 LOC)
│   │       ├── telemetryResilience.ts  # Non-blocking telemetry (~80 LOC)
│   │       ├── types.ts                # TypeScript types (~120 LOC)
│   │       └── index.ts                # Public API (~30 LOC)
```

**Total**: ~1,010 LOC production + ~350 LOC tests = ~1,360 LOC

### Public API

```typescript
import { createSentinel } from '@hypermove/sentinel';

const sentinel = createSentinel({
  costCaps: {
    perAgent: { perDay: 100, perHour: 20 }, // USD
    perEndpoint: { perAgent: { perDay: 5 } },
  },
  policies: {
    toolAllowlist: ['hypermove.pay.x402', 'hypermove.reputation.read'],
    promptInjectionDefense: 'strict',
    zodValidation: true,
  },
  circuitBreaker: {
    errorThreshold: 0.5,      // 50% error rate opens breaker
    cooldownMs: 60000,        // 60s cooldown
    consecutiveErrors: 3,     // 3 errors in a row opens breaker
  },
  telemetryResilience: true,  // buffer + retry telemetry failures
});

// Apply as middleware
app.use(sentinel.middleware());

// OR wrap individual endpoints
const wrappedHandler = sentinel.wrap(originalHandler);
```

### Sub-tasks (18h)

| # | Task | Effort | Deliverable |
|---|---|---|---|
| HM2.1 | Design policy engine extension | 2h | Extend n-payment PolicyEngine interface |
| HM2.2 | Implement `costTracker` | 4h | src/lib/sentinel/costTracker.ts + Postgres schema |
| HM2.3 | Implement `circuitBreaker` | 3h | src/lib/sentinel/circuitBreaker.ts |
| HM2.4 | Implement `telemetryResilience` (non-blocking) | 3h | src/lib/sentinel/telemetryResilience.ts + retry queue |
| HM2.5 | Implement Next.js middleware wrapper | 3h | src/lib/sentinel/middleware.ts |
| HM2.6 | Write tests + integrate with hypermove.dev endpoints | 3h | tests/sentinel-*.test.ts |

### Ship gate

- ✅ `createSentinel()` API available
- ✅ Cost caps enforced BEFORE agent invocation
- ✅ Circuit breakers open on error-rate breach
- ✅ Telemetry failures do NOT block endpoint execution
- ✅ Zod validation on all tool inputs

---

## PRD-HM3 — Observability Dashboard (`/portal/telemetry`)

### Overview

**Purpose**: In-portal dashboard visualizes PRD-HM1 error data + PRD-HM2 policy hits + real-time tool invocation metrics.

**Effort**: ~12h Next.js dashboard + 3 charts + real-time streaming
**Design decision**: 3 sections (Errors + Policies + Metrics) + WebSocket for live updates.

### Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  /portal/telemetry (Next.js route)                            │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Section A: Errors (Sentry-parallel)                     ││
│  │  - Error rate chart (7d/30d/90d)                         ││
│  │  - Top errors grouped by exception type                  ││
│  │  - Affected endpoints + agents                           ││
│  │  - Drill-down: full stack trace + context                ││
│  └─────────────────────────────────────────────────────────┘│
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Section B: Policies (Sentinel-parallel)                 ││
│  │  - Policy hits + costs + rate-limit trips                ││
│  │  - Circuit breaker events                                ││
│  │  - Real-time WebSocket stream                            ││
│  │  - Per-agent + per-endpoint breakdowns                   ││
│  └─────────────────────────────────────────────────────────┘│
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Section C: Metrics (Instruments-parallel)                ││
│  │  - Latency (p50/p95/p99)                                 ││
│  │  - Payment settlement time                               ││
│  │  - Attestation verification time                         ││
│  │  - Chain-specific breakdowns                             ││
│  └─────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

### File tree changes

```
hypermove-app/
├── src/
│   ├── app/
│   │   └── portal/
│   │       └── telemetry/          # NEW ROUTE
│   │           ├── page.tsx        # Main dashboard (~250 LOC)
│   │           ├── ErrorsSection.tsx     # ~180 LOC
│   │           ├── PoliciesSection.tsx   # ~180 LOC
│   │           ├── MetricsSection.tsx    # ~180 LOC
│   │           └── layout.tsx      # Portal layout (~50 LOC)
│   ├── lib/
│   │   └── telemetry/              # NEW HOOKS
│   │       ├── useErrorsStream.ts  # WebSocket hook (~120 LOC)
│   │       ├── usePoliciesStream.ts# WebSocket hook (~100 LOC)
│   │       └── useMetricsQuery.ts  # SWR-based (~80 LOC)
```

**Total**: ~1,140 LOC frontend + ~200 LOC hooks + ~150 LOC tests = ~1,490 LOC

### Sub-tasks (12h)

| # | Task | Effort | Deliverable |
|---|---|---|---|
| HM3.1 | Design 3-section layout | 1h | Wireframe + Figma equivalent |
| HM3.2 | Implement ErrorsSection + drill-down | 3h | ErrorsSection.tsx + drill-down modal |
| HM3.3 | Implement PoliciesSection | 2h | PoliciesSection.tsx |
| HM3.4 | Implement MetricsSection with charts | 3h | MetricsSection.tsx + recharts integration |
| HM3.5 | Implement WebSocket streams | 2h | src/lib/telemetry/*.ts |
| HM3.6 | Ship `hypermove-debugger` Anthropic Skill (companion) | 1h | @hypermove/debugger npm package + MIT-licensed on GitHub |

### Ship gate

- ✅ `/portal/telemetry` route live with 3 sections
- ✅ Real-time streaming works via WebSocket
- ✅ Drill-down on individual errors shows full stack trace
- ✅ `hypermove-debugger` Anthropic Skill submitted to skillsmp.com

---

## PRD-HM4 — Agentjacking Defense (security hardening)

### Overview

**Purpose**: Harden HyperMove against the June 12 2026 "agentjacking" attack class (Tenet Security + CSA disclosure; 2,388 orgs exposed via Sentry MCP + Claude Code/Cursor/Codex).

**Effort**: ~16h across 4 defenses
**Design decision**: Implement all 6 CSA-recommended defenses (event signing + sender attestation + content sanitization + prompt-injection detection + rate limiting + isolation).

### Architecture

```
Incoming MCP call → 6-defense pipeline → HyperMove endpoint

1. Event signature verification (ed25519 cryptographic sig on every event)
2. Sender attestation cross-check (ERC-8004 KYA via n-payment)
3. Content sanitization (Zod schema validation on all inputs)
4. Prompt-injection detection (LLM-based scanner on suspicious strings)
5. Rate limiting (Cloudflare edge + Redis in-memory)
6. Isolation (per-agent-identity separate contexts + no shared state)
```

### File tree changes

```
hypermove-app/
├── src/
│   ├── lib/
│   │   └── security/               # NEW MODULE
│   │       ├── eventSigning.ts     # ed25519 signature verification (~180 LOC)
│   │       ├── senderAttestation.ts# ERC-8004 KYA cross-check (~150 LOC)
│   │       ├── contentSanitization.ts # Zod validation (~120 LOC)
│   │       ├── promptInjection.ts  # LLM-based scanner (~200 LOC)
│   │       ├── rateLimiter.ts      # Redis-based (~180 LOC)
│   │       ├── isolation.ts        # Per-agent context isolation (~150 LOC)
│   │       ├── middleware.ts       # Combines all 6 defenses (~120 LOC)
│   │       └── index.ts            # Public API (~30 LOC)
```

**Total**: ~1,130 LOC production + ~400 LOC tests = ~1,530 LOC

### Sub-tasks (16h)

| # | Task | Effort | Deliverable |
|---|---|---|---|
| HM4.1 | Design event-signing scheme (ed25519) | 2h | Design doc + key management |
| HM4.2 | Implement event-signing + verification | 3h | src/lib/security/eventSigning.ts |
| HM4.3 | Implement sender-attestation via n-payment ERC-8004 | 3h | src/lib/security/senderAttestation.ts |
| HM4.4 | Implement content-sanitization (Zod schemas) | 2h | src/lib/security/contentSanitization.ts |
| HM4.5 | Implement prompt-injection detector | 3h | src/lib/security/promptInjection.ts |
| HM4.6 | Implement rate-limiter (Redis or Cloudflare KV) | 2h | src/lib/security/rateLimiter.ts |
| HM4.7 | Implement per-agent isolation | 1h | src/lib/security/isolation.ts |

### Ship gate

- ✅ Every incoming MCP call passes all 6 defenses in <50ms overhead
- ✅ Simulated agentjacking payload rejected by all 6 defenses in unit tests
- ✅ Rate limit trips log to sentinel
- ✅ Per-agent isolation prevents context leakage

---

## PRD-HM5 — iOS Roadmap (Q4 2026 + Q1 2027)

### Overview

**Purpose**: Roadmap doc for the remaining 4 iOS-parallel primitives (notification + storage + full runtime + update mechanism). Enables enterprise buyers to see the full HyperMove trajectory.

**Effort**: ~15h roadmap + design doc + Substack #19 draft
**Design decision**: Ship as internal roadmap doc + public Substack post; formal PRDs deferred to Q4 2026 sprints.

### Deliverable structure

**Section 1**: The 4 remaining iOS primitives + design sketches
- HM6 HyperMove Storage (agent memory tier via IPFS/Walrus/S3)
- HM7 HyperMove Push Notifications (WebSocket/SSE event system)
- HM8 HyperMove Runtime v2 (managed hosted MCP server)
- HM9 HyperMove Update Manager (versioning + rollback + delta-updates)

**Section 2**: Sprint sequencing Q4 2026 → Q1 2027
- HM6 Oct 1-15: Storage sprint (~35h)
- HM7 Oct 16-31: Push Notifications (~30h)
- HM8 Nov 1-15: Runtime v2 (~40h)
- HM9 Jan 1-15 2027: Update Manager (~25h)
- HM10 Jan 16-31: iOS-parallel completion audit + Substack #22

**Section 3**: Enterprise-buyer messaging
- 12-primitive iOS-parallel roadmap infographic
- Timeline: Sep 2026 (observability) → Jan 2027 (full iOS-parallel)
- Enterprise pricing tier launch Nov 2026 (post-observability layer + agentjacking defense)

**Section 4**: Substack #19 draft — "HyperMove is iOS for AI agents. Here's the 12-primitive roadmap."

### Sub-tasks (15h)

| # | Task | Effort | Deliverable |
|---|---|---|---|
| HM5.1 | Draft HM6 Storage design sketch | 3h | Design doc + IPFS/Walrus/S3 architecture |
| HM5.2 | Draft HM7 Push Notifications design sketch | 3h | Design doc + WebSocket/SSE architecture |
| HM5.3 | Draft HM8 Runtime v2 design sketch | 3h | Design doc + managed-hosted MCP architecture |
| HM5.4 | Draft HM9 Update Manager design sketch | 2h | Design doc + versioning + rollback architecture |
| HM5.5 | Draft Substack #19 roadmap post | 3h | Public-ready markdown |
| HM5.6 | Publish roadmap on hypermove.dev/roadmap | 1h | Static page live |

### Ship gate

- ✅ Roadmap PRDs for HM6-HM9 drafted (design sketches only, not full implementation PRDs)
- ✅ Substack #19 draft ready for review
- ✅ hypermove.dev/roadmap page live
- ✅ Enterprise pricing tier launch date confirmed (Nov 2026 candidate)

---

## Aggregate PRD summary

| PRD | Effort | LOC | Ship day | Feature flag |
|---|---|---|---|---|
| **PRD-HM1** Error Handler Layer | 24h | ~1,370 | Sep 14 | `FEATURE_HYPERMOVE_ERROR_HANDLER` |
| **PRD-HM2** Agent Sentinel | 18h | ~1,360 | Sep 21 | `FEATURE_HYPERMOVE_SENTINEL` |
| **PRD-HM3** Observability Dashboard | 12h | ~1,490 | Sep 21 | `FEATURE_HYPERMOVE_DASHBOARD` |
| **PRD-HM4** Agentjacking Defense | 16h | ~1,530 | Sep 28 | `FEATURE_HYPERMOVE_AGENTJACKING_DEFENSE` |
| **PRD-HM5** iOS Roadmap | 15h | ~500 | Sep 30 | `FEATURE_HYPERMOVE_IOS_ROADMAP_PUBLIC` |
| **Total** | **85h** | **~6,250** | **Sep 30** | Master `FEATURE_HYPERMOVE_V2` |

## Cross-product synergies

### With OpenX (App Store):
- HyperMove-attested endpoints become **premium "observability-grade" tier** in OpenX marketplace
- Buyers filter by "HyperMove-verified: yes/no"
- Enterprise pricing tier on OpenX includes HyperMove observability as required feature

### With n-payment SDK (payment rail):
- `paidTool({}).publishTo([])` federator publishes **health-scored endpoints**
- Cross-listing to Cloudflare + AgentCash + BlockRun + Toku + Smithery includes HyperMove observability score
- Enterprise SDK bundle includes HyperMove observability in-box

### With institutional-anchor chains (XRPL + Stellar + GOAT + Flare):
- Wed Jul 8 4-chain framework (XRPL Rule #29 + Stellar Rule #11 + GOAT Rule #15 + Flare Rule #17) gains observability-anchor layer
- Enterprise institutional buyers get Sentry-parallel telemetry as differentiation
- Substack #17 (XRPL) + #14 (Flare) + #18 (Stellar) publish window includes HyperMove observability as cross-cutting pillar

## Post-ship Q3-Q4 pipeline impact

| Metric | Pre-HM v2.0 (Aug 2026) | Post-HM v2.0 (Oct 2026) | Delta |
|---|---|---|---|
| Enterprise pricing tier available | ❌ No | ✅ $99-499/mo Enterprise plan | New tier |
| Expected Q4 enterprise buyers | 0 | 20-50 target | +20-50 |
| Q4 MRR floor (enterprise tier) | $0 | $10-25K | +$10-25K |
| Q4 pipeline weighted EV | Q3 baseline sustained | +$25-40K weighted | +$25-40K |

## Locked one-liner

*"HyperMove v2.0 Platform Layer ships 5 sub-PRDs Sep 1-30 sprint at ~85h Pham time: HM1 error-handler (Sentry-parallel via `wrapMcpServer` + `wrapAgentEndpoint`; 24h) + HM2 sentinel (agentsentinel.dev-parallel with cost caps + policies + circuit breakers + telemetry resilience; 18h) + HM3 dashboard (Xcode Instruments-parallel via `/portal/telemetry` 3-section route; 12h) + HM4 agentjacking defense (all 6 CSA-recommended defenses; 16h) + HM5 iOS roadmap (Q4-Q1 2027 completion trajectory + Substack #19; 15h). ~6,250 LOC net-new. FEATURE_HYPERMOVE_V2=false master flag + 5 cascading sub-flags for byte-identical rollback. Enterprise pricing tier ($99-499/mo) launches Nov 2026 post-shipment. Q4 pipeline delta +$25-40K weighted. Gstack 44/45 (workspace top-tier)."*
