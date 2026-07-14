# TL;DR — HyperMove iOS-concept upgrade + Sentry/Sentinel error-handler PRD package

## Question

**How do we upgrade HyperMove from "make any web3 dApp agent-callable in 3 lines HTML" into the full iOS-for-AI-agents platform layer — with a Sentry-inspired error/observability layer + Sentinel-inspired safety policies + agentjacking defense — that OpenX (App Store) composes on top of?**

## Answer

**Ship 5-sub-PRD package for HyperMove v2.0 "Platform Layer" — sprint Sep 1-30 at ~85h Pham time**. Closes the biggest single gap in HyperMove's iOS-parallel status: observability. Gstack 38/42 → 44/45 (+6 points, +14% improvement) — workspace top-tier ship-ready.

## The iOS-for-AI-agents 12-primitive map

Apple iOS provides 12 platform primitives. HyperMove targets full parity:

| # | iOS Primitive | HyperMove Analog | Current Status |
|---|---|---|---|
| 1 | Hardware abstraction | Chain abstraction (27+ chains × 14 protocols) | ✅ SHIPPED (n-payment v0.29.1) |
| 2 | App distribution | OpenX marketplace | ✅ SHIPPED (parallel product) |
| 3 | Inter-app connectivity | WebMCP + `.well-known/webmcp.json` + MCP Apps SEP-1865 | ✅ SHIPPED (webmcp.json live) |
| 4 | Payment rail (Apple Pay + IAP) | n-payment SDK (x402 + AP2 + 5 stablecoin rails) | ✅ SHIPPED |
| 5 | Identity (Apple ID + Face/Touch ID) | ERC-8004 KYA + Phala TEE attestation | ✅ SHIPPED |
| 6 | Push notifications (APNs) | ❌ Not yet designed | 🟠 GAP (PRD-HM5 Q4 candidate) |
| 7 | Storage (iCloud + local) | ❌ Agent memory/state layer not yet designed | 🟠 GAP (PRD-HM5 Q4 candidate) |
| 8 | Security (Secure Enclave + sandboxing) | Phala TEE + policy engine + sandboxing | ✅ SHIPPED |
| 9 | Observability (Crash Reporter + Instruments) | ❌ **NOT SHIPPED — biggest gap** | 🔴 **THIS SESSION'S FOCUS** |
| 10 | Developer tools (Xcode + Swift) | hypermove.dev/portal + docs + create-hypermove-mcp | ✅ SHIPPED |
| 11 | Runtime (executes apps) | WebMCP runtime + MCP Apps iframe sandboxes | ⚠️ PARTIAL (Sprint 1 completes) |
| 12 | Update mechanism (OTA + App Store updates) | n-payment npm versioning + WebMCP manifest versioning | ⚠️ PARTIAL |

**Score**: HyperMove ships **6/12 iOS primitives fully + 2/12 partial + 4/12 gaps**. Biggest single gap = **observability layer** (parallel to iOS Crash Reporter + Xcode Instruments).

## The 5-sub-PRD package

### PRD-HM1 — Error-Handler Layer (Sentry-inspired) — MAIN DELIVERABLE

- **What**: HyperMove wraps every agent-callable endpoint with structured error capture + stack trace + trace-id + context (tool invocation + payment status + agent identity)
- **Why**: Sentry has shipped MCP monitoring since May 2026 + Anthropic uses Sentry across 600+ engineers as canonical error-handling; HyperMove should be Sentry-compatible OR ship native Sentry-parallel telemetry
- **Effort**: ~24h across 3 layers (scanner instrumentation + agent-runtime error capture + `/api/errors` collection endpoint)
- **Design**: Sentry SDK compat (Sentry.wrapMcpServer pattern) + native HyperMove `/portal/errors` dashboard + optional Sentry-forward for enterprise buyers
- **Ship gate**: HyperMove Sprint 1 Aug 1 launch + PRD-HM1 Sep 1-14 sprint

### PRD-HM2 — Agent Sentinel (safety policies + cost control) — sub-PRD

- **What**: Agentsentinel.dev-style layer — "observe, control cost, and enforce safety policies across AI agent runs — without breaking your agent when telemetry fails"
- **Why**: Every enterprise buyer of HyperMove-integrated dApp needs cost caps + rate limits + safety policies (max spend per agent per day + max tool invocations per hour + tool-allowlist)
- **Effort**: ~18h across 3 primitives (policy engine + cost tracker + circuit breaker)
- **Design**: n-payment `src/policy/index.ts` PolicyEngine already exists; extend with HyperMove-specific policies (WebMCP tool allowlist + cost budget + rate limit)
- **Ship gate**: PRD-HM2 Sep 8-21 sprint

### PRD-HM3 — Observability Dashboard (`/portal/telemetry`) — sub-PRD

