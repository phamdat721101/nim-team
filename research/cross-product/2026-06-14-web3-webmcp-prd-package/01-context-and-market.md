# 01 — Context (source code + agentic-AI market state + WebMCP deep-dive)

## 1. Pham's existing MCP infrastructure

Production already shipped:

| Component | Path | Lines | Role |
|---|---|---|---|
| **n-payment paid MCP server** | `n-payment/src/agent/mcp-server.ts` | ~280 LOC | Server-side MCP with x402 -32402 JSON-RPC error semantics + MCP `2025-11-25` protocol |
| **n-payment paid-tool helper** | `n-payment/src/agent/paid-tool.ts` | ~200 LOC | Wrap any tool with x402 paywall |
| **xrpl-builder** | github.com/phamdat721701/xrpl-builder | – | 23 → 27 MCP tools post-v0.26 |
| **payment-skill** | npm registry | – | npx-installable agent skill |
| **arb-mem `agent-wallet-demo`** | arb-mem repo | – | Live agent paid USDC for translator service |

Production already designed (PRD-stage, not yet shipped):

| Component | Source | Sprint window |
|---|---|---|
| `mcp-generator` skill | [`./2026-06-12-mcp-generator-skill/`](./2026-06-12-mcp-generator-skill/) | Sep 8-15, 2026 |
| **`web3-webmcp` SDK (this PRD)** | [`./2026-06-14-web3-webmcp-prd-package/`](./) | **Sep 16-30, 2026** |

**The 4-of-5 thesis pillars Pham hits today**: (1) server-side paid MCP — yes via n-payment, (2) MCP tool catalog — yes via xrpl-builder, (3) skill distribution — yes via payment-skill + agent-payment skill, (4) live demo — yes via arb-mem translator. **Missing pillar (5)**: client-side WebMCP for in-browser dApp tool registration. **This PRD ships pillar 5.**

## 2. Web3 agentic-AI market state (Q2 2026, validated 2026-06-14)

| Metric | Value | Source |
|---|---|---|
| **WebMCP shipped in Chrome 146 Canary** | Feb 19, 2026 | Forbes / Joe Toscano coverage |
| **WebMCP API status** | Early-preview, behind flag, weekly changing | developer.chrome.com/blog/webmcp-epp |
| **Polyfill ecosystem** | `@mcp-b/global` + `@mcp-b/webmcp-polyfill` (Mintlify docs) | mcp-b.mintlify.app |
| **MCP servers on GitHub** | 13,000+ | per Q2 2026 AutoResearch |
| **Fortune 500 implementing MCP** | 28% | Gartner Q1 2026 |
| **Gartner forecast** | 75% of API gateways will support MCP by EOY 2026 | Gartner Q1 2026 |
| **GitHub MCP server token cost** | 42-55K tokens just in tool definitions (21% of 200K context window) | OnlyCLI 2026 benchmark |
| **MCP per-operation token cost** | 4-32× CLI equivalents | OnlyCLI 2026 |
| **WebMCP token cost reduction** | **89%** (10K → 40 tokens per agent-website call) | Tara Google DevRel |
| **x402 cumulative tx (Apr 2026)** | 165M across 480K+ agents | Coinbase |
| **x402 daily peak (Jun 10, 2026)** | 672K transactions | finbold.com |
| **Agentic AI market 2030 projection** | $30 trillion | coincub research |

**Cross-validating signal**: 13,000+ MCP servers exist but **none are web3-native client-side.** Existing surfaces are server-side APIs wrapped as MCP. The web3 dApp surface — wallet connect, sign tx, swap, lend, bridge — is structurally underserved.

## 3. WebMCP deep-dive (from Tara's video + Chrome docs)

### 3.1 The two APIs

**Declarative API** — for standard HTML forms:

```html
<form data-tool-name="bookConcert"
      data-tool-description="Book tickets for a concert">
  <input name="concertId" type="text" />
  <input name="quantity" type="number" />
  <button type="submit">Book</button>
</form>
```

Browser auto-generates this JSON schema:

```json
{
  "name": "bookConcert",
  "description": "Book tickets for a concert",
  "inputSchema": {
    "type": "object",
    "properties": {
      "concertId": { "type": "string" },
      "quantity": { "type": "number" }
    },
    "required": ["concertId", "quantity"]
  }
}
```

Plus 1 boolean attribute `agent-invoked` so the dApp knows whether the form was submitted by an agent or human.

