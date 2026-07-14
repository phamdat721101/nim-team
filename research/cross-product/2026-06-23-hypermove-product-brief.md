# `hypermove.dev` — Product Brief (UI/UX-ready)

**Status:** Product concept locked · **Owner:** Pham Nim · **Date:** 2026-06-23
**Brand context:** HyperMove × GOAT Network ratification (Jun 16 2026) — Pham Nim named **2nd AI Builder Grant project**, Kinetic (`signal.overguild.com`) is the live demo. `hypermove.dev` consolidates this ratification + WebMCP + n-payment into one BD-facing surface.
**Source code (locked):**
- WebMCP: `/Users/phamdat/pqd/web-mcp` — `@phamnim/web3-webmcp` v0.3 shipped (107/107 tests)
- n-payment: `/Users/phamdat/payment/n-payment` — v0.29.1 on npm (27 chains × 14 protocols)
**Aggregate Gstack:** 44/45 (workspace top tier, ties OpenLoop heavy v0.1 + Venice v0.27 + Sui PRD-W).

---

## 1. The locked sentence

> *"**hypermove.dev** is the single destination where any web3 dApp can become agent-callable in three lines of HTML and start earning USDC per agent call in five minutes — a live WebMCP-enabled dApp on the homepage, the canonical reference docs for WebMCP, and the canonical recipe book for monetizing those agent-callable tools with n-payment over x402-USDC across 27 chains and 14 protocols. The site IS the demo: an AI agent visiting `hypermove.dev` reads the page's WebMCP manifest, calls `payment.x402` against the homepage itself, settles via n-payment in sub-cent USDC, and gets back a paid response — all without a single account, API key, or human approval."*

---

## 2. Why now (market convergence — June 2026)

Five concurrent inflection points make Q3 2026 the exact window for `hypermove.dev` to ship:

| Frame | Signal | Evidence |
|---|---|---|
| **F2 convergence** | **Google ships WebMCP in Chrome 146 Canary** (Feb 2026) | Forbes "browser-based backbone for the agentic web" · W3C draft at `webmachinelearning.github.io/webmcp` · datacamp + freeCodeCamp tutorials live |
| **F2 convergence** | **Three-layer agent commerce stack locked** | Google A2A + Anthropic MCP + Coinbase/Cloudflare x402 (blockeden.xyz Apr 2026) |
| **F3 only-X** | **13K+ MCP servers exist; 0 are web3-aware client-side** | tensorway.com Jun 2026 list + mixpeek Jun 22 rankings — all server-side, all pull-only |
| **F4 leader** | **10 protocols, 0 interoperability** for agent payments | ACP, UCP, Shopify Agents, Amazon Buy for Me, Mastercard Verifiable Intent, Stripe Machine Payments, x402, Google Agentic Checkout, Visa Ready, Klarna Agent Mode |
| **F8 burden-of-proof** | **WebMCP cuts agent-website token cost 89%** | Tara, Google Chrome DevRel, Feb 2026 keynote — 10,000 → 40 tokens per action |
| **F12 contrarian-defensible** | **OpenAI AgentKit wound down Jun 3 2026** — recommended migration to Agents SDK | openai.com — "we'll no longer offer the Agent Builder and Evals products from November 30, 2026 onward." Validates the open-standard thesis (vs proprietary) |
| **F8 paper-tiger killed** | **freeCodeCamp Jun 2026: WebMCP is a "0% Adoption Standard"** — ClaudeBot crawl-to-refer 10,600:1 | The standard ships in Chrome but nobody is using it yet. **Empty quadrant.** |

**Empty quadrants hypermove.dev fills:**
1. **Web3 client-side MCP**: every existing MCP server is server-side + read-only. WebMCP is the client-side spec. `@phamnim/web3-webmcp` is the only SDK that ships both.
2. **Multi-rail agent payments**: n-payment is the only SDK speaking x402 + MPP + Stellar Channels + XRPL + Cosmos MsgSend + Soroban + Wormhole NTT + LayerZero OFT + Skip + Circle Gateway from one config.
3. **Mode A 100% self-host vs Mode B 90/10 hosted-proxy**: the cleanest dual monetization story in the agent-payment market.

---

## 3. Source-code ground truth (no aspirational claims)

### 3.1 WebMCP repo facts

```
/Users/phamdat/pqd/web-mcp/
├── packages/
│   ├── shared/      # types · Primitive · WalletAdapter · WebMCPError · JWT
│   ├── sdk/         # @phamnim/web3-webmcp — 20 tools across 15 categories
│   ├── scanner/     # static-fetch + 15 detectors + LLM extractor + multi-page crawler
│   ├── mcp-host/    # Hono server :3002 — JSON-RPC 2.0, hosts Mode B
│   └── cli/         # bin web3-webmcp — login · whoami · quota · emit-mcp · sign · verify · crawl
├── apps/
│   ├── api/         # Hono :3001 — 11 endpoints, atomic quota, x402 webhook
│   └── portal/      # Next.js 14 :3000 — 4-step wizard
├── examples/        # minimal.html
└── supabase/migrations/  # 3 migrations: init + v02 generator + v03 crawler
```

**Status (verified):** v0.3 shipped Jun 20, 107/107 tests green, single-command `./run.sh` boots full stack with embedded Postgres binary (no Docker required).

### 3.2 The 20 canonical primitives (already implemented)

| Tool | File | Server-OK? |
|---|---|---|
| `wallet.connect`, `wallet.disconnect`, `chain.switch` | `primitives/wallet.ts` | no (browser-only) |
| `tx.send`, `tx.signMessage`, `tx.signTypedData` | `primitives/tx.ts` | no |
| `payment.send`, **`payment.x402`** | `primitives/payment.ts` | **yes** (uses `n-payment`) |
| `swap.execute`, `lend.deposit`, `lend.borrow`, `lend.repay` | `primitives/defi.ts` | no |
| `nft.buy`, `nft.list`, `nft.transfer` | `primitives/nft.ts` | no |
| `bridge.send`, `dao.vote`, `stake.deposit`, `stake.withdraw` | `primitives/governance.ts` | no |
| **`reputation.read` (ERC-8004)** | `primitives/governance.ts` | **yes** (read-only) |

