# Session — Flare Summer Signal Hackathon: HyperMove + OpenX Cross-Chain Agent Treasury (IAP track submission)

> **Positioning**: NOT a new product. This is a **reference implementation demonstrating existing HyperMove + OpenX + n-payment SDK primitives** composed to enable autonomous cross-chain FAssets treasury. Internal codename in workspace: `agentic-fassets` (folder path). Public submission name: **HyperMove: Cross-Chain Agent Treasury** (or "HyperMove × OpenX: Autonomous FAssets Treasury"). All revenue accrues to existing HyperMove enterprise tier + OpenX marketplace fees.

**Date:** 2026-07-09 (Thursday evening)
**Topic:** [Flare Network](../README.md) (hackathon submission representing HyperMove + OpenX products)
**Owner:** Pham (BD/builder)
**Size:** L (Gstack-scored hackathon submission spec + 15h weekend sprint plan; ~1,000 lines / 6 files / split into 4 micro-rounds)
**Methodology:** Source-grounded (existing `n-payment/src/flare/` 8 files ~84K LOC) + AutoResearch (FAssets docs + PMW quotes + FSA docs) + Gstack 15-frame
**Prior anchors:**
- Today's Flare daily: [`../daily/2026-07-09-flare-briefing.md`](../daily/2026-07-09-flare-briefing.md) — v3.11-interim + STP.13 Day-4 + PMW production
- Flare deep-dive: [`../2026-06-15-flare-ecosystem-deep-dive/`](../2026-06-15-flare-ecosystem-deep-dive/) — Gstack 44/45; FAssets + FCC + PMW architecture
- IAP-track analysis (prior turn) — locks winning concept as "AgenticFAssets"

## The one-line concept

**Reference implementation for the Flare Summer Signal IAP track showing HyperMove agents + OpenX marketplace + n-payment SDK compose into an autonomous cross-chain FAssets treasury** — an AI agent registered on HyperMove `/registry/acp` + listed on OpenX-S marketplace mints FXRP from idle XRP via Flare Smart Accounts, deposits into Firelight yield vaults, and redeems back to XRP on XRPL via Protocol Managed Wallets when policy triggers, using ALL 4 IAP layers in one self-funding loop.

**No new product.** This showcases existing HyperMove + OpenX product capability. Q4 monetization = HyperMove enterprise tier ($99-499/mo per HyperMove v2.0 Sep 1-30 sprint) + OpenX-S marketplace hire fees (5% of MGUSD-priced agent revenue).

## Files in this session (4 micro-rounds)

| # | File | Purpose | Round | Read time |
|---|------|---------|-------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min exec summary + 4-layer IAP stack + submission ask | R1 | 3 min |
| 1 | [`01-fassets-and-iap-stack.md`](./01-fassets-and-iap-stack.md) | Full 4-layer IAP breakdown + FAssets 5-step flow + FXRP traction + PMW mechanics | R2 | 6 min |
| 2 | [`02-agent-architecture.md`](./02-agent-architecture.md) | AgenticFAssets loop design: 7-step autonomous cycle + treasury policy + cross-chain settlement + observability | R2 | 8 min |
| 3 | [`03-code-stub-and-demo-script.md`](./03-code-stub-and-demo-script.md) | Code architecture + key files + TypeScript stubs from n-payment/src/flare/ + 60-second demo script for judges | R3 | 10 min |
| 4 | [`04-gstack-15-frame.md`](./04-gstack-15-frame.md) | Gstack scoring target 43/45 + comparison vs 4 other tracks + pre-mortem | R3 | 5 min |
| 5 | [`05-15h-sprint-plan-and-submission-checklist.md`](./05-15h-sprint-plan-and-submission-checklist.md) | Weekend sprint Fri-Sun + submission checklist + Substack #14 cross-reference + Q4 pipeline delta | R4 | 6 min |

## Headline takeaways

