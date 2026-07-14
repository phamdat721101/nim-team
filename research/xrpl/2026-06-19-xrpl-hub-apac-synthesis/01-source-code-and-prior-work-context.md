# 01 — Source-Code & Prior-Work Context (Verified Ground Truth)

This session is a **synthesis lens** — it takes existing shipped/calendared products + prior research as input. To be honest about what's real versus aspirational, this file enumerates what I verified at session time (2026-06-19 evening, ~21:30 ICT).

## A. Source-code state (verified by file listing on 2026-06-19)

### A.1 n-payment SDK — `/Users/phamdat/payment/n-payment/`

**Published:** v0.28.0 (per `package.json`) — funded under HyperMove × GOAT Builder Grants Jun 16.

**XRPL surface — `src/xrpl/` — 10 files** (workspace README says 9; this is a +1 delta):

| File | Bytes | Last touched | Role in hub |
|---|---|---|---|
| `client.ts` | 5 178 | May 22 | XRPL JSON-RPC client |
| `connection.ts` | 1 096 | May 12 | Connection pool / WS lifecycle |
| `oracle.ts` | 3 009 | May 12 | DIA oracle integration |
| `payments.ts` | 9 569 | Jun 18 (yesterday) | x402 + RLUSD payment surface |
| `swap.ts` | 6 529 | May 22 | AMM swap routing |
| `treasury.ts` | 7 964 | May 22 | Treasury management |
| `utils.ts` | 6 845 | Jun 18 (yesterday) | Shared XRPL utilities |
| `vault.ts` | 5 302 | May 22 | XLS-65 vault — already returns `MPTokenIssuanceID` |
| `wallet.ts` | 1 991 | May 12 | XRPL wallet primitives |
| `x402-scheme.ts` | 12 462 | **Jun 18 (yesterday)** | x402 scheme on XRPL — heaviest file, edited yesterday |
| **Total** | **~60 KB** | | **10 files in production** |

**GOAT surface — `src/goat/` — 7 files:**

| File | Bytes | Role |
|---|---|---|
| `paths.ts` | 31 205 | USDC acquisition paths (swap / OFT / pegin) |
| `acquisition.ts` | 16 534 | Router orchestrator |
| `lending.ts` | 1 563 | BTC lending hook |
| `identity.ts` | 3 164 | ERC-8004 identity registration |
| `client.ts` | 4 607 | GOAT JSON-RPC client |
| `auth.ts` | 999 | Auth helpers |
| `types.ts` | 887 | Shared types |
| **Total** | **~59 KB** | **7 files** |

The XRPL surface and the GOAT surface are roughly the same scale by bytes — both are first-class chain integrations.

### A.2 WebMCP — `/Users/phamdat/pqd/web-mcp/`

**Shipped Jun 19 (today)**: v0.2 with 85/85 tests green. From `PRODUCT.md`:

5 npm-workspace packages:
- `packages/shared` — types, `Primitive` base class, `WalletAdapter` interface, `WebMCPError` (RFC-7807 problem+json), JWT (HS256), v0.2 honesty envelope
- `packages/sdk` — `@phamnim/web3-webmcp` — declarative + imperative + 20 tools across 8 files + 4 wallet adapters + emitter
- `packages/scanner` — static-fetch + 15 web3 detectors + v0.2 LLM-pluggable analyzer (Anthropic / OpenAI / Bedrock)
- `packages/mcp-host` — Hono server `:3002` serving `localhost:3002/<slug>` as JSON-RPC 2.0 + v0.2 hosted-proxy mode at `mcp-host/h/:domain/`
- `packages/cli` — `bin/web3-webmcp` — `login` · `whoami` · `quota` · `emit-mcp` · `upgrade` + v0.2 `sign <domain>` + `verify <domain>`

**Two delivery modes (v0.2)**:
- **Mode A (self-host)**: download 4-file ZIP, deploy `webmcp-server.ts` yourself, `npx web3-webmcp sign your-domain.com` → ed25519 keypair + DNS-TXT record. **100% USDC** of every paid tool call to dApp owner.
- **Mode B (hosted-proxy)**: paste 1 line in `<head>`, hosted on `mcp-host.phamnim.dev/h/<domain>/`. **90/10 split** via `webmcp.record_paid_call(domain, amount)` SQL function + weekly batch payout.

