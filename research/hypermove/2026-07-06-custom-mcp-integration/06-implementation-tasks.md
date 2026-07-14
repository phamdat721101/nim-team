# 06 — Implementation tasks (T-01 → T-42)

Bite-sized, verifiable, file-scoped tasks. Each task has (a) target file, (b) acceptance criterion, (c) rollback path, (d) estimated effort. Ordered by dependency, mapped 1:1 to the Gantt in [`05-locked-play-and-sprint.md`](./05-locked-play-and-sprint.md).

**Conventions:**
- `hm/` = `/Users/phamdat/hypermove/hypermove-app/`
- `np/` = `/Users/phamdat/payment/n-payment/` (already published npm, we only consume)
- `chm/` = `/Users/phamdat/hypermove/create-hypermove-mcp/` (NEW monorepo package, sibling of hypermove-app)
- Effort in hours: assumes Pham solo; parallel task branches noted.

---

## Anchor A1 — MCP Apps + widget upgrade (T-01 → T-17)

### T-01 · Install n-payment as dependency
- **File:** `hm/package.json`
- **Change:** add `"n-payment": "^0.29.1"` to `dependencies`. Run `pnpm install`.
- **Accept:** `pnpm list n-payment` shows 0.29.1 resolved.
- **Rollback:** `git checkout package.json && pnpm install`.
- **Effort:** 0.25 h.

### T-02 · Draft new MCP server wrapper
- **File:** `hm/src/lib/mcp/server.ts` (NEW)
- **Change:** import `createPaidMcpServer`, `paidTool` from `n-payment/agent`. Define 3 tools (`payment.x402`, `reputation.read`, `hypermove.pay_endpoint`) as `paidTool()` invocations. Export `mcpServer` singleton.
- **Accept:** `import { mcpServer } from '@/lib/mcp/server'` compiles; `mcpServer.handle(request)` returns `Response`.
- **Rollback:** delete file.
- **Effort:** 2 h.

### T-03 · Rewrite `/api/mcp/route.ts` to delegate to server wrapper
- **File:** `hm/src/app/api/mcp/route.ts`
- **Change:** save old file to `route.mock.ts` (rollback only). Replace with:
  ```typescript
  import { mcpServer } from '@/lib/mcp/server';
  export const runtime = 'nodejs';
  export const dynamic = 'force-dynamic';
  export async function POST(req: Request) {
    if (process.env.HYPERMOVE_MCP_MODE === 'mock') {
      const { mockHandler } = await import('./route.mock');
      return mockHandler(req);
    }
    return mcpServer.handle(req);
  }
  export async function GET() { /* keep old catalog GET */ }
  ```
- **Accept:** `curl -X POST http://localhost:3000/api/mcp -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"test","version":"0.0"}}}'` returns `{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-11-25", ...}}`.
- **Rollback:** `HYPERMOVE_MCP_MODE=mock` env var → old handler serves.
- **Effort:** 1.5 h.

### T-04 · Wire real `payment.x402` handler
- **File:** `hm/src/lib/mcp/server.ts`
- **Change:** in the `payment.x402` paidTool, handler makes an authenticated fetch to `hm/src/app/api/paid-endpoint/route.ts` passing the caller's `paymentTx` header through. Returns `{ status, body, receipt }`.
- **Accept:** `curl -X POST /api/mcp -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"payment.x402","arguments":{"target":"/api/paid-endpoint"}}}'` with no x-payment header returns JSON-RPC error `-32402` + `data.paymentRequired` (base64 x402 envelope).
- **Rollback:** `HYPERMOVE_MCP_MODE=mock`.
- **Effort:** 1.5 h.

### T-05 · Wire real `reputation.read` handler
- **File:** `hm/src/lib/mcp/server.ts`
- **Change:** handler reads from `hm/src/lib/db.ts` (Supabase Postgres) for cached ERC-8004 attestations. If not cached, calls Base RPC via viem to read the reputation contract. Falls back to n-payment `ReputationRouter` primitive.
- **Accept:** `tools/call { name: 'reputation.read', arguments: { agent: '0xabc...' } }` returns `{ score, attestations, source }` from real DB or on-chain fetch (not mock).
- **Rollback:** feature flag `HYPERMOVE_REPUTATION_MODE=mock` inside handler.
- **Effort:** 2 h.

