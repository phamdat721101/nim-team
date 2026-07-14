# Session — Initia Ecosystem Deep-Dive (2026-06-14)

**Date:** 2026-06-14 (Sunday)
**Topic:** [Initia](../README.md)
**Owner:** Pham
**Methodology:** brain-skill ingest of `initia.xyz` + targeted X-profile pulls (9 handles per user request) + AutoResearch ecosystem refresh + cross-link to existing 2026-06-07 iUSD-Initia session in `research/n-payment/`.

## Source

The user requested research across 9 surfaces:

1. https://initia.xyz/ — official site (ingested)
2. https://x.com/initia — official X
3. https://x.com/0xPortola — Portola (Initia ecosystem builder/operator)
4. https://x.com/Sukriti2108 — Sukriti (Initia team)
5. https://x.com/RedactedRed_ — Red (Initia ecosystem operator)
6. https://x.com/tansawit — tansawit (Initia engineer/contributor)
7. https://x.com/ItsAlwaysZonny — **Zon Mangalji = Ezaan Mangalji, Initia co-founder**
8. https://x.com/EchelonMarket — Echelon Market (lending app on Initia)
9. https://x.com/initia/following — official follow list (a16z-style ecosystem signal)

**Ingest**: [`_ingest/2026-06-14-initia/`](../../../_ingest/2026-06-14-initia/) — initia.xyz home page (1 chunk).

**Cross-link to existing Initia work**: [`../../n-payment/2026-06-07-iusd-initia-integration/`](../../n-payment/2026-06-07-iusd-initia-integration/) (7 files: agentic market intelligence + Initia stack teardown + iUSD integration thesis + PRD-v0.23 outline + Gstack 42/45 + 30-60-90 grant plan).

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|---|
| 1 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + headline takeaways | 3 min |
| 2 | [`01-source-code-context.md`](./01-source-code-context.md) | Existing n-payment Initia surface (5 files) + v0.23 iUSD work | 4 min |
| 3 | [`02-initia-ecosystem-map.md`](./02-initia-ecosystem-map.md) | Team + ecosystem projects + 9 named operators + funding + tokenomics | 7 min |
| 4 | [`03-matching-points.md`](./03-matching-points.md) | Pham's products × Initia opportunities — 6 concrete matching plays + Gstack scoring | 6 min |
| 5 | [`04-daily-research-prompt.md`](./04-daily-research-prompt.md) | **The reusable prompt to trigger bd-team for daily Initia research** | 3 min |

## Headline takeaways

1. **Initia is Binance-Labs-backed L1 with Interwoven Rollups (OP-stack L2s) + iUSD stablecoin + VIP (Vested Interest Program) governance-whitelist for rollups + Move/EVM/WasmVM dual-VM support** — the appchain thesis with enshrined liquidity.
2. **Founders**: Ezaan "Zon" Mangalji + Stan Liu — both ex-Terraform Labs. $14M Series A at $350M token valuation (Sep 2024).
3. **Backers locked**: Binance Labs + Delphi Ventures + Hack VC + Nascent + A Capital + Big Brain Holdings + Figment Capital + Theory Ventures.
4. **n-payment v0.23 PRD already targets Initia** — 5 production files (`assets, client, corridor, index, types`) + 30-60-90 grant plan from 2026-06-07 session at Gstack 42/45.
5. **6 matching points identified** for Pham's products: iUSD as 5th stablecoin rail in n-payment + Echelon lending integration as paid-MCP target + InterwovenKit React SDK + AUSD bridge via LayerZero + Initia Foundation grant pathway + agentic-payment lighthouse on a Vietnamese-language Initia rollup.
6. **The daily-research prompt** in `04-daily-research-prompt.md` enables bd-team / brain-skill / Pham's AI-native operator stack to run a **standardized 30-minute morning Initia briefing every day** with the same 9 surfaces + a 6-question structured output template.

## Locked sentence

> *"Initia is the Binance-Labs-backed L1 + Interwoven Rollups + iUSD ecosystem founded by ex-Terraform Labs duo Zon Mangalji + Stan Liu, currently at $14M Series A / $350M token valuation with VIP governance-whitelisted rollup incentives + iUSD yield indexed to ecosystem growth (not rate cycles) — Pham Nim already ships a 5-file production Initia integration in n-payment SDK (v0.23 PRD targets iUSD as 5th stablecoin rail), and the 6 matching points identified here (iUSD adapter + Echelon Market paid-MCP + InterwovenKit React SDK fork + AUSD LayerZero bridge + Initia Foundation grant + Vietnamese-language Initia rollup lighthouse) compose into a single Q3 2026 sub-pipeline of $50K-$200K weighted via Initia Foundation + Echelon Market + Binance Labs reciprocal — and the daily-research prompt in `04-daily-research-prompt.md` enables bd-team to deliver a standardized 30-minute Initia morning briefing every day so Pham can stay current without the 9-surface manual sweep."*

## Cross-references

- Existing Initia session: [`../../n-payment/2026-06-07-iusd-initia-integration/`](../../n-payment/2026-06-07-iusd-initia-integration/) — 7 files including Gstack 42/45, PRD-v0.23 outline, 30-60-90 grant plan
- Source code: `/Users/phamdat/payment/n-payment/src/initia/` (5 files: `assets.ts`, `client.ts`, `corridor.ts`, `index.ts`, `types.ts`)
- Yesterday's APAC research (Initia is Singapore-headquartered, fits APAC ambassador play): [`../../cross-product/2026-06-13-apac-web3-community-research/`](../../cross-product/2026-06-13-apac-web3-community-research/)
- Today's a16z thesis fit (Initia's iUSD = AI-agent-payment substrate candidate): [`../../cross-product/2026-06-14-a16z-crypto-ai-1000-usd-24h.md`](../../cross-product/2026-06-14-a16z-crypto-ai-1000-usd-24h.md)

End of README.
