# 05 — Implementation Tasks (bite-sized, pm-skill writing-plans format)

> **Format**: pm-skill writing-plans convention — each task <2h with explicit owner / file / done criteria. **65 tasks.** Day-by-day Aug 11-24.

## Index

- **A1 Generator (shared)**: T-001 → T-022 (Days 1-7)
- **Mode B Proxy**: T-023 → T-038 (Days 8-11)
- **A3 + Mode A**: T-039 → T-055 (Days 11-14)
- **Cross-cutting**: T-056 → T-065 (every day)

---

## Day 1 (Mon Aug 11) — Repo bootstrap + Scan layer (~5h)

### T-001 — Initialize webmcp-generator repo
- Owner: Pham
- Action: `mkdir webmcp-generator + git init + npm init -w`
- Done when: 5-package monorepo bootstrapped (api/frontend/generator/proxy/shared)
- Effort: 30 min

### T-002 — Cloudflare Browser Run wrapper
- File: `packages/generator/src/scan.ts`
- Action: wrap CF Browser Run API; call /snapshot endpoint
- Done when: 1 mock URL returns `ScanResult` with all 6 fields
- Effort: 90 min

### T-003 — Bright Data residential fallback
- File: same
- Action: catch CF failures, route to Bright Data proxy
- Done when: blocked-test-URL routes via Bright Data successfully
- Effort: 60 min

### T-004 — ScanResult Zod schema
- File: `packages/shared/src/scan-schema.ts`
- Action: define + export Zod schemas
- Done when: TypeScript compiles + schema validates mock data
- Effort: 30 min

### T-005 — Smoke test on 7 standard sites
- File: `scripts/smoke-7-sites.sh`
- Sites: e-commerce + blog + SaaS dashboard + DeFi dApp + form-heavy + JS-SPA + 1 Cloudflare-blocked
- Done when: 5+ of 7 succeed
- Effort: 60 min

---

## Day 2 (Tue Aug 12) — Analyze layer (~6h)

### T-006 — Bedrock Converse client wrapper for analyze
- File: `packages/generator/src/analyze.ts`
- Action: import BedrockConverseClient from yesterday's design
- Done when: 1 mock scan → ToolPrimitive[] returned
- Effort: 90 min

### T-007 — Analyze system prompt (locked)
- File: same
- Action: write the locked prompt (per [`02-prd-A1-generator-shared.md`](./02-prd-A1-generator-shared.md) §5.3)
- Done when: prompt produces consistent output across 5 runs
- Effort: 60 min

### T-008 — ToolPrimitive Zod validation + retry
- File: `packages/shared/src/tool-primitive-schema.ts`
- Action: schema + analyze.ts retries once on validation fail
- Done when: malformed LLM output retried correctly
- Effort: 60 min

### T-009 — Cost cap + token limit enforcement
- File: same
- Action: max 4096 tokens in + out; reject scans over
- Done when: cost-tracking integration shows <$0.10/scan
- Effort: 30 min

### T-010 — Smoke: analyze on 5 sites
- Effort: 60 min

### T-011 — Compress scan to fit Bedrock context
- File: same
- Action: drop bulk HTML, keep forms + a11y + JSON-LD
- Done when: compressed scan <4K tokens
- Effort: 30 min

---

## Day 3-4 (Wed-Thu Aug 13-14) — Emit layer (~8h)

### T-012 — `.well-known/webmcp.json` emitter
- File: `packages/generator/src/emit-manifest.ts`
- Action: per Jun 17 F1 spec
- Done when: emitted JSON validates against WebMCP manifest schema
- Effort: 90 min

### T-013 — `webmcp-tools.js` browser bundle emitter
- File: `packages/generator/src/emit-browser.ts`
- Action: navigator.webMCP.registerTool() calls
- Done when: emitted bundle works in Chrome 146 Canary
- Effort: 120 min

### T-014 — `webmcp-server.ts` server emitter (n-payment integration)
- File: `packages/generator/src/emit-server.ts`
- Action: emits createPaidMcpServer + paidTool wrappers
- Done when: emitted server compiles + runs on Node 20+
- Effort: 90 min

### T-015 — `README-deployment.md` emitter
- File: `packages/generator/src/emit-readme.ts`
- Action: framework-agnostic instructions for 5 runtimes
- Done when: 5 deploy paths documented
- Effort: 60 min

### T-016 — ZIP bundling
- File: `packages/generator/src/zip.ts`
- Action: archiver-zip 4 files into Buffer
- Done when: ZIP downloads + extracts cleanly
- Effort: 60 min