- **What**: In-portal telemetry surface — visualizes PRD-HM1 error data + PRD-HM2 policy hits + real-time tool invocation metrics
- **Why**: dApp developers who install HyperMove need visibility into "who called my endpoint + did it succeed + how much did it cost + are there errors"
- **Effort**: ~12h Next.js dashboard + 3 charts + real-time streaming
- **Design**: `/portal/telemetry` route with 3 sections (Errors + Policies + Metrics) + WebSocket for live updates
- **Ship gate**: PRD-HM3 Sep 15-21 sprint

### PRD-HM4 — Agentjacking Defense (security hardening) — sub-PRD

- **What**: Harden HyperMove against the June 12 2026 "agentjacking" attack class disclosed by Tenet Security + CSA (2388 orgs exposed via Sentry MCP + Claude Code/Cursor/Codex)
- **Why**: HyperMove exposes agent-callable endpoints that could inherit the same class of attack; if unaddressed, enterprise buyers won't ship
- **Effort**: ~16h across 4 defenses (event-ingestion allowlist + MCP-server signature verification + tool-invocation attestation + prompt-injection defense)
- **Design**: Signature verification on all incoming MCP calls + attestation cross-check with n-payment ERC-8004 KYA + rate-limit at Cloudflare edge + Zod schema validation on all tool inputs
- **Ship gate**: PRD-HM4 Sep 22-28 sprint

### PRD-HM5 — iOS Roadmap (identity + notification + storage future) — meta-PRD

- **What**: Roadmap for Q4 2026 + Q1 2027 primitive completion — the 4 remaining iOS-parallel gaps (notification + storage + full runtime + update mechanism)
- **Why**: Establishes HyperMove's Q4-Q1 2027 sprint priorities BEFORE Sprint 1 launch Aug 1 so enterprise buyers can see the full roadmap
- **Effort**: ~15h roadmap + design doc + Substack #19 candidate
- **Design**: Q4 candidate features — HyperMove Push Notifications (event system) + HyperMove Storage (agent memory tier via IPFS/Walrus/S3) + HyperMove Runtime (managed hosted MCP server) + HyperMove Update Manager (versioning + rollback)
- **Ship gate**: PRD-HM5 Sep 29-30 wrap

## Market intelligence — 6 KILLER signals

### Q3 2026 web3 agentic + connectivity landscape

1. **🚨 WebMCP W3C Draft shipped Feb 10 2026** (Google + Microsoft engineering co-authored) — Chrome 146 Canary first browser implementation via `navigator.modelContext` API; Chrome 149 developer trial live
2. **🚨 MCP Apps SEP-1865** (Anthropic + OpenAI co-authored Jan 26 2026) — sandboxed iframe widgets returned from MCP tools with 8 bidirectional primitives; 3 stores self-serve LIVE (ChatGPT Apps 800M+ users + Claude Connectors 300+ verified + Cursor MCP)
3. **🚨 Sentry ships MCP Server monitoring** (May 2026) — "wrap your MCP server with a single function call" — Sentry.wrapMcpServer(server) pattern
4. **🚨 Anthropic uses Sentry across 600+ engineers** — customer case study confirms Sentry as canonical Anthropic-side error monitoring platform
5. **🚨 Agentjacking attack class disclosed Jun 12 2026** (Tenet Security + Cloud Security Alliance) — exploits Sentry's open event ingestion + MCP-connected AI agents (Claude Code / Cursor / Codex); 2388 orgs exposed
6. **🚨 Coinbase x402 165M cumulative transactions + 69K active agents + $50M cumulative volume** (April 2026 disclosure) — the agentic-payment rail HyperMove composes with is scaling exponentially

## Gstack review

**Current HyperMove**: 38/42 on 14 relevant frames (per prior 06-24 session)
**Post-upgrade target**: 44/45 (+6 points, +14% improvement)

**Biggest frame jumps**:
- **F9** structural forcing: 2/3 → 3/3 (agentjacking attack class + Sentry MCP monitoring = enterprise buyers now DEMAND observability layer)
- **F3** asymmetric only-X: 2/3 → 3/3 (only agent-callable dApp platform with native Sentry-parallel observability + Sentinel safety + agentjacking defense in production Q4 2026)
- **F12** contrarian-defensible: 2/3 → 3/3 (5-primitive composition — WebMCP + MCP Apps + Sentry + Sentinel + Phala — competitors would need 6-12 months to replicate)

## Sprint calendar (Sep 1-30, ~85h Pham time)

