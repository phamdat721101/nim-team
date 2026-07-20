# 08 — Implementation tasks (T-001 → T-041)

**Task 8 detail.** Bite-sized, file-pathed, per sub-PRD. Every task ships behind its sub-flag; master-off = byte-identical legacy. Sequence: M1→M2→M3→M4→M5→M6.

## M1 — XRPL deepening (`FEATURE_MCP_XRPL_V3`, ~16h)
- **T-001** Add `xrplMptIssuance` to `createXrpl()` (`account_objects` → MPTokenIssuance filter) in `providers/real.ts`.
- **T-002** Add `xrplVaultInfo` (XLS-65 vault via `ledger_entry`).
- **T-003** Add `xrplLendingStatus` (XLS-66 objects + amendment-vote status via `feature`/`amendments`).
- **T-004** Add `xrplAmendments` read.
- **T-005** Register T-001..T-004 in `catalog.ts` METHOD_MANIFEST (searchable + spec'd).
- **T-006** Add `xrpl.settlement.quote` synthesis handler (RLUSD vs XRP: trustline + fee + Rule #33) to `tools.ts`.
- **T-007** Add `xrpl.x402.status` (ping T54 facilitator health + trustline/treasury readiness).
- **T-008** Extend `xrpl-sources.ts` corpus with settlement-asset + amendment entries; gate all new tools behind `FEATURE_MCP_XRPL_V3`.
- **T-009** Tests: `tests/mcp-xrpl-v3.test.ts` (each read + quote returns typed envelope; amendment status shape).

## M2 — Flare adapter (`FEATURE_MCP_FLARE_V1`, ~24h)
- **T-010** Add `flare`(14)/`coston2`(114)/`songbird`(19) to `EVM_CHAIN_IDS` in `providers/real.ts`.
- **T-011** New `providers/flare.ts` — `createFlare()` on `HttpProvider` base, `keyless:true`, base `https://flare-api.flare.network/ext/C/rpc`.
- **T-012** `flareFtsoFeed` — FtsoV2 `eth_call` by feed-ID (pin feed-IDs from dev.flare.network/ftso/feeds) + 2wk history.
- **T-013** `flareFtsoAnchor` — anchor + custom-feed (FIP.13) reads.
- **T-014** `flareFassetsFxrp` — AssetManager: minted + capacity + utilization.
- **T-015** `flareFassetsAgents` — AgentOwnerRegistry: agent details.
- **T-016** `flareFdcAttestation` — FDC V2 attestation state (4 types).
- **T-017** `flareFccStatus` — Songbird canary + PMW + STP.13 status.
- **T-018** Wire `flare`→flare in `providers/router.ts` + `providers/index.ts` register under flag.
- **T-019** Register all Flare methods in `catalog.ts` METHOD_MANIFEST.
- **T-020** New `flare-sources.ts` corpus (FTSO guide, FAssets guide, FCC overview, FXRP, FDC V2) mirroring `xrpl-sources.ts`.
- **T-021** Tests: `tests/mcp-flare.test.ts` (live free FTSO price for BTC/USD; FXRP capacity; mock-fallback on 404).

## M3 — GOAT adapter (`FEATURE_MCP_GOAT_V1`, ~18h)
- **T-022** Add `goat`/`goat-testnet` to `EVM_CHAIN_IDS`.
- **T-023** New `providers/goat.ts` — `createGoat()` (goat-geth RPC).
- **T-024** `goatYieldRate` (n-payment `goat/lending.ts` dynamic import) + `goatSettlementStatus` (BitVM2 finality).
- **T-025** `goatIdentity` (ERC-8004, n-payment `goat/identity.ts`) + `goatLendingPosition` (BTC-collateral + USDC borrow).
- **T-026** Wire `goat`→goat in `providers/router.ts` + register under flag + `catalog.ts`.
- **T-027** New `goat-sources.ts` corpus (GOAT Stack, Agent Infra, x402, BitVM2, BTC yield).
- **T-028** Tests: `tests/mcp-goat.test.ts` (generic goat-geth read; yield-rate live-or-corpus-fallback).

## M4 — builder.brief synthesis (`FEATURE_MCP_BUILDER_BRIEF`, ~20h)
- **T-029** New `briefs.ts` — `buildBrief(chain)` composing Tier-R reads + chain corpus + news.
- **T-030** Wire `ctx.cache.assemble(staticCorpus, liveReads)` (nim-cache) → prefix-cache the corpus; `ctx.cache.record(usage)`.
- **T-031** Wire `verifyOrHeal(brief, {strategies:[schema required:['sources'], command:source-trace-check], maxHeals:2})` (nim-enforcer) — block on unlabeled/failed figure.
- **T-032** Register `xrpl.builder.brief` / `flare.builder.brief` / `goat.builder.brief` (t3) in `tools.ts` under flag.
- **T-033** Tests: `tests/mcp-brief.test.ts` — **a brief with a fabricated figure is BLOCKED** (the load-bearing test); cache-hit fields populate trace.

## M5 — GOAT rail + asset choice (`FEATURE_MCP_GOAT_RAIL` + `FEATURE_MCP_ASSET_CHOICE`, ~14h)
- **T-034** Add `goat-mainnet` to `USDC` map + `resolveEvmChain` in `npayment-rails.ts` (reuse EIP-3009).
- **T-035** Add `asset: 'XRP'|'RLUSD'` to `payments.settle` inputSchema + `settleSelection` routing (native-XRP Payment vs RLUSD-trustline) behind `FEATURE_MCP_ASSET_CHOICE`.
- **T-036** Advertise goat-mainnet + XRP/RLUSD in `payment-router.ts` `supportedNetworks()` + `codemode.payments.networks`.
- **T-037** Tests: `tests/mcp-goat-rail.test.ts` + `tests/mcp-asset-choice.test.ts` (mock rail never grants prod session; asset routing correct).

## M6 — resources + prompts (`FEATURE_MCP_RESOURCES`, ~12h)
- **T-038** New `resources.ts` — `flare://ftso/{feedId}`, `xrpl://amendments`, `flare://fassets/fxrp-capacity`; wire into `server.ts`.
- **T-039** New `prompts.ts` — register `{xrpl,flare,goat}-builder-brief` MCP prompts; wire into `server.ts`.
- **T-040** Bump `protocolVersion` toward 2025-06-18 (additive) + `.well-known/webmcp.json` → v3.0.
- **T-041** Tests: `tests/mcp-resources.test.ts` (MCP Inspector lists resources + prompts; resource read returns live state).

## Ship-gate verification commands
```bash
pnpm typecheck && pnpm build
pnpm vitest run tests/mcp-xrpl-v3.test.ts tests/mcp-flare.test.ts tests/mcp-goat.test.ts \
                tests/mcp-brief.test.ts tests/mcp-goat-rail.test.ts tests/mcp-resources.test.ts
pnpm mcp:smoke   # live curl: initialize + tools/list shows new tools + resources/prompts
# rollback proof: FEATURE_HYPERMOVE_MCP_GATEWAY_V1=false → byte-identical legacy 2-tool endpoint
```

## Sprint framing
~104h total. If sequenced ~3h/day alongside the daily cadence, ~5-6 weeks. Partial delivery is shippable: M2 (Flare FTSO free oracle) is the single highest-value standalone ship if only one lands; M5 GOAT rail is the highest-BD-value (funder dogfood). Recommend order for value-first partial: **M2 → M5 → M4 → M3 → M1 → M6**.