### T-017 — POST /api/generate endpoint
- File: `packages/api/src/routes/generate.ts`
- Action: scan → analyze → emit → return ZIP
- Done when: curl test returns valid ZIP in <90s
- Effort: 90 min

### T-018 — Full E2E smoke: 7 sites generate successfully
- Effort: 60 min

---

## Day 5-6 (Fri-Sat Aug 15-16) — Frontend (~8h)

### T-019 — Landing page with URL paste form
- File: `packages/frontend/src/app/page.tsx`
- Effort: 90 min

### T-020 — SSE-based scan progress page
- File: `packages/frontend/src/app/generate/page.tsx`
- Effort: 120 min

### T-021 — Tool review + customize UI
- File: `packages/frontend/src/components/ToolEditor.tsx`
- Effort: 120 min

### T-022 — Mode picker UI (Mode A vs Mode B)
- File: `packages/frontend/src/components/ModePicker.tsx`
- Effort: 60 min

---

## Day 7 (Sun Aug 17) — A1 ship-gate (~3h)

### T-023 — Run all 7 site smokes
- **Cut/keep gate**: ≥5 of 7 succeed → A2 + A3 proceed
- Effort: 60 min

### T-024 — Internal canary on phamnim.dev
- Action: deploy generated bundle to Pham's own site
- Effort: 90 min

### T-025 — Open PR-1 + PR-2 (generator + frontend)
- Effort: 30 min

---

## Day 8-9 (Mon-Tue Aug 18-19) — Mode B Cloudflare Worker (~9h)

### T-026 — Cloudflare Worker scaffold
- File: `packages/proxy/src/index.ts`
- Action: itty-router + KV + DB binding setup
- Effort: 90 min

### T-027 — Domain resolution + manifest endpoint
- File: same
- Action: `GET /:domain/.well-known/webmcp.json`
- Effort: 60 min

### T-028 — KV cache 5-min TTL on manifests
- File: same
- Effort: 30 min

### T-029 — Per-domain rate limit 100 req/min
- File: same
- Action: KV counter + 429 response
- Effort: 60 min

### T-030 — Tool call proxy `POST /:domain/api/mcp`
- File: same
- Effort: 90 min

### T-031 — Bright Data wrap for JS-SPAs
- File: `packages/proxy/src/bright-data-wrap.ts`
- Effort: 90 min

### T-032 — `POST /internal/register/:domain` registration endpoint
- File: same
- Action: called by webmcp.phamnim.dev when user clicks Deploy hosted-proxy
- Effort: 60 min

### T-033 — 3-site proxy smoke
- Effort: 60 min

---

## Day 10 (Wed Aug 20) — Honesty layer + signature (~5h)

### T-034 — ed25519 signing CLI
- File: `packages/generator/src/signing-cli.ts`
- Action: per [`03-prd-mode-a-self-host.md`](./03-prd-mode-a-self-host.md) §5.3
- Effort: 120 min

### T-035 — Verifier CLI
- File: `packages/generator/src/verify-cli.ts`
- Effort: 60 min

### T-036 — Honesty schema enforcement (per Jun 17 F2)
- File: `packages/generator/src/emit-server.ts` (extend)
- Action: every tool response wraps `{status, confidence, error_proof}`
- Effort: 60 min

### T-037 — RFC 9457 error mapping table
- File: `packages/shared/src/rfc-9457-mapping.ts`
- Effort: 60 min

---

## Day 11 (Thu Aug 21) — A2 ship-gate + A3 begin (~5h)

### T-038 — A2 ship-gate review
- Action: all Mode B acceptance criteria pass
- **Cut/keep gate**: ≥4 of 5 BE pass → A3 proceeds
- Effort: 60 min

### T-039 — `n-payment-bridge.ts` shared module
- File: `packages/shared/src/n-payment-bridge.ts`
- Action: bridges ToolPrimitive[] + monetize config → paidTool wrappers
- Effort: 90 min

### T-040 — Frontend `MonetizePanel` component
- File: `packages/frontend/src/components/MonetizePanel.tsx`
- Effort: 90 min

### T-041 — Wire bridge into emit-server.ts
- File: `packages/generator/src/emit-server.ts` (extend)
- Effort: 30 min

---

## Day 12 (Fri Aug 22) — Mode A: ZIP download + Mode B: USDC split (~5h)

### T-042 — ZIP download endpoint hardening
- File: `packages/api/src/routes/generate.ts`
- Action: stream ZIP, handle large bundles, content-disposition
- Effort: 60 min