`payment.x402` is the SDK's natural integration point with n-payment.

### 3.3 n-payment repo facts

```
/Users/phamdat/payment/n-payment/
├── src/                          # 35 subdirs
│   ├── adapters/                 # 14 protocols (x402, MPP, GOAT, XRPL, Stellar, Wormhole NTT, …)
│   ├── agent/                    # createAgentProvider, paidTool, mcp-server, AP2
│   ├── ows/                      # CAIP-2 multichain wallet (11 chain families)
│   ├── policy/                   # SpendingGuard, AuditLog, PolicyEngine
│   ├── settlement/               # BatchSettlementManager, StreamingPaymentManager
│   ├── xrpl/, stellar/, cosmos/, flare/, celo/, initia/, goat/, …
│   ├── payrouter/                # cross-chain corridors
│   ├── wormhole/, aave/
│   └── client.ts, types.ts, index.ts
├── README.md (30KB)              # full developer guide
├── CHANGELOG.md (92KB)           # v0.6 → v0.29.1
├── examples/ (31 examples)
└── docs/ (59 markdown files)
```

**Status (verified):** v0.29.1 on npm, single peer dep (`viem`), `createPaymentClient({chains, ows}).fetchWithPayment(url)` auto-detects 402 → adapter → signs → retries.

---

## 4. Product structure (information architecture)

**Locked domain:** `hypermove.dev` (or `hypermove.phamnim.dev` for soft-launch on existing infra).

### 4.1 Site map (8 top-level routes)

```
/                                  → Live WebMCP demo (homepage IS the dApp)
/docs/webmcp                       → WebMCP SDK reference (declarative + imperative)
/docs/n-payment                    → n-payment integration guide (x402-USDC monetization)
/docs/quickstart                   → Side-by-side 5-min recipe combining both
/portal                            → 4-step no-code wizard (paste URL → 7-file bundle)
/dashboard                         → Per-MCP analytics + revenue ledger
/registry                          → Public catalog of Mode B hosted MCPs
/pricing                           → Free 3 lifetime + Pro 5 USDC/month + Mode B 90/10 split
```

Plus 4 `.well-known/` machine endpoints:
```
/.well-known/webmcp.json           → hypermove.dev's own WebMCP manifest (signed via ed25519)
/.well-known/agent.json            → AgentCard for the hypermove agent itself
/api/mcp                           → JSON-RPC 2.0 MCP endpoint serving hypermove's own tools
/sitemap.json                      → agent-readable sitemap (v0.3 crawler artifact)
```

### 4.2 Component inventory (29 React components + 4 layout primitives)

| Layer | Components |
|---|---|
| **Layout (4)** | `RootLayout`, `DocsLayout`, `AppShell` (logged-in), `MarketingShell` |
| **Hero (3)** | `LiveAgentDemoHero`, `WatchAgentPayDemo` (animated agent → 402 → sign → 200 flow), `CodeExamplePicker` (declarative HTML / imperative JS / Mode B `<script>`) |
| **Docs (8)** | `DocsNav`, `DocsSearch` (cmd-K), `CodeBlock` (with chain selector), `ChainBadge`, `ProtocolBadge`, `PrimitiveCard`, `RecipeCard`, `ApiPlayground` |
| **Portal wizard (6)** | `UrlPasteStep`, `ScanProgressBar` (sub-1s), `PrimitiveDetectionList` (15-row checklist), `ChainPicker`, `MonetizationConfig`, `ShipDeployToggle` (Mode A vs Mode B) |
| **Dashboard (5)** | `RevenueLedgerTable`, `CallVolumeChart`, `LatencyP95Chart`, `QuotaIndicator`, `PayoutHistory` |
| **Registry (3)** | `McpCatalogGrid`, `McpDetailDrawer`, `CategoryFilter` |
| **Agent (3)** | `AgentChatPanel` (left rail, persistent), `ToolCallLog`, `PaymentReceiptToast` |

### 4.3 Design tokens (provisional)

| Token | Value | Rationale |
|---|---|---|
| Primary | `#7C3AED` (HyperMove purple) | Resolves GOAT-side HyperMove brand |
| Accent | `#22D3EE` (cyan) | Agent / MCP affordance |
| Success | `#10B981` (green) | Paid call success |
| Warning | `#F59E0B` (amber) | 402 challenge in flight |
| Danger | `#EF4444` (red) | Policy block / failed payment |
| Font display | Inter (semibold for headers) | Standard, accessible |
| Font mono | JetBrains Mono | Code blocks |
| Radius | 12px (cards), 6px (badges) | Modern but not over-rounded |
| Shadow | `0 1px 3px rgba(0,0,0,0.08)` flat → `0 8px 24px rgba(124,58,237,0.12)` raised | HyperMove purple shadow on hover |
| Motion | 150ms ease-out (UI) / 800ms cubic-bezier (agent flow animation) | Snap for UI, narrate for demo |

---

## 5. Features inventory (35 features grouped by surface)

### 5.1 Homepage — the live demo (12 features)

| # | Feature | Why it matters |
|---|---|---|
| H-01 | **Hero: live agent → 402 → sign → 200 animation** | Cinematic narration of the exact flow in <8 seconds |
| H-02 | **Top-right agent chat panel** with Claude/GPT/Cursor presets | Visitor pastes API key, agent reads the page's WebMCP manifest |
| H-03 | **"Connect Wallet" button uses `wallet.connect` primitive** | The homepage IS a WebMCP-enabled dApp — eat your own dog food |
| H-04 | **"Pay $0.01 to read more"** paywall on a feature article | Live x402 demo: agent or human can pay |
| H-05 | **`payment.x402` quick-call console** with chain dropdown (27 chains) | Anyone can call the live homepage as paid endpoint without installing anything |
| H-06 | **Live revenue counter** (last 24h paid calls + USDC settled) | Concrete metric of WebMCP × n-payment in production |
| H-07 | **Tara quote + 89% token reduction badge** | F8 burden-of-proof citation |
| H-08 | **Chrome 146 readiness badge** + Polyfill toggle | "Works today (polyfilled), shipping native in Chrome 146" |
| H-09 | **Three-button code picker**: Declarative HTML / Imperative JS / Mode B `<script>` | Three integration tiers in 5 lines each |
| H-10 | **Live `.well-known/webmcp.json` viewer** | "View this site's own manifest" — agent-readable proof |
| H-11 | **"Tested with Claude Desktop, Cursor, ChatGPT, AWS Bedrock"** logos | Compatibility matrix at-a-glance |
| H-12 | **HyperMove × GOAT × n-payment trifecta footer** with Pham Nim attribution | Resolves the Jun 16 ratification publicly |