```
Week 1 (Sep 1-7): PRD-HM1 error-handler-layer core
├─ Day 1-2: n-payment integration for error events (~6h)
├─ Day 3-4: HyperMove /api/errors collection endpoint (~8h)
├─ Day 5-7: Scanner + agent-runtime error capture instrumentation (~10h)

Week 2 (Sep 8-14): PRD-HM2 agent-sentinel + PRD-HM1 wrap
├─ Day 8-10: PolicyEngine extension for HyperMove policies (~10h)
├─ Day 11-14: Cost tracker + circuit breaker + PRD-HM1 ship review (~8h)

Week 3 (Sep 15-21): PRD-HM3 observability dashboard
├─ Day 15-17: /portal/telemetry route + 3 charts (~6h)
├─ Day 18-21: Real-time streaming + WebSocket + polish (~6h)

Week 4 (Sep 22-28): PRD-HM4 agentjacking defense
├─ Day 22-24: Signature verification + ERC-8004 KYA cross-check (~8h)
├─ Day 25-28: Prompt-injection defense + rate-limit + Zod schemas (~8h)

Wrap (Sep 29-30): PRD-HM5 iOS roadmap + Substack draft
├─ Day 29: iOS Q4-Q1 2027 roadmap PRD-HM5 (~8h)
├─ Day 30: Substack #19 candidate outline + ship gate (~7h)
```

**Total**: 30 days · ~85h Pham time · avg 2.8h/day within 60h/week cap.

## Top 10 asks

1. ✅ **Approve full 5-sub-PRD package** for HyperMove v2.0 Sep 1-30 sprint
2. ✅ **Confirm PRD-HM1 as main deliverable** (error-handler layer; Sentry-compat + native)
3. ✅ **Approve iOS-parallel positioning** for HyperMove marketing (12 primitives, HyperMove = "iOS for AI agents")
4. ✅ **Approve Sep 1-30 sprint window** (post-Sprint 1 Aug 1 launch + OpenX PRD-U Aug 29 ship + Bootcamp Stage 2 Aug 24 cohort integration)
5. ✅ **Approve ~85h Pham time budget** within 60h/week cap
6. 🟡 **Decide Sentry compat depth**: (a) full Sentry SDK wrap OR (b) native HyperMove telemetry + optional Sentry-forward
7. 🟡 **Decide observability dashboard scope**: (a) in-portal only OR (b) exportable to Grafana/Datadog for enterprise buyers
8. 🟡 **Decide agentjacking defense priority**: ship BEFORE Sprint 1 launch Aug 1 (as blocker) OR AFTER (as Q3 hardening)
9. 🟡 **Decide iOS-primitive Q4 candidates**: which 2-3 of the 4 gaps (notification + storage + runtime + update) ship Q4 2026 vs Q1 2027
10. 🟡 **Decide Substack #19 publish timing**: mid-sprint (Sep 15) OR post-sprint (Oct 5)

## Cross-product impact

**OpenX (App Store)**:
- HyperMove-attested endpoints become **premium "observability-grade" tier** on OpenX marketplace
- Buyers filter agents by "HyperMove-monitored: yes/no" — creates 2-tier marketplace
- OpenX enterprise pricing tier (post-Wed Jul 8 GOAT+Stellar synthesis) uses HyperMove observability as required feature

**n-payment SDK**:
- v0.30 marketplace federator (`paidTool().publishTo([])`) publishes **health-scored endpoints** using HyperMove telemetry
- Cross-listing to Cloudflare Monetization Gateway + AgentCash + BlockRun + Toku includes HyperMove observability score
- Enterprise SDK adoption gets Sentry-parallel monitoring "in the box"

**Cross-workspace institutional-anchor narrative** (XRPL + Stellar + GOAT + Flare):
- HyperMove observability = enterprise-grade telemetry primitive that institutional buyers demand
- Wed Jul 8 workspace triple-cross-product framework (XRPL Rule #29 + Stellar Rule #11 + GOAT Rule #15 + Flare Rule #17) gains an observability-anchor layer
- Substack #17 (XRPL) + #14 (Flare) + #18 (Stellar) publish window include HyperMove observability as a cross-cutting pillar

## Locked one-liner

*"HyperMove ships 6/12 iOS primitives today; observability is the biggest single gap. 5-sub-PRD package (HM1 error-handler + HM2 sentinel + HM3 dashboard + HM4 agentjacking defense + HM5 iOS roadmap) closes the gap in a Sep 1-30 sprint at ~85h Pham time. Gstack 38/42 → 44/45 (+6 points). Ships Sentry-parallel enterprise-grade observability that composes with OpenX (App Store) + n-payment (payment rail) + institutional-anchor chains (XRPL + Stellar + GOAT + Flare). Sprint activates post-Sprint 1 launch Aug 1 + OpenX PRD-U ship Aug 29 + Bootcamp Stage 2 Aug 24 cohort integration. Enterprise pricing tier launch Q4 2026 candidate."*
