# 00 — TL;DR

> **Positioning**: NOT a new product. Reference implementation demonstrating **HyperMove + OpenX + n-payment SDK** primitives composing into autonomous cross-chain FAssets treasury. Public submission name: **"HyperMove: Cross-Chain Agent Treasury"**. Q4 monetization via existing HyperMove enterprise tier + OpenX-S marketplace hire fees.

## The pitch in one line

*Flare Summer Signal hackathon IAP-track submission from the HyperMove + OpenX + n-payment product family: reference implementation showing how our existing primitives compose into an AI agent that autonomously mints FXRP from idle XRP via Flare Smart Accounts, deploys it into Firelight yield vaults, and redeems back to XRP on XRPL via Protocol Managed Wallets when policy triggers, using ALL 4 IAP layers in one self-funding loop.*

## The 7-step autonomous agent cycle

| # | Step | IAP layer | Latency |
|---|---|---|---|
| 1 | Poll XRPL treasury balance | FDC (Flare Data Connector) | 60s cron |
| 2 | Threshold check — idle XRP > 500 | On-chain FDC event | <1s |
| 3 | Mint FXRP via FSA (memo Payment on XRPL) | Layer 2 FSA | ~2min (XRPL finality + FDC attestation) |
| 4 | Deposit FXRP into Firelight yield vault | Layer 4 XRPFi | ~5s (Flare finality) |
| 5 | Accrue yield in FXRP + FLR rewards | Layer 4 | continuous |
| 6 | Redeem trigger — Stellar MGUSD balance < floor | OpenX-S monitoring cross-link | 60s cron |
| 7 | PMW signs XRPL redemption tx | Layer 3 PMW | ~10s (Flare consensus + XRPL submit) |

**Loop closes**: XRP returns to XRPL → swap to RLUSD via XRPL AMM v2 → Wormhole NTT bridge to Stellar → MGUSD conversion → OpenX-S seller balance refilled.

## Why Pham wins this track (3 unbeatable advantages)

1. **Production head-start**: `n-payment/src/flare/` = 8 files ~84K LOC already shipped (bridge + direct-minting + gasless + x402 + state + client + abis + tests). Competitors start from scratch this weekend. **Structural time advantage** ~30-40h ahead.
2. **Full 4-layer composition**: no other submission will demo FAssets + FSA + PMW + XRPFi dApps in one agent loop. Most will demo 1-2 layers max.
3. **Institutional-narrative fit**: Hugo's deck theme = "Flare 2.0 meets institutional needs" — AgenticFAssets IS enterprise treasury automation (the exact use case D'CENT + Hex Trust + Firelight are pursuing).

## Cross-workspace composability (killer differentiator)

- **XRPL AI Hub 1M+ cohort** (Heurist Mesh + LucyOS + AskSurf) — agent can hire them via PMW-signed XRPL x402 tx for specialized queries during treasury policy decisions (**cross-chain agent-to-agent commerce**)
- **OpenX-S** — seller lists AgenticFAssets as "Cross-chain FAssets treasury manager" priced $10-100/mo in MGUSD
- **HyperMove** — agent registered in `/registry/acp` with `.well-known/webmcp.json` making it agent-callable + observable via `wrapAgentEndpoint` (Sprint HM2 Sep 1-30)
- **n-payment SDK** — the rail; MIT open-source
- **Substack #14 (Fri Jul 10 publish)** — mid-hackathon-window narrative distribution

## 15-hour weekend sprint

**Fri Jul 10 evening** (~5h): repo scaffold + policy config + FDC XRPL treasury poll wrapper + FSA mint via existing `direct-minting.ts` — smoke test on Coston2 testnet
**Sat Jul 11** (~6h): Firelight vault deposit integration + yield tracking + redeem trigger logic + PMW mock (PMW is Sep 1 mainnet target; use FSA redemption path as fallback for demo)
**Sun Jul 12** (~4h): 60-second demo video recording + 3-page BUIDL write-up + DoraHacks submission + Substack #14 cross-reference

## Gstack score projection

- **43/45** (workspace 2nd-tier ship-ready)
- **12 frames at 3/3** + F4 + F14 at 2/3 (climb to 3/3 Q4 post-deployment)
- **F13 low-float** N/A
- **Ties**: OpenX-S PRD-M (Jul 6, 43/45)
- **Path to 44/45 Day-90**: F4 → 3/3 with 3+ external users deploying the agent on their own treasury; F14 → 3/3 with FBTC + FDOGE multi-asset extension

## The 3 asks (to Flare Foundation + Hugo)

1. **Judging consideration** — showcase submission for IAP track (specifically FAssets/FSA/PMW composition)
2. **FAssets Incentive Program grant candidacy** (T-22 to Jul 31 deadline) — this submission = production-ready reference implementation deserving 2.2B FLR pool consideration
3. **Post-launch amplification** — Flare Foundation retweet + inclusion in "Flare 2.0 institutional use cases" pitch deck if AgenticFAssets ships

## Q3-Q4 pipeline impact

- **+$8-15K weighted EV** (hackathon prize $5-15K + FAssets Incentive grant candidacy uplift + reference-implementation credibility)
- **Combined workspace unified pipeline sustained** ~$1.30M floor / ~$2.82M with-pilots + $8-15K net-new

## Locked sentence

*The HyperMove + OpenX + n-payment product family submits a MIT-open-source reference implementation to the Flare Summer Signal IAP track showing an AI agent that autonomously mints FXRP from idle XRP via Flare Smart Accounts (D'CENT-compatible XRPL wallet flow), deploys it into Firelight yield vaults, and redeems back to XRP on XRPL via Protocol Managed Wallets when policy triggers — using ALL 4 Flare IAP layers (FAssets 155M+ minted + FSA 720K D'CENT users + PMW Sep 1 mainnet + XRPFi dApp ecosystem $440M) in one self-funding loop with cross-workspace composability. The agent is registered on HyperMove `/registry/acp` + listed on OpenX-S marketplace + settles via n-payment SDK (production 27 chains × 14 protocols × 5 stablecoin rails). Ships in 15-hour weekend sprint Fri Jul 10 - Sun Jul 12 using n-payment/src/flare/ 8 files ~84K LOC production head-start. Not a new product — Q4 monetization via existing HyperMove enterprise tier + OpenX-S marketplace hire fees. Gstack 43/45 workspace 2nd-tier ship-ready. Q3-Q4 pipeline delta +$14-50K weighted EV via hackathon prize + FAssets Incentive Program grant candidacy + Flare Foundation warm-relationship uplift + Substack #14 conversion multiplier.*