### T-06 · Add new tool `hypermove.pay_endpoint`
- **File:** `hm/src/lib/mcp/server.ts`
- **Change:** new `paidTool({ name: 'hypermove.pay_endpoint', inputSchema: { target: 'string', chain?: 'string', tokens?: 'string[]' }, price: 5000, handler: ... })`. Handler routes through n-payment's `PayRouter` to detect chain + settle on the right rail.
- **Accept:** `tools/call { name: 'hypermove.pay_endpoint', arguments: { target: 'https://external.com/api' } }` walks the full x402 discovery → sign → settle flow via n-payment.
- **Rollback:** remove tool from `tools[]` array.
- **Effort:** 3 h.

### T-07 · Update `.well-known/webmcp.json` for 3 tools + MCP Apps `ui.resources`
- **File:** `hm/public/.well-known/webmcp.json`
- **Change:** bump `version` to `0.4`. Update `tools[]` to reflect 3 tools with `monetize` blocks. Add `resources: [{ uri: 'ui://payment-widget', mimeType: 'text/html' }, { uri: 'ui://reputation-widget' }, { uri: 'ui://pay-endpoint-widget' }]` for MCP Apps.
- **Accept:** GET `/.well-known/webmcp.json` returns valid JSON with 3 tools + 3 ui resources.
- **Rollback:** git revert.
- **Effort:** 0.5 h.

### T-08 · Bootstrap widget scaffold with `@mcp-ui/server`
- **File:** `hm/src/widgets/` (NEW dir), `hm/package.json`
- **Change:** `pnpm add @mcp-ui/server @mcp-ui/client mcp-ui-react`. Create `hm/src/widgets/index.ts` barrel export.
- **Accept:** `import { paymentWidget } from '@/widgets'` compiles.
- **Rollback:** `pnpm remove @mcp-ui/*` + `rm -rf src/widgets/`.
- **Effort:** 0.5 h.

### T-09 · Build `payment-widget.tsx`
- **File:** `hm/src/widgets/payment-widget.tsx` (NEW)
- **Change:** React component (server-compiled to HTML+CSS by @mcp-ui). Props: `{ txHash, chain, amountUsdc, payTo, receipt }`. Renders payment progress (pending → signed → settled → confirmed) with a chain badge and an external "View on explorer" link.
- **Accept:** widget renders in Anthropic MCP Inspector locally.
- **Rollback:** remove from `resources` array in webmcp.json.
- **Effort:** 3 h.

### T-10 · Hook `payment-widget` to `payment.x402` tool return
- **File:** `hm/src/lib/mcp/server.ts`
- **Change:** in `payment.x402` handler, return `{ widget: paymentWidget({...}), structuredContent: { txHash }, redactedText: 'Payment confirmed, details in widget above' }`.
- **Accept:** `tools/call` result includes MCP Apps `ui.resources.contents[]` with `ui://payment-widget` populated HTML.
- **Rollback:** remove widget field from return; keep only `structuredContent`.
- **Effort:** 1 h.

### T-11 · Build `reputation-widget.tsx`
- **File:** `hm/src/widgets/reputation-widget.tsx` (NEW)
- **Change:** shows agent address, reputation score (0.00–1.00), attestation count breakdown by attester. Includes a "Contest reputation" button that fires `send-follow-up-message` with `contest reputation for agent 0xabc...`.
- **Accept:** widget renders + button emits follow-up message in Claude Desktop test.
- **Rollback:** git revert.
- **Effort:** 2 h.

### T-12 · Build `pay-endpoint-widget.tsx`
- **File:** `hm/src/widgets/pay-endpoint-widget.tsx` (NEW)
- **Change:** widget for `hypermove.pay_endpoint` — shows payment preview (chain, price, receiver, protocol), "Pay $X USDC" button; after payment, shows response body + tx receipt. Uses **structured output separation** — full request body is displayed in widget only; model gets `redactedText: 'Payment settled, response shown to user in widget above'`.
- **Accept:** widget renders end-to-end payment flow visibly in Claude/ChatGPT.
- **Rollback:** git revert.
- **Effort:** 4 h.

### T-13 · Local test against Anthropic MCP Inspector
- **File:** N/A (test)
- **Change:** `npx @modelcontextprotocol/inspector http://localhost:3000/api/mcp`. Verify `tools/list` shows 3 tools + `ui.resources`. Verify `tools/call` for each returns correctly.
- **Accept:** all 3 tools visible + widget resources visible in Inspector UI.
- **Rollback:** N/A.
- **Effort:** 1 h.

### T-14 · Fix `initialize` handshake + protocol version pinning
- **File:** `hm/src/lib/mcp/server.ts`
- **Change:** ensure `MCP_PROTOCOL_VERSION = '2025-11-25'` is returned in `initialize` response. Ensure `capabilities.tools.listChanged = false` and `capabilities.resources.listChanged = false` and `capabilities.experimental.mcpApps = true`.
- **Accept:** Anthropic Inspector logs no protocol warnings.
- **Rollback:** revert to `mcp-server.ts` from `n-payment` default.
- **Effort:** 1 h.

