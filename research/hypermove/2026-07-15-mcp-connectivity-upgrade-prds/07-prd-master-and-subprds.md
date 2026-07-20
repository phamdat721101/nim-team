# 07 — PRD-MCP3 master + 6 sub-PRDs (full implementation data)

**Task 8.** Master PRD for HyperMove MCP v3.0 "Web3-Builder Output Gateway" + 6 sub-PRDs (M1-M6). Written against the real `src/lib/mcp/` seams read this session. Every sub-PRD ships behind a sub-flag under the existing `FEATURE_HYPERMOVE_MCP_GATEWAY_V1` master flag → byte-identical rollback.

---

## PRD-MCP3 (master)

**Status:** proposed · **Owner:** Pham · **Date:** 2026-07-15 · **Gstack:** 43/45 · **Pre-mortem:** 3.4/15

### Objective
Turn HyperMove MCP from a cross-chain **read** gateway into the web3-builder **output** gateway: add the **Synthesis tier** (`*.builder.brief`), fill the two absent chains (**Flare**, **GOAT**), deepen the shallow one (**XRPL**), expose the highest-value reads as MCP **resources** + briefs as **prompts**, add **settlement-asset choice** (Rule #33), and cache the static corpus (nim-cache) — every synthesized claim gated by nim-enforcer.

### Non-goals (scope discipline)
- NOT a new gateway — reuse the `HttpProvider` base, `buildRouter`, `catalog` manifest, `tools.ts` registry, flag system.
- NOT the 2026-07-28 MCP RC (Tasks/Apps) — leave architectural room, defer to v3.1.
- NOT new EVM providers — Moralis/Alchemy/QuickNode unchanged.
- NOT BTC-native settlement complexity in v1 — GOAT rail ships USDC-on-goat-geth first; BTC-collateral behind a sub-flag.

### Architecture (as designed, against real seams)
```
MCP client → mcp-handler (Streamable HTTP) → withMcpAuth → gateway.callTool (meter/ledger)
  ├─ Tier R reads → buildRouter().dispatch({chain,method,params})
  │     ├─ EVM (Moralis/Alchemy/QuickNode)         [unchanged]
  │     ├─ Stellar (Horizon/Soroban)               [unchanged]
  │     ├─ XRPL createXrpl()   + 4 new methods      [M1]
  │     ├─ Flare createFlare() NEW (keyless, FTSO free) [M2]
  │     └─ GOAT  createGoat()  NEW (goat-geth EVM)  [M3]
  ├─ Tier S synth → *.builder.brief handlers (nim-cache prefix + nim-enforcer gate) [M4]
  ├─ Tier A pay  → payments.settle → selectRail → {EVM | XRPL-T54 | GOAT NEW} + asset choice [M5]
  └─ resources + prompts exposure (FTSO feeds, amendments, briefs)  [M6]
```

### Sub-PRD map
| Sub-PRD | Scope | New files / touched | Flag | Effort |
|---------|-------|---------------------|------|--------|
| **M1** | XRPL deepening (7 builder outputs) | `providers/real.ts` (+4 methods), `catalog.ts`, `tools.ts`, `xrpl-sources.ts` | `FEATURE_MCP_XRPL_V3` | ~16h |
| **M2** | Flare adapter from scratch (7 outputs) | `providers/flare.ts` NEW, `flare-sources.ts` NEW, `providers/router.ts`, `catalog.ts`, `tools.ts`, `EVM_CHAIN_IDS` | `FEATURE_MCP_FLARE_V1` | ~24h |
| **M3** | GOAT adapter from scratch (6 outputs) | `providers/goat.ts` NEW, `goat-sources.ts` NEW, `providers/router.ts`, `catalog.ts`, `tools.ts`, `EVM_CHAIN_IDS` | `FEATURE_MCP_GOAT_V1` | ~18h |
| **M4** | builder.brief synthesis tier (3 briefs) + nim-cache + nim-enforcer | `agentic.ts` or new `briefs.ts`, `tools.ts` | `FEATURE_MCP_BUILDER_BRIEF` | ~20h |
| **M5** | GOAT settlement rail + settlement-asset choice | `npayment-rails.ts`, `payment-router.ts`, `paywall.ts` | `FEATURE_MCP_GOAT_RAIL`, `FEATURE_MCP_ASSET_CHOICE` | ~14h |
| **M6** | MCP resources + prompts exposure | `server.ts`, new `resources.ts` + `prompts.ts` | `FEATURE_MCP_RESOURCES` | ~12h |

**Total ~104h.** Sequence: M1 → M2 → M3 (chains) → M4 (synthesis, depends on reads) → M5 (rail) → M6 (surface). Each independently shippable behind its flag.

---

## PRD-M1 — XRPL deepening (~16h, `FEATURE_MCP_XRPL_V3`)
**Adds** 4 reads + 2 synthesis + 1 resource to the existing `createXrpl()`.
- `xrplMptIssuance` → `account_objects` filtered to `MPTokenIssuance` (outstanding, flags, metadata, holders). Ties to n-payment `vault.ts` `MPTokenIssuanceID`.
- `xrplVaultInfo` → `ledger_entry`/`account_objects` for XLS-65 vault shares.
- `xrplLendingStatus` → XLS-66 loan/broker objects **+ amendment-vote status** (via `feature` / public `amendments` ledger entry).
- `xrplAmendments` → enabled/voting amendments (also exposed as resource in M6).
- `xrpl.settlement.quote` (synth) → RLUSD vs XRP cost/finality (trustline check + fee + Rule #33 policy).
- `xrpl.x402.status` → ping T54 facilitator health + builder's RLUSD trustline/treasury readiness.
- `xrpl.builder.brief` (M4-shared) → XRPL synthesis.
- **Acceptance:** each read returns typed envelope or `softEmpty`; amendment status matches xrpl.org; `settlement.quote` returns both assets with fee + trustline flag; live curl `data.call {chain:"xrpl-mainnet", method:"xrplMptIssuance", params:{...}}` returns real MPT state.

## PRD-M2 — Flare adapter from scratch (~24h, `FEATURE_MCP_FLARE_V1`)
**Adds** `createFlare()` (keyless, FTSO free) + `flare-sources.ts` corpus.
- Add `flare`(14) / `coston2`(114) / `songbird`(19) to `EVM_CHAIN_IDS` → generic reads free immediately.
- `flareFtsoFeed` → FtsoV2 `eth_call` for any feed-ID (BTC/USD, XRP/USD, equities, commodities) + 2wk history. Free/keyless.
- `flareFtsoAnchor` → anchor + custom-feed (FIP.13) values.
- `flareFassetsFxrp` → AssetManager: FXRP total minted + mint capacity + cap utilization.
- `flareFassetsAgents` → AgentOwnerRegistry: agent name/description/logo/terms/status.
- `flareFdcAttestation` → FDC V2 attestation state (4 types).
- `flareFccStatus` → Songbird canary state + PMW availability + STP.13 governance status.
- `flare.builder.brief` (M4-shared).
- **Acceptance:** `flareFtsoFeed` returns a live free price for BTC/USD via public Flare RPC (no key); `flareFassetsFxrp` returns mint capacity; feed-IDs pinned from dev.flare.network/ftso/feeds; mock-fallback green when RPC 404s.

## PRD-M3 — GOAT adapter from scratch (~18h, `FEATURE_MCP_GOAT_V1`)
**Adds** `createGoat()` (goat-geth EVM) + `goat-sources.ts` corpus.
- Add `goat` / `goat-testnet` to `EVM_CHAIN_IDS` → generic reads free.
- `goatChainRead` → balance/block/tx via goat-geth RPC.
- `goatYieldRate` → native BTC yield rate (n-payment `goat/lending.ts`).
- `goatSettlementStatus` → BitVM2 / Bitcoin-settlement finality state.
- `goatIdentity` → ERC-8004 identity + reputation on GOAT (n-payment `goat/identity.ts`).
- `goatLendingPosition` → BTC-collateral position + USDC borrow availability.
- `goat.builder.brief` (M4-shared).
- **Acceptance:** generic goat-geth reads return real data; `goatYieldRate` returns a live rate or source-labeled corpus fallback; n-payment `goat/` functions dynamic-imported like the existing settlement path.

## PRD-M4 — builder.brief synthesis tier (~20h, `FEATURE_MCP_BUILDER_BRIEF`)
**The user's core ask.** New `briefs.ts` exposing `xrpl.builder.brief` / `flare.builder.brief` / `goat.builder.brief` (t3 tier). Each: compose Tier-R reads + the chain corpus + news → decision-ready brief.
- **nim-cache**: `ctx.cache.assemble(staticCorpus, liveReads)` — corpus prefix-cached (45-80% input-cost cut); `ctx.cache.record(usage)` logs ROI.
- **nim-enforcer**: `verifyOrHeal(brief, { strategies: [{kind:'schema', required:['sources']}, {kind:'command', ...}] })` — every figure must trace to a completed read or source-labeled corpus entry; unlabeled/failed read → brief blocked, bounded self-heal (maxHeals 2).
- **Acceptance:** a brief with a fabricated/unlabeled figure is BLOCKED by the enforcer (test proves it); cache-hit fields populate `trace.cache` with tokens/$ saved; brief output matches the source-labeled examples in files 03/04/05.

## PRD-M5 — GOAT settlement rail + asset choice (~14h, `FEATURE_MCP_GOAT_RAIL` + `FEATURE_MCP_ASSET_CHOICE`)
- **GOAT rail**: add `goat-mainnet` to `USDC` map + `resolveEvmChain` in `npayment-rails.ts` (goat-geth EVM → reuse EIP-3009 path). BTC-collateral path behind a sub-flag (defer). The dogfood: HyperMove settles its own MCP on GOAT.
- **Asset choice (Rule #33)**: `payments.settle` accepts `asset: 'XRP' | 'RLUSD'` on XRPL; `settleSelection` routes native-XRP Payment vs RLUSD-trustline path; `codemode.payments.networks` advertises both.
- **Acceptance:** `codemode.payments.networks` lists goat-mainnet + XRP/RLUSD choice; a settle on goat-mainnet USDC succeeds via facilitator; XRP-vs-RLUSD selection routes correctly; mock rail still never grants a prod session.

## PRD-M6 — MCP resources + prompts (~12h, `FEATURE_MCP_RESOURCES`)
- **Resources** (`resources.ts`): expose highest-value live reads as subscribable MCP resources — `flare://ftso/{feedId}`, `xrpl://amendments`, `flare://fassets/fxrp-capacity`.
- **Prompts** (`prompts.ts`): register `xrpl-builder-brief` / `flare-builder-brief` / `goat-builder-brief` as MCP prompts the host surfaces.
- Bump `protocolVersion` toward 2025-06-18 (additive; keep 2025-03-26 fallback).
- **Acceptance:** MCP Inspector lists resources + prompts; a resource read returns live FTSO/amendment state; `.well-known/webmcp.json` v3.0 advertises the new surface.

## Ship gate (v3.0)
5-of-7: (1) all 6 sub-flags deployable + master-off = byte-identical legacy; (2) Flare `flareFtsoFeed` returns a live free price; (3) GOAT generic read + rail both work; (4) XRPL `settlement.quote` returns RLUSD+XRP; (5) a builder.brief is enforcer-blocked on a fabricated figure (test); (6) nim-cache ROI populates trace; (7) `.well-known/webmcp.json` v3.0 + resources/prompts live in MCP Inspector.
