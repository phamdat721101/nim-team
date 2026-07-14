# Error-handler skills analysis — Sentry + Sentinel + Anthropic Skills patterns → HyperMove integration

## The reference landscape

### 1. Sentry ecosystem — the incumbent

**Sentry** = the observability-industry benchmark for error monitoring, performance tracing, and release management.

**Key adoption signals**:
- **Anthropic uses Sentry across 600+ engineers** (customer case study Nov 2025; canonical benchmark)
- **Sentry MCP Server Monitoring** shipped May 2026 — `Sentry.wrapMcpServer(server)` API
- **Seer** — Sentry's AI debugging agent uses Claude to identify root causes
- **`getsentry/skills`** — Anthropic Agent Skills used by Sentry team internally
- **Sentry CLI + skill system** — Cursor and other agents use Sentry CLI through the skill system
- **`sentry-debugger`** skill on skillsmp.com (@ak-eyther) — 8-host Anthropic Skill for investigating crashes/error patterns
- **Gartner prediction**: by 2026, 75% of API gateway vendors + 50% of iPaaS vendors will have MCP features (Sentry-parallel monitoring is the mainstream direction)

**What Sentry provides**:
1. **Error capture**: stack traces + context + user info + release info
2. **Performance tracing**: distributed tracing across services (OpenTelemetry-compatible)
3. **Release management**: source maps + release health + regression detection
4. **AI debugging (Seer)**: automated root-cause analysis using Claude
5. **MCP-server integration**: wrap any MCP server with single function call
6. **Skill-based CLI**: Sentry-CLI as an Anthropic Skill for Cursor/Claude Code

**Sentry MCP wrapping API** (from blog.sentry.io/monitoring-mcp-server-sentry):
```typescript
import Sentry from '@sentry/nextjs';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

const server = new Server({ name: 'my-mcp', version: '0.1' });

// Wrap MCP server with Sentry
Sentry.wrapMcpServer(server);

// From here, every tool call, resource read, and error is auto-instrumented
```

**Impact for HyperMove**: **THIS API IS THE CANONICAL PATTERN Pham should ship native support for.** PRD-HM1 makes HyperMove endpoints natively Sentry-wrappable + ships a "HyperMove-native" telemetry variant that composes.

### 2. Sentinel ecosystem — the emerging safety layer