### T-15 · Verify in Claude Desktop
- **File:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Change:** add `{ "mcpServers": { "hypermove": { "url": "https://hypermove.dev/api/mcp" } } }`.
- **Accept:** Claude Desktop UI shows HyperMove connected + tools listed; test tool call renders widget inline.
- **Rollback:** remove entry from config.
- **Effort:** 1 h.

### T-16 · Verify in Cursor (agent mode)
- **File:** Cursor Settings → MCP Servers
- **Change:** add HyperMove MCP URL.
- **Accept:** Cursor agent invokes `hypermove.pay_endpoint` successfully with widget render.
- **Rollback:** remove from Cursor settings.
- **Effort:** 1 h.

### T-17 · Verify in ChatGPT (Business developer mode)
- **File:** ChatGPT Workspace Settings → Permissions & Roles → Custom MCP connectors
- **Change:** enable developer mode + add HyperMove MCP URL.
- **Accept:** ChatGPT invokes widget correctly.
- **Rollback:** disable developer mode entry.
- **Effort:** 1 h.

**A1 subtotal: 26 hours over Days Mon Jul 13 – Tue Jul 22.**

---

## Anchor A2 — `create-hypermove-mcp` NPX template (T-18 → T-25)

### T-18 · Init monorepo package
- **File:** `chm/package.json` (NEW), `chm/tsconfig.json`
- **Change:** `mkdir /Users/phamdat/hypermove/create-hypermove-mcp && cd it && pnpm init`. Set `name: 'create-hypermove-mcp'`, `bin: { 'create-hypermove-mcp': './dist/bin.js' }`, `type: 'module'`.
- **Accept:** `npx create-hypermove-mcp --help` (after build) shows CLI help.
- **Rollback:** `rm -rf chm/`.
- **Effort:** 1 h.

### T-19 · Build template scaffold + CLI
- **Files:** `chm/src/bin.ts` (NEW), `chm/src/templates/base/**`, `chm/src/templates/vercel/**`, `chm/src/templates/cloudflare-worker/**`, `chm/src/templates/docker/**`
- **Change:** `commander`-based CLI accepting `<project-name>`. Copies template dir into project. Templates include: `src/server.ts` (createPaidMcpServer skeleton), `src/tools/pay.ts`, `src/tools/reputation.ts`, `src/widgets/payment-widget.tsx`, `.well-known/webmcp.json`, `.well-known/agent.json`, `package.json`, `README.md`, `.env.example`.
- **Accept:** `npx create-hypermove-mcp demo` creates `demo/` with all files.
- **Rollback:** `rm -rf chm/`.
- **Effort:** 5 h.

### T-20 · Add Vercel + Cloudflare Workers + Dockerfile deploy configs
- **Files:** `chm/src/templates/base/vercel.json`, `chm/src/templates/cloudflare-worker/wrangler.toml`, `chm/src/templates/docker/Dockerfile`
- **Change:** each includes runtime config, env-var declarations, deploy button URL.
- **Accept:** `cd demo && vercel` deploys in <5 min from a fresh fork.
- **Rollback:** revert.
- **Effort:** 3 h.

### T-21 · CLI flags `--chain=`, `--tokens=`, `--tools=`
- **File:** `chm/src/bin.ts`
- **Change:** parse flags; templates use handlebars-style `{{chain}}` / `{{payTo}}` / `{{tools}}` placeholders substituted at scaffold time.
- **Accept:** `npx create-hypermove-mcp demo --chain=xrpl-mainnet --tokens=RLUSD --tools=pay` produces a project configured for XRPL RLUSD.
- **Rollback:** default to base-sepolia if flags omitted.
- **Effort:** 3 h.

### T-22 · Fresh-VM Vercel deploy smoke test
- **File:** N/A (test — GitHub Actions workflow)
- **Change:** `chm/.github/workflows/smoke.yml` runs `npx create-hypermove-mcp test && cd test && npm install && vercel deploy --token=$VERCEL_TOKEN --scope=$VERCEL_SCOPE --confirm` on fresh Ubuntu VM in CI.
- **Accept:** CI green.
- **Rollback:** disable workflow if breaks.
- **Effort:** 2 h.

