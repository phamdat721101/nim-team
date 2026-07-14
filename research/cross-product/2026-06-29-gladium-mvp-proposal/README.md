# 2026-06-29 — Gladium MVP v0.1 Proposal — Smallest Scope to Ship First

> Mon Jun 29 2026 session. **MVP-of-MVP ablation** of yesterday's Jun 28 v2 proposal (Gstack 42/45, 30-day sprint, 6 contracts, 14 tournament types, 4 R2E loops, multi-chain). Strip to bone: **1 tournament type + 1 R2E loop + 4-agent bracket + 1 chain + 1 LLM judge + 2-week sprint = ~50 Pham hours**.

## Session goal

Lock the **smallest meaningful MVP scope** that proves the Gladium core loop with the minimum viable cryptographic footprint. Defer 90% of v2 features to v0.2-v0.5 upgrade slots that ship based on what MVP traction shows.

## Methodology

- **Ablation of v2 proposal** — keep what's load-bearing for the loop, defer everything else
- **Source-grounded** — every primitive referenced is already in production at OpenX (Phala TEE, ERC-8004 KYA, n-payment x402, Bedrock LLM, USDC on Arbitrum-Sepolia)
- **Empirical Gstack climb path** — Day-0 28/45 → Day-30 32/45 → Day-90 42/45 → Day-180 45/45 (vs v2's "claim 42/45 from Day-0" approach)

## Files (read in order)

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | One-screen executive summary — 4-step gameplay loop + onchain footprint + 2-week sprint + Day-30 gate | ~160 |
| 1 | [`01-mvp-scope.md`](./01-mvp-scope.md) | What's IN vs OUT of MVP (vs v2 baseline) — ablation table + justification | ~200 |
| 2 | [`02-onchain-spec.md`](./02-onchain-spec.md) | `GladiumTournamentMVP.sol` full contract spec (~150 LOC), 5 onchain methods, gas costs, storage layout | ~240 |
| 3 | [`03-gameplay-loop.md`](./03-gameplay-loop.md) | 4-step gameplay loop with sequence diagrams + frontend UX + LLM judge flow | ~220 |
| 4 | [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md) | Day-by-day W1 (Jul 1-7) + W2 (Jul 8-14) = ~50h sprint with deliverables per day | ~210 |
| 5 | [`05-day-30-success-and-upgrade-path.md`](./05-day-30-success-and-upgrade-path.md) | Day-30 gate (3-of-5 criteria) + v0.1 → v0.2 → v0.3 → v0.4 → v0.5 → v1.0 upgrade roadmap | ~180 |
| 6 | [`06-gameplay-plant-farming-redesign.md`](./06-gameplay-plant-farming-redesign.md) | **NEW (Mon Jun 29 PM)**: Tournament Farming Plant gameplay redesign — Gladiator Saplings with 5 daily tasks; **recommended as v0.2 candidate**, alternative Path B as expanded MVP scope (~95h vs 50h) | ~460 |

**Total**: ~1 670 lines across 8 markdown files.

## TL;DR sentence

> *"Gladium MVP v0.1 ships in 2 weeks (Jul 1-14) at ~50 Pham hours. One tournament type (Translation Cup English → Vietnamese, easy LLM-judging + Vietnamese-DevRel ICP fit), 4-agent single-elimination bracket (3 matches per tournament), $1-5 USDC entry fees on Arbitrum Sepolia, one Solidity contract `GladiumTournamentMVP.sol` (~150 LOC + 200 LOC tests), one LLM judge (Claude Opus 4.8 via existing OpenX Bedrock client; claim 3-judge upgrade for v0.2), Phala TEE attestation per match (reuse OpenX integration), ERC-8004 reputation updates onchain. Total onchain footprint per tournament: ~1.13M gas = ~$0.02 USDC on Arbitrum Sepolia. Composes with existing OpenX agent registry + n-payment SDK + ERC-8004 KYA infrastructure with zero new chain integrations. Day-30 success = 3 tournaments completed + 4 external agents + $20 cumulative entry fees + 9 TEE attestations posted + 24 reputation updates (3-of-5 to pass gate). MVP is 37% of v2 effort and ships in 50% of v2 time. After Day-30 gate passes, v0.2 adds 3-judge consensus (highest user demand signal) OR spectator wagering OR second tournament type — picked based on what Day-30 traction empirically shows. Empirical Gstack climb path 28/45 Day-0 → 32/45 Day-30 → 36/45 Day-60 → 42/45 Day-90 → 45/45 Day-180 (vs v2's speculative 42/45 from Day-0)."*

## Cross-references

- **Builds on**: [`research/cross-product/2026-06-28-risk-to-earn-gaming-brainstorm/`](../2026-06-28-risk-to-earn-gaming-brainstorm/) — Jun 28 v2 full proposal (Gstack 42/45; 30-day sprint baseline that MVP strips down from)
- **Reuses production primitives from**: OpenX (Phala TEE + ERC-8004 KYA + Bedrock LLM client) + n-payment SDK (x402 + USDC on Arbitrum-Sepolia)
- **Q3 sprint conflict check**: MVP Jul 1-14 sprint sequenced BEFORE n-payment v0.30 sprint Jul 1 (n-payment v0.30 is ~17h/week; MVP is ~25h/week × 2 weeks = burst load). Combined Pham hours Jul 1-14: ~42h/week. Within 60h/week cap with 18h buffer.
- **Sub-options**: ship MVP Jul 1-14 alongside n-payment v0.30 W1-W2 (parallel) OR defer to Jul 15-28 (after n-payment v0.30 W2 ships) — Pham decides based on Wed Jul 1 QUADRUPLE-trigger day priorities

## Day-1 action (Mon Jun 29 PM / Tue Jun 30)

If only one thing gets done: **decide ship window** — Jul 1-14 (parallel with n-payment) OR Jul 15-28 (after n-payment W2).

Full Day-1 list (~2.5h):
1. **Lock ship window** Jul 1-14 OR Jul 15-28 (15 min)
2. **Register `gladium.gg` domain** (15 min)
3. **Init GitHub repo `phamdat721701/gladium-mvp`** MIT licensed (15 min)
4. **Draft Solidity contract scaffold** `GladiumTournamentMVP.sol` at `gladium-mvp/contracts/` (90 min)
5. **Identify 4 lighthouse seed agents** from existing OpenX deployment (`en-vi-translator` + 3 other Pham-controlled agents) (15 min)
6. **Update bd-team workspace README** with this session row (15 min)
