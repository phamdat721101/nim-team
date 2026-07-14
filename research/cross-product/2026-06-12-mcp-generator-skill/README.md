# 2026-06-12 — `mcp-generator` skill — design + Gstack + token-cost optimization for XRPL & Flare

**Date:** 2026-06-12  ·  **Owner:** Pham  ·  **Topic:** cross-product (composes XRPL + Flare + n-payment + xrpl-builder + payment-skill + skills-meta)  ·  **Methodology:** brain-skill ingestion + AutoResearch + Gstack 15-frame + create-prd  ·  **Builds on:** 2026-06-11 XLS-x402 anchor · 2026-06-12 MPT deep-dive · 2026-06-09 AI-native upgrade plan · 2026-06-07 AI-as-employee frame

## Why this session exists

The user pointed at a YouTube talk by **Tara (Google Chrome DevRel)** about **Web MCP** ([brain-skill ingest](../../_ingest/2026-06-12-www-youtube-com-watch/)) — the Chrome 146+ proposed standard that lets websites expose tools to in-browser AI agents instead of forcing them to do screen-scraping with full DOM + accessibility tree + screenshots.

Then asked: design an **`mcp-generator` skill** that helps projects in the **XRPL + Flare ecosystems** spin up MCP servers AI agents can call, optimized to **save token cost**.

That request lands at the intersection of three tailwinds:

1. **MCP volume explosion** — 13 000+ MCP servers on GitHub, 28 % of Fortune 500 implementing MCP, Gartner says 75 % of API gateways will support MCP by EOY 2026 (calmops.com May 2026).
2. **Token-cost emergency** — GitHub's official MCP server consumes **42 000-55 000 tokens in tool definitions alone** (~21 % of a 200K context window before any prompt is sent); OnlyCLI's 2026 benchmark put MCP at **4-32 × per-operation token cost vs equivalent CLI tools** (getunblocked.com Aug 2026).
3. **Web MCP just landed** — Chrome 146 (Apr 2026) ships flag-gated Web MCP; growwstacks.com benchmark: **screenshot-based UI scraping costs ~10 000 tokens vs ~40 tokens via Web MCP = 89 % reduction**.

Plus our portfolio context:
- We already ship `n-payment/src/agent/mcp-server.ts` — paid MCP with x402 settlement (`-32402` JSON-RPC code) — pinned to MCP `2025-11-25`
- We already ship `xrpl-builder` MCP (23 tools) and `payment-skill` (npx-installable)
- We already ship `n-payment/src/flare/` (8 files: `bridge`, `direct-minting`, `gasless`, `x402`, `state`, `client`, `abis`, `index`)
- The Flare ecosystem has a docs-only MCP server (`dev.flare.network/network/guides/flare-developer-hub-mcp-server`) but **NO operational MCP** for FAssets / FTSO / state-connector
- The XRPL ecosystem has 5+ MCP servers (lgcarrier / tamago-labs / tedlikeskix / RomThpt / AgentTrust) but each is hand-rolled; none compose with x402 paid tools out of the box; none run Web MCP companions

That's the gap. **An `mcp-generator` skill that takes an API/manifest → outputs a token-cost-optimized MCP server pre-wired for x402, XRPL stdlib, Flare stdlib, and a Web MCP companion is the missing primitive in the ecosystem.**

