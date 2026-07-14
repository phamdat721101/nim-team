# 04 — Acceptance Criteria (Day-7 + Day-14 ship-gates + Day-30 KPIs)

> Single-page testable checklist. Tick as shipped.

---

## §1 — Day-7 A1 Ship-Gate (Sun Aug 17) — Generator MVP

**A1 ships only if ALL 6 pass:**

### AC-1 — Scan layer works on 5+ standard sites

- [ ] e-commerce site (e.g., shopify-style): scan returns >5 callable forms
- [ ] blog/content site: scan returns structured article + nav
- [ ] SaaS dashboard: scan returns >3 forms + key actions
- [ ] DeFi dApp: scan returns wallet-connect button + key actions
- [ ] form-heavy site: scan returns all forms with input schemas
- [ ] JS-SPA: scan succeeds via Cloudflare Browser Run (not raw fetch)
- [ ] If 5+ of 6 succeed, gate passes

### AC-2 — LLM analyze produces valid `ToolPrimitive[]`

- [ ] Output passes Zod schema validation
- [ ] Each tool has: name (kebab-case) + description + inputSchema (JSON Schema) + outputSchema
- [ ] Re-runs same input twice → output is deterministic (or marked `nondeterministic: true`)

### AC-3 — Emitter produces 4 files

- [ ] `.well-known/webmcp.json` with discovery + signature placeholder
- [ ] `webmcp-tools.js` with `navigator.webMCP.registerTool` calls (Chrome 146 syntax)
- [ ] `webmcp-server.ts` with imports for n-payment paidTool
- [ ] `README-deployment.md` with self-host instructions

### AC-4 — ZIP bundle endpoint returns valid bundle

- [ ] `POST /api/generate` accepts URL + monetize config
- [ ] Returns ZIP within 90s p95
- [ ] ZIP contains 4 files (per AC-3)

### AC-5 — Frontend renders + persists state

- [ ] Landing page loads <1s
- [ ] URL paste form validates input (must be reachable URL)
- [ ] Scan progress page renders SSE events
- [ ] Tool review UI lets owner edit name/description/price per tool

### AC-6 — Internal smoke on Pham's own site succeeds

- [ ] `https://phamnim.dev/test-monetized-tool` ships 3 generated paid tools
- [ ] Bundle deploys to Pham's Vercel project
- [ ] Manual agent test: Claude Desktop reads `.well-known/webmcp.json`, invokes a tool, gets x402 -32402, signs, retries, succeeds

---

## §2 — Day-11 A2 Ship-Gate (Thu Aug 21) — Proxy + Honesty

**A2 ships only if ALL 5 pass:**

### AC-7 — Cloudflare Workers proxy works

- [ ] `proxy-webmcp.phamnim.dev/[domain]/.well-known/webmcp.json` returns valid manifest
- [ ] KV cache 5-min TTL works (verify via repeat request <50ms)
- [ ] Bright Data fallback when target site rate-limits

### AC-8 — Rate limiting per domain works

- [ ] 100 req/min/domain enforced
- [ ] Returns 429 cleanly with proper headers

### AC-9 — ed25519 signature CLI works

- [ ] `npx webmcp-sign https://example.com` produces DNS-TXT entry
- [ ] Verifier CLI `npx webmcp-verify https://example.com` confirms signature

### AC-10 — Honesty schema (per Jun 17 F2) enforced

- [ ] Every emitted tool wraps response in `{status, confidence, error_proof}`
- [ ] RFC 9457 error mapping table covers Cloudflare 4xx/5xx
- [ ] Test: tool that fails returns honest error, not fake-success

### AC-11 — 3-site proxy smoke succeeds

- [ ] 3 sites different categories proxy correctly
- [ ] No cross-site contamination (KV namespace isolation)

---

## §3 — Day-14 A3 Ship-Gate (Sun Aug 24) — n-payment integration

**A3 ships only if ALL 5 pass:**

### AC-12 — n-payment-bridge module produces valid paidTool wiring

- [ ] Generator output's `webmcp-server.ts` imports `n-payment` correctly
- [ ] Each tool wrapped in `paidTool({ price, handler, payTo })`
- [ ] Server boots cleanly with `createPaidMcpServer({ tools, payTo, chain })`

### AC-13 — `MonetizePanel` UI works

- [ ] Per-tool price selector ($0.001 / $0.01 / $0.10 / custom)
- [ ] payTo address input validates (Base/Sui/XRPL address formats)
- [ ] Chain selector exposes Base + XRPL + Sui at minimum

### AC-14 — Full E2E smoke succeeds