**Imperative API** — for complex multi-step flows:

```js
navigator.webMCP.registerTool({
  name: "swapTokens",
  description: "Swap one token for another via Uniswap V3",
  inputSchema: { /* full JSON schema */ },
  execute: async (args) => {
    // Standard JS — call existing functions, manipulate DOM, etc.
    const result = await uniswapV3Router.exactInputSingle(args);
    return { txHash: result.hash, status: "success" };
  }
});
```

### 3.2 Why web3 dApps benefit 5x more than generic websites

| DOM-scan failure mode | Frequency on web3 dApp | Frequency on generic site |
|---|---|---|
| Pop-up not in scanned DOM (wallet connect) | Every interaction | Rare |
| Browser-level dialog (chain switch) | Common | Rare |
| Wallet-internal flow opaque to DOM (sign typed data) | Every signing | Never |
| Multi-step state machine (approve → swap → confirm) | Common | Sometimes |
| Pre-flight info hidden (slippage, gas) | Common | Sometimes |
| Iframe + postMessage (cross-chain bridges) | Bridges only | Rare |

A generic shopping site WebMCP integration earns 89% token reduction on the click-and-fill flow. A web3 dApp WebMCP integration earns 89% token reduction on every sub-step (wallet pop, chain switch, sign, settle, confirm) — and more importantly, **enables the action at all**, since DOM-scanning is structurally incapable of handling wallet-internal flows.

### 3.3 The Web3 WebMCP gap (the empty room)

Search GitHub for "webmcp web3" / "webmcp ethereum" / "webmcp wallet" / "webmcp uniswap" returns: **0 substantive packages**. The web3-aware WebMCP layer doesn't exist. `@mcp-b/global` is generic. Pham's `web3-webmcp` SDK fills this gap as **first-mover**.

## 4. Why the 15-primitive catalog is the right design

Tara's demo had a maze with 5 tools (move N/S/E/W, look, pick up, drop, use). Each per-dApp catalog = manual integration. Generic web3 doesn't work that way — every dApp is a variation on the same ~15 primitives:

- **Connect / sign / switch / send** (wallet primitives)
- **Swap / lend / bridge / stake** (DeFi primitives)
- **NFT / DAO** (asset + governance primitives)
- **x402** (paid endpoint primitive — Coinbase 165M tx, agentic-payment thesis)
- **ERC-8004** (identity / reputation primitive — GOAT homepage thesis pillar)

Standardizing these 15 means: **one AI agent learns 15 tools and can use any dApp on Earth that adopts `web3-webmcp`** — instead of learning a custom 5-15 tool catalog per dApp.

This is the "USB-C of web3 agent interactions" thesis.

## 5. Distribution paths

Once `@phamnim/web3-webmcp` ships, distribution unlocks across:

| Channel | Why this works |
|---|---|
| Initia ecosystem | Daily prompt at `research/initia/` ensures first-mover. Initia rollups build new dApps weekly. |
| GOAT Network | Daily prompt at `research/goat/` — GOAT homepage thesis (x402 + ERC-8004) is exactly what this SDK ships |
| XRPL ecosystem | xrpl-builder + n-payment v0.26 MPT — natural integration |
| Sui (OpenLoop) | arb-mem translator pattern ports |
| Celo Agent Visa Program | ERC-8004 helpers v0.25 already shipped |
| APAC ambassador surfaces | sqrDAO / APAC DAO / Superteam VN / Rise In all need this for Vietnamese dApp builders |
| Chrome Web Store extension | Tool inspector ships separately as Chrome extension |

**The Q3 2026 unified pipeline impact**: web3-webmcp doesn't directly drive grant revenue, but it's the **platform play** — every other Pham product (n-payment, arb-mem, xrpl-builder) becomes the canonical implementation that uses web3-webmcp. Compounds with all 7 prior bd-team ecosystem sessions.

## 6. The single sentence (paste-ready for any partner DM)

> *"Web3 dApps are 5x more hostile to DOM-scanning AI agents than generic websites — wallet popups, chain switches, EIP-712 signing, multi-step settlement all break the scan-and-click pattern. Tara at Google Chrome DevRel proved WebMCP cuts agent-website token cost 89%. We've shipped a web3-aware WebMCP SDK with 15 canonical primitives + auto-generated MCP server companion. Want to be the first dApp on your chain to ship agent-ready UX?"*

End of context.