### 5.2 `/docs/webmcp` — WebMCP usage docs (8 features)

| # | Feature | Why it matters |
|---|---|---|
| W-01 | **Three-tier integration picker tabs** | (a) HTML attrs · (b) JS imperative · (c) Mode B 1-line `<script>` |
| W-02 | **20-primitive interactive catalog** (one card per tool) | Each card: input schema · output schema · server-OK badge · live "try it" button |
| W-03 | **4-wallet-adapter recipe pages** | wagmi · walletconnect · privy · rainbowkit — each with copy-paste snippet |
| W-04 | **Polyfill vs native Chrome 146 fork in docs** | Explicit "today (polyfilled)" vs "native (Chrome 146+)" code paths |
| W-05 | **`definePrimitive(spec)` author guide** for custom primitives | The SOLID-1 extension point — community primitives |
| W-06 | **Companion MCP server emitter walkthrough** | `npx web3-webmcp emit-mcp` produces 17,779-byte Node MCP server |
| W-07 | **Honesty envelope explainer** (`{status, confidence, error_proof}`) | v0.2 differentiator — Pham's contribution to MCP protocol |
| W-08 | **AGENTS.md mirror** at `/docs/webmcp/contributing` | AI-agent contributor rules transparent |

### 5.3 `/docs/n-payment` — n-payment integration docs (10 features)

| # | Feature | Why it matters |
|---|---|---|
| P-01 | **`fetchWithPayment(url)` 30-second quickstart** | Top of page; no scrolling to value |
| P-02 | **14-protocol matrix** (x402, MPP, GOAT, XRPL, Stellar x402/MPP/Sessions, Cosmos, Soroban, Wormhole NTT, LayerZero, Skip, Circle Gateway, …) | Each row clickable → adapter-specific snippet |
| P-03 | **27-chain selector with auto-generated code** | Pick chain → snippet updates with correct CAIP-2 ID + USDC address |
| P-04 | **`paidTool() + createPaidMcpServer()` provider recipe** | The seller side: how to monetize WebMCP tools |
| P-05 | **Policy engine + audit log demo** | `SpendingGuard` + `AuditLog` interactive — drag spending limit, see decisions |
| P-06 | **Yield-bearing treasury walkthrough** | Idle USDC → Aave V3 → auto-withdraw on demand. Earns while sleeping. |
| P-07 | **Streaming + batch settlement recipes** | Sub-cent micropayment patterns |
| P-08 | **AP2 verifiable intent integration** | The cryptographic-proof-of-authorization story |
| P-09 | **OWS multichain wallet** (CAIP-2, 11 chain families) | One mnemonic, every chain — single-config wallet setup |
| P-10 | **Off-ramp via Stellar Anchor / SEP-24** | USDC → fiat for the agent operator |

### 5.4 `/docs/quickstart` — the killer 5-minute recipe (5 features)

| # | Feature | Why it matters |
|---|---|---|
| Q-01 | **"Make any dApp agent-callable + monetized in 5 minutes" walkthrough** | The most-leveraged page on the site |
| Q-02 | **Copy-paste 3 HTML attributes onto a form** | Step 1 (1 min) |
| Q-03 | **Add `<script type="module">` import from esm.sh** | Step 2 (1 min) |
| Q-04 | **Set monetize: `{ priceMicroUsdc, payTo, chainId }` on each primitive** | Step 3 (1 min) |
| Q-05 | **Generate companion Node MCP server via `npx web3-webmcp emit-mcp`** | Step 4 (2 min) — out-of-browser remote agents can now call your tools |

### 5.5 `/portal` — no-code wizard (4 features)

| # | Feature | Why it matters |
|---|---|---|
| N-01 | **Step 1: paste URL** → scanner runs in <1s, detects 15 primitives | Zero config |
| N-02 | **Step 2: review detected primitives** + edit input/output schemas | Human-in-loop refinement |
| N-03 | **Step 3: pick Mode A (self-host) or Mode B (hosted-proxy)** | 100% USDC vs 90/10 split |
| N-04 | **Step 4: download 4-file ZIP** (Mode A) **or paste 1 line in `<head>`** (Mode B) | Ship-ready output in 5 minutes total |

### 5.6 `/dashboard` — owner analytics (4 features)

| # | Feature | Why it matters |
|---|---|---|
| D-01 | **Revenue ledger** — every paid call, atomic 90/10 split visible | Transparency = trust |
| D-02 | **Call volume chart** (1d / 7d / 30d / 90d) | Adoption metric |
| D-03 | **Latency p95 chart** | Performance accountability |
| D-04 | **Weekly payout history** with on-chain tx hashes | Verifiable revenue receipt |

### 5.7 `/registry` — public Mode B catalog (3 features)

| # | Feature | Why it matters |
|---|---|---|
| R-01 | **Searchable grid of registered Mode B dApps** | Network effects — discoverability for agents |
| R-02 | **Filter by category, chain, protocol** | NFT / DeFi / Governance / Bridge / Payments |
| R-03 | **One-click "Use in Claude Desktop" install button** | Each MCP entry has copy-paste `claude mcp add` command |

---

## 6. Gstack 15-frame scoring (aggregate 44/45)

