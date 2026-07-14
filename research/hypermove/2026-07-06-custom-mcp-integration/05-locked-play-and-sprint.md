# 05 — Locked play + 3-week sprint plan

**Play:** A1 (MCP Apps + widget upgrade, 44/45) + A2 (`create-hypermove-mcp` NPX template, 41/45) + A3 (submit to 3 stores, 40/45) + A4 (canonical web3 template PR to Anthropic, 40/45). Aggregate 43/45.

**Sprint window:** **Mon Jul 13 — Sun Aug 3, 2026** (22 days, 3 weeks + 1 day buffer).

**Sun rest:** Jul 19 + Jul 26 mandatory (bd-team v2 cadence).

**Pham time budget:** ~65 hours total = ~3.5 h/day for 19 working days (fits inside 60h/week cap with Sakana + PRD-U + XRPL/Flare daily briefings running in parallel).

**Rollback contract:** every change is behind either an environment variable (`HYPERMOVE_MCP_MODE=production|mock`) or a feature flag on the widget resource loader. If a widget breaks in production, flip to `mock` mode → old 90-line JSON-RPC route serves again. Byte-identical rollback in <30 s.

**Ship gate:** Sun Aug 3, 4-of-5 criteria to pass:
1. `/api/mcp` returns real `-32402 payment-required` for `payment.x402` without `x-payment-tx` header.
2. All 3 tools return MCP Apps `ui.resources` widgets that render correctly in Claude Desktop + Cursor.
3. `create-hypermove-mcp` NPX template scaffolds a Vercel-deployable MCP server in ≤5 minutes on fresh macOS + Ubuntu VMs.
4. Submission packets filed to Claude Connectors + ChatGPT Apps + Cursor MCP.
5. Substack #19 draft ready to publish Wed Aug 27.

---

## Gantt chart — day-by-day

### Week 1 (Mon Jul 13 – Sun Jul 19): Anchor A1 core

| Day | Effort | Tasks | Deliverable |
|---|---|---|---|
| Mon Jul 13 | 4 h | T-01: install `n-payment@0.29.1` as dep; T-02: draft new `src/lib/mcp/server.ts` wrapping `createPaidMcpServer` | Local MCP boots + `tools/list` returns real catalog |
| Tue Jul 14 | 4 h | T-03: rewrite `src/app/api/mcp/route.ts` to delegate to `mcp/server.ts`; T-04: wire real `paidTool()` for `payment.x402` (calls `/api/paid-endpoint` internally with signed x-payment-tx replay); T-05: wire real `reputation.read` via `/api/revenue` | -32402 payment-required works end-to-end |
| Wed Jul 15 | 4 h | T-06: add third tool `hypermove.pay_endpoint({ target, chain?, tokens? })`; T-07: update `public/.well-known/webmcp.json` to declare 3 tools + `ui.resources` refs | 3 tools live in `tools/list` |
| Thu Jul 16 | 5 h | T-08: bootstrap `src/widgets/` dir with `@mcp-ui/server` dep; T-09: build `payment-widget.tsx` (payment progress + tx hash + chain badge + explorer link); T-10: hook widget to tool return | `payment.x402` returns HTML resource that renders |
| Fri Jul 17 | 5 h | T-11: build `reputation-widget.tsx` (score + attestation list + send-follow-up-message button); T-12: build `pay-endpoint-widget.tsx` (payment preview + confirm button + response body) | 3 widgets render |
| Sat Jul 18 | 3 h | T-13: local test against `@modelcontextprotocol/inspector` (Anthropic Inspector); T-14: fix `initialize` handshake if needed | Inspector shows all 3 tools + widgets |
| Sun Jul 19 | REST | — | — |

Week 1 gate (end-of-day Fri): `curl -X POST /api/mcp -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'` returns 3 tools with `_meta['x-x402'].price` populated; `tools/call` with no x-payment-tx returns `-32402 payment-required` + base64 x402 envelope. ✅

### Week 2 (Mon Jul 20 – Sun Jul 26): A1 finalization + A2 template