- [ ] User pastes URL → scan → analyze → emit (with $0.001 monetize) → deploy on staging
- [ ] Test agent (Claude Desktop or Pham's CLI) invokes tool
- [ ] Receives x402 -32402 envelope from emitted server
- [ ] Pays via test wallet (5 USDC on Base testnet)
- [ ] Tool returns response correctly

### AC-15 — Production deploy succeeds

- [ ] webmcp.phamnim.dev (Vercel) live with HTTPS
- [ ] proxy-webmcp.phamnim.dev (Cloudflare Workers) live
- [ ] DNS configured, signature CLI works against real domain

### AC-16 — Substack post + tweet thread published

- [ ] Substack #N+6 published Sun Aug 24 evening
- [ ] Tweet thread published with screenshots + Suiscan/Etherscan reference
- [ ] Vietnamese tutorial drafted (publishes Mon Aug 25)

---

## §4 — Day-30 KPI Evidence (Sun Sep 21 review)

**The product is firing if these hit:**

### KPI-1 — 30+ generated WebMCPs in production

- [ ] Public sites with `/.well-known/webmcp.json` matching our generated signature ≥30
- [ ] Verified via crawl + signature check
- [ ] **Pass: ≥30** | **Partial: 10-29** | **Fail: <10**

### KPI-2 — 10+ paying customers

- [ ] At least 10 customers paid us (Pro tier $5-20/mo) or had ≥1 paid tool invocation flow USDC to admin
- [ ] **Pass: ≥10**

### KPI-3 — 100+ paid tool invocations

- [ ] Cumulative paid tool invocations across all generated WebMCPs ≥100
- [ ] Tracked via x402 facilitator + n-payment audit logs
- [ ] **Pass: ≥100**

### KPI-4 — Anthropic Skills Catalog OR Cloudflare Browser Run referral

- [ ] At least 1 of: featured in Anthropic Skills Catalog, mentioned by Cloudflare Browser Run docs, mentioned in W3C WebMCP CG announcement
- [ ] **Pass: ≥1 reference**

### KPI-5 — npm install of `@webmcp/generator` ≥500/wk

- [ ] If we ship the generator core as an npm package alongside the hosted site, weekly downloads ≥500
- [ ] **Pass: ≥500/wk**

### KPI-6 — Substack views ≥3000

- [ ] Day-30 Substack post #N+6 views ≥3K (English) + ≥1K (Vietnamese)
- [ ] **Pass: combined ≥4K**

### KPI-7 — Q3 weighted EV materializes

- [ ] At least 2 of: Cloudflare partnership, Anthropic Skills feature, paying customers, ride-along on n-payment grant
- [ ] Cumulative weighted EV ≥$30K
- [ ] **Pass: ≥$30K**

### KPI-8 — No critical security issues

- [ ] 0 CVEs in our code (we don't ship a browser)
- [ ] 0 user-data leaks
- [ ] All `.well-known/webmcp.json` files signed correctly

---

## §5 — Master pass/fail logic

### Day-7 A1 Ship-Gate
- 6/6 → A1 ships, proceed to A2 Aug 18
- 5/6 → ship with monitoring, fix gap within 7 days
- ≤4/6 → STOP; defer A2 to standalone Aug 25-29

### Day-11 A2 Ship-Gate
- 5/5 → A2 ships, proceed to A3
- 4/5 → ship with monitoring
- ≤3/5 → defer proxy hosting; ship A1 + A3 only

### Day-14 A3 Ship-Gate
- 5/5 → full GA Sun Aug 24
- 4/5 → soft launch to 5 friends; GA Sep 1
- ≤3/5 → defer GA; remediate

### Day-30 KPI Review (Sun Sep 21)
- 6/8 KPIs → mission accomplished; v1.1 planning
- 4/8 → ship adequate; investigate failed KPIs
- ≤3/8 → product hypothesis broken; pause + re-think

---

## §6 — Continuous monitoring (Day 14 → Day 30)

| Metric | Cadence | Target |
|---|---|---|
| Generated WebMCPs / day | daily | ≥1 |
| Scan success rate | hourly | ≥80% |
| Scan p95 latency | hourly | <90s |
| Proxy availability | hourly | ≥99% |
| Paid tool invocations / day | daily | ≥3 by Day-30 |
| n-payment x402 facilitator success | hourly | ≥99% |
| Substack subscriber growth | weekly | ≥100/wk |

If any metric exits target band 2 consecutive periods → file remediation ticket within 24h.

---

## §7 — The single-line summary

> *"6 ship-gate criteria for A1 (Day-7 Aug 17) + 5 for A2 (Day-11 Aug 21) + 5 for A3 (Day-14 Aug 24) + 8 KPI criteria for Day-30 (Sep 21). Pass condition: 6/6 + 5/5 + 5/5 + 6/8. Fail (rework needed): <4/6 ship-gate OR <3/8 KPIs. Today's checkboxes empty; tick as you ship; the WebMCP generator is firing for paying customers when all are green."*

End of acceptance criteria.