## Files in this session

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + 4 anchor moves + Gstack aggregate | ~210 |
| 1 | [`01-video-deep-dive.md`](./01-video-deep-dive.md) | Tara's WebMCP talk — 6 takeaways + APIs + cost data | ~190 |
| 2 | [`02-mcp-landscape-and-token-cost.md`](./02-mcp-landscape-and-token-cost.md) | Q2 2026 MCP state + 8 token-cost optimization techniques | ~250 |
| 3 | [`03-source-code-context.md`](./03-source-code-context.md) | What we already ship (mcp-server.ts + xrpl-builder + 8 Flare files) | ~180 |
| 4 | [`04-design-mcp-generator-skill.md`](./04-design-mcp-generator-skill.md) | Skill API + manifest schema + 8 optimizations baked in | ~340 |
| 5 | [`05-gstack-15-frame.md`](./05-gstack-15-frame.md) | 5 candidate designs scored; locked top 3 | ~240 |
| 6 | [`06-pre-mortem-and-self-review.md`](./06-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants | ~210 |
| 7 | [`07-roadmap-and-pipeline.md`](./07-roadmap-and-pipeline.md) | 30-day sprint + 90-day pipeline + grant submissions | ~200 |

**Total ~1 820 lines.** Net new engineering effort: **~50h over 7-day sprint window** (alternate dates: Sep 8-14 2026 after MPT v0.26 ships Sep 7; or compressed to 5-day weekend sprint).

## Locked sentence (memorize)

> *Tara at Google Chrome DevRel proved Web MCP cuts agent-website token cost by 89 % (10 000 → 40 tokens). Anthropic + OpenAI + Cloudflare + GitHub MCP servers prove that hand-rolled MCP servers cost 4-32 × the per-operation tokens of equivalent CLI tools, with the official GitHub MCP server alone consuming 42-55 K tokens in tool definitions. Ripple just launched the XRPL AI Starter Kit; Flare has a docs-only MCP server but zero operational MCP. We have the only stack in the market with paid-MCP-x402-server in production (`n-payment/src/agent/mcp-server.ts`), 23-tool XRPL MCP (`xrpl-builder`), 8-file Flare operational library (`n-payment/src/flare/`), and an npx-installable skills distribution channel (`payment-skill`). The `mcp-generator` skill takes a project's API spec or manifest and outputs a token-cost-optimized MCP server in 60 seconds — schema-compressed by default, tool-search instead of tool-dump, structured-content responses, optional Web MCP companion for in-browser flows, x402 paid tools wired via n-payment, and pre-built XRPL + Flare stdlibs that any project in either ecosystem can mount with one command. We become the canonical MCP-on-XRPL-and-Flare distribution mechanism — the cheapest path for any builder to make their product agent-ready with token-cost economics that beat hand-rolled MCP by 60-90 %.*

## The four anchor moves

| Anchor | What ships | Sprint | Effort |
|---|---|---|---|
| **A1** `mcp-generator` skill v0.1 | npx-installable skill with `init` wizard + manifest schema + token-cost-optimized server template + xrpl-builder + Flare stdlib mounts + x402 wiring | Sep 8-12 2026 | ~28h |
| **A2** Web MCP companion generator | optional `--web-mcp` flag adds in-browser tool registration alongside server-side MCP | Sep 12-13 | ~8h |
| **A3** Reference deployments — 2 production servers | `xrpl-mpt.phamnim.dev/mcp` (issue-MPT paid MCP) + `flare-fxrp.phamnim.dev/mcp` (mint fXRP paid MCP) | Sep 13-14 | ~8h |
| **A4** Substack #12 + 1 Vietnamese tutorial | "How to make your XRPL/Flare project agent-ready in 60 seconds with mcp-generator" | Sep 14-15 | ~6h |

## Gstack 15-frame aggregate score

**~43/45** — workspace 2nd-tier ship-ready, ties OpenLoop / Venice v0.27 / arb-loop heavy. F4 (leader-in-growing-space) and F2 (convergence) and F11 (composability) all 3/3. Detail in [`05-gstack-15-frame.md`](./05-gstack-15-frame.md).

## How this composes with the rest of the workspace

| Surface | What this session unblocks |
|---|---|
| **n-payment** | New downstream consumer: `mcp-generator` becomes the canonical way to ship n-payment-paid MCP servers to other builders |
| **xrpl-builder** | Promoted from "our 23-tool MCP" to "**the** XRPL stdlib for the ecosystem"; cited by every generated XRPL MCP server |
| **payment-skill** | Sister skill — both follow the same `npx skills add <skill>` distribution pattern; cross-link in both READMEs |
| **OpenX / OpenLoop / arb-loop** | Each can use mcp-generator to expose their own product as a paid MCP server (e.g., `openloop_mcp` for hire-an-agent flow) |
| **2026-06-12 MPT session (yesterday)** | v0.26 MPT module becomes the headline payload for the first generated server — `xrpl-mpt.phamnim.dev/mcp` issues + sends MPT via paid tools |
| **2026-06-11 XLS-x402 session** | The MCP server template emits an XLS-x402-compatible payment envelope by default — closes the loop on the standards work |
| **2026-06-09 AI-native upgrade plan** | The `mcp-generator` skill itself joins the bd-team brain as a skill we use to ship our own internal paid endpoints |

## What this session does NOT do

- ❌ Ship code (this is the design + Gstack + roadmap package; engineering follows in the Sep 8-15 sprint)
- ❌ Replace FastMCP / Cloudflare McpAgent / Anthropic mcp SDK (we sit ON TOP of these, with token-cost + XRPL/Flare/x402 layered on)
- ❌ Implement Web MCP browser-side spec (we ship a generator that emits Web MCP code; the actual Web MCP runtime is Chrome's)
- ❌ Replace `xrpl-builder` (we use it as a stdlib import; xrpl-builder stays its own repo)
- ❌ Cover every chain (XRPL + Flare are the locked Tier-1; other chains via plugin in v0.2)

## Day-1 measure of success

After Day 1:
- Topic + session folder live ✅
- 4 anchors locked
- DM drafted to Roman Thpt (XLS-547 author + `RomThpt/mcp-xrpl` maintainer): *"Building an mcp-generator skill that imports your XRPL MCP work as a stdlib option; want to align on tool naming + schema conventions"*
- DM drafted to Tara at Chrome DevRel: *"Watched your DevRel talk; building a generator that emits Web MCP companion code — would love early-access program feedback"*
- DM drafted to Flare DevRel: *"You have docs-MCP but no operational MCP; mcp-generator + n-payment/src/flare can ship one in a weekend; partner?"*

If those three DMs go out + skill skeleton commits to `phamdat721701/mcp-generator` by Jun 19, this session is a hit.