| Day | Effort | Tasks | Deliverable |
|---|---|---|---|
| Mon Jul 20 | 5 h | T-15: verify in Claude Desktop by adding `hypermove.dev` as custom MCP connector; test widget rendering in each of 3 display modes (inline / fullscreen / PiP) | Widgets render live in Claude Desktop |
| Tue Jul 21 | 4 h | T-16: verify in Cursor (agent mode); T-17: verify in ChatGPT developer mode (Business acct); fix cross-host inconsistencies via mcp-use client-detection API | Widgets render live in Cursor + ChatGPT |
| Wed Jul 22 | MID-SPRINT GATE | Verification: 3 widgets render correctly in 3 hosts with real payment flow visible | If any host fails, cut A2 scope; ship A1 only in W3 |
| Thu Jul 23 | 6 h | T-18: init `create-hypermove-mcp/` monorepo package; T-19: build template scaffold (server.ts + widgets + configs); T-20: add Vercel + Cloudflare + Dockerfile deploy configs | `npx create-hypermove-mcp foo` scaffolds a project |
| Fri Jul 24 | 5 h | T-21: template accepts flags `--chain=`, `--tokens=`, `--tools=`; T-22: generated project deploys to Vercel in <5 min; T-23: README includes "Add to Claude / ChatGPT / Cursor" one-click buttons | Fresh macOS deploy works |
| Sat Jul 25 | 3 h | T-24: publish `create-hypermove-mcp` to npm; T-25: bump `hypermove-app/package.json` to depend on `n-payment@0.29.1` explicitly | npm package live |
| Sun Jul 26 | REST | — | — |

Week 2 gate (end-of-day Fri): `npx create-hypermove-mcp demo && cd demo && vercel deploy` produces a working MCP server URL that accepts real x402 payments. ✅

### Week 3 (Mon Jul 27 – Sun Aug 3): A3 store submissions + A4 upstream PR

| Day | Effort | Tasks | Deliverable |
|---|---|---|---|
| Mon Jul 27 | 5 h | T-26: draft `hypermove.dev/privacy` + `hypermove.dev/terms` per store requirements; T-27: shoot 5 screenshots (706 × 400-860 px) of widgets in Claude/ChatGPT/Cursor; T-28: draft 5 positive + 3 negative test cases per store | Compliance artifacts ready |
| Tue Jul 28 | 4 h | T-29: run `manifester.com` pre-check on our MCP endpoint; fix any surfaced issues (auth declaration, tool annotations, arg validation); T-30: run `alpic.ai` submission helper as backup | Pre-check green |
| Wed Jul 29 | 4 h | T-31: submit to Claude Connectors Directory (in-app); T-32: submit to ChatGPT Apps Directory via developers.openai.com; T-33: submit to Cursor MCP (via GitHub PR or docs.cursor.com portal) | 3 submissions filed |
| Thu Jul 30 | 4 h | T-34: fork `modelcontextprotocol/ext-apps`; T-35: draft canonical web3-payment example (`examples/x402-payment/`) using `@mcp-ui/server` + neutral x402 (no hard n-payment dep) | PR draft ready |
| Fri Jul 31 | 4 h | T-36: open PR to `modelcontextprotocol/ext-apps` with cover letter citing HyperMove production reference; T-37: draft Substack #19 outline ("HyperMove is the widget-first paid MCP for web3") | PR open + Substack outline |
| Sat Aug 1 | 3 h | T-38: draft Vietnamese tutorial companion (Week-5 of 12-tutorial pipeline) titled "Xây dựng MCP thanh toán web3 với create-hypermove-mcp trong 5 phút"; T-39: soft-launch tweet thread tagging `@anthropic`, `@modelcontextprotocol`, `@mcp_use`, `@openai_devs`, `@cursor_ai`, `@vercel`, `@cloudflare_labs`, `@base` | Content ready |
| Sun Aug 2 | REST | — | — |
| Mon Aug 3 | SHIP GATE | See ship-gate criteria at top | 4-of-5 criteria pass |

### Post-sprint (Wed Aug 27): Substack #19 launch

- Post 3 500-word Substack #19 at 05:00 UTC — cross-links to (a) the store install URLs, (b) `create-hypermove-mcp` on npm, (c) the Anthropic ext-apps PR, (d) the Vietnamese tutorial.
- 8 outbound DMs to: Pedro at Manifest, Ido Salomon at mcp-ui, Anthropic MCP DevRel, Coinbase Base MCP team, Base ecosystem lead, Cloudflare Agents SDK team, Vercel AI SDK team, and Jesse Vincent (obra/superpowers) for Vietnamese-language DevRel cross-post.

---

## KPIs

### Day-30 (Wed Sep 2, T+30 post-ship-gate)

| KPI | Target | Fallback if <target |
|---|---|---|
| Stores accepted | ≥1 of 3 | Continue submission cycles; not a blocker |
| npm downloads/wk (`create-hypermove-mcp`) | ≥50 | Add tutorial content; DM 5 more Vietnamese/APAC dev friends |
| Third-party dApps with widget | ≥1 | Do a targeted grant of $250 USDC to first 3 external adopters |
| Paid calls/day via `/api/mcp` widget | ≥100 | Seed with 3 Pham-owned dApp integrations |
| Vietnamese Substack conversions to try template | ≥5 | Extend Vietnamese ad-buy $500 |
| Substack #19 views (Wed Aug 27 publish) | ≥1 500 | Cross-post to r/mcp + Anthropic Discord |

