# 03 — Locked Implementation Plan (14-day mini-sprint Aug 11-24)

> **3 anchors locked.** Behind master flag `FEATURE_WEBMCP_GENERATOR=false` until Day-14 GA. Total ~58h.

## Sprint windows

- **A1 (Generator)**: Mon Aug 11 → Sun Aug 17 (7 days, ~30h)
- **A2 (Proxy + Honesty)**: Mon Aug 18 → Thu Aug 21 (4 days, ~16h)
- **A3 (n-payment integration)**: Fri Aug 22 → Sun Aug 24 (3 days, ~12h)
- **Total:** 14 days, ~58h, ~1900 LOC additive

## Repo layout

New repo: `phamdat721701/webmcp-generator` (separate from sui-memory + n-payment + bd-team).

```
webmcp-generator/
├── packages/
│   ├── api/               Cloudflare Worker — scan + generate endpoints
│   ├── frontend/          Next.js 14 — webmcp.phamnim.dev UI
│   ├── generator/         Core scan + LLM-analyze + emit logic (TS module)
│   ├── proxy/             Cloudflare Workers — proxy-webmcp.phamnim.dev/[domain]
│   └── shared/            Zod schemas + types
├── examples/              7 standard test sites for smoke
├── scripts/               smoke-7-sites.sh + perf tests
└── docs/                  PRD-master.md + architecture.md
```

## File deliverables

| Layer | File | Operation | LOC |
|---|---|---|---|
| **Generator** | `packages/generator/src/scan.ts` | NEW — Cloudflare Browser Run + Bright Data fallback wrapper | +180 |
| **Generator** | `packages/generator/src/analyze.ts` | NEW — Claude Sonnet 4.5 via Bedrock; extracts tool primitives | +220 |
| **Generator** | `packages/generator/src/emit.ts` | NEW — produces 4 output files (.well-known/webmcp.json + .js + .ts + README) | +260 |
| **API** | `packages/api/src/routes/generate.ts` | NEW — POST /api/generate (URL in, bundle out) | +120 |
| **API** | `packages/api/src/routes/proxy.ts` | NEW — proxy-webmcp.phamnim.dev/[domain] handler | +180 |
| **Frontend** | `packages/frontend/src/app/page.tsx` | NEW — landing + URL paste form | +150 |
| **Frontend** | `packages/frontend/src/app/generate/page.tsx` | NEW — scan progress + tool review + customize | +220 |
| **Frontend** | `packages/frontend/src/components/ToolEditor.tsx` | NEW — per-tool name/desc/price editor | +180 |
| **Frontend** | `packages/frontend/src/components/MonetizePanel.tsx` | NEW — n-payment integration wizard | +120 |
| **Frontend** | `packages/frontend/src/app/dashboard/page.tsx` | NEW — list of generated WebMCPs (Day-30 stub) | +80 |
| **Shared** | `packages/shared/src/manifest-schema.ts` | NEW — Zod schemas for WebMCP manifest | +100 |
| **Shared** | `packages/shared/src/n-payment-bridge.ts` | NEW — wires generator output to n-payment paidTool | +90 |

**Total: ~1900 LOC additive.**

---

## Anchor A1 — URL → WebMCP Generator (Aug 11-17, ~30h)

### Day 1 (Mon Aug 11) — Scan layer (~5h)

#### T-001 — Cloudflare Browser Run wrapper
- File: `packages/generator/src/scan.ts`
- Action: wraps `https://docs.cloudflare.com/browser-run/features/webmcp` API; takes URL → returns DOM + accessibility tree + screenshot
- Effort: 90 min

#### T-002 — Bright Data fallback (per Jun 17 F3 design)
- File: same
- Action: if Cloudflare Browser Run fails (rate-limited, blocked, JS-heavy SPA fails to render), fall back to Bright Data residential proxy
- Effort: 60 min

#### T-003 — Scan output schema (Zod)
- File: `packages/shared/src/manifest-schema.ts`
- Action: define `ScanResult` interface (forms, links, key elements, structured data, accessibility tree)
- Effort: 45 min

#### T-004 — Smoke test on 7 standard sites
- File: `scripts/smoke-7-sites.sh`
- Sites: e-commerce + blog + SaaS + DeFi dApp + dashboard + form-heavy + JS-SPA
- Effort: 75 min
- **Cut/keep gate Day-7:** ≥5 of 7 must succeed

