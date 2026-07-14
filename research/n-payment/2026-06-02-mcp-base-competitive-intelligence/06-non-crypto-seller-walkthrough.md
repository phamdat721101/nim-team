# 06 — How a Non-Crypto AI Developer Sells a Paid MCP Tool (End-to-End Walkthrough)

**Generated:** 2026-06-02
**Lens:** `/customer-journey-map` + `/positioning-ideas` (Gstack)
**Audience:** Gateway product design, marketing site copywriter, onboarding wizard spec
**Anchor:** [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md) §A pitch — this file is the tactical UX behind that pitch

---

## TL;DR

The seller is an AI developer named **Maya**. She has built a sentiment-analysis tool using OpenAI + a curated dataset and wants to charge other agents $0.05 per call. She does not know what a wallet is, what USDC is, what gas means, what x402 is, or what a chain is.

The honest state today: **the n-payment SDK is not yet usable by Maya.** It requires `payTo` (wallet address), `chain` (ChainKey), and `price` in token base units. **Maya needs the Gateway to wrap all of this.**

This file describes (a) the four-phase journey Maya should experience on `mcp.n-payment.dev`, (b) what the SDK ships today, (c) what the Gateway must add, and (d) the five blockers that must be removed for a non-crypto seller to succeed in 5 minutes.

The strategic point: this UX design is **the actual product Gateway sells.** The SDK is the engine; the Gateway is the user-friendly car. Stripe does not sell `curl` against the Stripe API — it sells the dashboard, the SDK wrappers, the no-code Payment Links, and the bank reconciliation. n-payment Gateway must do the same for paid MCP.

---

## A. The persona — Maya, the AI dev

| Attribute | Value |
|---|---|
| Background | TypeScript dev, ML hobbyist, 5 years experience, no crypto experience |
| Day job | Engineer at a SaaS startup |
| Side project | A high-quality crypto-Twitter sentiment classifier (her labeled dataset + an OpenAI fine-tune) |
| Current monetization | None — she runs it for fun, friends use it for free |
| Stripe familiarity | Yes — has shipped Stripe Checkout twice |
| Crypto familiarity | Has heard of Bitcoin. Bought $50 of ETH on Coinbase in 2021 and lost the password. **That's it.** |
| Goal | Charge AI agents $0.05 per sentiment call, withdraw earnings to her bank account monthly, no surprises. |
| Time budget | One Saturday afternoon. If onboarding takes more than 30 minutes, she gives up and goes back to thinking about Stripe. |

**Maya's mental model is "I built a function. I want to charge per call."** The Gateway must respect this mental model; everything cryptographic is implementation detail she should never see.

---

## B. The four-phase seller journey on `mcp.n-payment.dev`

```
  Phase 1                  Phase 2                  Phase 3                  Phase 4
  ───────                  ───────                  ───────                  ───────
  ONBOARDING               BUILD & DEPLOY           OPERATE                  CASH OUT
  (5 min)                  (5 min)                  (continuous)             (monthly)

  Sign up via email   →    Paste tool function →    Watch dashboard:    →    Click "Withdraw $127.42"
  Verify via OTP           Set price ($0.05)         calls / errors /          Choose: bank wire or
  Done. Wallet created     Click Deploy              earnings (USD)            Coinbase / MoonPay
  invisibly.               Tool is live at           Get email alerts          Money lands in bank
                           mcp.n-payment.dev/maya    on first sale             3-5 business days
```

Below is the detail for each phase, mapped to (a) what Maya sees, (b) what the SDK does under the hood, (c) what the Gateway adds.

---

## Phase 1 — Onboarding (5 minutes, zero crypto vocabulary)

### What Maya sees

```
┌────────────────────────────────────────────────────────────────────┐
│  mcp.n-payment.dev                                                 │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  Sell your AI tool to autonomous agents.                           │
│                                                                    │
│  Free for first 1,000 calls/month. No crypto knowledge needed.     │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐     │
│  │  Email:  [maya@email.com_________________]               │     │
│  │                                                          │     │
│  │  [ Continue → ]                                          │     │
│  └──────────────────────────────────────────────────────────┘     │
│                                                                    │
│  Or sign up with [GitHub] [Google]                                 │
└────────────────────────────────────────────────────────────────────┘

  ──→ OTP code sent to maya@email.com ──→ enter 6 digits ──→ Done.

┌────────────────────────────────────────────────────────────────────┐
│  Welcome, Maya!                                                    │
│                                                                    │
│  Your earnings account is ready. Add your first tool below.        │
│                                                                    │
│  Earnings balance:    $0.00                                        │
│  Lifetime earnings:   $0.00                                        │
│                                                                    │
│  [ + Add a paid tool ]                                             │
└────────────────────────────────────────────────────────────────────┘
```

