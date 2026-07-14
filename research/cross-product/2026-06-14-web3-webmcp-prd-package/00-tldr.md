# 00 — TL;DR

> *"`@phamnim/web3-webmcp` is a 1-npm-install SDK that any web3 dApp uses to expose its actions to AI agents — 3 lines of HTML attributes (declarative) or 5 lines of JS (imperative) make any dApp agent-callable. Ships with a 15-primitive web3 action catalog (wallet connect, sign tx, switch chain, swap, lend, bridge, x402, etc.) + automatic MCP server companion emitter so the same tool catalog works in-browser (Chrome 146 native + polyfill for older) AND as a remote MCP server. Gstack 43/45. Sprint Sep 16-30, 2026. v0.1.0 ships Sep 30 — closing the 'web3 dApps unreachable for AI agents' gap."*

## The problem WebMCP solves (Tara's framing, validated by Pham's analysis)

A user types in a Chrome AI sidebar: *"Buy 2 tickets to the Afro Beats Festival."* The agent must:

1. Pass entire DOM to the model (5K-50K tokens)
2. Parse accessibility tree (1K-10K tokens)
3. Take screenshot, analyze visual elements (image-token-heavy)
4. Compute click coordinates pixel-by-pixel
5. Click — and pray the page didn't shift due to ads loading

For a **generic website** this is brittle. For a **web3 dApp** this is *catastrophic*:

| Web3-specific friction | Why DOM-scan fails |
|---|---|
| Wallet connect popup | Pop-up isn't in the DOM the agent scanned |
| Chain switch dialog | Browser-level, not page-level |
| EIP-712 typed-data signing | Wallet-internal flow, opaque to DOM |
| Multi-step settlement (approve → swap → confirm) | Each step changes DOM; agent loses context |
| Slippage warnings, gas estimation | Pre-flight info often hidden until hover |
| Cross-chain bridges | Multiple iframes, postMessage flows |

**WebMCP fixes this** by letting the dApp say: *"Here are my 15 actions. Don't scan my DOM. Call these tools directly."*

## The product in one paragraph

> *"`@phamnim/web3-webmcp` is a TypeScript SDK + companion MCP server emitter for web3 dApps. Install once, declare your dApp's actions via HTML attributes (declarative API for forms / buttons) or `navigator.webMCP.registerTool()` (imperative API for complex flows). The SDK ships a canonical 15-primitive web3 action catalog (wallet connect, sign tx, switch chain, swap, lend, bridge, NFT, DAO, stake, ERC-8004 read, x402 paid call) so AI agents (Gemini in Chrome, Claude Desktop, Cursor, OpenAI Agent SDK) can call any dApp's actions using the same tool names and JSON schemas. Polyfilled via `@mcp-b/webmcp-polyfill` for non-Chrome-146 browsers. The companion MCP server emitter auto-generates a remote MCP server from the same declarations, so the same tool catalog works in-browser (live UX) and headless (server-side). Reference dApps shipped Day-1: arb-mem translator, xrpl-mpt issuance, flare-fxrp bridge."*

## The 7 facts that drive the design

1. **Chrome 146 ships WebMCP natively** (Feb 2026, Forbes covered, Tara DevRel demo). Standard is in early-preview, will change weekly. Polyfill `@mcp-b/global` already exists for older browsers.
2. **Two APIs**: declarative (HTML attributes on `<form>` etc., browser auto-generates JSON schema) + imperative (`navigator.webMCP.registerTool({ name, description, schema, execute })`).
3. **15 web3 action primitives** are the load-bearing claim — they cover ~80% of what a web3 user does. Standardizing them = one AI agent works across every dApp that adopts.
4. **Pham's existing stack** has 4 of 5 building blocks already: mcp-generator skill (Jun 12 design) + xrpl-builder MCP (23 tools) + n-payment SDK (27 chains) + arb-mem (live agent paid platform). The 5th (client-side WebMCP) is what this PRD adds.
5. **MCP server companion emitter** is the multi-mode unlock — declarations → both browser tool registration AND remote MCP server. Same catalog, two surfaces.
6. **Effort**: ~52 hours over 2-week sprint. Sprint Sep 16-30, 2026 (after mcp-generator Sep 8-15). v0.1.0 ships Sep 30.
7. **Distribution**: any web3 project (Initia, GOAT, XRPL, Sui, Celo, Solana, EVM, Cosmos) gets agent-ready UX in 1 npm install + 5 minutes of integration.

## The 15 primitive web3 actions (the canonical catalog)

| # | Tool name | Purpose | Declarative or Imperative |
|---|---|---|---|
| 1 | `wallet.connect` | Connect wallet, return address | Imperative (multi-wallet) |
| 2 | `wallet.disconnect` | Disconnect | Imperative |
| 3 | `chain.switch` | Switch to chainId | Imperative |
| 4 | `tx.send` | Send raw transaction | Imperative |
| 5 | `tx.signMessage` | Sign arbitrary message | Imperative |
| 6 | `tx.signTypedData` | EIP-712 typed-data sign | Imperative |
| 7 | `payment.send` | Send token / native | Declarative (form) |
| 8 | `payment.x402` | Call x402 paid endpoint | Imperative |
| 9 | `swap.execute` | Token swap (Uniswap-style) | Declarative (form) |
| 10 | `lend.deposit` / `lend.borrow` / `lend.repay` | Aave-style lending | Declarative |
| 11 | `nft.buy` / `nft.list` / `nft.transfer` | NFT actions (OpenSea-style) | Mixed |
| 12 | `bridge.send` | Cross-chain bridge | Imperative |
| 13 | `dao.vote` | Governance vote | Declarative |
| 14 | `stake.deposit` / `stake.withdraw` | Staking | Declarative |
| 15 | `reputation.read` (ERC-8004) | Read agent identity / reputation | Imperative |

Each primitive ships with:
- Standardized JSON schema
- Default human-readable description
- Pre-built integration examples (Uniswap V3 router, Aave V3, OpenSea Seaport, etc.)
- Wallet-adapter-agnostic execution (works with wagmi, RainbowKit, Privy, Wallet Connect)

## What ships in v0.1.0 (Sep 30, 2026)

- npm package `@phamnim/web3-webmcp` (~1,200 LOC + tests)
- 15 primitive tool definitions (catalog)
- Declarative API HTML attribute parser
- Imperative API wrapper + helpers
- Companion MCP server emitter (auto-generates remote MCP from declarations)
- 3 reference dApps:
  - arb-mem translator (paid x402 demo)
  - xrpl-mpt issuance (RWA tokenization demo)
  - flare-fxrp bridge (cross-chain demo)
- Substack #X bilingual: "Web3 needs WebMCP 5x more than generic websites — here's the canonical SDK"
- Vietnamese tutorial (Week-X of 12-week pipeline)

## Why this scores Gstack 43/45

13 frames at 3/3 (cash-flow, convergence, only-X, leader, anti-establishment, reflexive, burden-of-proof, optionality, structural-forcing, convenience, composability, contrarian, reflexive-momentum). 2 at 2/3 (F4 leader pre-traction, F14 cyclical timing). Path to 45/45 once 100+ dApps adopt + Chrome 146 graduates from preview.

End of TL;DR.
