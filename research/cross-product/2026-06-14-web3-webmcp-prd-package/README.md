# Session — Web3 WebMCP PRD Package (2026-06-14)

**Date:** 2026-06-14 (Sunday)
**Topic:** [cross-product](../README.md)
**Owner:** Pham
**Methodology:** brain-skill ingest of Tara's WebMCP talk (cached at `_ingest/2026-06-12-www-youtube-com-watch/`) + Chrome 146 WebMCP spec refresh + AutoResearch Q2 2026 + Gstack 15-frame + extends prior [`./2026-06-12-mcp-generator-skill/`](./2026-06-12-mcp-generator-skill/) session.

> **The product**: `@phamnim/web3-webmcp` — a TypeScript SDK that any web3 dApp installs to expose its actions as **declarative HTML attributes + imperative JavaScript tools** AI agents can call directly without DOM scanning. Ships with a **15-primitive web3 action catalog** (wallet connect, sign tx, switch chain, swap, lend, bridge, x402, etc.) + companion **MCP server emitter** so the same tool catalog works in-browser AND as a remote MCP server.

> **The locked sentence**: *"Tara at Google Chrome DevRel proved Web MCP cuts agent-website token cost by 89% (10,000 → 40 tokens) by replacing DOM-scan with structured tool calls. Web3 dApps need this 5x more than generic websites because their flows (wallet connect + chain switch + sign tx + EIP-712 typed data + multi-step settlement) are uniquely hostile to DOM-scan agents — every wallet popup is a token-burning context reset. The `web3-webmcp` SDK ships in 1 npm install: 3 lines of HTML attributes (declarative) or 5 lines of JS (imperative) make any dApp agent-callable, with 15 canonical web3 primitives + automatic MCP server companion + Chrome 146 WebMCP polyfill for older browsers. Gstack 43/45 — workspace 2nd-tier ship-ready. Sprint Sep 16-30 2026 (~52h after mcp-generator Sep 8-15 ships); v0.1.0 ships Sep 30 closing the 'web3 dApps unreachable for AI agents' gap that 13,000+ MCP servers on GitHub haven't filled."*

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|---|
| 1 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + 7 facts + headline architecture | 4 min |
| 2 | [`01-context-and-market.md`](./01-context-and-market.md) | Pham's existing MCP work + Web3 agentic-AI market state Q2 2026 + WebMCP deep-dive | 8 min |
| 3 | [`02-prd-master.md`](./02-prd-master.md) | **The full PRD**: 15 web3 primitives + declarative + imperative APIs + MCP server emitter + acceptance criteria | 14 min |
| 4 | [`03-implementation-tasks.md`](./03-implementation-tasks.md) | ~50 bite-sized tasks across 5 sub-PRDs A-E + sequencing | 8 min |
| 5 | [`04-gstack-and-pre-mortem.md`](./04-gstack-and-pre-mortem.md) | Gstack 43/45 + 5 Tigers / 5 Paper Tigers / 5 Elephants stress test | 7 min |

## Headline takeaways

1. **WebMCP is shipped in Chrome 146 Canary** (Feb 2026, Forbes coverage) — proposed web standard from Google Chrome team via Tara at DevRel. Two APIs: declarative (HTML attributes on `<form>` etc.) + imperative (`navigator.webMCP.registerTool()`).
2. **Web3 dApps benefit ~5x more than generic websites** — wallet popups, chain switches, EIP-712 signing, multi-step settlement flows are *uniquely hostile* to DOM-scan agents. Every wallet popup is a context reset that burns 5K+ tokens.
3. **The 15-primitive web3 action catalog** is the load-bearing claim. Any dApp doing swap / lend / bridge / NFT / DAO / staking / x402 falls into these 15 primitives. Standardizing them means **one AI agent works across every dApp that adopts `web3-webmcp`**, no per-dApp custom integration.
4. **Pham's existing stack is 80% there**: `mcp-generator` skill (designed Jun 12) + xrpl-builder MCP (23 tools) + n-payment SDK (27 chains) + arb-mem (paid x402 agent platform). The `web3-webmcp` SDK is the missing client-side piece that completes the agentic-web3 stack.
5. **The MCP server emitter** is the multi-mode unlock — same tool catalog works in-browser (WebMCP) AND as remote MCP server. dApps with Chrome 146 users get instant agent-ready UX; dApps with older browsers get polyfill via `@mcp-b/webmcp-polyfill`. Mode A (browser) for live UX; Mode B (server) for headless agents.
6. **Sprint Sep 16-30, 2026** (~52h, after mcp-generator ships Sep 8-15). v0.1.0 ships Sep 30. 5 sub-PRDs: A core SDK + B 15-primitive catalog + C MCP server emitter + D 3 reference dApps (xrpl-mpt + flare-fxrp + arb-mem-translator) + E Substack #X + Vietnamese tutorial.
7. **Distribution unlock**: any web3 project that adopts `web3-webmcp` becomes the canonical agent-callable version of itself. First-mover for Vietnamese ecosystem (sqrDAO, APAC DAO, Initia, GOAT, Celo, XRPL, Sui — every chain has dApps that need this).

## Locked first-and-only claims

1. **First web3-specific WebMCP SDK** — generic `@mcp-b/global` polyfill exists (Mintlify docs cited) but no web3-action-aware version
2. **First MCP server companion emitter** that automatically generates a remote MCP from in-browser declarative tools — single source of truth for both modes
3. **First Vietnamese-language WebMCP tutorial pipeline** — fits cross-product Anchor C 12-week tutorial pipeline

## What this session is NOT

- Not a polyfill — `@mcp-b/global` already exists; we ship a web3-aware *layer* on top
- Not a replacement for backend MCP servers (n-payment paid MCP) — it's the *client-side* sister
- Not chain-specific — works on any EVM + Solana + Sui + Cosmos chain via standard wallet adapters

## Cross-references

- Prior mcp-generator session: [`./2026-06-12-mcp-generator-skill/`](./2026-06-12-mcp-generator-skill/) (server-side MCP generator)
- Tara WebMCP video ingest: [`../../_ingest/2026-06-12-www-youtube-com-watch/`](../../_ingest/2026-06-12-www-youtube-com-watch/)
- arb-mem live demo (translator agent — first reference dApp): `/Users/phamdat/privacy/arb-mem/examples/translator/`
- Source code: `/Users/phamdat/payment/n-payment/src/agent/mcp-server.ts` + `/Users/phamdat/initia/xrpl-builder` (existing MCP infrastructure to extend)

End of README.