That's the entire onboarding. **No "wallet". No "private key". No "chain". No "USDC". No "seed phrase".**

### What the SDK / Gateway does under the hood

1. **Creates a custodial smart account** for Maya's session — using `OWSWallet` (`src/ows/wallet.ts`) backed by Gateway-managed keys via Coinbase Smart Wallet, Privy, or Magic embedded wallet. Her keys are encrypted at rest with envelope encryption + a passkey from her browser (WebAuthn).
2. **Provisions a `payTo` address** — the smart account address on Base mainnet. Maya never sees this address by default; advanced settings reveal it.
3. **Registers her account** in n-payment's seller catalog (`mcp.n-payment.dev/maya`).
4. **Creates a Stripe Connect Express account** for fiat off-ramping. This is what eventually lets her withdraw to a bank.
5. *(Optional, on first deploy not now)* Registers an ERC-8004 identity in `GOAT_IDENTITY_REGISTRY` via `GoatIdentity.registerAgent(agentURI)`. The agent URI points to her Gateway profile.

### What's already in the SDK

- `OWSWallet` class with `signTransaction` / `signTypedData` / `signMessage`.
- `GoatIdentity` for ERC-8004 registration.
- `OffRampClient` + `MockMoonPayAdapter` (mock today, real adapter to ship for Gateway launch).

### What the Gateway must add

- **Embedded wallet provider integration** (Privy / Magic / Coinbase Smart Wallet SDK). The SDK abstraction is in place; pick one provider and wire it.
- **Stripe Connect Express integration.**
- **Custodial KMS** — if the wallet is fully custodial (recommended for Maya), Gateway holds the keys in AWS KMS / Cloudflare KV with seller-only access via OAuth session.
- **Email + OTP authentication** (existing OAuth providers handle this).

### The principle

**Maya never types the words "wallet", "key", "chain", "gas", "USDC", "blockchain", "crypto", or "stablecoin" during onboarding.** Those words live in the implementation, not the UI. If the UI surfaces them, the onboarding is broken.

---

## Phase 2 — Build & deploy a paid tool (5 minutes)

### What Maya sees

She clicks `+ Add a paid tool` and gets a single-page form:

```
┌────────────────────────────────────────────────────────────────────────┐
│  New paid tool                                                         │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Tool name *           crypto-twitter-sentiment                        │
│                                                                        │
│  Description *         Analyzes a tweet about crypto and returns       │
│                        a sentiment score (-1 to +1) plus an explanation│
│                                                                        │
│  Inputs                Add field +                                     │
│   ─────────────────────────────────────────────────────────           │
│   tweet_text   (string, required)  "The tweet to analyze"              │
│                                                                        │
│  Price per call *      $ 0.05  per call                                │
│                                                                        │
│  Function code *       [ Paste from local file ]   [ Open editor ]     │
│                        ┌────────────────────────────────────────────┐ │
│                        │ async function handler({ tweet_text }) {   │ │
│                        │   const score = await openai.classify(...) │ │
│                        │   return { score, explanation };            │ │
│                        │ }                                           │ │
│                        └────────────────────────────────────────────┘ │
│                                                                        │
│  Test inputs           tweet_text: "Bitcoin to the moon!"              │
│  [ Run test → ]        Result: { score: 0.92, explanation: "..." }     │
│                        Cost to run (sandbox): $0.00                    │
│                                                                        │
│  [ Cancel ]                                          [ Deploy → ]      │
└────────────────────────────────────────────────────────────────────────┘
```

She pastes her function, sets the price ($0.05, in dollars), tests it, clicks **Deploy**.

A success modal:

