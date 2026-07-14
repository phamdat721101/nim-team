# 01 — Source-Code Context Refresh (June 17, 2026)

> **Purpose**: capture the state of every shipped + designed surface that v0.2 will compose with, so the v0.2 PRD never duplicates work and every claim is grounded in a file path.

## 1. n-payment SDK — multichain payment substrate (`/Users/phamdat/payment/n-payment/src/`)

**Status**: shipped to npm v0.25.0 (Jun 10) — Celo × x402 fee-abstraction live. v0.26 (XRPL MPT) Sep 7. v0.27 (OWS multichain wallet) Sep 28. **27 chains × 14 protocols × 5 stablecoin rails.**

| Surface | LOC | What it does | Relevance to v0.2 |
|---|---|---|---|
| `src/agent/mcp-server.ts` | ~280 | Server-side MCP with x402 -32402 JSON-RPC error semantics, MCP `2025-11-25` | **Direct v0.2 host** — adds honesty schema to every tool response |
| `src/agent/paid-tool.ts` | ~200 | x402 paywall wrapper for any tool | Each paid tool gets `{status, confidence, error_proof}` |
| `src/ows/wallet.ts` | ~400 | EVM-only wallet adapter (legacy v0.25) | v0.27 swaps to CAIP-2 multichain — composes with WebMCP wallet primitives |
| `src/ows/lifecycle.ts` | ~440 | Full 11-op lifecycle TS API (v0.27) | WebMCP `wallet.connect/disconnect/switch` reuses these |
| `src/ows/caip2.ts` | ~165 | CAIP-2 chain ID resolver | Fed into WebMCP `chain.switch` schema |
| `src/adapters/x402.ts` | ~190 | x402 protocol adapter | Returns `error_proof` if 402 retry chain breaks |
| `src/adapters/celo-fee-abstracted.ts` | ~190 | CIP-64 single-asset agent treasury | First lighthouse v0.2 host (Celo Agent Visa attribution) |
| `src/flare/{bridge,direct-minting,gasless,x402,abis,client,state}.ts` | ~84K | Full FAssets stack | First Flare WebMCP demo |
| `src/xrpl/{client,vault,treasury,oracle,payments,swap,utils}.ts` | ~41K | XRPL surface incl. XLS-65 vault returning MPTokenIssuanceID | Composes with `xrpl-builder` v0.2 honesty fields |

**Killer finding**: `src/agent/mcp-server.ts` already has the JSON-RPC plumbing for x402 -32402 errors. Adding `status/confidence/error_proof` is a 30-line addition to the existing error-coding logic, not a redesign.

## 2. fhe-ai-context monorepo — OpenX + arb-mem + arb-loop (`/Users/phamdat/privacy/fhe-ai-context/packages/`)

**Status**: 11 packages shipped, 29 SQL migrations (latest `029_task_uploads.sql` Jun 15), arb-mem live with paid translator + 1 chat-driven discovery flow.

| Package | Key files | Relevance to v0.2 |
|---|---|---|
| `sdk/src/{mcp, privacy, payment, brain, agent, billing, skill, permits, context, manifest, bundle, cognitive, client}` | 13 sub-folders | `sdk/src/mcp/` ← extend to emit WebMCP companion + add honesty fields |
| `api/src/services/` (17 services) + `api/src/routes/` (13 routes) | Full marketplace API | Each route returns `status/confidence/error_proof` for agent-facing endpoints |
| `frontend/src/app/` (19 routes) | Next.js 14 app | `arbloop` chat box (Jun 12 PRD) + `openx` marketplace surface — WebMCP declarative `<form data-tool-name=...>` decorations on shipping forms |
| `openx-mcp/src/bin.ts` | npx-installable MCP server | Reference v0.2 WebMCP companion |
| `worker/src/jobs/` (8 jobs) | Background jobs incl. `chain-relayer` | Honest-failure mode logged to `task_uploads` |
| `shared/migrations/029_task_uploads.sql` | Latest table | Storage for v0.2 honesty audit trail |

**Killer finding**: arb-mem is the **first lighthouse for v0.2**. The chat box on `/` already exists (PRD-12 Jun 12). Adding the WebMCP discovery handshake means a buyer who paste-drops a PDF, the concierge agent calls `webmcp.discover(target_url)` first — explicit "no surprises" UX.

## 3. Kinetic / signal — agentic-DeFi on Somnia + Initia (`/Users/phamdat/initia/signal/`)

**Status**: 60+ Python files (`backend/app/`), 18 Solidity contracts (`contracts/src/`), 4 Somnia testnet contracts live (50312), v3 cross-chain prediction-card via LiFi designed (Jul 9-17 sprint). Latest contracts: `PredictionCardLiFiExecutor.sol` Jun 10 + `KineticProphecyBridge.sol` Jun 9.

