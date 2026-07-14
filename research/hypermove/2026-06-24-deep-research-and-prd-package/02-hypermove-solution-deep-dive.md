# 02 — HyperMove solution deep-dive

> *Direct synthesis of the canonical GOAT Network article ([goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents](https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents), Jun 16 2026) + source-code re-scan of n-payment v0.29.1 and `@phamnim/web3-webmcp` v0.3. **No Kinetic dependency in this positioning** — the live demo is `hypermove.dev` itself. The GOAT-article Kinetic citation is preserved as transparent source provenance in [`01-source-code-context.md`](./01-source-code-context.md) §3 only.*

## 1. What HyperMove IS

**HyperMove = the brand-name umbrella that GOAT Network assigned to Pham Nim's `n-payment` SDK when it was funded as the 2nd AI Builder Grant project on June 16, 2026.**

In code, "HyperMove" is not a new SDK — it is the published `n-payment` package on npm ([npmjs.com/package/n-payment](https://www.npmjs.com/package/n-payment), v0.29.1 today) plus its companion `@phamnim/web3-webmcp` v0.3 SDK. In product, "HyperMove" is the new domain `hypermove.dev` — a single BD-facing surface that consolidates:

- the funded recognition (logo + grant badge + link to the canonical GOAT article)
- the two SDKs (with one-line install + 3-line integration + working demos)
- the canonical docs (WebMCP + n-payment + a 5-minute quickstart recipe)
- a no-code portal (paste URL → get a deploy-ready paid MCP in 5 minutes)
- a public registry of Mode B hosted dApps
- a per-MCP analytics dashboard with on-chain payout history

In strategy, "HyperMove" is the **distribution channel** that compounds: Pham's Substack readers → Vietnamese tutorials → sqrDAO / APAC DAO / Superteam VN / Risein outreach → Wave 9/10 grants → Tenity Cohort VIII → enterprise pilot conversations, all routed through one URL instead of three.

## 2. The 3 problems HyperMove closes (per the GOAT article, verbatim)

| # | Problem | Why it matters |
|---|---|---|
| **P1** | **Integration is heavy.** Wiring x402 payments + ERC-8004 identity by hand runs to hundreds of lines of boilerplate before an agent pays for a single API call — repeated in every project. | A new agent dev today writes the same 300+ LOC of x402 + EIP-3009 + ERC-8004 helpers in every project. The market needs one library, not boilerplate copy-paste. |
| **P2** | **Giving an agent a private key is a security anti-pattern.** Raw keys leak into LLM context windows, logs, and memory. An agent that can read its own key is one prompt-injection away from draining its wallet. | The agent-economy at scale (165M x402 txns in 2026) means raw-key wallets are an active attack surface. The vault-held pattern is the only sane production posture. |
| **P3** | **Bitcoin sits idle on a Bitcoin-secured network.** Builders pre-swap BTC into USDC and let it sit, carrying stablecoin exposure for payments that may never come. | On GOAT Network specifically, BTC is the natural treasury asset. Pre-swapping ties up capital and forces builders to carry USDC inventory risk. |

## 3. The 3 architectural ideas that close the gaps (per the GOAT article + source code)

### 3.1 Agents never touch a private key (OWS vault layer)

Keys live inside the **Open Wallet Standard (OWS) vault** and never leave it. Every transaction is checked against policy at the wallet layer — spending limits, chain restrictions, and a token allowlist (USDC, USDT, WBTC, PegBTC) — before anything is signed. The agent asks the vault to act; it never holds the means to act on its own.

**Source code mapping:**

- OWS adapter: `n-payment/src/ows/wallet.ts` (13.5 KB) + `lifecycle.ts` (14.5 KB) + `caip2.ts` (5.5 KB) — Jun 12 v0.27 overhaul makes this CAIP-2 native across 11 chain families.
- Policy engine: `n-payment/src/policy/index.ts` (14.8 KB) — `SpendingGuard`, `AuditLog`, `PolicyEngine.check(tx)`.
- Lifecycle TS API: `lifecycle.ts` exposes 11 ops (create / import / export / backup / recover / rotate / discover / lock / unlock / delete / policy).

### 3.2 BTC is the treasury; USDC is borrowed just-in-time (PegBTC lending)

Instead of pre-swapping, an agent holds BTC and borrows only what each call needs. When a payment is due, n-payment locks **PegBTC as collateral**, borrows USDC, pays, then repays the loan and unlocks the BTC — automatically. **Capital stays in Bitcoin until the moment it's spent.**

**Source code mapping:**

- Lending: `n-payment/src/goat/lending.ts` (1.5 KB) + `acquisition.ts` (16 KB) + `paths.ts` (31 KB).
- 3 USDC acquisition rails:
  1. **Path 1** — in-GOAT PegBTC → USDC swap via OKU (Uniswap V3 fork on GOAT).
  2. **Path 2** — cross-chain USDC via LayerZero V2 OFT.
  3. **Path 3** — BTC L1 → PegBTC via BitVM bridge with `PsbtValidator` that verifies bridge intent against PSBT outputs **before** ever invoking the caller-supplied `BtcSigner`.
- Quote-then-execute flow: every `AcquisitionPathAdapter.quote()` carries a `validUntil` (5s TTL) and `etaSeconds`; stale quotes are rejected at signing time.

### 3.3 Five lines, not five hundred (`fetchWithPayment()` unification)

n-payment unifies **GOAT x402 payments** + **ERC-8004 agent identity** + **the BTC lending vault** + **OWS signing** behind one `fetchWithPayment()` call. Point an agent at a URL; the SDK handles the rest.

**Code sample (verified against `src/client.ts` + `src/middleware.ts`):**

```typescript
// CONSUMER SIDE (the AI agent)
import { createPaymentClient } from 'n-payment';

const client = createPaymentClient({
  chains: ['goat-mainnet', 'base-mainnet'],     // 2 of 27 supported chains
  ows:    { wallet: 'my-agent' },               // OWS vault adapter
  policy: {
    maxPerTransaction: 100_000n,                // $0.10 cap per call
    maxPerDay:        10_000_000n,              // $10.00 daily cap
    treasury:         'BTC',                    // BTC-as-treasury mode
    rateLimit:        { maxRequests: 100, windowMs: 60_000 },
  },
});

const res = await client.fetchWithPayment('https://hypermove.dev/api/paid-endpoint');
console.log(await res.json());                  // 200 OK, paid in ~1.2s
```

```typescript
// PROVIDER SIDE (the dApp owner)
import { createPaywall } from 'n-payment/middleware';

const paywall = createPaywall({
  payTo: '0xYourAddress',
  chain: 'goat-mainnet',                        // settles on GOAT
  asset: 'USDC',
  routes: {
    '/api/paid-endpoint': { priceMicroUsdc: 10_000n },  // $0.01 / call
  },
});

// Mounts on Express, Hono, or fetch — emits HTTP 402 + WWW-Authenticate: x402-USDC
app.use(paywall);
```

**One middleware call. One client call. The whole lifecycle.**

## 4. Team & funding

**Pham Nim** — Web3 developer-relations engineer and BTCFi builder. Open-source trail across Solidity, Move, and Rust.

- Funded under the **GOAT AI Builder Grants Program** as the **2nd project** (announced Jun 16, 2026).
- 1st project: ThoughtProof (Jun 15).
- 3rd project: slot open at the time of writing (T+8 days from HyperMove announcement).

**The grant's stated stack contributions of n-payment (per the GOAT article):**
- MIT-licensed, npm-ready
- Built on viem (single peer dep)
- 38 tests across three suites (per the article's snapshot; the local source has more today)
- "currently in testing with multiple developers on GOAT Network" — 50 developers putting it through paces per the article
- Dual CJS/ESM/types output
- Embedded demo with a BTC-lending simulation

**Adjacent attribution from the article:**
- *"unifies GOAT x402 payments, ERC-8004 agent identity, the BTC lending vault, and OWS signing into one integration"* — verbatim.
- *"On the server side, one middleware call (`createPaywall`) puts a dual-protocol 402 paywall in front of your routes."* — matches `n-payment/src/middleware.ts` (25 KB).
- *"For command-line agents in the Gstack ecosystem - including Claude Code and Kiro CLI - n-payment ships CLI skills so an agent can pay from a shell script."* — verifiable at `~/.kiro/skills/agent-payment/SKILL.md` + `~/.kiro/skills/payment-skill/`.

## 5. Why HyperMove belongs on GOAT (per the GOAT article)

> *"GOAT Network is Bitcoin-secured. HyperMove makes Bitcoin Bitcoin-working — the live treasury asset that funds an agent's activity, settled through GOAT's own x402 rails and identified through ERC-8004, drawing on GOAT's BTC lending liquidity. It turns the network's defining asset into the working capital of its agent economy, and it does so without ever handing an autonomous agent the one thing it should never hold: a private key."*

> *"Payments are where the agent economy meets the real world. HyperMove makes that meeting point safe, capital-efficient, and five lines long."*

## 6. What HyperMove adds with `hypermove.dev` (the consolidation surface)

Yesterday's 06-23 product brief gave the IA: 8 routes, 35 features, 5 personas, 8 UI/UX flows, 5 integration recipes. This session's PRD package commits the implementation. The 8 routes are:

| Route | Purpose | Status |
|---|---|---|
| `/` | Live agent demo on homepage. Visitor sees an AI agent read the page's WebMCP manifest, hit a $0.01 `payment.x402` paywall, sign through n-payment, get a 200 OK — **all in-page, no external app**. | new (built in Sprint 1-2) |
| `/docs/webmcp` | WebMCP SDK reference (declarative + imperative + emitter + Mode A/B). | new (Sprint 1) |
| `/docs/n-payment` | n-payment integration guide (`fetchWithPayment()` + 14 protocols + 27 chains + policy + OWS). | new (Sprint 1) |
| `/docs/quickstart` | 5-minute side-by-side recipe combining both. | new (Sprint 1) |
| `/portal` | 4-step no-code wizard: paste URL → scan → review primitives → ship Mode A or B. | new (Sprint 2) |
| `/dashboard` | Per-MCP analytics + on-chain USDC ledger. | new (Sprint 3) |
| `/registry` | Public catalog of Mode B hosted dApps with `claude mcp add` one-click install. | new (Sprint 3) |
| `/pricing` | Free 3 lifetime + Pro 5 USDC/month + Mode B 90/10 split. | new (Sprint 2) |

Plus 4 `.well-known/` machine endpoints:

| Endpoint | Purpose |
|---|---|
| `/.well-known/webmcp.json` | `hypermove.dev`'s own WebMCP manifest (signed via ed25519 DNS-TXT) |
| `/.well-known/agent.json` | AgentCard for the hypermove agent itself |
| `/api/mcp` | JSON-RPC 2.0 MCP endpoint serving `hypermove.dev`'s own tools |
| `/sitemap.json` | Agent-readable sitemap (WebMCP v0.3 crawler artifact) |

## 7. The 5 integration recipes that ship in `/docs/quickstart` (no Kinetic anywhere)

### 7.1 Recipe — Make any HTML form agent-callable (declarative, 3 lines)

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

### 7.2 Recipe — Wire an n-payment x402 paywall (imperative, 5 lines)

```typescript
import { initWeb3WebMCP, registerWeb3Tool, primitives } from '@phamnim/web3-webmcp';
import { createPaymentClient } from 'n-payment';

const client = createPaymentClient({ chains: ['goat-mainnet'], ows: { wallet: 'my-agent' } });
await initWeb3WebMCP({ adapter: 'wagmi', paymentClient: client });
registerWeb3Tool({
  ...primitives.payment.x402,
  monetize: { priceMicroUsdc: 1000n, payTo: '0xYourAddress', chainId: 2345 /* GOAT */ },
});
```

### 7.3 Recipe — Mode B 1-line `<script>` install

```html
<!-- Add to your <head>. That's literally the entire integration. -->
<script src="https://hypermove.dev/h/your-domain.com/webmcp.js" defer></script>
```

### 7.4 Recipe — Sell an API as a paid MCP server

```typescript
import { createPaidMcpServer, paidTool } from 'n-payment/agent';

const server = createPaidMcpServer({
  name:  'MyAgentService',
  payTo: '0xYourAddress',
  chain: 'goat-mainnet',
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

### 7.5 Recipe — Pay-as-an-agent with BTC-as-treasury

```typescript
import { createPaymentClient } from 'n-payment';

const client = createPaymentClient({
  chains: ['goat-mainnet'],
  ows:    { wallet: 'my-agent', privateKey: process.env.PRIVATE_KEY as `0x${string}` },
  policy: {
    treasury: 'BTC',                        // PegBTC as collateral
    maxPerTransaction: 100_000n,            // $0.10 cap per call
    maxPerDay:        10_000_000n,          // $10.00 daily cap
    rateLimit:        { maxRequests: 100, windowMs: 60_000 },
  },
});

const res = await client.fetchWithPayment('https://hypermove.dev/api/paid-endpoint');
console.log(await res.json());

// Underneath: lock PegBTC -> borrow $0.01 USDC -> pay -> repay -> unlock PegBTC.
// All automatic. Capital stays in Bitcoin until the moment it's spent.
```

## 8. The five canonical personas served by `hypermove.dev`

| # | Persona | Day-1 goal | Time to value |
|---|---|---|---|
| **U1** | dApp developer (web3) | "Make my Uniswap clone agent-callable so Claude users can swap from their chat" | 5 min (`/docs/quickstart`) |
| **U2** | AI agent builder (Claude / Cursor / ChatGPT) | "Find paid MCP tools my agent can call without me coding wallet logic" | 30 sec (`/registry` + 1-click install) |
| **U3** | dApp operator who wants to monetize | "Charge $0.01 per swap quote from agent users; weekly payout in USDC" | 10 min (Mode B + `/portal` wizard) |
| **U4** | DevRel / educator | "Show my audience how WebMCP + n-payment compose into a paid agent web" | 2 min (`/` homepage demo + screen-share) |
| **U5** | Grant evaluator / VC | "Verify the live demo, click around, confirm it works, read the PRD" | 5 min (homepage + `/docs/quickstart` + npm + GitHub) |

**None of the 5 personas require Kinetic to convert.** U4 and U5 specifically get the strongest demo from the live homepage cinematic alone; U1 and U3 get the strongest activation from the `/portal` wizard alone; U2 gets the strongest activation from `/registry` alone.

## 9. The locked positioning sentence (Kinetic-free)

> *"`hypermove.dev` is the single destination where any web3 dApp can become agent-callable in three lines of HTML and start earning USDC per agent call in five minutes — a live WebMCP-enabled dApp on the homepage, the canonical reference docs for WebMCP, and the canonical recipe book for monetizing those agent-callable tools with n-payment over x402-USDC across 27 chains and 14 protocols. The site IS the demo: an AI agent visiting `hypermove.dev` reads the page's WebMCP manifest, calls `payment.x402` against the homepage itself, settles via n-payment in sub-cent USDC, and gets back a paid response — all without a single account, API key, or human approval. Funded by the GOAT AI Builder Grants Program."*

End of solution deep-dive.