1. **Pham has 84K LOC production Flare code head-start** at `n-payment/src/flare/` — most hackathon competitors will start from scratch this weekend
2. **AgenticFAssets uses ALL 4 IAP layers** (FAssets + FSA + PMW + XRPFi dApps) in one autonomous loop — no competitor will demo full-stack composition
3. **Institutional-narrative fit** — Hugo Philion's deck theme "Flare 2.0 meets institutional needs" maps directly to enterprise treasury automation use case
4. **15h weekend sprint** — Fri Jul 10 evening through Sun Jul 12 late-night; compose existing primitives + add Firelight interaction + record demo video
5. **Gstack 43/45** (workspace 2nd-tier ship-ready); 12 frames at 3/3 + F4 + F14 at 2/3 (climb Q4 post-deployment)

## The 4-layer IAP stack (visual)

```
Layer 4: XRPFi Portal + dApps (user-facing yield surface)
              ↑
Layer 3: PMW — Protocol Managed Wallets (Flare 2.0 Sep 1)
         Smart contract on Flare signs actual XRPL transactions
              ↑
Layer 2: FSA — Flare Smart Accounts
         XRPL wallet controls Flare via Payment tx (D'CENT 720K users)
              ↑
Layer 1: FAssets — trustless bridge asset (FXRP live; 155M+ minted)
```

**AgenticFAssets touches all 4 layers in one agent-loop.**

## What Pham commits to ship

- **`agentic-fassets` repo (MIT)** at `github.com/phamdat721701/agentic-fassets`
- **Core: `agent.ts` (~500 LOC)** — 7-step autonomous cycle using existing `n-payment/src/flare/*` primitives
- **Policy config: `treasury-policy.json`** — thresholds for mint/redeem/staking allocation
- **60-second demo video** — end-to-end cycle recorded with real testnet transactions
- **Substack #14 (Fri Jul 10) cross-reference** — AgenticFAssets as reference-implementation for the 4-layer IAP composition
- **DoraHacks BUIDL submission** with 3-page write-up

## Q3-Q4 pipeline impact

- **Weighted EV +$8-15K**: hackathon prize (~$5-15K if IAP track prize is $15-25K similar to prior Mar 2025 DeFAI $21K IRL / $10K virtual) + Flare Foundation warm-relationship uplift + FAssets Incentive Program grant candidacy (2.2B FLR pool, T-22 to Jul 31)
- **Reference-implementation credibility** for Substack #14 Fri Jul 10 publish
- **Combined workspace unified pipeline sustained** ~$1.30M floor / ~$2.82M with-pilots + $8-15K net-new

## Cross-references

- [`../2026-06-15-flare-ecosystem-deep-dive/`](../2026-06-15-flare-ecosystem-deep-dive/) — canonical Flare ecosystem map
- [`../daily/2026-07-09-flare-briefing.md`](../daily/2026-07-09-flare-briefing.md) — today's v3.11-interim + STP.13 Day-4
- [`../daily/01-2026-07-09-build-with-all-products.md`](../daily/01-2026-07-09-build-with-all-products.md) — cross-product K1-K5 (Substack #14 mid-voting-week publish is K1)
- [`../../n-payment/`](../../n-payment/) — 8 files ~84K LOC at `src/flare/` = the production foundation this session composes on

## Sources

Direct fetches Jul 9 2026:
- [flare.network/products/fassets](https://flare.network/products/fassets) — FAssets overview + FXRP 155M+ traction
- [flare.network/products/flare-smart-accounts](https://flare.network/products/flare-smart-accounts) — FSA XRPL-native UX
- [eli5defi.substack.com — FCC "Sealed Box"](https://eli5defi.substack.com/p/flare-confidential-compute-fcc-the) — PMW mechanics
- [hackernoon.com — Inside Flare Confidential Compute](https://hackernoon.com/inside-flare-confidential-compute-tees-protocol-managed-wallets-and-the-xrp-defi-bet) — PMW private key custody
- [flare.network/news/xrpfis-next-phase](https://flare.network/news/xrpfis-next-phase) — 200M XRP TVL / 440M ecosystem / 28% growth / 3.4M+ tx / 16.5K users
- [flare.network/news/flare-and-dcent](https://flare.network/news/flare-and-dcent) — D'CENT 330K hardware + 720K app users; one-flow institutional yield