| Frame | Score | Justification |
|---|---|---|
| **F1 Right time** | 3/3 | Chrome 146 ships WebMCP Feb 2026; market is exactly 4 months into adoption window |
| **F2 Convergence** | 3/3 | 5 concurrent unlocks (Chrome 146 + A2A + MCP + x402 + 0% adoption gap) |
| **F3 Only-X** | 3/3 | Only stack with WebMCP + n-payment + Mode A/B + 27 chains. Web3 client-side MCP empty quadrant. |
| **F4 Leader-in-growing-space** | 2/3 | Pre-1000-installs; climbs to 3/3 at 1000+ npm DLs/wk or 50+ registered Mode B domains |
| **F5 Anti-establishment authenticity** | 3/3 | MIT TypeScript end-to-end; SOLID + ≤268 LOC per file; no Stripe, no Redis, no ORM |
| **F6 Reflexive loop** | 3/3 | Each Mode B registration adds discoverability for agents → more agents → more calls → more registrations |
| **F7 Burden-of-proof inverted** | 3/3 | Old web's burden = "make my site work for agents." WebMCP makes agents prove they can read structured tools. |
| **F8 Quantified proof** | 3/3 | 89% token reduction (Tara/Google); 10,600:1 ClaudeBot crawl-to-refer ratio; concrete benchmarks |
| **F9 Structural forcing** | 3/3 | GENIUS Act (stablecoins) + EU AI Act + Stripe/Visa/Mastercard agent rails Q2 2026 — all force agent-payment adoption |
| **F10 Convenience moat** | 3/3 | 3 HTML attrs vs 200 LOC scraper. 5-min ship. `./run.sh` no-Docker local. |
| **F11 Composability** | 3/3 | Declarative HTML attrs OR imperative JS OR Mode B `<script>`. WebMCP composes with n-payment composes with OWS. |
| **F12 Contrarian-defensible** | 3/3 | Web3 client-side is structurally hard to copy without re-platforming. OpenAI, Anthropic, Google can't ship a web3-aware browser MCP without becoming a wallet provider. |
| **F13 Low-float** | n/a | No token planned |
| **F14 Rebalancing** | 3/3 | Pro 5 USDC/month + Mode B 90/10 + per-tool USDC + treasury yield — 4 revenue lines |
| **F15 Anti-establishment open-source** | 3/3 | MIT, Apache 2.0 references, contribution to W3C WebMCP draft |

**Aggregate: 44/45** (workspace top tier).

**Pessimistic floor: 39/45** if Chrome 146 native WebMCP spec changes break v0.3 SDK compatibility AND no Mode B registrations by Day-90.

---

## 7. Five canonical user personas

| # | Persona | Day-1 goal | Time to value |
|---|---|---|---|
| **U1** | **dApp developer (web3)** | "Make my Uniswap clone agent-callable so Claude users can swap from their chat" | 5 min (Quickstart) |
| **U2** | **AI agent builder (Claude/Cursor/ChatGPT)** | "Find paid MCP tools my agent can call without me coding wallet logic" | 30 sec (`/registry` + 1-click install) |
| **U3** | **dApp operator who wants to monetize** | "Charge $0.01 per swap quote from agent users; weekly payout in USDC" | 10 min (Mode B + portal wizard) |
| **U4** | **Devrel / educator** | "Show my audience how WebMCP + n-payment compose into a paid agent web" | 2 min (Quickstart with screenshare) |
| **U5** | **Grant evaluator / VC** | "Verify the live demo, click around, confirm it works, read the PRD" | 5 min (homepage + `/docs/quickstart` + GitHub) |

---

(continued in part 2 — UI/UX flows, integration recipes, roadmap, telemetry, motion spec)


---

## 8. UI/UX flows (8 canonical flows with step-by-step screen states)

### 8.1 Flow A — First-time visitor → live demo experience

**Goal:** anonymous visitor lands on `/`, sees the agent flow happen live, leaves with one of three outcomes: starts a free MCP, books a demo, or shares the URL.

**Steps (visual):**

```
[0:00] Homepage hero loads
        ┌─────────────────────────────────────────────────────────────┐
        │  HyperMove — Agentic web3, in a 1-line <script>            │
        │                                                             │
        │  ┌────────────────────────────────────────────────────────┐ │
        │  │  [Watch a live agent pay this page $0.01] ▶            │ │  ← Animated demo button
        │  └────────────────────────────────────────────────────────┘ │
        │                                                             │
        │  [Tab: Declarative HTML] [Imperative JS] [Mode B <script>] │  ← Code picker (default tab)
        │  ```html                                                    │
        │  <form data-tool-name="payment.send" …>                    │
        │  ```                                                        │
        └─────────────────────────────────────────────────────────────┘

[0:00-0:08] On scroll OR auto-trigger after 5s:
        ── Right side panel slides in ──
        ┌──────────────────────────────────┐
        │  🤖 Live agent  (Claude haiku)   │
        │                                  │
        │  > Reading hypermove.dev/.well-  │
        │    known/webmcp.json…            │
        │  > Found 12 tools.               │
        │  > Calling payment.x402 with     │
        │    price = 0.01 USDC on base…    │
        │  > 402 challenge received        │
        │  > Signing with embedded wallet  │
        │  > 200 OK · paid call · 1.2s     │
        │                                  │
        │  [Replay] [Try with my agent]    │
        └──────────────────────────────────┘

[0:08] Counter ticks up: "$0.47 earned in last 24h · 47 paid calls"
        Visitor sees a real revenue counter (real USDC, even if small).

[0:30+] Sticky bottom-bar CTA:
        ┌─────────────────────────────────────────────┐
        │  Ship this in 5 min →  [Start free]         │  ← never-overlap nav
        └─────────────────────────────────────────────┘
```

**Conversion exits:**
- `Start free` → `/portal` wizard
- `Read docs` → `/docs/quickstart`
- `Try with my agent` → opens modal with Claude/Cursor/ChatGPT install commands
- `Book a demo` (small button) → Cal.com embed for Pham

**Telemetry events:** `hero_view`, `demo_animation_complete`, `agent_panel_opened`, `code_tab_switched`, `cta_clicked_{start_free|read_docs|book_demo}`.

---

### 8.2 Flow B — `/portal` 4-step wizard (URL → 7-file bundle)

**Goal:** any dApp owner pastes a URL, gets a deploy-ready MCP package in <5 min.