```
┌────────────────────────────────────────────────────────────────────────┐
│  ✓ Tool deployed                                                       │
│                                                                        │
│  Your paid MCP server is live at:                                      │
│    https://mcp.n-payment.dev/maya/crypto-twitter-sentiment             │
│                                                                        │
│  Want to test it from Claude Desktop?                                  │
│  Add this to your `~/Library/Application Support/Claude/                │
│  claude_desktop_config.json`:                                          │
│                                                                        │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │ {                                                               │  │
│  │   "mcpServers": {                                               │  │
│  │     "maya-sentiment": {                                         │  │
│  │       "url": "https://mcp.n-payment.dev/maya/crypto-twitter…"   │  │
│  │     }                                                           │  │
│  │   }                                                             │  │
│  │ }                                                               │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  Want to test as an agent buyer? Use our sandbox wallet:               │
│  [ Open buyer playground → ]                                           │
│                                                                        │
│  Your tool will appear in Coinbase Bazaar within 24 hours after        │
│  the first paid call.                                                  │
│                                                                        │
│  [ Done ]                                                              │
└────────────────────────────────────────────────────────────────────────┘
```

### What the Gateway does under the hood

1. **Translates Maya's `$0.05`** into `50_000n` (USDC base units, 6 decimals) by looking up the chain's USDC token decimals.
2. **Wraps Maya's pasted code** in the SDK's `paidTool({...})` factory:
   ```ts
   paidTool({
     name: 'crypto-twitter-sentiment',
     description: '...',
     price: 50_000n,
     inputSchema: { type: 'object', properties: { tweet_text: { type: 'string' } }, required: ['tweet_text'] },
     handler: maya_pasted_handler,
   })
   ```
3. **Generates the server config**:
   ```ts
   createPaidMcpServer({
     name: 'maya-crypto-twitter-sentiment',
     description: '...',
     payTo: '0xMayaSmartAccount...',     // Gateway-provisioned, hidden from Maya
     chain: 'base-mainnet',                // default
     tools: [/* the wrapped tool above */],
     serverInfo: { name: 'maya-sentiment', version: '1.0.0' },
   })
   ```
4. **Deploys to a Cloudflare Workers route** at `mcp.n-payment.dev/maya/crypto-twitter-sentiment`. Maya's handler runs in a Worker isolate. The Gateway code path uses `server.handle(req)` (the Fetch-API runtime, per `src/agent/mcp-server.ts:78`).
5. **Declares the Bazaar discovery extension** automatically:
   ```ts
   declareDiscoveryExtension({
     input: { tweet_text: "Bitcoin is great" },
     inputSchema: { /* generated from form */ },
     output: { example: { score: 0.92, explanation: "Positive sentiment" } },
   });
   ```
6. **Routes initial settlements through CDP Facilitator** to seed Bazaar indexing.
7. **Creates an `agent-card.json`** at `/.well-known/agent.json` so A2A buyers can discover Maya without going through Bazaar.
8. *(On first paid call)* Registers Maya's seller agent in `GOAT_IDENTITY_REGISTRY` if she upgrades to Pro tier.

### What's already in the SDK

- All of `createPaidMcpServer`, `paidTool`, the dispatcher, the JSON-RPC `-32402` envelope shape — everything from `src/agent/mcp-server.ts` and `src/agent/paid-tool.ts`.
- Multi-runtime — `server.handle(req)` works in Cloudflare Workers without modification.
- Bazaar extension declaration — declared per the standard Coinbase pattern.

### What the Gateway must add