### Day 2 (Tue Aug 12) — LLM analyze layer (~6h)

#### T-005 — Claude Sonnet 4.5 via Bedrock client
- File: `packages/generator/src/analyze.ts`
- Action: imports BedrockConverseClient from yesterday's design; calls with system prompt for "extract MCP tools from this scan"
- Effort: 90 min

#### T-006 — Tool primitive extraction prompt
- File: same
- Action: locked system prompt — "given DOM + a11y tree, identify (a) callable forms → tools with input schemas, (b) navigation links → resources, (c) structured data → resources with output schemas"
- Effort: 90 min

#### T-007 — Output schema validation
- File: same
- Action: Zod-validate LLM output against `ToolPrimitive[]` schema; retry once on validation failure
- Effort: 60 min

#### T-008 — Smoke: analyze step on 7 sites
- Effort: 60 min

#### T-009 — Cost cap enforcement
- File: same
- Action: max 1 LLM call per scan + max 4K input tokens; reject if scan exceeds (saves cost on huge SPAs)
- Effort: 30 min

### Day 3-4 (Wed-Thu Aug 13-14) — Emit layer (~8h)

#### T-010 — `.well-known/webmcp.json` emitter
- File: `packages/generator/src/emit.ts`
- Action: per Jun 17 F1 spec; emits manifest with discovery + ed25519 signature placeholder + tool list
- Effort: 90 min

#### T-011 — `webmcp-tools.js` emitter (Chrome 146 navigator.webMCP.registerTool)
- File: same
- Action: emits a JS bundle the site owner drops into their site (`<script src="webmcp-tools.js">`); each tool calls `navigator.webMCP.registerTool({ name, description, inputSchema, run })`
- Effort: 120 min

#### T-012 — `webmcp-server.ts` emitter (n-payment paidTool wiring)
- File: same — composes with M3
- Action: emits a server-side TypeScript file using `createPaidMcpServer({ tools })` with `paidTool({ price })` wrappers; site owner runs this on Vercel/Cloudflare/Node
- Effort: 90 min

#### T-013 — `README-deployment.md` emitter
- File: same
- Action: site-specific deploy instructions (self-host vs proxy-host)
- Effort: 30 min

#### T-014 — ZIP bundle endpoint
- File: `packages/api/src/routes/generate.ts`
- Action: POST /api/generate → returns ZIP containing 4 files
- Effort: 60 min

#### T-015 — Smoke: full scan + analyze + emit roundtrip
- Effort: 60 min

### Day 5-6 (Fri-Sat Aug 15-16) — Frontend (~8h)

#### T-016 — Landing page with URL paste form
- File: `packages/frontend/src/app/page.tsx`
- Effort: 90 min

#### T-017 — Scan progress page (live status updates via SSE)
- File: `packages/frontend/src/app/generate/page.tsx`
- Effort: 120 min

#### T-018 — Tool review + customize UI
- File: `packages/frontend/src/components/ToolEditor.tsx`
- Effort: 120 min

#### T-019 — Download bundle button
- File: same generate page
- Effort: 30 min

#### T-020 — Visual regression smoke
- Effort: 30 min

### Day 7 (Sun Aug 17) — Ship-gate review (~3h)

#### T-021 — Run all 7 site smokes
- **Cut/keep gate**: ≥5 of 7 succeed → proceed to A2

#### T-022 — Internal soft-launch on Pham's own site (`phamnim.dev`)
- Effort: 60 min

#### T-023 — Internal review with bd-team operator notes

---

## Anchor A2 — Proxy + Honesty Layer (Aug 18-21, ~16h)

### Day 8-9 (Mon-Tue Aug 18-19) — Cloudflare Workers proxy (~8h)

#### T-024 — `proxy-webmcp.phamnim.dev/[domain]` Cloudflare Worker
- File: `packages/proxy/src/index.ts`
- Action: per Jun 17 F3 design — fronts Bright Data scrape calls as WebMCP-formatted JSON; KV cache 5-min TTL
- Effort: 180 min

#### T-025 — Proxy URL routing + domain resolver
- File: same
- Action: `proxy-webmcp.phamnim.dev/store.example.com/.well-known/webmcp.json` → fetch + cache + return manifest
- Effort: 90 min

#### T-026 — Rate limiting per domain
- File: same
- Action: 100 req/min per domain via Cloudflare Workers KV
- Effort: 60 min