### T-043 — Mode B: USDC 90/10 split mechanism
- File: `packages/proxy/src/index.ts`
- Action: per [`04-prd-mode-b-hosted-proxy.md`](./04-prd-mode-b-hosted-proxy.md) §5.5
- Effort: 90 min

### T-044 — Atomic split via n-payment SDK
- File: same
- Action: 0xSplits or n-payment splitPayment helper
- Effort: 60 min

### T-045 — Frontend "Deploy hosted proxy" button + script tag display
- File: `packages/frontend/src/components/DeployPanel.tsx`
- Effort: 60 min

### T-046 — Owner config storage (KV-backed)
- File: `packages/proxy/src/config-storage.ts`
- Effort: 30 min

---

## Day 13 (Sat Aug 23) — End-to-end smoke (~4h)

### T-047 — E2E Mode A: scan → bundle → deploy → x402 → tool returns
- Action: full flow on Pham's own site
- Effort: 120 min

### T-048 — E2E Mode B: scan → register → script tag → agent calls → 90/10 split verified
- Action: full flow with test wallet (5 USDC on Base testnet)
- Effort: 120 min

---

## Day 14 (Sun Aug 24) — GA + content (~3h)

### T-049 — Production deploy webmcp.phamnim.dev (Vercel)
- Effort: 30 min

### T-050 — Production deploy proxy-webmcp.phamnim.dev (Cloudflare Workers)
- Effort: 30 min

### T-051 — Enable feature flags for soft launch
- Action: `FEATURE_WEBMCP_GENERATOR=true` + sub-flags
- Effort: 15 min

### T-052 — Substack post #N+6 draft
- Title: "webmcp.phamnim.dev: paste any URL, ship a paid WebMCP in 90 seconds"
- Effort: 90 min

### T-053 — Tweet thread + Vietnamese tutorial outline
- Effort: 30 min

### T-054 — Open PR-7 (final)
- Effort: 15 min

### T-055 — 4h soak monitoring
- Effort: passive

---

## Cross-cutting tasks (every day)

### T-056 — Daily standup self-note
- Action: 1-line daily note in `_brain/daily/2026-06-19+N.md`
- 5 min/day = 70 min total

### T-057 — Substack draft progressive
- Action: incremental drafting Days 5-13; publish Day-15
- 90 min total

### T-058 — Vietnamese translation
- Action: translate Substack post; publish Day-16
- 60 min

### T-059 — Cost monitoring (Bedrock + CF Browser Run + Bright Data)
- Action: daily cost check; alert if >$2/day total
- 5 min/day = 70 min total

### T-060 — Anthropic Skills Catalog submission
- Action: submit `@webmcp/generator` Day-7 (after A1 ships)
- 60 min

### T-061 — Cloudflare Browser Run partnership outreach
- Action: GitHub Issue / forum post on docs.cloudflare.com Day-7
- 30 min

### T-062 — Bright Data partnership outreach
- Action: contact docs.brightdata.com about co-marketing Day-14
- 30 min

### T-063 — XRPL Wave 9 grant ride-along
- Action: include WebMCP in n-payment Wave 9 application Day-7
- 30 min

### T-064 — Update n-payment README with WebMCP composition
- File: `n-payment/README.md`
- Action: add "Used in WebMCP Generator" section
- 30 min

### T-065 — Day-15 retro Substack drafting + tweet thread
- Action: lessons learned + KPI projections
- 60 min

---

## Total effort summary

| Category | Tasks | Hours |
|---|---|---|
| A1 Generator (Days 1-7) | 25 | ~30h |
| Mode B Proxy (Days 8-11) | 13 | ~16h |
| A3 + Mode A (Days 11-14) | 17 | ~12h |
| Cross-cutting | 10 | ~6h (over 14 days) |
| **TOTAL** | **65 tasks** | **~64h** |

**~64h over 14 days = ~4.6h/day average.** Inside Pham's 60h/wk budget.

## Cut/keep gates summary

| Day | Gate | Action if missed |
|---|---|---|
| Day-7 EOD | T-023: 5+ of 7 sites pass | Defer A2 to Aug 25-29; ship A1 only |
| Day-11 EOD | T-038: ≥4 of 5 Mode B BE criteria pass | Skip Mode B; ship Mode A only |
| Day-14 EOD | T-051 GA flag flipped; soft launch | Defer GA to Aug 25; remediate gaps |

End of bite-sized tasks.
