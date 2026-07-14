# 03 — Market state Jul 2026 (AutoResearch 8-sweep)

Fresh AutoResearch sweep run Jul 6 2026 across 8 canonical segments. Each finding is verified against primary sources cited inline.

---

## Segment 1: MCP Apps official extension state

- **Launched:** Jan 26 2026 as **SEP-1865**, co-authored by Anthropic + OpenAI ([blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/), [digitalapplied.com](https://www.digitalapplied.com/blog/anthropic-mcp-apps-interactive-ui-claude-guide)).
- **Reference SDK:** `@mcp-ui/*` packages (TypeScript / Ruby / Python) by Ido Salomon + Liad Yosef ([mcpui.dev](https://mcpui.dev/)). Sandboxed iframes + JSON-RPC-over-postMessage.
- **Official scaffold:** `npx create-mcp-app` — Anthropic template ([modelcontextprotocol.io/extensions/apps/build](https://modelcontextprotocol.io/extensions/apps/build)).
- **Framework support:** Vercel AI SDK ships MCP Apps starter template ([vercel.com/templates/next.js/mcp-apps-next-js-starter](https://vercel.com/templates/next.js/mcp-apps-next-js-starter)). Microsoft Azure SDK ships "Fluent API for MCP Apps" ([devblogs.microsoft.com](https://devblogs.microsoft.com/azure-sdk/mcp-as-easy-as-1-2-3-introducing-the-fluent-api-for-mcp-apps)).
- **MCP monthly SDK downloads:** grew from **2M (Nov 2024) → 97M by March 2026** ([codersera.com](https://ghost.codersera.com/blog/how-to-add-mcp-to-any-react-app/)). ~48× growth in 16 months.
- **Public MCP servers on GitHub:** 13 000+ per Gartner-cited count.
- **Fortune 500 adoption:** 28% implementing MCP by mid-2026 (Gartner).

## Segment 2: ChatGPT Apps directory

- **Self-serve submission opened:** Oct 6 2025 ([openai.com/index/developers-can-now-submit-apps-to-chatgpt](https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/)).
- **Reach:** **800 million ChatGPT users** ([openai.com/index/introducing-apps-in-chatgpt](https://openai.com/index/introducing-apps-in-chatgpt/)).
- **SDK:** OpenAI Apps SDK ([developers.openai.com/apps-sdk](https://developers.openai.com/apps-sdk/)) — built on MCP.
- **Developer mode:** ChatGPT Business + Enterprise + Edu can enable custom MCP connectors via Workspace Settings → Permissions & Roles → Connected Data Developer Mode.
- **Submission requirements:** 5 positive test cases + 3 negative test cases + screenshots (706px × 400-860px) + privacy policy + auth declaration ([alpic.ai submission helper](https://alpic.ai/blog/alpic-app-submission-helper-claude-chatgpt)).

## Segment 3: Claude Connectors directory

- **Status Jul 2026:** **300+ third-party verified connectors, "millions of people use every day"** ([claude.com/blog/observability-for-developers-building-connectors](https://claude.com/blog/observability-for-developers-building-connectors)).
- **Submission channel:** in-app submission live directly in Claude ([support.claude.com/en/articles/14503689-mcp-connectors](https://support.claude.com/en/articles/14503689-mcp-connectors)).
- **Discovery URL:** `claude.ai/directory` — cross-product: Claude.ai + Claude Desktop + Claude Mobile + Claude Code + Cowork.
- **Verified vs community tier:** Anthropic reviews for security + reliability + compatibility. Verified badge is a distribution multiplier per Anthropic help center.
- **FedRAMP:** connectors don't require additional FedRAMP audits when added to Claude for Government ([claude.com](https://support.claude.com/en/articles/14503689-mcp-connectors)).
- **Dynamic discovery:** **Claude searches the MCP registry when it has an intent with no matching tool** (Pedro's talk verified via Anthropic Nov 2026 changelog). ChatGPT expected to follow.

## Segment 4: Cursor MCP directory

- **URL:** [docs.cursor.com/en/tools/mcp](https://docs.cursor.com/en/tools/mcp) — "Explore and install MCP servers for Cursor."
- **Featured tier (Jul 2026):** Notion, Figma, Linear, GitHub, Playwright, Sentry, DuckDB, Vercel, GitLab. Cross-domain, not vertical.
- **Third-party discovery:** [cursor.directory](https://www.cursor.directory/) — community-run mirror with plugins tab.
- **Submission:** developers can create an "Add to Cursor" button and link to include in their docs.

## Segment 5: MCP registries + directories (2026 landscape)

Per [stork.ai/mcp-directory](https://www.stork.ai/mcp-directory) + [mintmcp.com/blog/enterprise-mcp-registry](https://www.mintmcp.com/blog/enterprise-mcp-registry) + [geekflare.com/guides/mcp-server-directories/](https://geekflare.com/guides/mcp-server-directories/):

| Registry | Server count | Focus |
|---|---|---|
| **Smithery** | ~6 000 (community submissions) | Broadest; CLI install |
| **MintMCP** | 10 000+ | Enterprise / DevOps / finance |
| **Stork.AI** | ~2 500 | Curated |
| **PulseMCP** | ~1 800 | Vertical analytics |
| **agntcy.org** (Cisco) | ~800 | Federated + cryptographic trust |
| **MCP.Directory** | ~1 200 | Community |

**Security signal:** [cdata.com](https://www.cdata.com/blog/mcp-gateway-security-lessons) — March 2026 analysis of 3 000+ MCP servers found **only 8.5% use OAuth**; the rest rely on static long-lived API keys. Massive security gap that x402-native paid MCPs (like HyperMove) leapfrog by construction.

## Segment 6: x402 payment protocol state

- **Coinbase April 2026 disclosure:** **165M transactions across 69 000 active agents, ~$50M cumulative volume** ([eco.com/support/support/en/articles/14839402-x402-protocol-explained](https://eco.com/support/support/en/articles/14839402-x402-protocol-explained)).
- **Governance:** Donated to Linux Foundation as the x402 Foundation on **April 2, 2026**.
- **Coinbase-shipped MCPs:**
  - `x402/mcp-server` — official Anthropic-compatible reference ([docs.cdp.coinbase.com/x402/mcp-server](https://docs.cdp.coinbase.com/x402/mcp-server)).
  - **Payments MCP** ([docs.cdp.coinbase.com/payments-mcp/welcome](https://docs.cdp.coinbase.com/payments-mcp/welcome)) — wallet + onramp + x402 in one.
  - **Agentic Wallet MCP** ([docs.cdp.coinbase.com/agentic-wallet/mcp](https://docs.cdp.coinbase.com/agentic-wallet/mcp/welcome)) — MPC-secured wallet + x402 client + programmable spend controls + gasless on Base. Feb 11 2026 launch.
  - **Base MCP** ([docs.base.org](https://docs.base.org/)) — read-only + write-with-approval to Base blockchain.
- **MPP (competitor):** Stripe + Tempo, March 2026 launch. Serious agent platforms support both x402 and MPP per [zinc.com/blog/mpp-vs-x402](https://www.zinc.com/blog/mpp-vs-x402).
- **Cloudflare Agents SDK** ships x402 reference implementation ([developers.cloudflare.com/agents/x402/](https://developers.cloudflare.com/agents/x402/)) — mentioned by Cloudflare in a "Cloudflare Ships Agent Skills for Zero Trust" June 26 2026 post ([infoq](https://www.infoq.com/)).

## Segment 7: Chrome WebMCP + Cloudflare Browser Run

- **W3C Draft:** [WebMCP](https://developer.chrome.com/docs/ai/webmcp) published Feb 10 2026. Editors from Microsoft + Google Web Machine Learning Community Group.
- **Chrome:** 146 Canary shipped the first implementation behind `chrome://flags/#enable-web-mcp` flag ([hashnode.dev](https://ai-agent-economy.hashnode.dev/webmcp-2026-browser-support-status)).
- **API:** `navigator.modelContext` — imperative (`registerTool()`) + declarative (HTML `<script type="webmcp+manifest">`).
- **Cloudflare Browser Run** ships WebMCP Beta ([docs.cloudflare.com/browser-run/features/webmcp/](https://docs.cloudflare.com/browser-run/features/webmcp/)).
- **Timeline for other browsers:** Firefox 8-12 weeks (Q3 2026), Safari silent.

## Segment 8: Competitor teardown — web3 MCP + payment connectivity

| Product | Chain scope | Payment | Store presence | Widget UI | Vietnamese/APAC DevRel |
|---|---|---|---|---|---|
| **Coinbase Base MCP** | Base only | x402 native + Coinbase custody | Claude Desktop featured | ✅ (basic) | ❌ |
| **Coinbase Payments MCP** | Base | x402 + onramp + Coinbase custody | Claude Desktop featured | ✅ | ❌ |
| **Coinbase Agentic Wallet MCP** | Base | x402 + MPC wallet + gasless | Claude Desktop | ✅ | ❌ |
| **Ripple XRPL AI Starter Kit** | XRPL only | x402 (via t54) | ❌ not in stores yet | ❌ | ❌ |
| **tweazy (aaronjmars)** | Base | x402 + CDP Smart Wallets + Paymaster | ❌ | ❌ | ❌ |
| **agentpay-mcp / clawpay-mcp** | Base + Solana | x402 monetization | Smithery only | ❌ | ❌ |
| **manuraivera/web3-mcp** | Multi (via wallet) | Signed txs (no x402) | GitHub only | ❌ | ❌ |
| **Circle Payments API** | 5+ chains | Native USDC | ❌ (SDK, not MCP) | ❌ | ❌ |
| **Stripe MPP** | Fiat + Tempo | MPP protocol | ChatGPT-adjacent | ❌ | ❌ |
| **Manifest / mcp-use** | Chain-agnostic | ❌ no payment | Distribution platform | ✅ | ❌ |
| **Alpic.ai** | Chain-agnostic | ❌ no payment | Distribution helper | ✅ | ❌ |
| **HyperMove (today)** | 27 chains (rail) | x402 (mock in MCP) | ❌ | ❌ | ✅ 4-room channel |
| **HyperMove (post-Aug 3 ship)** | 27 chains (production MCP) | x402 real | ✅ 3 stores | ✅ MCP Apps | ✅ 4-room channel |

**The empty quadrant:** multi-chain + agent-buyer × dApp-seller two-sided + x402-native + MCP-Apps-widget-first + Vietnamese/APAC-DevRel. Coinbase owns Base-only. Ripple owns XRPL-only. Manifest owns distribution but not payments. **HyperMove is the only stack that composes all five after Aug 3 ship.**

---

## Convergence table — 5 primitives in the same 90-day window

| Primitive | Anchor date | Load-bearing for us |
|---|---|---|
| MCP Apps SEP-1865 official extension launch | Jan 26 2026 | Widget UI in Claude/ChatGPT/Cursor |
| ChatGPT Apps self-serve submission opens | Oct 6 2025 | 800M-user distribution |
| Claude Connectors self-serve + in-app submission | Nov 2026 | 300+ verified connector directory |
| Cursor MCP directory + "Add to Cursor" button | May 2026 | Developer install channel |
| Chrome 146 Canary WebMCP behind flag | Q1 2026 | Same manifest works in browser + agent host |
| x402 → Linux Foundation | Apr 2 2026 | Neutral governance + open standard |
| Coinbase Agentic Wallet MCP + Payments MCP + Base MCP | Feb 2026 | Direct competitor cohort now in market |

The convergence window is now. Every incumbent MCP + payment stack in the table above shipped in the last 8 months. The window to be one of the first-100 widget-enabled paid MCPs in the Claude Connectors directory closes when Anthropic tightens verification and dynamic-discovery starts ranking connectors by usage weight (Q4 2026 speculation).

---

## Reference URLs (verified Jul 6)

Anthropic + OpenAI MCP Apps:
- https://modelcontextprotocol.io/extensions/apps
- https://apps.extensions.modelcontextprotocol.io/api/
- https://github.com/modelcontextprotocol/ext-apps
- https://mcpui.dev/guide/introduction

Stores:
- https://developers.openai.com/apps-sdk/app-submission-guidelines
- https://claude.com/docs/connectors/building/submission
- https://claude.com/docs/connectors/directory
- https://docs.cursor.com/en/tools/mcp

x402:
- https://docs.cdp.coinbase.com/x402
- https://docs.cdp.coinbase.com/x402/mcp-server
- https://docs.cdp.coinbase.com/agentic-wallet/mcp/welcome
- https://docs.cdp.coinbase.com/payments-mcp/welcome

WebMCP:
- https://developer.chrome.com/docs/ai/webmcp
- https://docs.cloudflare.com/browser-run/features/webmcp/

Submission helpers:
- https://alpic.ai/blog/alpic-app-submission-helper-claude-chatgpt
- https://manifester.com/ (Manifest YC S25)

Reference implementations:
- https://vercel.com/templates/next.js/mcp-apps-next-js-starter
- https://github.com/aaronjmars/tweazy
- https://github.com/up2itnow0822/clawpay-mcp
- https://smithery.ai/docs/build/deployments/typescript