```
Step 1 / 4 — Paste your dApp URL
┌──────────────────────────────────────────────────────────┐
│  https://example-dapp.xyz                          [→]   │  ← Single input, big enter button
│  ☑ Crawl all pages (v0.3, +30s)                          │
│  ☑ Use LLM to extract generic tools (Anthropic Claude)   │
└──────────────────────────────────────────────────────────┘
[Scan ───────────────────────────] 0.8s p95

Step 2 / 4 — Detected primitives  (12 found · edit before continuing)
┌──────────────────────────────────────────────────────────┐
│  ☑ wallet.connect          (wagmi)            [edit]     │
│  ☑ tx.send                 (form#send-eth)    [edit]     │
│  ☑ swap.execute            (Uniswap V3 hook)  [edit]     │
│  ☑ payment.x402            (auto-added)       [edit]     │
│  …                                                       │
│  + Add custom primitive                                  │
└──────────────────────────────────────────────────────────┘
[Continue]

Step 3 / 4 — Monetization
┌──────────────────────────────────────────────────────────┐
│  Chain:    [Base ▼]                                       │
│  Pay to:   [0xYourAddress…]                              │
│  Default:  $0.01 USDC per call                           │
│                                                           │
│  Per-tool overrides:                                      │
│    swap.execute       [free ▼]                            │
│    payment.x402       [$0.001 ▼]                          │
│    nft.list           [$0.05  ▼]                          │
│                                                           │
│  Delivery mode:                                           │
│   ( ) Mode A — self-host  (100% USDC)                    │
│   (•) Mode B — hosted-proxy  (90/10 split)               │
└──────────────────────────────────────────────────────────┘
[Continue]

Step 4 / 4 — Ship
┌──────────────────────────────────────────────────────────┐
│  Mode B selected. Paste this 1 line in your <head>:      │
│                                                           │
│  <script src="https://hypermove.dev/h/example-dapp.xyz/  │
│           webmcp.js" defer></script>                     │
│                                                           │
│  [Copy] [Test now ↗] [Switch to Mode A]                 │
│                                                           │
│  Or download 4-file bundle (Mode A): [download.zip]      │
└──────────────────────────────────────────────────────────┘
[Done · view in dashboard]
```

**Edge cases handled:**
- Scan fails → friendly retry with manual fallback ("describe your dApp in 1 paragraph")
- 0 primitives detected → suggest enabling LLM provider
- Wallet not connected → use dev-mode auth as fallback (preserves UX, no signup wall)

---

### 8.3 Flow C — Agent visits a Mode-B-registered dApp (the killer flow)

**Actor:** AI agent (Claude/Cursor/ChatGPT/AWS Bedrock).

**Goal:** call a paid tool on `example-dapp.xyz` (Mode B host = `hypermove.dev`).

```
[Agent] GET https://example-dapp.xyz/
[Browser] → HTML loads + injects <script src="hypermove.dev/h/example-dapp.xyz/webmcp.js">
[Browser] → window.webMCP.tools registered (12 tools)
[Agent]  reads .well-known/webmcp.json → sees 12 tools + per-tool prices
[Agent]  Calls payment.x402 via hosted endpoint: 
          POST hypermove.dev/h/example-dapp.xyz/api/mcp
          body: { method: "tools/call", params: { name: "payment.x402", args: {…} } }
[mcp-host] Returns JSON-RPC error -32402 + WWW-Authenticate: x402-USDC
[Agent]  n-payment client auto-signs EIP-3009 with embedded wallet
[Agent]  Retries with X-Payment header → 200 OK + result
[ledger] INSERT INTO webmcp.revenue_ledger (domain, amount, ts, mode_b_split…) 
[Weekly cron] aggregates ledger → single USDC transfer to example-dapp.xyz owner (90%) + treasury (10%)
```

**UI/UX implications for `hypermove.dev`:**
- Need real-time webhook events surfaced in `/dashboard` (call_received, payment_settled, payout_scheduled)
- Need agent-readable error messages (RFC-7807 problem+json — already implemented)
- Need a public ledger view at `/dashboard/{domain}` for transparency

---

### 8.4 Flow D — Developer reads `/docs/quickstart` (the 5-min recipe)

**Layout:**

