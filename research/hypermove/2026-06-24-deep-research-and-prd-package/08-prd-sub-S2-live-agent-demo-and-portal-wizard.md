# 08 — Sub-PRD S2: Live Agent Demo + Portal Wizard (Jul 8-14)

> **For agentic workers:** REQUIRED SUB-SKILL: writing-plans. Each task is 2-5 minutes. Commit between tasks.

**Goal:** Ship the killer differentiator — `<LiveAgentDemo>` cinematic on the homepage where a real AI agent (Anthropic Claude Haiku) reads `hypermove.dev/.well-known/webmcp.json`, hits a $0.01 `payment.x402` paywall, signs with the Privy embedded wallet, retries, and renders a 200 OK + revenue counter tick in <8 seconds — entirely in-page, no Kinetic dependency. Plus ship the 4-step `/portal` wizard end-to-end (paste URL → scan → review primitives → ship Mode A 4-file ZIP).

**Architecture:** New `<LiveAgentDemo>` React component drives the homepage cinematic via an Anthropic Claude Haiku call with rolling 24h cache. The wizard reuses the existing WebMCP `apps/portal/src/app/page.tsx` 4-step flow + its `/api/v1/scan` + `/api/v1/generate` endpoints — proxied through the hypermove-site app rather than re-implemented. Wire `n-payment` Aave V3 GHO treasury adapter for idle USDC yield.

**Tech Stack:** Next.js 14 server actions (for the live-agent gateway) · Anthropic SDK + `@anthropic-ai/sdk` · Privy embedded wallet · `n-payment` client + middleware · server-sent events (SSE) for the agent panel streaming.

**Pham hours:** ~22h over 7 days = 3.1h/day.

---

## Files in S2

