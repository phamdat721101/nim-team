# 01 — Source-code context (hypermove-app, re-scanned Jul 11 2026)

> Grounded in a direct scan of `/Users/phamdat/hypermove/hypermove-app/src/` (69 `.ts`/`.tsx` files).

## Routes today — and the gap

| Route | Purpose | Status |
|---|---|---|
| `/` | Home — the WebMCP-enabled dApp demo | shipped |
| `/portal` + `/portal/generate` | No-code paid-MCP wizard (scan a URL → generate agent-callable manifest) | shipped |
| `/dashboard` | Operator dashboard (revenue, paid calls) | shipped |
| `/registry` | Public Mode-B hosted-proxy cohort registry | shipped (Sprint-3 placeholder per prior notes) |
| `/pricing` | Pricing tiers | shipped |
| `/mcp-connect` | MCP connection helper | shipped |
| **`/tools`** | **Agent-skill registry — download & install harness-wrapped skills** | **❌ DOES NOT EXIST — this session builds it** |

**The gap is explicit**: HyperMove has a paid-MCP wizard (`/portal`) and a cohort registry (`/registry`), but **no tools page** where an agent browses, downloads, and installs skills. That's the deliverable.

## API endpoints

| Endpoint | Purpose | Reuse for `/tools`? |
|---|---|---|
| `/api/agent` | The 9-frame SSE agent state machine (scan → pay → run) | reference for skill-run harness |
| `/api/mcp` (+ health/spec/wallet-auth/authorize/callback) | The MCP Gateway JSON-RPC surface + WorkOS-style auth | **yes** — skills expose via this |
| `/api/scan` | linkedom DOM crawler (scanner.ts) | reference |
| `/api/download` | Download generated artifacts | **yes** — extend for skill download |
| `/api/paid-endpoint` | Emits real HTTP 402 + x402 envelope | **yes** — T6 monetization |
| `/api/revenue` | Revenue tracking | **yes** — skill-author earnings |

## lib/ — what's shipped (the harness is already 60% built)

### `lib/observability/` — error-handler layer (PRD-HM1, SHIPPED)
`wrap.ts` + `capture.ts` + `types.ts` + `index.ts`. Wraps any agent-callable endpoint with structured error capture + trace-id + context. **This is `hm-error-handler` — already built; the tools-page just exposes it as an installable skill + feeds tracebacks back to the agent for self-heal.**

### `lib/sentinel/` — policy/safety layer (PRD-HM2, SHIPPED)
`sentinel.ts` + `index.ts`. Cost caps + rate limits + tool allowlist + circuit breaker. **This is the enforcement half of the harness — every installed skill runs under Sentinel policy. The $20/day SDR spend cap is a Sentinel policy.**

### `lib/security/guard.ts` — agentjacking defense (PRD-HM4, SHIPPED)
Signature verification + input Zod validation + prompt-injection defense. **Every skill install/run passes through the guard — this is why HyperMove skills are safe where raw-registry skills (13% vulnerable) are not.**

### `lib/mcp/` — the MCP Gateway (18 files, SHIPPED/in-progress)
`envelope`, `providers/` (router/mock/real/news/types/index), `http`, `vector-store`, `embeddings`, `npayment-rails`, `payment-router`, `tools`, `agentic`, `paywall`, `rate-limit`, `gateway`, `server`, `auth`, `catalog`. **`catalog.ts` is the seed for the skill catalog; `npayment-rails.ts` + `payment-router.ts` + `paywall.ts` are the seed for T6 monetization; `tools.ts` is the seed for skill-as-tool exposure.**

### Core lib
- `scanner.ts` (28.5KB linkedom crawler) — reference for how skills introspect targets
- `registry.ts` — the existing registry model; T1 extends it for skills
- `agent.ts` — the SSE agent runtime
- `bundles.ts` + `BundleRequestForm.tsx` — the existing bundle catalog UX; T5 catalog UI extends this pattern
- `db.ts` — Postgres (Supabase/Supavisor); T1 adds skill tables
- `payment-config.ts` — payment wiring

## What the 12-skill catalog reuses vs builds new

| Harness capability | Status | Source |
|---|---|---|
| Error handler | **SHIPPED** | `lib/observability/wrap.ts` |
| Policy enforcement (cost/rate/allowlist) | **SHIPPED** | `lib/sentinel/sentinel.ts` |
| Agentjacking defense + input validation | **SHIPPED** | `lib/security/guard.ts` |
| MCP exposure + gateway | **SHIPPED** | `lib/mcp/*` |
| Payment/paywall | **SHIPPED** | `lib/mcp/npayment-rails.ts` + `/api/paid-endpoint` |
| **Output-enforcer** (verify-gate + self-heal) | **NEW (T3)** | extends `lib/sentinel` |
| **Doc-extract** (parse + schema + validate) | **NEW (T4)** | new `lib/harness/doc-extract` |
| **Skill registry** (list/get/install/manifest) | **NEW (T1)** | extends `lib/registry.ts` + `lib/mcp/catalog.ts` |
| **Harness runtime** (run any skill inside the 5 layers) | **NEW (T2)** | composes observability + sentinel + guard + T3 + T4 |
| **`/tools` catalog UI + install UX** | **NEW (T5)** | extends `/registry` + `bundles` UX |
| **Skill-author monetization** (earn per install/run + rake) | **NEW (T6)** | `lib/mcp/npayment-rails` + n-payment `agentPayout()` |

**Read this way**: three of the five harness layers (error, policy, guard) + MCP gateway + payment are already in production. This session adds **two new harness primitives (output-enforcer + doc-extract)**, **wraps all five into a runtime (T2)**, and **builds the registry + catalog + monetization (T1/T5/T6)** on top of shipped scaffolding. It's a compose-and-expose sprint, not a from-scratch build.

## The n-payment tie-in

`lib/mcp/npayment-rails.ts` + `payment-router.ts` + `/api/paid-endpoint` already wire HyperMove to the n-payment rail. Today's n-payment session locked the **"Agent Payout & Earning Rail"** (`agentPayout()` + earning ledger + rake). **T6 is the first concrete consumer of that primitive**: a HyperMove skill author earns per install/run, and HyperMove takes a rake — exactly the earning-ledger + payout flow n-payment is building. HyperMove `/tools` becomes lighthouse use-case #2 for the payout rail (OpenX is #1).