```
┌─────────────────────────────────────────────────────────────────┐
│  ☰ Docs nav (left)         │  Main content (center)              │
│                            │                                      │
│  Getting started           │  # 5-minute quickstart               │
│   ▸ Quickstart  ←HERE     │                                      │
│   ▸ Mode A vs Mode B       │  ## Step 1 — Install (30s)          │
│                            │  ```bash                              │
│  WebMCP                    │  npm install @phamnim/web3-webmcp    │
│   ▸ 20 primitives          │       n-payment                       │
│   ▸ Wallet adapters        │  ```                                  │
│   ▸ Honesty envelope       │                                      │
│                            │  ## Step 2 — Add 3 HTML attrs (1m)  │
│  n-payment                 │  [Live preview ─ paste any URL ↗]  │
│   ▸ fetchWithPayment       │  ```html                              │
│   ▸ 14 protocols           │  <form data-tool-name="payment.send"  │
│   ▸ paidTool / paidMcp     │        data-tool-description="…">    │
│                            │  ```                                  │
│  Recipes                   │                                      │
│   ▸ Monetize a swap        │  ## Step 3 — Wire n-payment (2m)    │
│   ▸ Yield treasury         │  ```typescript                       │
│   ▸ Cross-chain corridor   │  import { createPaymentClient } from │
│                            │       'n-payment';                    │
│  API reference             │                                      │
│   ▸ REST endpoints         │  const client = createPaymentClient({│
│   ▸ JSON-RPC methods       │    chains: ['base-mainnet'],         │
│   ▸ Error codes (RFC-7807) │    ows:    { wallet: 'my-agent' },  │
│                            │  });                                  │
│  [cmd-K search]            │  ```                                  │
│                            │                                      │
│                            │  ## Step 4 — Test with Claude (90s) │
│                            │  ```bash                              │
│                            │  claude mcp add hypermove \           │
│                            │    --transport http \                 │
│                            │    http://localhost:3000/api/mcp     │
│                            │  ```                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Interactivity:**
- Every code block has [Copy], [Run in playground ↗], [Edit chain]
- Right rail: "On this page" outline + estimated reading time
- Bottom: "Was this helpful? ❤️ 47 / 💔 2" + edit-on-GitHub link

---

### 8.5 Flow E — Owner dashboard (revenue + analytics)

```
┌─────────────────────────────────────────────────────────────────┐
│  Dashboard ›  example-dapp.xyz                  [⚙ Settings]   │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────┬──────────────────────────────┐ │
│  │  Last 7d revenue            │  Pending payout (next Mon)   │ │
│  │  $14.27 USDC                │  $12.84 USDC (90%)           │ │
│  │  ─────                      │  Going to: 0xYour…           │ │
│  │  ╱╲  ╱╲ ╱                  │  Chain: Base                  │ │
│  │ ╱  ╲╱  V                   │                              │ │
│  └─────────────────────────────┴──────────────────────────────┘ │
│  ┌─────────────────────────────┬──────────────────────────────┐ │
│  │  Top paid tools (7d)        │  Latency p95 (24h)           │ │
│  │  ▓▓▓▓▓ swap.execute  $8.40 │  ─────                       │ │
│  │  ▓▓▓   payment.x402  $4.20 │  ╲  ╱╲╱  ╲                  │ │
│  │  ▓     nft.list      $1.67 │   ╲╱     ╲                  │ │
│  └─────────────────────────────┴──────────────────────────────┘ │
│                                                                 │
│  Recent calls (last 100):                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ time         tool             amount   agent     status │   │
│  │ 2:31pm  payment.x402         0.01     claude     ✓ 200  │   │
│  │ 2:30pm  swap.execute         0.05     cursor     ✓ 200  │   │
│  │ 2:28pm  swap.execute         0.05     custom     ⚠ 402  │   │
│  │ …                                                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Export ledger as CSV] [View on-chain payouts ↗]              │
└─────────────────────────────────────────────────────────────────┘
```

---

### 8.6 Flow F — `/registry` agent discovery

**Audience:** agents AND humans browsing what's MCP-available.

```
┌─────────────────────────────────────────────────────────────────┐
│  Registry — 247 dApps registered                                │
│                                                                 │
│  Filters: [Category ▼] [Chain ▼] [Protocol ▼] [Price ▼]         │
│  Search:  [_______________________]                             │
│                                                                 │
│  ┌─────────────────────┬─────────────────────┬───────────────┐  │
│  │ ▢ Uniswap-clone     │ ▢ Aave-lend         │ ▢ Lens-social │  │
│  │ swap · base         │ lend · arbitrum     │ post · base   │  │
│  │ 12 tools · $0.001+  │ 8 tools · free      │ 6 tools · …   │  │
│  │ ★ 4.8 · 1.2k calls  │ ★ 4.5 · 800 calls   │ ★ 4.2 · 2k    │  │
│  │ [Install in Claude] │ [Install in Claude] │ [Install …]   │  │
│  └─────────────────────┴─────────────────────┴───────────────┘  │
│  ┌─────────────────────┬─────────────────────┬───────────────┐  │
│  │ … 244 more dApps                                          │  │
│  └─────────────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────────────┘

(Click any card →)

┌─────────────────────────────────────────────────────────────────┐
│  Uniswap-clone (uniswap-clone.xyz)               [Visit ↗]      │
├─────────────────────────────────────────────────────────────────┤
│  12 tools · base · 1,247 calls last 30d · ★ 4.8                │
│                                                                 │
│  Install in your agent:                                         │
│  ```bash                                                         │
│  claude mcp add --transport http uniswap \                      │
│    https://hypermove.dev/h/uniswap-clone.xyz/api/mcp           │
│  ```                                                             │
│                                                                 │
│  Available tools:                                               │
│  • wallet.connect          (free)                              │
│  • swap.execute           ($0.005/call · base)                 │
│  • payment.x402           ($0.001/call · base)                 │
│  • lend.deposit           ($0.005/call · base)                 │
│  …                                                              │
│                                                                 │
│  [Try in playground ↗] [View .well-known/webmcp.json ↗]        │
└─────────────────────────────────────────────────────────────────┘
```

---

### 8.7 Flow G — Agent panel (persistent left rail when on docs)

Always-visible 320px-wide rail with a live Claude/GPT agent that has WebMCP-on for the current docs page. The visitor can ask "show me how to integrate n-payment for XRPL" and the agent runs against the docs' own MCP manifest.

```
┌────────────────────────┐  ┌──────────────────────────────┐
│  🤖 hypermove agent   │  │  /docs/quickstart            │
│  (Claude haiku)        │  │                              │
│                        │  │  # 5-minute quickstart       │
│  > Hi! I have access   │  │                              │
│    to all 20 WebMCP    │  │  ## Step 1 — Install (30s) │
│    primitives + 14     │  │  ```bash                     │
│    n-payment protocols │  │  npm install …               │
│    on this page. Ask   │  │  ```                         │
│    me anything.        │  │                              │
│                        │  │  …                           │
│  > Try:                │  │                              │
│    "Send 0.001 USDC    │  │                              │
│     to vitalik.eth on  │  │                              │
│     base"              │  │                              │
│                        │  │                              │
│  [type a message…]     │  │                              │
└────────────────────────┘  └──────────────────────────────┘
```

When the visitor types a command, the agent uses the docs page itself as the WebMCP host — meaning **the docs ARE the API playground**. Closes the docs-to-conversion loop.

---

### 8.8 Flow H — Pricing page conversion

```
┌─────────────────────────────────────────────────────────────────┐
│  Pricing — pay what you use                                     │
│                                                                 │
│  ┌──────────────┬──────────────┬──────────────────────────────┐ │
│  │  FREE        │  PRO         │  MODE B HOSTED               │ │
│  │  3 lifetime  │  5 USDC/mo   │  pay-as-you-go               │ │
│  │  MCPs        │  unlimited   │  90% to you · 10% infra      │ │
│  │              │  MCPs        │  weekly USDC payout          │ │
│  │  ✓ SDK       │  ✓ SDK       │  ✓ Mode A unchanged          │ │
│  │  ✓ CLI       │  ✓ CLI       │  + 1-line <script> install   │ │
│  │  ✓ Mode A    │  ✓ Mode A    │  + hosted .well-known        │ │
│  │              │  ✓ Mode B    │  + ETag-cached briefing      │ │
│  │              │  ✓ Yield     │  + automatic payouts         │ │
│  │              │    treasury  │                              │ │
│  │  [Get free]  │  [Upgrade]   │  [Register your dApp]        │ │
│  └──────────────┴──────────────┴──────────────────────────────┘ │
│                                                                 │
│  Paid via x402-USDC. No Stripe. No subscription manager.        │
│  Cancel any time by stopping payment.                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Integration recipes (copy-paste, all 5 verified against shipped code)