| Surface | LOC | Relevance |
|---|---|---|
| `backend/app/content_engine.py` | 71 KB | 5-stage card pipeline — emits cards into the world via SodexLinks. Add WebMCP discovery so AI agents reading prediction cards get verified content not Cloudflare-fake |
| `backend/app/agent_engine.py` | 6 KB | 5-agent Bedrock debate | Multi-agent honest-status aggregation reference impl |
| `backend/app/prophecy_card_pipeline.py` | 12 KB | Cross-product card mode | Each card is a tool surface — WebMCP-discoverable `prophecy.read_card` |
| `backend/app/agent_api.py` | 26 KB | Agent-facing API surface | Return `status/confidence/error_proof` from each endpoint |
| `contracts/src/PredictionCardLiFiExecutor.sol` | 9.2 KB | One-sig swipe-bridge-bet | WebMCP `bridge.send` primitive lighthouse |

**Killer finding**: Kinetic's 5-agent Bedrock debate (`agent_engine.py`) ALREADY produces a confidence score per agent. Wiring this into v0.2's `confidence` field is trivial — the data is already there.

## 4. xrpl-builder + payment-skill + agent-payment skill

**Status**: xrpl-builder = 23 → 27 MCP tools post-v0.26 (Sep 7 ship). Payment-skill = npx-installable agent skill on npm. Agent-payment = SKILL.md-listed at `~/.kiro/skills/agent-payment/SKILL.md`.

Each is a v0.2 host candidate for the honesty schema. Since they all build on `n-payment/src/agent/mcp-server.ts`, the schema upgrade propagates automatically.

## 5. bd-team workspace (this repo)

**21 research topics + ~94KB existing webMCP PRD package + ~80KB cross-product moves**. The relevant prior sessions:

| Session | Folder | Connection to v0.2 |
|---|---|---|
| **2026-06-14 webMCP v0.1 PRD package** | `research/cross-product/2026-06-14-web3-webmcp-prd-package/` | This v0.2 layers on top — every v0.1 deliverable also satisfies v0.2 |
| **2026-06-12 mcp-generator skill** | `research/cross-product/2026-06-12-mcp-generator-skill/` | Server-side companion — same tool catalog, both gain honesty fields |
| **2026-06-12 OWS wallet v0.27 overhaul** | `research/cross-product/2026-06-12-ows-wallet-v027-overhaul/` | CAIP-2 multichain → feeds `chain.switch` primitive `confidence` |
| **2026-06-03 Capital Flows / James Rosenthal Gstack 15-frame playbook** | `research/cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/` | Methodology this session uses |
| **2026-06-15 bd-team agent-OS upgrade** | `research/cross-product/2026-06-15-bd-team-agent-os-upgrade/` | Studio pattern — agent-OS layer underneath; v0.2 honesty schema is the validation gate this session names |
| **2026-06-11 Jake Brookman / CoinFund decentralized-AI thesis** | `research/cross-product/2026-06-11-decentralized-ai-cross-product-upgrade/` | "Harness is the missing layer" — v0.2 honesty IS that harness layer for the agentic-web specifically |

## 6. The 4-of-5 thesis pillars (now 5/5 with v0.2 honesty)

The Jun 14 v0.1 PRD identified Pham's existing stack hits 4 of 5 pillars; v0.1 closes the 5th (client-side WebMCP). This v0.2 session **adds a 6th pillar that nobody else in the workspace had named**:

| # | Pillar | Status | Owner file |
|---|---|---|---|
| 1 | Server-side paid MCP | ✅ shipped | `n-payment/src/agent/mcp-server.ts` |
| 2 | MCP tool catalog | ✅ shipped | `xrpl-builder` (23→27 tools) |
| 3 | Skill distribution | ✅ shipped | `payment-skill` + `agent-payment` |
| 4 | Live demo | ✅ shipped | arb-mem translator |
| 5 | Client-side WebMCP | ⏳ Sep 30 ship | `web3-webmcp` v0.1 PRD |
| **6** | **Honest tool surface** | **⏳ Nov 11 ship (this PRD)** | **`web3-webmcp-honesty` v0.2** |

**No competitor in the agentic-web space — Coinbase, Anthropic, OpenAI, Cloudflare, Bright Data — has shipped pillar 6.** Cloudflare RFC 9457 is closest but is server-side only; doesn't address agent-side claim verification.

## 7. Why the source code grounds the v0.2 spec

Every claim in v0.2 maps to existing code we will modify (small) or one new spec file we will publish (small). No green-field engineering. Specifically:

- **F1 discovery** = 1 new file (`packages/web3-webmcp/src/discovery.ts`) + 1 spec doc (`web3-webmcp.phamnim.dev/spec/discovery.html`) + 3 lighthouse `.well-known/webmcp.json` files (arb-mem, xrpl-builder docs, flare-fxrp)
- **F2 honesty schema** = 1 type extension (`packages/web3-webmcp/src/types.ts` adds `HonestResponse<T>`) + 30-line patch to `n-payment/src/agent/mcp-server.ts` + propagated through `paid-tool.ts` + adapter wrappers
- **F3 proxy fallback** = 1 new repo (`/Users/phamdat/web/proxy-webmcp/`) deploying to Cloudflare Workers + 1 hosted endpoint + 1 dashboard at `proxy-webmcp.phamnim.dev`

Total new code: ~1,400 LOC + ~600 LOC tests + ~400 LOC reference dApps. **Sustainable solo-Pham 4-week sprint at 2.1h/day**, dovetails with existing Q4 calendar.

End of source-code context.
