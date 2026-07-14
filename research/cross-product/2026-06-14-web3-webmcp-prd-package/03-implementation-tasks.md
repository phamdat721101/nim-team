# 03 — Implementation Tasks (5 sub-PRDs A-E)

The PRD broken into 5 sub-PRDs that can ship as 5 atomic feature flags. Total: ~52 hours over 2-week sprint Sep 16-30, 2026.

## Sub-PRD A — Core SDK (`packages/web3-webmcp/src/`)

**Effort**: ~14 hours
**Files**: 3 new (~400 LOC)

| # | Task | Hours |
|---|---|---|
| A.1 | Scaffold `packages/web3-webmcp/` with TypeScript + tsup + Vitest | 1 |
| A.2 | `index.ts` — main entry + `initWeb3WebMCP({ wallet })` factory | 2 |
| A.3 | `declarative/parser.ts` — read `data-tool-name` HTML attributes from forms | 3 |
| A.4 | `declarative/auto-schema.ts` — generate JSON schema from form fields | 3 |
| A.5 | `imperative/register.ts` — wrap `navigator.webMCP.registerTool` + polyfill fallback | 2 |
| A.6 | `polyfill/shim.ts` — wrap `@mcp-b/global` polyfill | 1 |
| A.7 | Smoke test: declarative form → tool registered → JSON schema correct | 2 |

**Acceptance**: `npm run test:webmcp-core` passes; declarative + imperative both register successfully in Chrome 146 + polyfilled Chrome stable.

## Sub-PRD B — 15-Primitive Catalog

**Effort**: ~16 hours
**Files**: 8 new (~500 LOC)

| # | Task | Hours |
|---|---|---|
| B.1 | `primitives/wallet.ts` — connect / disconnect / chain.switch (3 tools) | 2 |
| B.2 | `primitives/tx.ts` — send / signMessage / signTypedData (3 tools) | 3 |
| B.3 | `primitives/payment.ts` — send / x402 (2 tools) | 2 |
| B.4 | `primitives/defi.ts` — swap / lend.deposit / lend.borrow / lend.repay (4 tools) | 3 |
| B.5 | `primitives/nft.ts` — buy / list / transfer (3 tools) | 2 |
| B.6 | `primitives/bridge.ts` — send (1 tool, with LayerZero + Wormhole adapters) | 2 |
| B.7 | `primitives/governance.ts` — vote / stake.deposit / stake.withdraw (3 tools) | 1 |
| B.8 | `primitives/identity.ts` — reputation.read (1 tool, ERC-8004 via existing v0.25 helper) | 1 |

**Note**: count is 20+ tools across 15 primitive *categories*. Some primitives split into sub-tools (e.g., `lend.{deposit, borrow, repay}` are 3 tools under category 10).

**Acceptance**: each primitive has a working JSON schema + default `execute` + 1 test fixture.

## Sub-PRD C — Wallet Adapters

**Effort**: ~8 hours
**Files**: 4 new (~250 LOC)

| # | Task | Hours |
|---|---|---|
| C.1 | `adapters/wagmi.ts` — wagmi v2 adapter | 2 |
| C.2 | `adapters/privy.ts` — Privy embedded wallet adapter | 2 |
| C.3 | `adapters/walletconnect.ts` — WalletConnect v2 adapter | 2 |
| C.4 | `adapters/rainbowkit.ts` — RainbowKit (composes wagmi adapter + UI helpers) | 2 |

**Acceptance**: each adapter passes the same `wallet.connect → tx.send` smoke test against Sepolia.

## Sub-PRD D — MCP Server Companion Emitter

**Effort**: ~8 hours
**Files**: 2 new (~200 LOC) + CLI

| # | Task | Hours |
|---|---|---|
| D.1 | `emitter/mcp-server.ts` — generate Node.js MCP server from declarations | 4 |
| D.2 | `emitter/manifest.ts` — generate `manifest.yml` (compatible with mcp-generator skill) | 2 |
| D.3 | `bin/web3-webmcp` CLI — `npx web3-webmcp emit-mcp` command | 1 |
| D.4 | Smoke test: declarations → emit MCP → MCP server starts + responds to tool/list | 1 |