### T-23 · README includes "Add to Claude / ChatGPT / Cursor" buttons
- **File:** `chm/src/templates/base/README.md`
- **Change:** post-deploy, README instructs how to add the deployed MCP URL to each host with markdown badges linking to install-URL formats:
  - Claude: `claude://mcp/add?url=<deployed-url>`
  - ChatGPT: `https://chatgpt.com/apps/add?mcp=<deployed-url>`
  - Cursor: `cursor://mcp/add?url=<deployed-url>`
- **Accept:** README renders on GitHub with buttons visible.
- **Rollback:** revert.
- **Effort:** 1 h.

### T-24 · Publish `create-hypermove-mcp@0.1.0` to npm
- **File:** N/A (CI)
- **Change:** `pnpm build && npm publish --access public`.
- **Accept:** `npm info create-hypermove-mcp` shows 0.1.0.
- **Rollback:** `npm deprecate create-hypermove-mcp@0.1.0 "rolled back"`.
- **Effort:** 0.5 h.

### T-25 · Pin `hypermove-app` to use `n-payment@0.29.1` exactly
- **File:** `hm/package.json`
- **Change:** change `"n-payment": "^0.29.1"` → `"n-payment": "0.29.1"` (exact pin) after full local test.
- **Accept:** `pnpm install` produces lockfile with `n-payment@0.29.1` exact.
- **Rollback:** revert to caret.
- **Effort:** 0.25 h.

**A2 subtotal: 15.75 hours over Days Thu Jul 23 – Sat Jul 25.**

---

## Anchor A3 — Store submissions (T-26 → T-33)

### T-26 · Draft privacy policy + terms of service
- **Files:** `hm/src/app/privacy/page.tsx` (NEW), `hm/src/app/terms/page.tsx` (NEW)
- **Change:** boilerplate GDPR + CCPA + web3-payment-specific privacy policy. Include: data collection scope, retention, third-party sharing, wallet-address handling, tx-log retention (90 days). Terms: user warranties, no-refunds for confirmed on-chain payments, dispute-resolution jurisdiction.
- **Accept:** published at `hypermove.dev/privacy` + `hypermove.dev/terms`.
- **Rollback:** revert; store submissions may fail without these.
- **Effort:** 3 h.

### T-27 · Shoot 5 screenshots per store (706 × 400-860 px)
- **File:** `hm/store-assets/{claude,chatgpt,cursor}/*.png`
- **Change:** capture widget rendering in each host — inline payment success, fullscreen mode, reputation display, pay_endpoint preview, and one showing multi-chain choice.
- **Accept:** 15 PNGs total (5 × 3 hosts) at correct dimensions.
- **Rollback:** N/A (assets only).
- **Effort:** 3 h.

### T-28 · Draft 5 positive + 3 negative test cases per store
- **File:** `hm/store-assets/test-cases.md`
- **Change:** 24 test cases total (8 × 3 stores). Positive cases: pay a paid endpoint, read reputation, fail-safe on rejected payment, multi-chain switch, retry after 402. Negative: invalid target URL, malformed chain, unauthorized reputation lookup.
- **Accept:** all 24 documented.
- **Rollback:** N/A.
- **Effort:** 3 h.

### T-29 · Run Manifester.com pre-check
- **File:** N/A (external service)
- **Change:** submit `https://hypermove.dev/api/mcp` to Manifester compliance scan. Fix surfaced issues.
- **Accept:** Manifester dashboard shows green on all 3 stores.
- **Rollback:** N/A.
- **Effort:** 1.5 h.

### T-30 · Run Alpic.ai submission helper as cross-check
- **File:** N/A (external service)
- **Change:** submit MCP URL to Alpic. Compare with Manifester findings.
- **Accept:** Alpic report green.
- **Rollback:** N/A.
- **Effort:** 1 h.

### T-31 · Submit to Claude Connectors Directory (in-app)
- **File:** N/A (in-Claude submission form)
- **Change:** in Claude → Settings → Developer → Submit Connector → fill form with MCP URL + screenshots + privacy + terms.
- **Accept:** submission confirmation email received.
- **Rollback:** N/A (can withdraw submission).
- **Effort:** 1 h.

### T-32 · Submit to ChatGPT Apps Directory
- **File:** N/A (developers.openai.com portal)
- **Change:** fill submission form. Requires OpenAI developer account with verified email.
- **Accept:** submission confirmation.
- **Rollback:** N/A.
- **Effort:** 1 h.

### T-33 · Submit to Cursor MCP Directory
- **File:** N/A (Cursor portal or GitHub PR)
- **Change:** submit via Cursor's docs.cursor.com portal, or open a PR to `getcursor/cursor` if that's the accepted path.
- **Accept:** submission or PR acknowledged.
- **Rollback:** N/A.
- **Effort:** 1 h.