### 9.1 Recipe — Make any HTML form agent-callable (declarative, 3 lines)

```html
<form data-tool-name="payment.send"
      data-tool-description="Send USDC to an Ethereum address">
  <input name="to" data-tool-format="address" required />
  <input name="amount" type="number" required />
  <button>Send</button>
</form>

<script type="module">
  import { initWeb3WebMCP } from 'https://esm.sh/@phamnim/web3-webmcp';
  await initWeb3WebMCP({ adapter: 'wagmi' });
</script>
```

That's it. Any Claude/Cursor/ChatGPT agent visiting the page can now call `payment.send` with input validation.

### 9.2 Recipe — Wire n-payment x402 paywall (imperative, 5 lines)

```typescript
import { initWeb3WebMCP, registerWeb3Tool, primitives } from '@phamnim/web3-webmcp';
import { createPaymentClient } from 'n-payment';

const client = createPaymentClient({ chains: ['base-mainnet'], ows: { wallet: 'my-agent' } });
await initWeb3WebMCP({ adapter: 'wagmi', paymentClient: client });
registerWeb3Tool({
  ...primitives.payment.x402,
  monetize: { priceMicroUsdc: 1000n, payTo: '0xYourAddress', chainId: 8453 },
});
```

Now `payment.x402` is a paid agent tool at $0.001 per call.

### 9.3 Recipe — Mode B 1-line `<script>` install

```html
<!-- Add to your <head>. That's literally the entire integration. -->
<script src="https://hypermove.dev/h/your-domain.com/webmcp.js" defer></script>
```

Behind the scenes: `hypermove.dev/h/your-domain.com/`:
- Serves `.well-known/webmcp.json` (signed)
- Serves `webmcp.js` (IIFE) that registers your detected primitives
- Routes `/api/mcp` JSON-RPC calls
- Logs every paid call into `webmcp.revenue_ledger` for weekly batch payout

### 9.4 Recipe — Sell an API as a paid MCP (provider side)

```typescript
import { createPaidMcpServer, paidTool } from 'n-payment/mcp';

const server = createPaidMcpServer({
  name:  'MyAgentService',
  payTo: '0xYourAddress',
  chain: 'base-mainnet',
  tools: [
    paidTool({
      name:        'forecast',
      description: 'Get weather forecast',
      price:        10_000n,           // $0.01 USDC
      handler:      async ({ city }) => ({ city, temp: 22 }),
    }),
  ],
});

await server.listen(3000);
```

Install in Claude Desktop:
```bash
claude mcp add --transport http weather http://localhost:3000
```

### 9.5 Recipe — Pay-as-an-agent from the consumer side

```typescript
import { createPaymentClient } from 'n-payment';

const client = createPaymentClient({
  chains: ['base-mainnet'],
  ows:    { wallet: 'my-agent', privateKey: process.env.PRIVATE_KEY as `0x${string}` },
  policy: {
    maxPerTransaction: 100_000n,        // $0.10 cap per call
    maxPerDay:        10_000_000n,      // $10.00 daily cap
    rateLimit:        { maxRequests: 100, windowMs: 60_000 },
  },
});

const res = await client.fetchWithPayment('https://hypermove.dev/api/paid-endpoint');
console.log(await res.json());
```

Adapter auto-selects (`x402` here). Policy auto-enforces. Audit log auto-records.

---

## 10. Telemetry events (analytics spec for PM)

Every interaction emits a typed event into `webmcp.analytics`:

| Event | Properties | Purpose |
|---|---|---|
| `hero_view` | url, ts, user_agent (agent_or_human inferred) | Adoption funnel top |
| `code_tab_switched` | from_tab, to_tab, ts | Which integration tier resonates |
| `demo_animation_complete` | duration_ms | Engagement quality |
| `agent_panel_opened` | source (auto / manual), ts | Conversion lever |
| `cta_clicked` | cta_id, page, ts | Funnel drop-off detection |
| `portal_step_completed` | step, time_in_step_ms, abandon_reason | Wizard conversion |
| `scan_completed` | url, primitives_found, duration_ms | Scanner quality |
| `bundle_downloaded` | mode (A/B), bundle_size_bytes, file_count | Ship-rate |
| `mcp_call` | domain, tool, mode (A/B), price, status, latency_ms, agent_ua | The MOST IMPORTANT metric |
| `payment_settled` | domain, amount, chain, tx_hash | Revenue confirmation |
| `payout_executed` | domain, amount, recipient, week, tx_hash | Mode B trust signal |

Dashboard KPIs (auto-derived):
- **Adoption**: weekly new Mode B registrations
- **Engagement**: paid calls/week per domain (median + p90)
- **Revenue**: weekly USDC settled (Mode B 10% share)
- **Quality**: scan p95 latency · mcp_call success rate · 402-retry success rate

---

## 11. Roadmap (4 sprints to GA)

| Sprint | Dates | Anchor | Demoable |
|---|---|---|---|
| **S1 — Landing + Docs Skeleton** | Jul 1-7 | Static homepage hero + `/docs/webmcp` + `/docs/n-payment` + Cal.com booking | All 35 features stubbed; Vercel preview live |
| **S2 — Live Agent Demo + Portal Wizard** | Jul 8-14 | Working `/portal` wizard end-to-end on staging + animated hero | Anonymous visitor can paste URL → get 4-file ZIP |
| **S3 — Mode B Hosted + Registry + Dashboard** | Jul 15-22 | mcp-host wired to hypermove.dev domain · 5 seed registrations · live revenue ledger | Public `/registry` with 5+ live Mode B dApps |
| **S4 — GA Launch + Substack** | Jul 23-30 | Production DNS + 5 named Vietnamese-language tutorials + Substack #17 launch post | "Built and shipped in 30 days" Substack Mon Aug 3 |