#### T-027 — Smoke: proxy 3 sites
- Effort: 60 min

### Day 10-11 (Wed-Thu Aug 20-21) — ed25519 signature + honesty schema (~8h)

#### T-028 — ed25519 signing CLI
- File: `packages/generator/src/signing-cli.ts`
- Action: per Jun 17 F1 — generates DNS-TXT signature for site owner's domain
- Effort: 120 min

#### T-029 — Honesty schema enforcement
- File: emit.ts + frontend
- Action: per Jun 17 F2 — every tool response wraps `{status, confidence, error_proof}`; enforce in emitter
- Effort: 120 min

#### T-030 — RFC 9457 error mapping table
- File: `packages/shared/src/rfc-9457-mapping.ts`
- Action: maps Cloudflare 4xx/5xx → standardized agent-readable errors
- Effort: 60 min

#### T-031 — Verifier CLI for site owners
- File: `packages/generator/src/verify-cli.ts`
- Action: `npx webmcp-verify https://example.com` → checks signature + honesty schema compliance
- Effort: 60 min

---

## Anchor A3 — n-payment Integration (Aug 22-24, ~12h)

### Day 12 (Fri Aug 22) — Bridge module (~5h)

#### T-032 — `n-payment-bridge.ts` shared module
- File: `packages/shared/src/n-payment-bridge.ts`
- Action: takes ToolPrimitive[] from generator + monetize config → outputs paidTool-wrapped server code
- Effort: 120 min

#### T-033 — Frontend `MonetizePanel` component
- File: `packages/frontend/src/components/MonetizePanel.tsx`
- Action: per-tool price selector ($0.001 / $0.01 / $0.10 / custom) + payTo address input + chain selector
- Effort: 120 min

#### T-034 — `webmcp-server.ts` template integrates n-payment
- File: emit.ts updated
- Action: emits `import { createPaidMcpServer, paidTool } from 'n-payment'` + wires monetize config
- Effort: 60 min

### Day 13 (Sat Aug 23) — End-to-end smoke (~4h)

#### T-035 — Full flow: scan → analyze → emit (with monetize) → deploy on staging → invoke as agent → x402 -32402 → pay → succeed
- Effort: 240 min
- **Test wallet:** Pham's testnet Base wallet with 5 USDC
- **Test site:** Pham's own `phamnim.dev/test-monetized-tool`

### Day 14 (Sun Aug 24) — GA + content (~3h)

#### T-036 — Production deploy: webmcp.phamnim.dev (Vercel) + proxy-webmcp.phamnim.dev (Cloudflare Workers)
- Effort: 60 min

#### T-037 — Substack post #N+6 draft
- Title: *"webmcp.phamnim.dev: paste any URL, ship a paid WebMCP in 90 seconds"*
- Effort: 90 min

#### T-038 — Tweet thread + Vietnamese tutorial draft
- Effort: 30 min

---

## Cut/keep gates

| Day | Gate | Action if missed |
|---|---|---|
| Day 7 EOD | 5+ of 7 standard sites scan successfully | Defer A2 to Aug 25-29; ship A1 + A3 only |
| Day 11 EOD | Proxy + signing + honesty live in staging | Defer A3 monetization integration to Aug 28-30 |
| Day 14 EOD | Full E2E (URL → bundle → deploy → x402 paid call) succeeds | Soft-launch to 3 friends; full GA Mon Aug 25 |

## Named PRs

| PR | Title |
|---|---|
| 1 | feat(generator): scan + analyze + emit core (Aug 11-14) |
| 2 | feat(api): /api/generate endpoint with ZIP bundle (Aug 14) |
| 3 | feat(frontend): landing + generate + tool editor UI (Aug 15-16) |
| 4 | feat(proxy): Cloudflare Workers proxy-webmcp.phamnim.dev (Aug 18-19) |
| 5 | feat(generator): ed25519 signing + RFC 9457 + verify CLI (Aug 20-21) |
| 6 | feat(shared): n-payment-bridge + MonetizePanel + paidTool wiring (Aug 22) |
| 7 | docs+content: Substack #N+6 + tweet thread + VN tutorial (Aug 24) |

## Rollback contract

Master flag `FEATURE_WEBMCP_GENERATOR=false` reverts: webmcp.phamnim.dev returns "coming soon" placeholder; proxy returns 503; n-payment bridge no-ops. Each anchor has independent flag for partial rollback.

End of locked implementation plan.