- Create: `apps/hypermove-site/src/components/LiveAgentDemo.tsx` (~150 LOC)
- Create: `apps/hypermove-site/src/components/CodeExamplePicker.tsx` (~80 LOC)
- Create: `apps/hypermove-site/src/components/WatchAgentPayDemo.tsx` (~120 LOC — animated SVG fallback for `prefers-reduced-motion`)
- Create: `apps/hypermove-site/src/components/AgentChatPanel.tsx` (~100 LOC — right-rail persistent panel)
- Create: `apps/hypermove-site/src/components/PaymentReceiptToast.tsx` (~40 LOC)
- Create: `apps/hypermove-site/src/app/api/agent/route.ts` (~80 LOC — Anthropic gateway with cache + budget cap)
- Create: `apps/hypermove-site/src/app/api/paid-endpoint/route.ts` (~60 LOC — the actual paid demo endpoint)
- Create: `apps/hypermove-site/src/app/api/mcp/route.ts` (~50 LOC — JSON-RPC 2.0 for the page's own MCP surface)
- Create: `apps/hypermove-site/src/app/portal/page.tsx` (~250 LOC — the 4-step wizard)
- Create: `apps/hypermove-site/src/components/portal/{UrlPasteStep,ScanProgressBar,PrimitiveDetectionList,ChainPicker,MonetizationConfig,ShipDeployToggle}.tsx` (~80 LOC each, 6 components)
- Create: `apps/hypermove-site/src/lib/anthropic-cache.ts` (~40 LOC — rolling 24h LRU)
- Create: `apps/hypermove-site/.env.example` (Anthropic key, Privy app ID, payment receiver address)
- Modify: `apps/hypermove-site/src/app/page.tsx` (wire LiveAgentDemo into hero)
- Modify: `apps/hypermove-site/public/.well-known/webmcp.json` (add 2 real tools: `payment.x402` + `reputation.read`)

---

## Task list (28 bite-sized tasks)

### Task 14: Anthropic Haiku gateway with budget cap

- [ ] **Step 14.1: Test the gateway respects daily budget cap**

```typescript
// apps/hypermove-site/tests/api/agent.test.ts
it('returns 429 once daily budget is exceeded', async () => {
  process.env.AGENT_DAILY_BUDGET_USD = '0.01';
  // 100 calls of $0.001 each
  for (let i = 0; i < 100; i++) await POST(reqBuilder({ prompt: 'hi' }));
  const overBudget = await POST(reqBuilder({ prompt: 'hi' }));
  expect(overBudget.status).toBe(429);
});
```

- [ ] **Step 14.2: Implement** `src/app/api/agent/route.ts` — Anthropic SDK call + rolling 24h LRU cache keyed on `sha256(prompt + manifest)` + Postgres-persisted daily budget counter + 429 on exhaust.

- [ ] **Step 14.3: Run test → PASS.**

- [ ] **Step 14.4: Commit** — `feat(hypermove-site): /api/agent gateway + budget cap + 24h cache`.

### Task 15: `/api/paid-endpoint` and `/api/mcp` (the page's own paid surfaces)

- [ ] **Step 15.1: Test paid-endpoint returns 402 without payment**

```typescript
it('returns 402 + WWW-Authenticate: x402-USDC when X-Payment header missing', async () => {
  const res = await fetch('/api/paid-endpoint');
  expect(res.status).toBe(402);
  expect(res.headers.get('www-authenticate')).toBe('x402-USDC');
});
```

- [ ] **Step 15.2: Implement** `/api/paid-endpoint/route.ts` using `n-payment/middleware` `createPaywall` — settles on base (or goat) at $0.01 per call.

- [ ] **Step 15.3: Test** paid-endpoint returns 200 with valid `X-Payment` header (mock via test helper).

- [ ] **Step 15.4: Implement** `/api/mcp/route.ts` — JSON-RPC 2.0 stub exposing `payment.x402` + `reputation.read` tools.

- [ ] **Step 15.5: Update `.well-known/webmcp.json`** to advertise these 2 tools.

- [ ] **Step 15.6: Commit** — `feat(hypermove-site): live paid-endpoint + .well-known mcp tools`.

### Task 16: `<LiveAgentDemo>` component (the cinematic)

- [ ] **Step 16.1: Test reduced-motion path renders static SVG fallback**

```typescript
it('renders static SVG when prefers-reduced-motion is set', () => {
  Object.defineProperty(window, 'matchMedia', { value: () => ({ matches: true }) });
  render(<LiveAgentDemo />);
  expect(screen.queryByText(/Replay/)).toBeNull();
  expect(screen.getByRole('img', { name: /agent paying the page/i })).toBeInTheDocument();
});
```

- [ ] **Step 16.2: Test full-motion path streams agent state updates via SSE**

```typescript
it('streams 9 frames of agent state in <8s', async () => {
  const frames: string[] = [];
  render(<LiveAgentDemo onFrame={(f) => frames.push(f)} />);
  await waitFor(() => frames.length === 9, { timeout: 8000 });
  expect(frames).toEqual([
    'GET manifest', 'manifest received', 'calling payment.x402',
    '402 received', 'signing', 'tx submitted',
    '200 OK', 'revenue ticked', 'done'
  ]);
});
```

- [ ] **Step 16.3: Implement** `src/components/LiveAgentDemo.tsx`:
  - Top-level component with 2 modes (reduced-motion → SVG; full-motion → React state machine)
  - Calls `/api/agent` on mount with cached manifest fetch
  - Drives 9-frame state machine over ~8 seconds
  - Updates a live revenue counter (Postgres-backed read every 5s) with optimistic +$0.01 increment when the demo completes
  - Renders `<PaymentReceiptToast>` with the tx hash + chain badge

- [ ] **Step 16.4: Verify** in browser — visit `localhost:3003`, watch the 8s flow, check the revenue counter increments.

- [ ] **Step 16.5: Commit** — `feat(hypermove-site): LiveAgentDemo cinematic component + SSE stream`.

### Task 17: `<AgentChatPanel>` (right-rail persistent panel)

- [ ] **Step 17.1: Test panel renders the "Try with my agent" CTA**

- [ ] **Step 17.2: Implement** `src/components/AgentChatPanel.tsx`:
  - 320px-wide right rail
  - Toggle button "🤖 Live agent" (auto-opens after 5s on homepage)
  - Pre-baked prompts ("Send 0.001 USDC to vitalik.eth on base", etc.)
  - Slot for visitor to paste their own Anthropic / OpenAI API key (stored localStorage-only)
  - When key is provided, switches from the cached server-side agent to the visitor's own runtime

- [ ] **Step 17.3: Commit** — `feat(hypermove-site): AgentChatPanel right rail + bring-your-own-key mode`.

### Task 18: `<CodeExamplePicker>` (3-tab integration picker)

- [ ] **Step 18.1: Test tabs switch state**

- [ ] **Step 18.2: Implement** `src/components/CodeExamplePicker.tsx` with 3 tabs (declarative HTML / imperative JS / Mode B `<script>`) and 3 copy-paste code snippets matching `02-hypermove-solution-deep-dive.md` §7.

- [ ] **Step 18.3: Commit** — `feat(hypermove-site): CodeExamplePicker 3-tab integration picker`.

### Task 19: Wire hero with LiveAgentDemo + AgentChatPanel + CodeExamplePicker

- [ ] **Step 19.1: Modify** `src/app/page.tsx` to compose `<Hero>` + `<LiveAgentDemo>` + `<CodeExamplePicker>` + `<AgentChatPanel>`.

- [ ] **Step 19.2: Verify** end-to-end — `./run.sh start` → visit `/` → see cinematic + code picker + agent panel all wired.

- [ ] **Step 19.3: Commit** — `feat(hypermove-site): wire hero with all 3 dynamic components`.

### Task 20: `/portal` step 1 (paste URL → call scanner)

- [ ] **Step 20.1: Test the URL paste step calls `/api/v1/scan` on submit**

- [ ] **Step 20.2: Implement** `src/app/portal/page.tsx` + `src/components/portal/UrlPasteStep.tsx` — single input + checkbox for "Crawl all pages (v0.3, +30s)" + checkbox for "Use LLM to extract generic tools".

- [ ] **Step 20.3: Proxy** the scan request via Next.js server action to the existing WebMCP `apps/api` `/api/v1/scan` endpoint (no re-implementation; reuse).

- [ ] **Step 20.4: Implement** `src/components/portal/ScanProgressBar.tsx` — animated bar that resolves in <1s for scan, <30s for crawl.

- [ ] **Step 20.5: Commit** — `feat(hypermove-site): /portal step 1 paste URL + scanner proxy`.

### Task 21: `/portal` step 2 (review detected primitives)

- [ ] **Step 21.1: Test PrimitiveDetectionList renders a row per detected primitive**

- [ ] **Step 21.2: Implement** `src/components/portal/PrimitiveDetectionList.tsx` — table of 15 detected primitives (one row each) with edit affordance + add-custom button.

- [ ] **Step 21.3: Commit** — `feat(hypermove-site): /portal step 2 primitive detection list`.

### Task 22: `/portal` step 3 (monetization config)

- [ ] **Step 22.1: Test ChainPicker + MonetizationConfig**

- [ ] **Step 22.2: Implement** `src/components/portal/{ChainPicker,MonetizationConfig}.tsx` — 27-chain dropdown + payTo address input + default $0.01 USDC/call + per-tool override list.

- [ ] **Step 22.3: Commit** — `feat(hypermove-site): /portal step 3 monetization config`.

### Task 23: `/portal` step 4 (Mode A 4-file ZIP download)

- [ ] **Step 23.1: Test ShipDeployToggle defaults to Mode B**

- [ ] **Step 23.2: Implement** `src/components/portal/ShipDeployToggle.tsx` — radio + "Download 4-file bundle" button. Calls existing WebMCP `apps/api` `/api/v1/mcps/:slug/download?mode=A`.

- [ ] **Step 23.3: Smoke-test** the full 4-step flow — paste `https://example.com` → scan → review → config → download ZIP. Verify the ZIP contains `server.ts` + `package.json` + `Dockerfile` + `README.md`.

- [ ] **Step 23.4: Commit** — `feat(hypermove-site): /portal step 4 Mode A 4-file ZIP download`.

### Task 24: Vietnamese tutorial #2 draft + publish

- [ ] **Step 24.1: Write** *"Làm cho dApp của bạn agent-callable trong 5 phút"* — ~1 500 words, screenshots from `/portal` wizard, target audience: sqrDAO + Superteam VN.

- [ ] **Step 24.2: Publish** to phamnim.substack.com + Notion mirror.

### Task 25: S2 ship-gate smoke

- [ ] **Step 25.1: Run** `pnpm --filter hypermove-site test` — all tests pass.

- [ ] **Step 25.2: Manual click-through** — homepage cinematic plays + agent panel opens + portal 4-step flow completes + ZIP downloads + file count = 4.

- [ ] **Step 25.3: Performance** — homepage TTI < 3s (target p95).

- [ ] **Step 25.4: Tag** `git tag s2-shipped` and push.

---

## Acceptance criteria (S2 ship-gate)

- ✓ `<LiveAgentDemo>` on `/` completes a 9-frame cinematic in <8s with revenue counter ticking.
- ✓ `<AgentChatPanel>` right-rail opens, takes a visitor API key, and routes prompts to the page's `/api/mcp`.
- ✓ `/api/paid-endpoint` returns 402 + `WWW-Authenticate: x402-USDC` without payment, 200 with valid payment header.
- ✓ `/portal` 4-step wizard completes end-to-end and downloads a valid 4-file ZIP.
- ✓ Vietnamese tutorial #2 published on Substack + Notion.
- ✓ All tests pass; Pham time logged ≤22h.

End of S2 sub-PRD.