**A3 subtotal: 14.5 hours over Days Mon Jul 27 – Wed Jul 29.**

---

## Anchor A4 — Canonical web3 PR to Anthropic ext-apps (T-34 → T-37)

### T-34 · Fork `modelcontextprotocol/ext-apps`
- **File:** `github.com/phamdat721701/ext-apps` fork
- **Change:** fork repo. Clone locally.
- **Accept:** local clone exists.
- **Rollback:** delete fork.
- **Effort:** 0.25 h.

### T-35 · Draft canonical `examples/x402-payment/` example
- **Files:** `examples/x402-payment/README.md`, `examples/x402-payment/src/server.ts`, `examples/x402-payment/src/widgets/payment-widget.tsx`, `examples/x402-payment/package.json`
- **Change:** minimal canonical example using `@mcp-ui/server` + neutral x402 code (no explicit n-payment dep to keep the upstream PR portable). Reference HyperMove in README footer as "Production reference implementation."
- **Accept:** example builds + widget renders in local `@modelcontextprotocol/inspector`.
- **Rollback:** delete branch.
- **Effort:** 3 h.

### T-36 · Open PR with cover letter
- **File:** `github.com/modelcontextprotocol/ext-apps/pull/<N>`
- **Change:** open PR titled "Add x402-payment canonical example" with cover letter (a) describing MCP Apps + x402 composition, (b) citing 165M x402 transactions to April 2026, (c) linking HyperMove as production reference, (d) offering to maintain long-term.
- **Accept:** PR open with CI green.
- **Rollback:** close PR.
- **Effort:** 1 h.

### T-37 · Draft Substack #19 outline
- **File:** `bd-team/research/hypermove/2026-07-06-custom-mcp-integration/08-substack-19-outline.md` (optional)
- **Change:** 4-section outline: (1) why widget-first paid MCPs matter, (2) create-hypermove-mcp in 5 minutes, (3) submit-to-3-stores in 1 day, (4) roadmap. ~3 500 words target.
- **Accept:** outline reviewed by Pham.
- **Rollback:** N/A.
- **Effort:** 1.5 h.

**A4 subtotal: 5.75 hours over Days Thu Jul 30 – Fri Jul 31.**

---

## Ship gate + post-sprint (T-38 → T-42)

### T-38 · Draft Vietnamese tutorial Week-5
- **File:** `bd-team/research/hypermove/2026-07-06-custom-mcp-integration/09-vietnamese-tutorial-week-5.md`
- **Change:** ~2 000-word Vietnamese-language walkthrough of `create-hypermove-mcp` deploy.
- **Effort:** 2 h.

### T-39 · Soft-launch Twitter thread
- **File:** `bd-team/... twitter-draft.md`
- **Change:** 8-tweet thread tagging @anthropic + @modelcontextprotocol + @mcp_use + @openai_devs + @cursor_ai + @vercel + @cloudflare_labs + @base.
- **Effort:** 1 h.

### T-40 · Ship gate verification
- **File:** N/A (checklist)
- **Change:** run all 5 ship-gate criteria (see [`05-locked-play-and-sprint.md`](./05-locked-play-and-sprint.md)).
- **Effort:** 1 h.

### T-41 · Post-ship monitor 24h (Aug 3 – Aug 4)
- **File:** N/A
- **Change:** watch Vercel logs, Sentry (if wired), Substack drafts. Fix any post-ship regressions.
- **Effort:** 1 h.

### T-42 · Substack #19 publish + 8 outbound DMs
- **Date:** Wed Aug 27 (post-sprint)
- **Effort:** 3 h.

**Ship + post-sprint subtotal: 8 hours.**

---

## Total effort estimate

| Anchor | Hours | Days |
|---|---|---|
| A1 (T-01 → T-17) | 26.0 | 7 |
| A2 (T-18 → T-25) | 15.75 | 4 |
| A3 (T-26 → T-33) | 14.5 | 3 |
| A4 (T-34 → T-37) | 5.75 | 2 |
| Ship gate (T-38 → T-42) | 8.0 | 3 |
| **Total** | **~70 h** | **19 working days** |

At 3.5 h/day average across 19 days = **fits inside Pham's 60h/week cap** with Sakana PRD-S2 + PRD-U + XRPL/Flare/Stellar daily briefings running in parallel.

**Buffer:** Sun Jul 19 + Sun Jul 26 + Sun Aug 2 fully off. Two mid-week half-days available if surprises surface.
