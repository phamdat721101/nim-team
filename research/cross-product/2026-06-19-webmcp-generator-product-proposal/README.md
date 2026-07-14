# 2026-06-19 — WebMCP Generator Product Proposal (`webmcp.phamnim.dev` + n-payment monetization)

> **Locked sentence:** *"Pham's prior 3 WebMCP sessions (Jun 12 mcp-generator skill 42/45 + Jun 14 web3-webmcp-prd 39/45 + Jun 17 honest-web v0.2 43/45) all designed pieces of the WebMCP product but stopped at skill / portal / honesty schema. This session ships the **end-user-facing product**: paste any URL → site analyzes the page once via Cloudflare Browser Run + LLM → generates `.well-known/webmcp.json` + `webmcp-tools.js` bundle → site owner gets self-host bundle OR opts into hosted proxy at `proxy-webmcp.phamnim.dev/[domain]` → every tool can be `paidTool({ price: 0.001n })` via n-payment SDK so site owners monetize agent calls in USDC. **Honest Gstack 39/45**. 14-day mini-sprint Aug 11-24 ships the MVP with ~1900 LOC additive + 1 new domain + 3 deploy targets (Vercel + Cloudflare + n-payment npm)."*

## What this package is

A **product proposal** turning Pham's existing WebMCP skill into a buyer-facing tool at `webmcp.phamnim.dev`. The differentiator vs scraping APIs (Bright Data / Cloudflare Browser Run) is structural: **the generator emits a self-describing tool surface that agents invoke without DOM scanning** — solving the ClaudeBot 10,600:1 crawl-to-refer ratio at the publisher layer, not the agent layer.

The proposal extends 3 prior sessions:
- [`../cross-product/2026-06-12-mcp-generator-skill/`](../cross-product/2026-06-12-mcp-generator-skill/) — manifest-to-MCP skill (already shipped pattern)
- [`../cross-product/2026-06-14-web3-webmcp-prd-package/`](../cross-product/2026-06-14-web3-webmcp-prd-package/) — Web3 portal architecture
- [`../cross-product/2026-06-17-webmcp-honest-web-for-agents/`](../cross-product/2026-06-17-webmcp-honest-web-for-agents/) — honesty schema + signature + proxy

…and adds the missing 4th piece: **the URL → WebMCP scan-and-generate flow + paid-tool monetization wiring**.

## Files

| # | File | Purpose | Reading time |
|---|---|---|---|
| 0 | [`00-source-context-and-prior-work.md`](./00-source-context-and-prior-work.md) | Inventory of 3 prior WebMCP sessions + n-payment MCP surface (8 files / 40 matches) | 5 min |
| 1 | [`01-market-intelligence-q3-2026.md`](./01-market-intelligence-q3-2026.md) | Full agentic market state: x402 metrics + WebMCP adoption + Cloudflare blocking | 6 min |
| 2 | [`02-design-and-gstack.md`](./02-design-and-gstack.md) | 7 motions × 15-frame; honest scoring; lock top 3 | 6 min |
| 3 | [`03-locked-implementation-plan.md`](./03-locked-implementation-plan.md) | 14-day mini-sprint Aug 11-24 with file deliverables + n-payment integration spec | 7 min |
| 4 | [`04-acceptance-criteria.md`](./04-acceptance-criteria.md) | Day-14 ship-gate + Day-30 KPIs | 4 min |

## The 3 locked anchors (Gstack 39/45 honest)

| # | Anchor | Score | Sprint | Outcome |
|---|---|---|---|---|
| **A1** | **URL → WebMCP generator (scan-once + LLM-analyze + emit bundle)** | **40/45** | Aug 11-17, ~30h | Site owner pastes URL → 60-90s later gets `.well-known/webmcp.json` + `webmcp-tools.js` |
| **A2** | **Hosted proxy at `proxy-webmcp.phamnim.dev/[domain]`** (per Jun 17 F3 design) | **38/45** | Aug 18-21, ~16h | Sites that can't self-host get a hosted WebMCP frontend wrapping Bright Data |
| **A3** | **n-payment paidTool integration** — every generated tool can be paid in USDC | **40/45** (tied A1) | Aug 22-24, ~12h | One-line `monetize: { price: '0.001 USDC' }` field generates `createPaidMcpServer` integration |

**Aggregate Gstack 39/45** (honest, calibrated; pre-traction floors apply per workspace audit Gap 3).

## What this composes with (cross-product picture)

```
   webmcp.phamnim.dev (NEW — this proposal)
        ↓
   generates → .well-known/webmcp.json + webmcp-tools.js
        ↓
   composes with → @phamnim/agent-payment skill (n-payment SDK)
        ↓
   monetized via → x402 paidTool from n-payment v0.28+
        ↓
   discovered via → @bxHyperMove (paid-mcp.phamnim.dev directory, per Jun 18 GTM)
        ↓
   serves → AI agents (Claude/Cursor/Kiro/n-payment SDK consumers)
```

## What's NOT in this proposal

- ❌ A new MCP standard — sticks with existing `mcp.schema.org` MCP spec
- ❌ Custom DOM scraper — uses Cloudflare Browser Run + Bright Data proxy (per Jun 17 F3)
- ❌ Sui/Walrus/decentralized hosting — webmcp.phamnim.dev is centralized; sites that want decentralization self-host
- ❌ Browser extension Day-1 — Chrome 146 native already supports navigator.webMCP
- ❌ Custom auth/identity system — defers to ed25519 DNS-TXT signature from Jun 17 F1 design

## Single-line decision rule

If at Day-7 (Sun Aug 17) the URL → WebMCP generator can't successfully process 5 of 7 standard test sites (e-commerce + blog + SaaS + DeFi dApp + dashboard + form-heavy + JS-SPA), defer A2 (proxy) to Aug 25-29 standalone mini-sprint and ship A1 + A3 only.

End of README.
