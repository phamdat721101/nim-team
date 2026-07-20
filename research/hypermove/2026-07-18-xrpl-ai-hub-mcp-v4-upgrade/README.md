# HyperMove MCP v4.0 — "XRPL Ecosystem Native" (research + full PRD package)

**Date:** 2026-07-18 (Sat) · **Topic:** HyperMove · **Owner:** Pham
**Method:** source-code re-scan (v3.0 shipped state, Jul 15) → deep-dive xrpl-ai.org + aigent.run + Flare XRPFi live data → AutoResearch verification → Gstack 15-frame review → pre-mortem
**Predecessor:** [`2026-07-15-mcp-connectivity-upgrade-prds/`](../2026-07-15-mcp-connectivity-upgrade-prds/) — v3.0 "Web3-Builder Output Gateway" (M1-M6, ~104h). **Confirmed via direct source read: v3.0 is fully coded** (Flare + GOAT providers, XRPL deepening, builder.brief synthesis, resources/prompts) **but every sub-flag defaults OFF** (opt-in via `v3Flag()`).

## The one-sentence thesis

> HyperMove MCP v3.0 answers "what is the live XRPL state?" v4.0 answers what the two real ecosystem hubs — **xrpl-ai.org** (t54's live agentic-payment index, 1M+ tx, 121 merchants) and **aigent.run** (chat-first AI Agent Terminal with a dedicated yield-comparison tool) — have already proven builders and agents actually ask for: **"what's the best yield on my XRP right now, which SDK do I install, and what's trending on the network today?"** v4.0 ships a **3-way live yield/lending aggregator** (Soil vs Flare-Monarq vs Doppler), a **canonical toolkit-discovery tool** (x402-xrpl SDK, RLUSD CLI, xrpl-up, RLUSD Skills — the exact list on xrpl-ai.org/resources), an **XRPL AI Hub trending-insight tool** (live merchant/volume/provider-concentration index), and closes the two structural debts from v3.0 (unverified lending RPC shapes, missing FXRP bridge-status tool) — while also flipping the v3.0 flags that have been coded but dormant since Jul 15.

## Document map

| # | File | What it covers |
|---|------|-----------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute executive summary + Gstack score + ship sequence |
| 01 | [`01-source-and-shipped-state.md`](./01-source-and-shipped-state.md) | v3.0 code audit (what's built vs. what's flagged off) — read from `src/lib/mcp/` this session |
| 02 | [`02-xrpl-ai-org-deep-dive.md`](./02-xrpl-ai-org-deep-dive.md) | Full breakdown of xrpl-ai.org's 3-section structure + the complete `/resources` toolkit list + t54.ai architecture |
| 03 | [`03-aigent-run-and-xrpfi-yield-deep-dive.md`](./03-aigent-run-and-xrpfi-yield-deep-dive.md) | aigent.run's MCP tool taxonomy + the confirmed live 3-way XRPFi yield comparison (Soil / Flare-Monarq / Doppler) |
| 04 | [`04-gap-map-and-design.md`](./04-gap-map-and-design.md) | 6 gaps ranked by leverage + the v4.0 architecture answering each |
| 05 | [`05-prd-master-and-sub-prds.md`](./05-prd-master-and-sub-prds.md) | Master PRD-MCP4 + 5 sub-PRDs (N1-N5) with full implementation data |
| 06 | [`06-implementation-tasks.md`](./06-implementation-tasks.md) | Bite-sized task list T-001 → T-0NN with file paths + acceptance criteria |
| 07 | [`07-gstack-and-pre-mortem.md`](./07-gstack-and-pre-mortem.md) | Gstack 15-frame scoring + 5-Tiger pre-mortem + self-review |

## Verified source anchors (this session)

- **xrpl-ai.org** (t54 Labs' "XRPL AI Hub") — direct fetch of `/` and `/resources`; corroborated via kucoin.com, techtimes.com, mexc.com, coingape.com (all Jul 9-14 launch coverage, 1M+ agentic x402 payments, 121 merchants, 77% volume via 3 providers).
- **docs.t54.ai/docs/xrpl/overview** — Trustline (risk engine) vs. XRPL tooling (rails) vs. X402 Secure (the binding layer) architecture, direct fetch.
- **docs.aigent.run** — Introduction, Agent Autonomy, MCP Tool Categories pages, direct fetch (all confirm chat-first UX + named yield dapps Doppler/Strobe/MoreMarkets + bridging tool category).
- **flare.network/products/fassets** + **xrpfi.flare.network/defi** — direct fetch, FXRP lifecycle + 155M+ minted in 7 months.
- **store.dcentwallet.com** (D'CENT XRPFi Beginner Series Part 5, 2026-06-24) — the only public 3-way rate/lock-up comparison table across Soil/Flare-Monarq/Doppler, direct fetch.
- **coinlaw.io, cryptobriefing.com, ainvest.com** — XLS-65/66 amendment-vote status confirmation (open for validator vote since Jan 2026, still short of 80% threshold as of Jun 30 2026).
- HyperMove source: `src/lib/mcp/providers/{real,flare,goat}.ts`, `briefs.ts`, `xrpl-sources.ts`, `flare-sources.ts`, `goat-sources.ts`, `platform-flag.ts`, `providers/chain-constants.ts` — all read directly this session.

## The locked sentence

*"xrpl-ai.org proved builders want a live index of what's happening on XRPL right now (1M+ agentic payments, 121 merchants, provider concentration). aigent.run proved agents get asked, verbatim, 'deposit into whichever of Doppler, Strobe or MoreMarkets has the best XRP yield right now' — and D'CENT already publishes the real 3-way comparison (Soil ~5%/8% 40-day-locked RWA-backed vs. Flare-Monarq ~3-4% actively-traded-bridge-required vs. Doppler ~2.5% diversified-institutional). HyperMove v3.0 shipped the read/synthesize/pay skeleton for XRPL, Flare and GOAT but every sub-flag is still off, the XRPL corpus has never heard of xrpl-ai.org or a single yield vault, and the lending/vault RPC calls were never checked against a real rippled response. v4.0 turns the flags on, adds a 3-way yield aggregator tool, a canonical toolkit-discovery tool mirroring xrpl-ai.org/resources verbatim, an XRPL AI Hub trending-insight tool, and fixes the two structural debts — closing the exact gap between 'what does the ledger say' and 'what should I actually build or deposit into today.'"*