- **Code editor** (Monaco / CodeMirror) with sandbox execution (worker-isolated, no network egress to the seller's local services).
- **Schema generator** — derives `inputSchema` from the form fields without Maya writing JSON Schema by hand.
- **Test runner** — runs Maya's handler with sample inputs in the editor, costs $0 (sandbox bypasses payment).
- **Deploy pipeline** — Worker template + per-seller subdomain + automatic TLS.
- **`paidTool` wrapper generator** — translates the form into the SDK call.
- **Price translation layer** — dollars ↔ token base units, with chain auto-detection.

### The principle

**Maya pastes a function and sets a price. Gateway does the rest.** Every other concern — wallet address resolution, base-unit conversion, server scaffolding, deployment, Bazaar declaration, identity registration, TLS — is automated.

---

## Phase 3 — Operate (continuous)

### The first paid call

A Bedrock-hosted agent searches Bazaar for "twitter sentiment", finds Maya's tool, and calls it. Behind the scenes:

1. Agent's MCP client calls `proxy_tool_call` on Bazaar MCP Server with toolName=`maya-crypto-twitter-sentiment`.
2. Bazaar forwards the call to `mcp.n-payment.dev/maya/crypto-twitter-sentiment`.
3. Maya's MCP server returns JSON-RPC error `-32402` with the x402 envelope (per `src/agent/mcp-server.ts:207-216`).
4. Agent's `@x402/mcp` client signs an EIP-3009 USDC transfer for $0.05 to Maya's smart account.
5. Bazaar verifies + settles via CDP Facilitator.
6. Maya's handler runs, returns `{ score: 0.91, explanation: "..." }`.
7. Agent gets the result.

USDC settles directly to Maya's smart account on Base. **The Gateway never custodies the funds.** Maya's earnings balance increments by $0.05 instantly.

### What Maya sees in the dashboard

```
┌────────────────────────────────────────────────────────────────────────┐
│  Dashboard                                                             │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Earnings balance:        $127.42                                      │
│  Lifetime earnings:       $342.10                                      │
│  Calls this month:         2,548                                       │
│  Free tier calls left:       452 / 1000                                │
│                                                                        │
│  ──── Tools ──────────────────────────────────────────────────────     │
│  crypto-twitter-sentiment    2,548 calls    $127.42    $0.05/call      │
│   • Last call: 14 sec ago                                              │
│   • Avg latency: 410ms                                                 │
│   • Error rate: 0.2%                                                   │
│                                                                        │
│  ──── Recent activity ──────────────────────────────────────────────   │
│  10:23  $0.05  +     Bedrock agent (0xa1b2…)                           │
│  10:22  $0.05  +     Cursor agent  (0xc3d4…)                           │
│  10:20  $0.05  +     Claude Desktop (0xe5f6…)                          │
│  10:18  $0.05  +     Bedrock agent (0xa1b2…)                           │
│  ...                                                                   │
│                                                                        │
│  ──── Discovery ────────────────────────────────────────────────────   │
│  ✓ Listed in Coinbase Bazaar (rank #47 for "sentiment")                │
│  ✓ Reachable from AWS Bedrock AgentCore                                │
│  ✓ Reachable from Claude Desktop, Cursor, Codex                        │
│                                                                        │
│  [ Withdraw to bank ]    [ Tool settings ]    [ Add another tool ]     │
└────────────────────────────────────────────────────────────────────────┘
```

Everything is in dollars. The activity feed shows agents identified by truncated addresses (or Maya's chosen "show as: pseudonym" view). She does not need to know what `0xa1b2...` means — it's just a customer ID.

### Email alerts (opt-in)

- "🎉 Your first paid call!" — sent on first sale
- "Daily digest: 213 calls, $10.65 earned"
- "Heads up: you're at 90% of free tier (900/1000 calls)" — prompts upgrade

### What the Gateway adds

- **Real-time settlement reader** — watches USDC on-chain transfers to Maya's smart account, increments balance.
- **Activity feed** — pulls from `AnalyticsEmitter` events (already in SDK at `src/analytics.ts`).
- **Bazaar rank reader** — periodic poll of `/discovery/search?query=` for Maya's tool keywords, surfaces rank.
- **Email alerts** — webhook from Stripe/Postmark.
- **Latency / error rate** — pulled from Cloudflare Workers analytics.

### What's already in the SDK

- `AnalyticsEmitter` (single emit point for all SDK events) — already structured for dashboard consumption.
- `AuditLog` from `src/policy/index.ts` — full audit trail of every payment with caller address, tool, price, timestamp, settlement tx.

### The principle

**Everything is rendered in dollars, time-ago, and customer counts.** Hex addresses live in an "Advanced" tab Maya never opens.

---

## Phase 4 — Cash out (monthly, 3 minutes)

### What Maya sees

She clicks `Withdraw to bank`:

```
┌────────────────────────────────────────────────────────────────────────┐
│  Withdraw to bank                                                      │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Available balance:    $127.42                                         │
│  Less Gateway fee:      -$0.64  (0.5% volume fee on Free tier)         │
│  Less off-ramp fee:     -$1.50  (Coinbase off-ramp, ~1.2%)             │
│                                                                        │
│  You'll receive:       $125.28                                         │
│                                                                        │
│  Method:               ◉ Bank wire (Plaid-linked)                      │
│                        ○ Coinbase account (instant)                    │
│                        ○ Wise / Payoneer (international)               │
│                                                                        │
│  Bank account:         **** **** **** 5421  (Chase)                    │
│  Estimated arrival:    3-5 business days                               │
│                                                                        │
│  [ Cancel ]                                          [ Confirm → ]     │
└────────────────────────────────────────────────────────────────────────┘
```

Click confirm, get email confirmation, money lands in 3-5 days.

### Under the hood

1. **Gateway initiates an off-ramp** via `OffRampClient` (`src/offramp/client.ts`). Real adapter at launch: MoonPay or Coinbase Off-ramp API.
2. **Smart account signs a USDC transfer** to the off-ramp partner's deposit address.
3. **Off-ramp partner** converts USDC → USD and ACH-credits Maya's bank account through Plaid.
4. **Stripe Connect Express** handles compliance, KYC verification (one-time, prompted on first withdrawal above $1000), 1099 tax reporting at year-end.

### What's already in the SDK

- `OffRampClient` interface with `quote()` / `withdraw()` methods.
- `MockMoonPayAdapter` — production adapter to swap in.

### What the Gateway must add

- **Real MoonPay or Coinbase off-ramp adapter** (replaces the mock).
- **Plaid bank linking.**
- **Stripe Connect Express** for KYC / 1099 / regulatory compliance.
- **Withdrawal scheduler** — auto-withdraw monthly above $X threshold (opt-in).

### Compliance considerations

- KYC required at first withdrawal >$1,000 (Stripe Connect handles this).
- Form 1099-K issued at year-end for US sellers >$600 in earnings (Stripe Connect handles).
- Maya's smart account holds USDC briefly between earning and withdrawal — typically <30 days. Tax-wise this is interest-equivalent, not crypto trading. Off-ramp partners handle the on-chain → fiat conversion in one step.

### The principle

**Maya never holds USDC consciously.** She thinks "earnings balance: $127" and "withdraw to bank". The USDC layer is invisible — the Gateway and off-ramp partner handle it as plumbing.

---

## C. The five blockers Gateway must remove (gap from SDK to product)

The SDK as of v0.19 ships everything in the implementation column below. The Gateway must build everything in the UX column.

| # | Blocker | What SDK ships | What Gateway must add |
|---:|---|---|---|
| 1 | "I don't have a wallet" | `OWSWallet` abstraction; `signTransaction`/`signTypedData`/`signMessage` | Embedded wallet via Privy / Magic / Coinbase Smart Wallet; KMS-backed custody; passkey unlock |
| 2 | "I don't know what a chain is" | `ChainKey` enum + `CHAINS` map; `detectProtocol` auto-routing | Default to Base mainnet; advanced UI to opt into other chains; auto-translate dollar prices to base units per chain |
| 3 | "I don't want to write `paidTool({...})` by hand" | `paidTool` factory + `createPaidMcpServer` factory | In-browser code editor with paste-your-function; schema generator from form fields; deploy pipeline to Cloudflare Workers |
| 4 | "How do my buyers find me?" | `BazaarClient`, agent card spec, `/.well-known/agent.json` | Auto-declare Bazaar extension; route first settlement through CDP; A2A card publishing; rank surfacer in dashboard |
| 5 | "How do I get money in my bank?" | `OffRampClient` + mock MoonPay adapter | Real MoonPay / Coinbase off-ramp adapter; Plaid bank linking; Stripe Connect Express for KYC/1099 |

**All five are pure UX/product work.** No new cryptography. No new protocols. No new chains. The SDK is ready; the Gateway is the missing layer.

---

## D. The five "I don't know crypto" objections, addressed

These are the exact concerns Maya brings into the experience. Each must have a one-screen answer in the marketing site or the in-app help.

### Objection 1 — *"Do I need to know what a wallet is?"*

**Answer:** No. We create a secure account for you behind the scenes. Your earnings live in that account until you withdraw to your bank. We never ask you for a "seed phrase" or a "private key" — those don't exist for your account.

**Trust signal:** Show a one-line architecture diagram: `Maya's earnings → Gateway-managed account → Maya's bank`. Note: "We never custody your funds in a way we can spend them. You can export your account at any time."

### Objection 2 — *"What if your service goes down? Do I lose my earnings?"*

**Answer:** Your earnings are not on our servers. They are recorded on a public ledger that doesn't depend on us. If `mcp.n-payment.dev` disappeared tomorrow, you could still recover and withdraw your full balance using any blockchain wallet by importing the keys we let you export from your account settings. (We strongly recommend not exporting them unless you need to — it's like keeping your bank vault key under your mattress.)

**Trust signal:** Link to a public blockchain explorer showing Maya's account balance. "Your $127.42 is right here, on a public network. We just make it easy to use."

### Objection 3 — *"Won't I have to pay 'gas' or 'transaction fees'?"*

**Answer:** No. The buyers pay all transaction fees when they call your tool. Your earnings are the full sticker price minus our small Gateway fee (0.5% on Free, lower on paid tiers). No gas, no surprises.

**Implementation:** Sellers only initiate transactions on (a) deploy (we cover this) and (b) withdrawal (handled by the off-ramp partner, fee shown upfront).

### Objection 4 — *"I just heard about MCP this morning. What is it?"*

**Answer:** MCP (Model Context Protocol) is the standard way AI assistants like Claude, ChatGPT, and Cursor discover and use external tools. When you publish a paid MCP, your tool becomes available to every Claude / ChatGPT / Cursor user in the world without you having to integrate with each of them separately.

**Trust signal:** Add 6 logos — Claude Desktop, Cursor, ChatGPT, Codex, Bedrock, Gemini — labeled "Your tool reaches all of these from day one."

### Objection 5 — *"How is this different from Stripe?"*

**Answer:** Stripe charges a human's credit card. We charge an AI agent's autonomous wallet — agents can spend $0.05 a thousand times an hour without a human approving each charge. That's the difference between selling to humans (Stripe is great) and selling to agents (Stripe doesn't work because there's no card to charge). Plus, our buyers find you automatically through Coinbase Bazaar — Stripe makes you do all your own marketing.

**Trust signal:** Side-by-side table:

| | Stripe | n-payment |
|---|---|---|
| Buyer | Human with credit card | AI agent with wallet |
| Per-call cost feasibility | $0.50 minimum (card fees eat smaller charges) | $0.001 minimum |
| Discovery | You market your own | Auto-listed in Bazaar (10K+ tool catalog) |
| Settlement time | 2-7 days | Instant |
| Off-ramp to bank | Native | Via Plaid, 3-5 days |

---

## E. End-to-end worked example — Maya's Saturday

| Time | Step | Maya's experience | What Gateway does |
|---|---|---|---|
| 14:00 | Visits `mcp.n-payment.dev` | Sees pitch, clicks "Sign up" | Renders landing page |
| 14:01 | Email + OTP | Receives code, enters it | Issues session, provisions smart account |
| 14:02 | Lands on dashboard | Sees `$0.00 balance` + "Add a tool" CTA | Renders empty-state |
| 14:03 | Clicks "Add a tool" | Form opens | Spawns code editor |
| 14:08 | Pastes her sentiment function, sets price $0.05, names it | "Run test → Result OK" | Sandbox-runs the function with sample input |
| 14:10 | Clicks "Deploy" | Success modal with Claude Desktop config | Wraps function with `paidTool`, deploys to Worker, declares Bazaar extension |
| 14:13 | Pastes config into Claude Desktop | Restart Claude Desktop | (n/a) |
| 14:14 | Asks Claude "use maya-sentiment to score 'Bitcoin is dead'" | Claude calls the tool, asks for $0.05 approval (because it uses Agentic Wallet MCP); Maya approves | Receives JSON-RPC `tools/call`, returns `-32402`, Claude pays, Maya's handler runs, dashboard balance hits $0.05 |
| 14:15 | Sees `$0.05 balance` in dashboard | "🎉 First sale! Email sent." | Settled USDC transfer detected on Base; balance updated |
| 14:18 | Closes laptop. Goes to brunch. | | |
| Sun 09:00 | Wakes up | "$8.45 overnight from 169 Bedrock agent calls" email | Activity continues; Bazaar indexed her tool ~2h after first settlement |
| 30 days later | Clicks "Withdraw" | $127.42 → her Chase account in 4 days | Off-ramp via Coinbase API, Plaid ACH credit |

**Total time invested by Maya: ~25 minutes for setup. Zero crypto knowledge required.**

---

## F. What this implies for the Gateway product roadmap

The June 1 attack plan (`05-action-plan.md` in the prior session) had Gateway as 25 dev-days with the core product surface. The non-crypto UX detailed here breaks Gateway into **three product layers** with different criticality:

| Layer | Effort | Critical for non-crypto seller? |
|---|---|---|
| Core MCP runtime + multi-tenant deploy + dashboard + Bazaar listing | ~15 days | **Yes** — without this, no tool is live |
| Embedded wallet + Stripe Connect Express + email/OTP + KMS | ~7 days | **Yes** — without this, Maya needs a wallet |
| Real off-ramp adapter (MoonPay/Coinbase) + Plaid + KYC | ~8 days | **Yes** — without this, Maya can't get money out |
| In-browser code editor + sandbox + schema generator | ~5 days | **Yes** — without this, Maya can't deploy without writing SDK code |
| Total | ~35 days | All four layers required for v1 launch |

The earlier 25-day estimate for "Gateway" assumed sellers were already crypto-fluent and would use the SDK directly. To capture the non-crypto seller (the actual TAM), add ~10 days for the embedded wallet + off-ramp + code editor.

**Updated total: ~35 dev-days from v1.0 SDK to v1 Gateway with non-crypto seller UX.** This still fits the September 1 launch target if work starts immediately on v1.0 SDK and Gateway in parallel.

---

## G. Three competitive advantages this UX creates over Coinbase

Even if Coinbase eventually ships a seller-side hosted runtime, the UX described here gives n-payment Gateway three structural advantages over what Coinbase would build:

1. **Coinbase requires a CDP account.** Sellers must sign up for `portal.cdp.coinbase.com`, get API keys, and link a wallet. n-payment Gateway requires only an email. **5 minutes vs 25 minutes.**
2. **Coinbase defaults to Base.** A non-crypto seller doesn't know Base from Polygon. n-payment Gateway abstracts the chain entirely — chain selection is an optional advanced setting, not a required onboarding step.
3. **Coinbase has no off-ramp built in.** A Coinbase-hosted seller earns USDC and has to manually withdraw via Coinbase the exchange. n-payment Gateway integrates Plaid + bank wire as a one-click action. **Earnings → bank in 3 clicks vs. 7+ steps.**

These three advantages are sustainable because they are **product UX**, not protocol features. Coinbase's strategic constraint (be the discovery layer + the buyer wallet, not the seller runtime) prevents them from optimizing the seller's experience the way n-payment Gateway can.

---

## H. The principle, restated

Maya is not a crypto user. She is an AI dev. She wants three things:

1. **A tool I built earns me money when AI agents call it.**
2. **The money lands in my bank, no surprises.**
3. **Setup takes 25 minutes, not 25 hours.**

n-payment Gateway delivers all three by aggressively hiding the cryptographic substrate behind a Stripe-like SaaS surface. Every UI string she sees is in dollars, English, and time-ago. Every wallet, chain, gas, USDC, x402, and ERC-8004 concept is implementation detail behind the curtain.

**The SDK is the engine; the Gateway is the car. Maya buys cars, not engines.**

---

## Cross-references

- Beachhead attack plan (where this UX gets built): [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md) §D, §F
- n-payment paid-MCP anatomy (the engine being wrapped): [`02-n-payment-mcp-anatomy.md`](./02-n-payment-mcp-anatomy.md)
- Battlecard (why this UX is a moat over Coinbase): [`04-battlecard-n-payment-vs-coinbase-mcp.md`](./04-battlecard-n-payment-vs-coinbase-mcp.md) §D
- Source files referenced:
  - `src/agent/mcp-server.ts:78-117` (multi-runtime: Cloudflare Workers `handle(req)`)
  - `src/agent/paid-tool.ts:1-210` (the `paidTool` + `AgentProvider` factory)
  - `src/ows/wallet.ts` (the embedded wallet abstraction)
  - `src/goat/identity.ts` (ERC-8004 registration)
  - `src/offramp/client.ts` + `src/offramp/mock-moonpay.ts` (off-ramp)
  - `src/policy/index.ts` (audit log + spending limits — the dashboard backbone)
  - `src/analytics.ts` (the AnalyticsEmitter feed for the dashboard)