### Day-90 (Sun Nov 1, T+90)

| KPI | Target |
|---|---|
| Stores accepted | ≥3 of 3 |
| npm downloads/wk | ≥500 cumulative |
| Third-party dApps with widget | ≥5 |
| Paid calls/day sustained | ≥1 000 |
| Enterprise pilot conversation started | ≥1 ($2K-$10K MRR range) |
| Anthropic Skills Catalog featured OR Cursor trending web3 tile | ≥1 |
| Vietnamese tutorials published (Weeks 5-8) | ≥4 |

---

## Weighted Q3-Q4 pipeline impact

**+$28K cash floor / +$85K with pilots** (aggregate):

| Source | Amount | Probability | Weighted EV |
|---|---|---|---|
| Anthropic MCP partner grant (in-kind co-marketing after A4 upstream PR merges) | $5K | 60% | $3K |
| Coinbase Base MCP cross-list / co-marketing after A3 | $8K | 40% | $3.2K |
| Vietnamese SMB pilot via APAC DAO Tour 2.0 (with widget as demo) | $25K | 30% | $7.5K |
| Substack #19 sponsored (Frax / Base / GOAT co-mkt) | $5K | 50% | $2.5K |
| Enterprise dApp pilot ($2-10K MRR × 12 mo × 15% probability) | $72K annualized | 15% | ~$12K |
| **Total weighted EV** | | | **~$28K cash + $85K with pilots** |

**Combined with unified workspace pipeline (post-Jul 5 Sun 3-chain sweep + Jul 4 confidential tokens + Jul 3 GTM):** ~$1.20M floor / ~$2.73M with-pilots Q3-Q4 2026.

---

## Rollback contract (byte-identical)

Every change ships behind one of two rollback surfaces:

1. **Environment variable `HYPERMOVE_MCP_MODE`** (default `production`, fallback `mock`):
   - `production` → route delegates to `src/lib/mcp/server.ts` (real `createPaidMcpServer`).
   - `mock` → route serves the original 90-line hand-rolled JSON-RPC (kept in `src/app/api/mcp/route.mock.ts` for rollback only, never edited after ship).

2. **Widget resource loader feature flag** in `.well-known/webmcp.json`:
   - `ui.resources` array conditionally omitted if `HYPERMOVE_WIDGETS_ENABLED=false` (env var).
   - Older MCP clients that don't support MCP Apps still get correct JSON responses.

Rollback = `vercel env add HYPERMOVE_MCP_MODE mock && vercel --prod`. Takes <30 s. Old mock behavior byte-identical to Jul 6 baseline.

---

## Cross-product synergies

- **n-payment v0.29.1** (already shipped) → HyperMove imports `createPaidMcpServer` directly. Zero new n-payment code.
- **OpenX PRD-U OAP registration** (Aug 4-29 sprint) → HyperMove submits `.well-known/openx-agent.json` alongside `webmcp.json` as reference implementation of PRD-U6 broadcast API.
- **create-hypermove-mcp (A2)** → seed catalog for OpenX marketplace agent registration. First 5 template-scaffolded MCPs auto-list on OpenX.
- **Substack #19** → cross-link to Vietnamese tutorial Week 5, which is also XRPL Substack #17 continuation.
- **Jul 3 GTM plan** → Substack #24 flagship "OpenX is a protocol" (Wed Aug 27) publishes same day as HyperMove Substack #19; combined narrative day.
- **Sakana Fugu integration (PRD-S2)** (Jul 14-20) → widget can display Fugu-orchestrated multi-agent workflow status in real-time via `send-follow-up-message` primitive.

---

## What this session deliberately does NOT do

- ❌ Ship a hosted MCP cloud (D3 rejected — Manifest YC S25 owns it).
- ❌ Ship the `hypermove.dev/registry` public catalog (D6 deferred to Sprint 3 of the Jun 24 PRD package).
- ❌ Compete with Coinbase Base MCP head-on (position as complement, chain-agnostic layer).
- ❌ Fork `mcp-use` — use it as SDK dep instead.
- ❌ Head-on Vietnamese Manifest competitor — no market at that scale yet.

The sprint focus is: **fix our own mock MCP, ship a widget UI, get in 3 stores, seed 3rd-party template installs, upstream one PR.** That's 4 anchors in 22 days. Everything else defers.