**Acceptance**: `npx web3-webmcp emit-mcp --output ./mcp-server.ts` produces a valid MCP server file that exposes the same tools as remote.

## Sub-PRD E — Reference dApps + Documentation + Substack

**Effort**: ~6 hours
**Files**: 3 reference dApps + docs site

| # | Task | Hours |
|---|---|---|
| E.1 | Port arb-mem translator to use `web3-webmcp` declarative API | 1.5 |
| E.2 | Port xrpl-mpt issuance demo to use `web3-webmcp` (custom `mpt.issue` primitive) | 1.5 |
| E.3 | Port flare-fxrp bridge demo to use `bridge.send` primitive | 1 |
| E.4 | Deploy `web3-webmcp.phamnim.dev` documentation site (Mintlify or VitePress) | 1 |
| E.5 | Substack #X bilingual: "Web3 needs WebMCP 5x more than generic websites" + Vietnamese version | 1 |

**Acceptance**: 3 reference dApps live at `<demo>.phamnim.dev`; docs site live; Substack post live with 1K+ views Day-7.

## Sequencing (8-10 working days, sprint Sep 16-30, 2026)

```
Day 1-2 (Sep 16-17, ~6h)   PRD-A core SDK         [foundation]
Day 3-5 (Sep 18-22, ~16h)  PRD-B 15 primitives    [the catalog]
Day 6   (Sep 23, ~8h)       PRD-C wallet adapters [unblocks integration]
Day 7   (Sep 24, ~8h)       PRD-D MCP emitter      [multi-mode unlock]
Day 8-9 (Sep 25-29, ~6h)   PRD-E references + Substack [ship-day demo]
Day 10  (Sep 30, ~4h)       Smoke + bug bash + npm publish v0.1.0 + Substack publish
```

**Total: ~48 hours engineering + ~4 hours docs/Substack = ~52h over 14 calendar days = ~3.7h/day.** Sustainable for solo Pham alongside existing v0.26 / v0.27 / arb-mem / Initia + GOAT daily-prompt workflows.

## 5-bundle atomic-flip discipline

Each sub-PRD ships under one feature flag for byte-identical rollback:

| Bundle | Flag | What it gates |
|---|---|---|
| B1 — Core SDK | `FEATURE_WEB3_WEBMCP_CORE` | npm package main entry, SDK exports |
| B2 — Primitive catalog | `FEATURE_WEB3_WEBMCP_PRIMITIVES` | 15-primitive registration |
| B3 — Wallet adapters | `FEATURE_WEB3_WEBMCP_ADAPTERS` | 4 wallet adapter exports |
| B4 — MCP emitter | `FEATURE_WEB3_WEBMCP_EMITTER` | CLI + emit-mcp command |
| B5 — Reference + docs | `FEATURE_WEB3_WEBMCP_REFERENCES` | 3 reference dApps + docs site |

Each bundle = one staging soak window = one mainnet flip. Any bundle can be rolled back to the prior state by flipping its flag to `'false'`.

## Migration

No DB migration. SDK is purely npm-distributed.

Existing `xrpl-builder` + `n-payment/src/agent/mcp-server.ts` remain unchanged. The `web3-webmcp` SDK *complements* these — server-side MCP (mcp-generator + n-payment paid MCP) for headless agents, client-side WebMCP (this SDK) for in-browser.

## Day-30 checkin (Oct 30, 2026)

- 30-50 npm downloads/week (KPI)
- 5+ reference dApps integrated
- 200+ GitHub stars
- 1+ external dApp adopting (cohort 1 sqrBUIDL or APAC DAO ABC track member)
- Substack #X 2K+ views

If KPIs miss, refer to [`./04-gstack-and-pre-mortem.md`](./04-gstack-and-pre-mortem.md) Tigers + Paper Tigers + Elephants stress test for adjustment.

End of implementation tasks.