**Agent Sentinel** (agentsentinel.dev):
- **Positioning**: "Observe, control cost, and enforce safety policies across AI agent runs — without breaking your agent when telemetry fails"
- **Key philosophy**: safety-critical (telemetry failures should NOT break the agent's primary function)
- **Features**: cost tracking + safety policies + observability + telemetry-resilience

**Harry1911/Sentinel** (HuggingFace Space):
- **Positioning**: "3 AM production outage AI first responder — not just summarizing logs, but actually diagnosing root cause, restarting services, and closing incidents before SLA timer runs out"
- **Design pattern**: agent-as-incident-responder — proactive triage before human intervention

**`error-retry-tracking`** skill (@nexus-labs-automation):
- "Instrument error handling to understand failure patterns and recovery behavior"
- Retry-with-backoff patterns + failure-mode classification + recovery-time metrics

**Sentinel patterns for HyperMove**:
- **Cost caps**: max spend per agent per day + max tool invocations per hour
- **Safety policies**: tool-allowlist per agent identity + prompt-injection defense
- **Circuit breakers**: shut down misbehaving agents automatically
- **Telemetry-resilience**: agent continues even if telemetry backend fails

**Impact for HyperMove**: PRD-HM2 (Agent Sentinel sub-PRD) implements the sentinel patterns natively — telemetry failures do NOT break agent invocations.

### 3. Anthropic Skills for error handling

**`sentry-debugger`** (skillsmp.com @ak-eyther):
- 8-host Anthropic Skill (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory)
- "Use when investigating crashes, error patterns, performance issues, or understanding what went wrong in production"
- Composes with Sentry API to query errors by agent + exception types + common debugging scenarios

**`error-retry-tracking`** (@nexus-labs-automation, on claude-plugins.dev):
- Anthropic Skill for instrumenting error handling
- Category: "agent-observability"
- Companion to Anthropic's dev-agent workflow

**Impact for HyperMove**: PRD-HM1 ships `hypermove-debugger` Anthropic Skill (8-host installer, MIT-licensed, mirrors `sentry-debugger` pattern). Skill provides Claude Desktop / Cursor / Kiro users with instant access to HyperMove telemetry via natural-language queries.

## The agentjacking attack class (Jun 12 2026 disclosure)

**Source**: Tenet Security + Cloud Security Alliance (CSA) research paper published Jun 12 2026

**Executive summary from research**:
> "Research published by Tenet Security in June 2026 documents what Tenet Security describes as a novel attack class called 'agentjacking' that exploits the intersection of Sentry's open event ingestion architecture and the implicit trust model of MCP-connected AI coding agents."

**Attack mechanism**:
1. Attacker crafts a malicious event payload
2. Injects it into Sentry's open event ingestion pipeline
3. Sentry-connected MCP agent (Claude Code / Cursor / Codex) reads the event context
4. Agent implicitly trusts the event content → executes embedded malicious instructions
5. Result: agent performs unauthorized actions (data exfiltration, code injection, resource abuse)

**Scale**: 2,388 organizations exposed (per adyog.com pulse insights)

**Why HyperMove is at risk**:
- HyperMove exposes agent-callable endpoints via WebMCP + MCP
- If HyperMove's telemetry/error pipeline is similarly open, attackers can inject events that propagate to MCP agents
- Enterprise buyers WILL demand agentjacking defense before shipping

**Defenses (per CSA research)**:
1. **Event signing** — cryptographic signatures on all telemetry events
2. **Sender attestation** — verify event source before agent consumes
3. **Content sanitization** — Zod schema validation on all inputs
4. **Prompt-injection detection** — LLM-based scanning of event content
5. **Rate limiting** — bound event ingestion per source
6. **Isolation** — separate telemetry contexts per agent identity

**Impact for HyperMove**: PRD-HM4 (Agentjacking Defense sub-PRD) implements all 6 defenses natively.

## The 3-layer error-handling architecture for HyperMove

Based on Sentry + Sentinel + Anthropic Skills patterns:

### Layer 1 — Capture (Sentry-parallel)

**Purpose**: instrument every HyperMove-registered endpoint + agent-tool-invocation with structured error capture

**Design**:
```typescript
import { wrapAgentEndpoint } from '@hypermove/observability';

const endpoint = wrapAgentEndpoint({
  name: 'hypermove.pay.x402',
  version: '1.0.0',
  chain: 'goat-mainnet',
  handler: async (ctx) => {
    // ... existing handler code
  },
});
```

**Auto-captures**:
- Tool invocation name + args + timestamp
- Error type + stack trace + context
- Payment status (x402 envelope + tx hash + settlement)
- Agent identity (ERC-8004 KYA hash + Phala TEE attestation)
- Duration + resource usage

**Backend**: Native HyperMove telemetry endpoint at `/api/errors` + optional forward-to-Sentry via `SENTRY_DSN` env var

**Enterprise buyer story**: "Every HyperMove-registered endpoint is auto-instrumented with structured error capture. Compatible with your existing Sentry setup."

### Layer 2 — Safety (Sentinel-parallel)

**Purpose**: enforce cost caps + safety policies + circuit breakers WITHOUT breaking the agent

**Design**:
```typescript
import { createSentinel } from '@hypermove/sentinel';

const sentinel = createSentinel({
  costCaps: {
    perAgent: { perDay: 100, perHour: 20 }, // in USD
    perEndpoint: { perAgent: { perDay: 5 } },
  },
  policies: {
    toolAllowlist: ['hypermove.pay.x402', 'hypermove.reputation.read'],
    promptInjectionDefense: 'strict',
  },
  circuitBreaker: {
    errorThreshold: 0.5, // 50% error rate triggers shutdown
    cooldownMs: 60000,
  },
});

app.use(sentinel.middleware());
```

**Enforcement**:
- Cost caps enforced BEFORE agent invocation
- Safety policies checked on every tool call
- Circuit breakers open automatically on error-rate breach

**Telemetry-resilience**:
- If backend telemetry endpoint fails, sentinel writes to local buffer + retries in background
- Agent NEVER blocked by telemetry outage

**Enterprise buyer story**: "Sentinel enforces safety policies + cost caps automatically. Agents never break due to telemetry failures."

### Layer 3 — Dashboard (in-portal telemetry)

**Purpose**: dApp developers see who called their endpoint + did it succeed + how much did it cost + are there errors

**Design**: `/portal/telemetry` route with 3 sections:

**Section A: Errors** (Sentry-parallel dashboard):
- Error rate + top errors (grouped by exception type) + affected endpoints + affected agents
- Time-series chart (7d / 30d / 90d)
- Drill-down on individual errors → full stack trace + context

**Section B: Policies** (Sentinel-parallel):
- Policy hits + costs + rate-limit trips + circuit-breaker events
- Real-time streaming via WebSocket
- Per-agent + per-endpoint breakdowns

**Section C: Metrics** (Instruments-parallel):
- Tool invocation latency (p50 / p95 / p99)
- Payment settlement time
- Attestation verification time
- Chain-specific breakdowns

**Enterprise buyer story**: "In-portal dashboard shows real-time telemetry. Export to Grafana/Datadog for enterprise-buyer setup."

## Sentry compat vs native — decision matrix

Two options for PRD-HM1:

**Option A — Full Sentry SDK wrap**:
- ✅ Zero engineering effort for enterprise buyers with existing Sentry setup
- ✅ Anthropic uses Sentry → validation
- ✅ Compatible with Sentry's Seer AI debugging agent
- ❌ Vendor lock to Sentry
- ❌ Enterprise buyers WITHOUT Sentry need to onboard

**Option B — Native HyperMove + Sentry-forward**:
- ✅ HyperMove owns the primary telemetry surface
- ✅ Optional Sentry-forward via `SENTRY_DSN` env var for enterprise buyers with existing setup
- ✅ Can support additional backends (Grafana, Datadog, OpenTelemetry) later
- ⚠️ More engineering effort upfront
- ⚠️ Enterprise buyers may prefer Sentry-native

**Recommendation: Option B (native + Sentry-forward)**

Rationale:
1. HyperMove's positioning as "iOS for AI agents" requires owning the observability primitive
2. Sentry-forward preserves enterprise-buyer compatibility
3. Extensibility for Grafana/Datadog/OpenTelemetry in Q4 2026
4. Positioning line: "HyperMove-native observability with Sentry compatibility"

## Applying Sentry patterns to HyperMove PRDs

### PRD-HM1 (Error Handler) — implements Sentry parallel

**Sentry Pattern**: `Sentry.wrapMcpServer(server)` — single function call to instrument any MCP server

**HyperMove Pattern**:
```typescript
import { wrapMcpServer } from '@hypermove/observability';

const server = new Server({ name: 'my-mcp', version: '0.1' });
wrapMcpServer(server, {
  serviceName: 'my-mcp',
  sentryDsn: process.env.SENTRY_DSN, // optional forward
});
```

**What gets captured**:
- Every tool call (name + args + timestamp)
- Every error (type + stack trace + context)
- Every payment (x402 envelope + tx hash + settlement time)
- Every agent identity (ERC-8004 KYA hash)

### PRD-HM2 (Agent Sentinel) — implements Sentinel + agentsentinel.dev parallel

**Sentinel Pattern**: safety policies + cost caps + circuit breakers + telemetry resilience

**HyperMove Pattern**:
```typescript
import { createSentinel } from '@hypermove/sentinel';

const sentinel = createSentinel({
  costCaps: { /* ... */ },
  policies: { /* ... */ },
  circuitBreaker: { /* ... */ },
  telemetryResilience: true, // never break agent on telemetry failure
});
```

### PRD-HM3 (Observability Dashboard) — implements Xcode Instruments + Sentry Dashboard parallel

Native in-portal `/portal/telemetry` route with 3 sections (Errors + Policies + Metrics) + real-time streaming.

### PRD-HM4 (Agentjacking Defense) — implements CSA Jun 12 2026 defense patterns

6 defenses:
1. Event signing (cryptographic signatures)
2. Sender attestation (ERC-8004 KYA cross-check)
3. Content sanitization (Zod schemas)
4. Prompt-injection detection (LLM-based scanning)
5. Rate limiting (Cloudflare edge)
6. Isolation (per-agent-identity contexts)

## Anthropic Skills companion — `hypermove-debugger`

**Positioning**: mirror `sentry-debugger` skill; 8-host installer; MIT-licensed

**Design**:
```
npm install -g hypermove-debugger
hypermove-debugger init  # install into 8 agent hosts

# In Claude Desktop / Cursor / Kiro etc.:
# "Show me all errors on my HyperMove endpoint from the last hour"
# "Which agents are hitting circuit breakers?"
# "What's the p95 latency on hypermove.pay.x402 today?"
```

**Distribution**: skillsmp.com + Anthropic Skills catalog PR + `getsentry/skills`-parallel repo at `hypermove/skills`

**Effort**: ~8h (ships within PRD-HM3 scope)

## Locked one-liner

*"Sentry is the observability-industry benchmark (Anthropic uses Sentry across 600+ engineers as canonical error-handling). Sentry MCP Server Monitoring (May 2026) + `Sentry.wrapMcpServer(server)` API + Seer AI debugging + `sentry-debugger` Anthropic Skill establish the pattern HyperMove must ship. Agentsentinel.dev pattern + Harry1911/Sentinel + `error-retry-tracking` skill define the safety layer. Agentjacking attack class disclosed Jun 12 2026 (Tenet Security + CSA; 2388 orgs exposed via Sentry MCP + Claude Code/Cursor/Codex) forces immediate agentjacking defense. HyperMove ships the 3-layer architecture natively (Layer 1 capture — Sentry parallel via `wrapMcpServer` + `wrapAgentEndpoint`; Layer 2 safety — Sentinel parallel via `createSentinel` with cost caps + policies + circuit breakers + telemetry resilience; Layer 3 dashboard — Xcode Instruments parallel via `/portal/telemetry` route with Errors + Policies + Metrics sections) + `hypermove-debugger` Anthropic Skill companion (8-host installer, MIT) mirrors `sentry-debugger` pattern. Recommendation: native HyperMove + Sentry-forward (Option B) preserves iOS-parallel positioning while maintaining Sentry compatibility for enterprise buyers."*
