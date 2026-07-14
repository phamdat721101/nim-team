# 🚀 HyperMove × WebMCP × n-payment — Turn Any Web3 dApp Agent-Callable in 5 Minutes

> *One URL in. A signed paid-MCP server out. AI agents pay you USDC per call.*
> **MIT · Open-source · Live demo at [hypermove.dev](https://hypermove.dev).**

---

## 🤔 The problem (the one most web3 projects haven't solved yet)

- 🐌 AI agents waste **50KB+ of tokens** parsing your dApp's HTML just to figure out what they can do.
- 🔒 Even if they figure it out, there's no way for the agent to **pay your dApp directly** without a human in the loop.
- 🏗️ Building this yourself = months of work (MCP server + x402 paywall + wallet vault + policy engine + chain abstraction).
- 💰 Your dApp generates real value for agents but **earns $0** because no infrastructure exists to monetize per call.

---

## ✨ The solution in one sentence

**HyperMove** scans your dApp's URL, generates a **WebMCP manifest** that any AI agent can read in ~2-5KB, and wires every tool through **n-payment SDK**'s x402-USDC paywall — so agents pay you per call automatically. **You ship 3 lines of HTML; HyperMove + n-payment ship the rest.**

---

## 🔄 The 4-step flow (what actually happens)

### 1️⃣ Scan
- 🕷️ HyperMove crawler (`linkedom` DOM parser) fetches your URL + up to 5 JS bundles.
- 📦 Extracts **everything**: forms · buttons · links · tables · JSON-LD · metadata · headings · JS-keyword hints (swap/stake/deposit/withdraw/bridge/claim/vote/transfer/approve/mint/burn/connect).
- ⏱️ 8-second timeout, 5MB cap per bundle. Zero config required.

### 2️⃣ Generate
- 🧠 Crawl data goes to Bedrock Claude Sonnet 4.5 (or Anthropic / OpenAI fallback) with a tight system prompt.
- 🎯 LLM returns **1-15 user-callable actions** as MCP tools, each with `{ name (snake_case), description (1 sentence), inputSchema (JSON Schema) }`.
- 📜 HyperMove packages them into a signed `webmcp.json` manifest served at `.well-known/webmcp.json`.

### 3️⃣ Pay
- 💳 Agent calls `POST /api/mcp tools/call payment.x402` with the target endpoint.
- 🚦 Server responds **HTTP 402 + `WWW-Authenticate: x402-USDC`** envelope (real, not mocked).
- 🔐 Agent's OWS vault (from `n-payment` SDK) checks policy: `maxPerTx`, `chain.allow`, daily budget.
- ✍️ Vault signs EIP-3009 `transferWithAuthorization` → submits on Base Sepolia → settles in **~1.2s**.

### 4️⃣ Earn
- ✅ Server returns **HTTP 200** with the answer.
- 💸 Revenue ticks +$0.01 USDC on your wallet.
- 🧾 Receipt is verifiable on-chain (tx hash) + emitted via SSE for any dashboard.

**Total time end-to-end: ~8 seconds. Total agent tokens consumed: ~90% less than scraping HTML.**

---

## 🎯 Why it saves tokens (and money) for the agent

- 🧹 **No HTML parsing**: agent reads a flat JSON manifest with 1-15 typed actions vs ~50KB+ HTML page.
- 🎚️ **Tight `inputSchema`**: agent doesn't guess argument shape; it gets a JSON Schema and fills it in.
- 🚪 **No exploration round-trips**: discovery is one GET to `.well-known/webmcp.json`, then call.
- 📉 **~90% token reduction** vs raw-HTML scraping (per Chrome 146 native WebMCP benchmark from Tara at Google Chrome DevRel).
- 💰 **For a 1M-call/month agent** at Claude Sonnet pricing, that's **~$15-30K/month saved** in input tokens alone.

---

## 🧱 Why it works for the web3 project (the seller side)

- ⚡ **3 HTML attributes + 1 `<script>` tag** = your dApp is agent-callable. No backend rewrite, no Solidity changes.
- 🛡️ **OWS vault policy engine** runs inside n-payment SDK: per-tx cap, chain allow-list, daily budget, KYA scope. Defaults are safe.
- 🪪 **No Stripe, no KYC, no merchant account**. Agents pay direct USDC; your wallet receives it on Base / Optimism / Arbitrum / 24 more chains.
- 🌐 **27 chains × 14 protocols × 5 stablecoin rails** out of the box (n-payment v0.29.1).
- 🪙 **Modes**: 
  - **Mode A self-hosted** — 100% of USDC to you, you run the MCP endpoint.
  - **Mode B hosted-proxy** — 90/10 split, HyperMove runs the proxy so you ship in literally 0 lines.

---

## 🧪 The 9-frame cinematic (what the agent sees, in order)

- 🔍 **Frame 1** — `GET /.well-known/webmcp.json` (one shot, ~2KB)
- ✅ **Frame 2** — manifest received with N typed tools
- 📡 **Frame 3** — `POST /api/mcp tools/call payment.x402`
- 🚦 **Frame 4** — `HTTP 402` with realm + price + chain
- 🔏 **Frame 5** — OWS vault policy-check + EIP-3009 sign
- 🛰️ **Frame 6** — tx submitted (`0xfa6c…b21e`)
- 🎉 **Frame 7** — `HTTP 200 OK` with payload
- 💰 **Frame 8** — revenue tick `+$0.01`
- 🏁 **Frame 9** — flow complete · **~8 seconds end-to-end**

---

## 🧰 How n-payment SDK fits in (the rail underneath)

- 📦 npm: `n-payment@0.29.1` (MIT, [phamdat721701/n-payment](https://github.com/phamdat721701/n-payment))
- 🤝 Companion agent skill: `payment-skill` — install via `npx skills add payment-skill` into Claude Code, Cursor, Codex, Kiro, Gemini, OpenCode, Hermes, Factory Droid.
- 🔧 One agent-side API call: `fetchWithPayment(url)` — handles 402, policy-check, signs, retries, returns 200.
- 🏦 OWS multichain wallet — agent never touches a private key directly.
- 🪙 Stablecoin rails: USDC, USDT, RLUSD, iUSD, MGUSD across 27 chains.
- 🔁 x402 + ERC-8004 + BTC lending + OWS — composed in five lines instead of five hundred.

---

## 🎁 What ships in 5 minutes (the developer experience)

- 🖥️ **For the dApp owner**:
  1. Drop your URL into `hypermove.dev/portal/generate`.
  2. HyperMove scans + generates `webmcp.json` + paywall config.
  3. Copy 3 HTML attributes + 1 `<script>` tag into your existing dApp.
  4. Set your wallet address. Set price ($0.001 - $5.00).
  5. Done. Agents start paying.

- 🤖 **For the AI agent**:
  1. `npx skills add payment-skill` (one time).
  2. Agent reads `.well-known/webmcp.json` from your dApp.
  3. Agent calls any tool via `fetchWithPayment()` — pays + retries automatically.
  4. Done. Agent gets the answer, you get the USDC.

---

## 🧠 Real-world examples

- 🐳 **A Sui memory marketplace** lets agents query a published brain — pays $0.05 per query (`memwal_marketplace_query` tool).
- 🌉 **An XRPL bridge dApp** lets agents check liquidity + mint FXRP — pays $0.01 per check.
- 📈 **A DEX aggregator** lets agents fetch routes for any token pair — pays $0.005 per route fetch.
- 🏥 **A clinical research tool** lets agents query a prior-auth template — pays $0.10 per query.
- 🧮 **A DeFi yield optimizer** lets agents poll APYs across pools — pays $0.001 per poll.

**In every case, the dApp earns micro-USDC instantly, with on-chain receipts the agent can verify.**

---

## 🛠️ Architectural building blocks (under the hood)

- 🕷️ **`src/lib/scanner.ts`** — DOM crawler + JS-keyword extractor
- 🧠 **`services/llm/server.ts`** — standalone LLM backend (Lightsail) with system prompt for tool extraction
- 🎬 **`src/lib/agent.ts`** — 9-frame SSE cinematic state machine
- 🚦 **`src/app/api/paid-endpoint/route.ts`** — real HTTP 402 + x402-USDC envelope emitter
- 📡 **`src/app/api/mcp/route.ts`** — JSON-RPC 2.0 MCP server endpoint
- 📝 **`src/app/portal/generate/page.tsx`** — UI to scan a URL + preview the manifest
- 💾 **`src/app/portal/actions.ts`** — Supabase Postgres registry (email + bundle requests)
- ⚡ **`n-payment` SDK** — the wallet + x402 + OWS vault + chain abstraction

---

## ✅ Status today (Jun 27, 2026)

- ✅ **Sprint S1** — Landing + docs + pricing + stubs + Vercel/Docker config — **shipped**
- ✅ **Sprint S2** — Live agent demo + bundle catalog + email registry + paid-endpoint + MCP JSON-RPC — **shipped**
- ✅ **Sprint S2.1** — De-brand + Calendly/GitHub links + Supabase Postgres registry — **shipped**
- 🔜 **Sprint S3** — Mode B hosted proxy + Public registry + Dashboard — *Jul 2026*
- 🔜 **Sprint S4** — Substack #17 + Vietnamese tutorials — *Jul 2026*

---

## 🎯 Why this matters right now (Jun 2026 context)

- 🌐 **Chrome 146 ships native WebMCP API** (Feb 2026 preview) — the agentic-web protocol is becoming browser-native.
- 🧠 **Coinbase x402 transactions: 165M+ across 69K+ agents** (Apr 2026 disclosure).
- ☁️ **Cloudflare Agents SDK v0.17.0** (Jun 26, 2026) — bi-weekly release cadence; the agent harness era is here.
- 🛒 **Anthropic Agent Skills**: 345+ packages across 13 tools (Claude Code + Cursor + Codex + Kiro + Gemini + …) — `payment-skill` is one of them.
- 💸 **$33T projected on-chain stablecoin settlement in 2026** (2× Visa + Mastercard combined).
- 🤖 **140M AI-agent payments in March 2026 alone** (98.6% USDC; avg $0.31/tx; 76% below Visa's fee floor).
- 🎬 **Today's agent-callable web3 is what Stripe Connect was to e-commerce in 2014** — first mover takes the long tail.

---

## 🪙 The asymmetric claim

> **HyperMove is the only open-source surface that makes any web3 dApp agent-callable AND monetizable in 5 minutes, with n-payment SDK as the rail underneath — composing 27 chains, 14 protocols, 5 stablecoins, and the OWS multichain vault into a single `fetchWithPayment(url)` call on the agent side and a single `.well-known/webmcp.json` manifest on the seller side.**

---

## 🔗 Get started

- 🌐 **Live demo**: [https://hypermove.dev](https://hypermove.dev)
- 📖 **Docs**: [hypermove.dev/docs/quickstart](https://hypermove.dev/docs/quickstart)
- 📦 **npm**: `n-payment@0.29.1` ([github.com/phamdat721701/n-payment](https://github.com/phamdat721701/n-payment))
- 🪂 **Agent skill**: `npx skills add payment-skill`
- 🦄 **Builder portal**: [hypermove.dev/portal/generate](https://hypermove.dev/portal/generate)

---

## 📣 Call to action

- 🛠️ **If you build a web3 dApp** → drop your URL into `hypermove.dev/portal/generate` and ship in 5 minutes.
- 🤖 **If you build an AI agent** → install `payment-skill` and start paying for paid web3 tools today.
- 🤝 **If you build agent infrastructure** → fork the MIT repo, run your own Mode B proxy, take the 90/10 split.
- 📢 **If you write about agentic AI** → cite this post + tag [@bxHyperMove](https://x.com/bxHyperMove).

---

*HyperMove turns your web3 dApp into an AI-agent-callable, USDC-paid endpoint in 5 minutes — and n-payment is the SDK that makes the payments cryptographically verifiable, multichain, and policy-safe. The agentic web isn't coming. It's already settling in USDC on Base Sepolia, 1.2 seconds at a time.* 🚀
