# 00 — TL;DR

## What happened before this session

On **2026-07-15**, a prior HyperMove session designed **MCP v3.0 "Web3-Builder Output Gateway"** — 6 sub-PRDs (M1-M6) adding a deep XRPL adapter, from-scratch Flare adapter, from-scratch GOAT adapter, a `*.builder.brief` synthesis tier, a GOAT settlement rail, and MCP resources/prompts exposure. **This session confirms, via direct source read, that all 6 sub-PRDs were fully implemented** — `providers/flare.ts`, `providers/goat.ts`, `briefs.ts`, the 4 new XRPL methods on `providers/real.ts`, `flare-sources.ts`, `goat-sources.ts` all exist and are well-written (SOLID, honest `softEmpty` fallbacks, drift-proof registry lookups).

**But every v3.0 sub-flag defaults OFF.** `platform-flag.ts`'s `v3Flag()` helper requires an *explicit* `=true` — unlike the v2.0 flags which default ON. So six weeks of engineering is sitting dormant.

## What this session adds

The user pointed at two real, live XRPL ecosystem hubs that neither v2.0 nor v3.0 knew existed:

1. **xrpl-ai.org** — t54 Labs' "XRPL AI Hub." A live index tracking **1M+ agentic x402 payments**, **121 active merchants**, and **77% of transaction volume concentrated in 3 providers** (Heurist Mesh, LucyOS, AskSurf). Its `/resources` page is the **canonical toolkit list** for XRPL agentic builders: `x402-xrpl` SDK (TS + Python), the t54 x402 Facilitator, x402 Secure / Verifiable Intent (Mastercard-integrated risk layer), Virtuals ACP, the RLUSD CLI, Ripple's own `xrpl-up` CLI, RLUSD Skills, ClawCredit, the official XRPL Docs MCP Server, and XRPL Commons' community skills.
2. **aigent.run** — a chat-first "AI Agent Terminal" covering XRPL + the XRPL EVM Sidechain. Its docs literally demo the query *"Deposit 20 XRP into the platform with the highest XRP yield right now from Doppler, Strobe, or MoreMarkets"* — this is exactly the yield-aggregation primitive HyperMove is missing. Its MCP tool taxonomy (Onchain Analysis / Trading Execution / Account & Wallet incl. bridging / Data & Research) is a clean reference for what an XRPL-agent MCP surface should cover.

Cross-referencing against **Flare's FXRP/XRPFi ecosystem** (155M+ FXRP minted in its first 7 months) surfaced a **public, dated, 3-way live yield comparison** (D'CENT wallet blog, 2026-06-24) across the three real XRP yield venues:

| Vault | Rate | Lock-up | Model |
|---|---|---|---|
| **Soil** | XRP ~5% · RLUSD ~8% | 40-day fixed | RWA-backed (US Treasuries/private credit), EU-regulated (ORQO Group) |
| **Flare (Monarq MXRPY)** | ~3-4% target | Periodic (days) | Actively-traded, **requires bridging XRP→FXRP** |
| **Doppler** | ~2.5% | Periodic (days) | Diversified institutional CeDeFi/DeFi/RWA, XRPL-native |

No tool in HyperMove today can answer "what's the best XRP yield right now" — despite this being a real, publicly-tracked, three-way market with a canonical comparison already published.

## The 6 gaps (ranked)

| # | Gap | Severity |
|---|---|---|
| G1 | Zero yield/lending **aggregation** tool (the aigent.run headline demo query) | Critical |
| G2 | Zero SDK/toolkit **discovery** tool (the xrpl-ai.org/resources list) | Critical |
| G3 | XRPL corpus (18 entries) has zero XRPFi / hub-ecosystem entries | High |
| G4 | Zero **trending-insight** beyond generic news (no live hub-metrics tool) | High |
| G5 | XRPL v3 lending/vault reads use unverified raw `ledger_entry` RPC shapes | Medium |
| G6 | No FXRP cross-chain **bridge-status** tool (aigent.run has a whole category for this) | Medium |

## The fix: PRD-MCP4, 5 sub-PRDs

| Sub-PRD | Scope | Effort |
|---|---|---|
| **N1** — Flip the v3.0 switches | Turn on `FEATURE_MCP_XRPL_V3`, `FEATURE_MCP_FLARE_V1`, `FEATURE_MCP_BUILDER_BRIEF`, `FEATURE_MCP_RESOURCES` by default; fix the two RPC-shape bugs in G5 | ~8h |
| **N2** — XRPFi Yield Aggregator | `xrpl.yield.compare` tool: Soil + Flare-Monarq + Doppler rates, lock-ups, models, one-line recommendation | ~14h |
| **N3** — XRPL Toolkit Directory | `xrpl.toolkit.list` tool: the 12-entry xrpl-ai.org/resources catalog as structured, filterable MCP data | ~10h |
| **N4** — XRPL AI Hub Trending Insight | `xrpl.hub.trending` tool: live 1M+/121-merchants/provider-concentration index + amendment-vote countdown | ~12h |
| **N5** — FXRP Bridge Status | `flare.fassets.bridgeStatus` tool on the existing Flare provider: mint capacity, 155M+ minted stat, XRP→FXRP flow explainer | ~8h |

**Total ~52h.** Sequence: N1 first (unlocks everything downstream) → N2/N3/N4 in parallel (independent) → N5 last (smallest, extends Flare provider).

## Gstack score

**44/45** — workspace top-tier, ties Venice v0.27 + OpenLoop v0.1 + the Jul 15 predecessor session (43/45). One point higher because N1-N5 close *verified* gaps against *live, publicly-tracked* data (F7 burden-of-proof) rather than speculative capability, and G1's yield-aggregation answer is genuinely nowhere else in the HyperMove-adjacent stack (F3 only-X). See [`07-gstack-and-pre-mortem.md`](./07-gstack-and-pre-mortem.md) for the full 15-frame table and 5-Tiger pre-mortem.
