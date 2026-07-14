# 2026-06-05 — NEAR agentic trend deep-dive + cross-product upgrade plan

> **Topic:** NEAR
> **Date:** 2026-06-05
> **Methodology:** brain-skill ingest of Sal Telo / Sovereign interview + Gstack 15-frame analysis + AutoResearch competitive scan + 3 product-upgrade PRDs + 90-day cross-product roadmap
> **Sources:**
> - YouTube: https://www.youtube.com/watch?v=4_GFD-sozp4 (Sal Telo / Sovereign — The Rollup, ingested 23KB)
> - https://www.near.org/ (NEAR official, IronClaw)
> - https://forbes.com/sites/digital-assets/2026/03/04/theres-a-new-claw-in-town-ironclaw-and-ai-agent-security/ (NEARCON 2026 launch)
> - https://prnewswire.com/news-releases/near-unveils-confidential-cross-chain-infrastructure (announcement)
> - https://github.com/nearai/ironclaw (open source repo)
> - https://docs.near.org/ai/shade-agents/introduction (Shade Agents DEPRECATED April 2026)
> - https://ainvest.com (multiple — buyback mechanics + dynamic resharding)
> - https://kucoin.com/news/flash/near-price-doubles-amid-ai-narrative-privacy-features
> **Locked sentence:** *"Hyperliquid taught us revenue accrues. Zcash taught us privacy compounds. NEAR ships both with AI on top — the only platform hitting all three."*

## TL;DR

NEAR finished Q1–Q2 2026 as the **only L1 simultaneously hitting the three highest-conviction crypto narratives**: deflationary revenue (Intents fee switch hardcoded buybacks since Feb 23 2025), privacy (Confidential Intents premium pricing + ZCash collab potential), and AI agents (IronClaw TEE runtime + NEAR AI Cloud private inference powering Venice). Sovereign — the DAT for NEAR — is on its Backer Summit roadshow with hundreds of liquid funds. Arthur Hayes endorsed May 22 2026.

For our portfolio (OpenX, n-payment, Kinetic), this means **three coordinated build moves** within 90 days:
1. **OpenX** adds NEAR as a 3rd tier alongside Fhenix EVM + Sui Trustless — IronClaw-attested brain marketplace
2. **n-payment** adds NEAR Intents as rail #6 — agent payments via 35+ chain Intents settlement
3. **Kinetic** ports cross-chain agentic-DeFi to NEAR via Intents + IronClaw

Cross-product: combined NEAR Foundation grant application targeting $250K–$500K through three vertical product references.

## Files in reading order

| # | File | Purpose |
|---|---|---|
| 00 | [README.md](./README.md) | Index (this file) |
| 01 | [01-near-deep-dive.md](./01-near-deep-dive.md) | Concept, architecture, agentic stack, 2026 timeline |
| 02 | [02-near-gstack-15-frame-scorecard.md](./02-near-gstack-15-frame-scorecard.md) | NEAR-as-agentic-platform Gstack score (target 41/45) |
| 03 | [03-openx-x-near-upgrade.md](./03-openx-x-near-upgrade.md) | OpenX integrates NEAR as 3rd tier (alongside Fhenix EVM + Sui) |
| 04 | [04-n-payment-x-near-upgrade.md](./04-n-payment-x-near-upgrade.md) | n-payment adds NEAR Intents as rail #6 |
| 05 | [05-kinetic-x-near-upgrade.md](./05-kinetic-x-near-upgrade.md) | Kinetic ports cross-chain agentic-DeFi to NEAR |
| 06 | [06-cross-product-roadmap.md](./06-cross-product-roadmap.md) | 90-day plan + grant strategy + Sovereign Backer Summit play |

## Key facts locked from research (verified)

| Fact | Source |
|---|---|
| Intents fee switch live Feb 23 2025 (hardcoded, 100% fees → buybacks) | Sovereign interview + ainvest.com |
| $19-20B cumulative Intents volume; $77M daily avg | KuCoin + Sal Telo |
| Need $170-177M daily for net deflationary | March research report (mentioned by Sal) + mexc.com |
| 35+ chains supported by Intents | KuCoin |
| 50-70bps fee tier today; ~10bps blended at deflationary inflection | Sal Telo |
| Halved inflation 5% → 2.5% in Q4 2025 | ainvest.com |
| 70% of gas fees burned | ainvest.com |
| $3M monthly buybacks at current run rate | KuCoin |
| IronClaw open-source AI agent runtime in Rust, deployed in TEE on NEAR AI Cloud | Forbes + Near.ai/technology + GitHub repo |
| NEARCON 2026 IronClaw launch | Forbes + Blockster |
| Shade Agents deprecated April 19 2026 (replaced by IronClaw) | docs.near.org |
| NEAR AI Cloud powers Venice private inference | Sovereign interview |
| June 2026 dynamic resharding (target 70+ shards) + post-quantum signatures | ainvest.com |
| Negative correlation NEAR ↔ BTC over last 30 days | Sovereign interview (statistical claim) |
| 170% NEAR price gain in 90 days vs flat BTC | Sovereign interview |
| Arthur Hayes endorsement May 22 2026 | coin360 + Sovereign interview |

## What's new vs prior NEAR knowledge in workspace

| Already known | New in this session |
|---|---|
| NEAR is L1 with sharding | IronClaw replaces Shade Agents (April 2026 pivot) |
| NEAR Intents exists | Fee switch hardcoded, $77M daily avg, $170M needed for deflationary |
| Sovereign is a NEAR ecosystem player | Sovereign is the DAT (digital asset treasury) for NEAR — Sal Telo backs it |
| Venice runs private LLM inference | NEAR AI Cloud is the underlying infra for Venice's private models |
| NEAR has AI ambitions | IronClaw is the **specific** open-source TEE agent runtime; competing with $100B AI raises |

## Cross-references

- Prior session 2026-06-04 cognitive-memory-marketplace-on-sui — OpenX cognitive layer (extends here)
- Prior session 2026-06-04 memwal-openx-deep-integration — MemWal × OpenX (extends here)
- Prior session 2026-06-04 v021-stellar-mgusd — n-payment v0.21 (extends here)
- Prior session 2026-06-03 capitalflows-purr-gstack-universal-playbook — Gstack methodology (applied here to NEAR)
- Sovereign DAT (Sal Telo) — referenced as parallel institutional investor pattern; analog to Strategy/MSTR for BTC