**Why this matters for XRPL APAC**: the 7 existing XRPL MCP servers (lgcarrier, tamago-labs, tedlikeskix, RomThpt/mcp-xrpl, AgentTrust, 9rese, Ripple's official AI Starter Kit) are all server-side. **None ship a `.well-known/webmcp.json` + `<script>`-tag client-side surface.** WebMCP v0.2 is the first.

### A.3 payment-skill — `/Users/phamdat/payment/payment-skill/`

`SKILL.md` 21 868 bytes. `package.json` confirms npm-installable. `src/`, `test/`, `docs/`, `scripts/`, `Dockerfile`, `install.sh`, `tsconfig.json`, `tsup.config.ts`, `vitest.config.ts`. Last touched Jun 7 (handlers + tools).

The agent-skill installable via `npx skills add payment-skill` — handles wallet auth, fund, send, trade, search-for-service, pay-for-service, monetize-service, query-onchain-data on the agent runtime side.

### A.4 agent-payment skill — `/Users/phamdat/.kiro/skills/agent-payment/SKILL.md`

9 358 bytes. Description: *"Web3 payment skill using n-payment SDK. Pay for APIs via x402/GOAT protocols, register ERC-8004 identity, build on-chain reputation, delegate multi-agent budgets via Claw Connect, discover paid services, negotiate terms, generate QR codes, off-ramp USDC to fiat, BTC lending on GOAT Network."*

This is the agent-side skill that the developer installs into Claude Desktop / Cursor / Codex / the Kiro CLI to make those agents able to pay XRPL paid endpoints.

### A.5 Other shipped/active products referenced

| Product | Location | State |
|---|---|---|
| `xrpl-builder` | separate repo | 23 MCP tools (→ 27 post v0.26 MPT) |
| `xrpl-cli-ng` | separate repo | 270-commit fork |
| Substack `phamnim.substack.com` | – | 3 XRPL guides shipped |
| `OWS v0.27` (Open Wallet Standard) | calendared Sep 22-28 | Closes 11/11 chain × 11/11 lifecycle (~100% spec coverage) |
| `mcp-generator` | calendared Sep 8-15 | XRPL stdlib mount + paid `xrpl-mpt.phamnim.dev/mcp` lighthouse |
| Kinetic | `signal.overguild.com` | Live; named in HyperMove Jun 16 article as the live demo |
| OpenLoop / arb-loop | Jul 1-30 + Aug 1-30 sprints | Sister loop products; not XRPL-native today (could compose via n-payment payment rail) |

## B. Prior-research state (verified by directory listing)

The `research/xrpl/` topic has accumulated **8 substantive entries** — more than the workspace `README.md` "Recent sessions" table currently displays. Capturing the actual state for honest cross-reference:

| Date | Folder/file | Lens |
|---|---|---|
| 2026-06-11 | `2026-06-11-xrpl-developer-ecosystem-pipeline/` | **Tequ playbook** + Anchor A/B/C |
| 2026-06-12 | `2026-06-12-mpt-asset-backed-tokenization/` | **MPT deep dive** + v0.26 PRD |
| 2026-06-13 | `2026-06-13-xrpl-apac-community/` | **APAC personnel graph** + 4 funnels |
| 2026-06-14 | `2026-06-14-xrpl-apac-builder-community-proposal.md` (20 KB) | proposal |
| 2026-06-14 | `2026-06-14-xrpl-apac-hub-operations-plan.md` (30 KB) | **operations doc** — how to *run* the hub |
| 2026-06-14 | `2026-06-14-xrpl-devrel-builder-community-proposal.md` (35 KB) | DevRel proposal |
| 2026-06-15 | `2026-06-15-xrpl-ecosystem-deep-dive/` | **18-surface market intel** |
| 2026-06-15 | `2026-06-15-xrpl-smart-contract-builder-analysis/` | **5 dev surfaces** (S1-S5) Gstack scored |
| 2026-06-16 | `2026-06-16-daily/` | first daily sweep |
| 2026-06-17 | `2026-06-17-daily/` | second daily sweep |
| 2026-06-19 | `2026-06-19-daily/` | third daily sweep — today |

**This session's role in that stack**: takes the operations plan (06-14, *how to run*) + the personnel graph (06-13) + the market intel (06-15) + the dev surfaces (06-15) + the Tequ playbook (06-11) + the MPT deep-dive (06-12) and asks one new question — *which of the 12 shipped/calendared products plug into each stage of the operations plan's funnel?* The answer is the master matrix in [`03-stack-as-funnel.md`](./03-stack-as-funnel.md).

**Naming consistency note**: the 06-14 hub-operations-plan uses `xrpl-vn.phamnim.dev` as the Vietnamese hub home. The user's question on 2026-06-19 said *"XRPL hub in APAC"* (broader than Vietnam). This session uses `xrpl-hub.phamnim.dev` as the *APAC-broad* index and recommends keeping `xrpl-vn.phamnim.dev` as its Vietnamese deep-link. Detail in [`04-the-binding-surface.md`](./04-the-binding-surface.md).

## C. Cross-product context (last 7 days, verified by workspace README)

| Date | Session | What it brings to the synthesis |
|---|---|---|
| 2026-06-19 | WebMCP generator product proposal + PRD package | The 1-tag agent-callable XRPL dApp surface (the *new* in this synthesis) |
| 2026-06-17 | WebMCP honest web for agents v0.2 | Honesty schema baked into every WebMCP tool — relevant to XRPL paid-tool envelopes |
| 2026-06-15 | bd-team agent-OS upgrade (Studio pattern) | The 3-skill cadence (Sequencing + Layering + Validation) that runs the hub's BD ops |
| 2026-06-13 | APAC web3 community 13-surface research | The 4 priority rooms (sqrDAO + APAC DAO + Superteam VN + Risein) + 6-name personnel graph |
| 2026-06-12 | mcp-generator skill design | XRPL stdlib mount → emits XRPL MCP server in 60s |
| 2026-06-12 | OWS wallet v0.27 overhaul | XRPL is 1 of 11 chain families in OWS spec; v0.27 closes ~100% coverage |
| 2026-06-11 | CoinFund decentralized-AI thesis cross-product upgrade | Frames the harness/trace-data/RL backend layer atop n-payment — orthogonal but consistent with the XRPL hub story |

## D. The HyperMove × GOAT delta (T-3 days, verified by workspace context)

The 2026-06-13 APAC session weighted the XRPL pipeline at *cold-pitch* probabilities (Tenity application 25%, Wave 9/10 community-led grant 30-40%). The Jun 16 GOAT article publicly named **Pham Nim** as the underlying author of n-payment under the HyperMove brand and **Kinetic (signal.overguild.com)** as the live demo. The 2026-06-18 GOAT briefing flips this from cold to **warm relationship** and re-weights Match-6 from 35-45% probability to **65-80%**.

For the XRPL APAC synthesis, the warm HyperMove status is leverage — it's a public Builder-Grants reference. Every XRPL APAC ask in this session can cite *"the underlying SDK is the same one GOAT funded last week"* as a credibility marker that wasn't available at the 06-13 session.

## E. What is NOT in this session (scope discipline)

- **No new AutoResearch market sweep** — today's `2026-06-19-daily/` already swept the 18 XRPL surfaces. Reusing.
- **No new product PRD** — the 4 calendared sprints (v0.26 / mcp-gen / WebMCP v0.1 / OWS v0.27) already have full PRD packages in their respective sessions.
- **No fresh DM drafts** — the 6 named outbound DMs in `05-90-day-binding-plan.md` are *templates*, not finished sends; the relationship-quality decisions on each (warm vs cold open) belong to Pham at send time.
- **No engineering scope expansion** — the only new code this session asks for is the static landing page `xrpl-hub.phamnim.dev`. ~3-5 hours of HTML/CSS + a Vercel deploy.

## F. Confidence levels

| Claim | Confidence | Source |
|---|---|---|
| n-payment XRPL surface is 10 files | **Verified** | direct directory listing 2026-06-19 |
| WebMCP v0.2 shipped + Mode A/B works | **Verified** | `PRODUCT.md` + `README.md` in `pqd/web-mcp/` |
| n-payment v0.28 published + HyperMove-funded | **Verified** | `package.json` + 06-18 GOAT briefing |
| Vietnamese-language XRPL DevRel chair is empty | **High** | 06-13 APAC session swept all 4 priority rooms; my own re-check would just rerun their AutoResearch |
| 7 existing XRPL MCP servers are all server-side | **High** | 06-12 mcp-generator session enumerated them; WebMCP is the only client-side surface |
| Pessimistic Wave 9/10 close-rate ~30-40% post-warm-relationship | **Medium** | extrapolation from 06-18 GOAT Match-6 re-weight; not directly verified |
| Tour 2.0 4-city cadence ($25-50K) | **Medium** | 06-13 APAC session named the cities + budget; need APAC DAO confirmation |
| F4 leader-in-growing-space at 2/3 → 3/3 by Day-180 | **Medium** | depends on Tenity Cohort VIII admit + first Tour 2.0 stop demo + Wave 9/10 grant — none of which is signed today |

## G. The synthesis input → output flow

```
12 products (10 shipped + 2 calendared with locked sprint windows)
        + 6 prior xrpl sessions
        + 4 prior cross-product sessions (last 7 days)
        + workspace README state
        + HyperMove × GOAT warm-relationship update (Jun 16-18)
        + WebMCP v0.2 ship (Jun 19, today)
        ↓
        synthesis lens: 5-stage funnel × 12-product matrix
        ↓
        binding surface: xrpl-hub.phamnim.dev (~3-5h to ship)
        ↓
        90-day plan: leverages 4 already-locked sprints, ~12h Pham budget
        ↓
        +5-15% close-rate uplift on existing $267K floor / $830K with-pilots Q3 pipeline
```