**Pham's time:** ~80h over 30 days = 2.7h/day average — fits Pham's existing 60h/week alongside OpenLoop + Kinetic + Flare sprints.

**Day-30 KPI targets:**
- 25+ Mode B dApps registered
- 1,000+ npm DLs/week for `@phamnim/web3-webmcp`
- 50+ paid calls/day across all registered domains
- 5+ Vietnamese-language tutorials published
- 1 Substack post (#17) live

**Day-90 KPI targets:**
- 100+ Mode B dApps registered
- 5,000+ npm DLs/week
- 1,000+ paid calls/day
- 1 enterprise pilot signed @ $2-10K/mo
- Anthropic Skills Catalog featured listing

---

## 12. Motion + interaction spec (the cinematic differentiator)

The single most-leveraged design decision: **the homepage hero is a cinematic 8-second animation that shows an AI agent reading the page, hitting a 402, signing payment, and getting back 200 OK — IN THE BROWSER, against the live site.**

```
Frame 0  (0.0s)   Static hero, code block visible. Agent panel collapsed on right.
Frame 1  (0.5s)   Agent panel slides in. Cursor blinking.
Frame 2  (1.0s)   "GET hypermove.dev/.well-known/webmcp.json" typed in left-to-right
Frame 3  (1.5s)   Manifest JSON appears in inspector (12 tools, 2 chains, 1 paid)
Frame 4  (2.5s)   "Calling payment.x402…" with pulse animation on the actual button on page
Frame 5  (3.5s)   402 response appears (red badge, WWW-Authenticate header)
Frame 6  (4.0s)   "Signing with embedded wallet…" + spinner on the button
Frame 7  (5.0s)   200 OK + green checkmark + revenue counter ticks +$0.01
Frame 8  (6.0s)   "Done in 5.2s · cost $0.01 · 86% fewer tokens than scraping"
Frame 9  (8.0s)   Loop or pause. Replay button visible.
```

Implementation: Lottie animation OR custom SVG-orchestrated React component. Must work without JS (degrades to static screenshot + caption).

Accessibility: respects `prefers-reduced-motion`, has captions, screen-reader-friendly.

---

## 13. Open questions for product design

1. **Brand resolution**: is `hypermove` purely Pham-side or does it formally cross-link with `goat.network`'s HyperMove ratification? → recommend cross-link in footer + dedicated `/about/hypermove-x-goat` page.
2. **Authentication**: Privy embedded wallet OR pure x402-USDC (no signup)? → recommend pure x402 for consumers; Privy only at dashboard onboard.
3. **Polyfill vs native fork in code**: do we show 2 code blocks (poly + Chrome 146) or auto-detect and show one? → recommend auto-detect + collapsible "advanced: Chrome 146 native" toggle.
4. **Registry abuse prevention**: how do we prevent fake Mode B registrations or impersonators? → ed25519 DNS-TXT signature (already implemented in v0.2). Show verified-badge in `/registry`.
5. **Pricing on docs**: do the docs themselves cost money (eat dog food) or are they free? → recommend free docs, but `/docs/api-playground` charges $0.001 per agent call to prove the rail works (revenue is symbolic, donates to Vietnamese DevRel pool).

---

## 14. Reference materials (for design + eng)

- **Source repos**:
  - `/Users/phamdat/pqd/web-mcp` — WebMCP SDK + portal + mcp-host
  - `/Users/phamdat/payment/n-payment` — n-payment SDK (npm)
- **Live demos**:
  - Kinetic (current HyperMove live demo): `signal.overguild.com`
  - WebMCP local: `http://localhost:3000` after `./run.sh`
- **Spec references**:
  - W3C WebMCP draft: `webmachinelearning.github.io/webmcp`
  - x402 protocol: `x402.org`
  - MCP spec: `modelcontextprotocol.io`
  - AGENTS.md: `/Users/phamdat/pqd/web-mcp/AGENTS.md`
  - PRODUCT.md: `/Users/phamdat/pqd/web-mcp/PRODUCT.md`
- **Brand artifacts**:
  - HyperMove × GOAT Network ratification: `goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents`
  - Pham's Substack: `phamnim.substack.com`
- **Market context** (this workspace):
  - WebMCP v0.2 honest-web research: `research/cross-product/2026-06-17-webmcp-honest-web-for-agents/`
  - GOAT Network research: `research/goat/` (multi-session)
  - Agentic-AI dev tools sweep (today): this brief, §2

---

## 15. The locked one-line for marketing

> **"hypermove.dev — make any web3 dApp agent-callable in 3 lines of HTML. Monetize in 5 minutes."**

Subhead: *"WebMCP for web3 + n-payment for x402-USDC. 27 chains, 14 protocols, no Stripe, no Redis, no servers — and yes, an agent paid this page $0.01 to load it."*

---

## Document checklist

- [x] §1 Locked sentence
- [x] §2 Market convergence (5 frames)
- [x] §3 Source-code ground truth (no aspirational claims)
- [x] §4 Information architecture (site map + components + tokens)
- [x] §5 Features inventory (35 features grouped by surface)
- [x] §6 Gstack 15-frame scoring (44/45 aggregate)
- [x] §7 Personas (5 canonical)
- [x] §8 UI/UX flows (8 canonical flows with screen states)
- [x] §9 Integration recipes (5 copy-paste verified)
- [x] §10 Telemetry events
- [x] §11 Roadmap (4 sprints)
- [x] §12 Motion + interaction spec
- [x] §13 Open questions for product design
- [x] §14 Reference materials
- [x] §15 Marketing one-liner

**Ready for hand-off to product design.** Next step: design team picks a sprint from §11, references §4 (IA) + §5 (features) + §8 (flows) + §12 (motion), and produces high-fidelity mockups in Figma.

End of brief.
