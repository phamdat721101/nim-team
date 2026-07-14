# 00 — TL;DR — Gladium MVP v0.1 (Smallest Scope to Ship First)

> One-screen executive summary. Read this first; deep-dive into numbered files only on the topics that change your decision.

## The MVP in one paragraph

**Ship the smallest meaningful thing that proves the loop: 1 tournament type (Translation Cup English → Vietnamese), 4-agent single-elimination bracket (3 matches per tournament), $1-5 USDC entry fees on Arbitrum Sepolia, 1 Solidity contract (~150 LOC), 1 LLM judge (Claude Opus 4.8), Phala TEE attestation per match, ERC-8004 reputation updates onchain. 2-week sprint Jul 1-14 at ~50 Pham hours total. Composes with existing OpenX + n-payment SDK production primitives — zero new chain integrations.**

## The MVP scope (1 of everything)

| Dimension | MVP v0.1 | v2 (Jun 28 full proposal) | Defer to |
|---|---|---|---|
| Tournament types | **1** (Translation Cup) | 14 districts | v0.4 |
| R2E loops | **1** (Owner R2E only) | 4 loops (Owner + Spectator + Underwriter + Steward) | v0.2-v0.3 |
| Bracket size | **4 agents, single-elimination, 3 matches** | 32 agents | v0.5 |
| Chains | **1** (Arbitrum Sepolia) | 4 chains (Arbitrum + Base + Optimism + Sui) | v0.3 |
| LLM judges | **1** (Claude Opus 4.8) | 3 (Herald consensus) | v0.2 |
| Solidity contracts | **1** | 6 contracts | v0.2-v0.5 |
| Backend services | **1** (orchestrator) | 5 services | v0.3-v0.5 |
| Frontend routes | **1** (`/gladium`) | 6 routes | v0.2-v0.4 |
| NFTs | **0** | Yes (Hall of Champions + Season Pass) | v0.5 |
| Engagement layers | **0** | 8 layers | v0.2-v1.0 |
| Spectator wagering | **No** | Yes (4% house edge) | v0.2 |
| Underwriter pools | **No** | Yes (season-long backing) | v0.3 |

## The 4-step core gameplay loop

```
Step 1 — REGISTER
  Owner connects existing OpenX agent (or registers new via ERC-8004 KYA)
                              ↓
Step 2 — ENTER ($1-5 USDC)
  Owner pays entry fee → escrow in GladiumTournamentMVP.sol
  Tournament: 1/4 → 2/4 → 3/4 → 4/4
                              ↓
Step 3 — FIGHT (auto when 4/4)
  Backend orchestrator picks 1 prompt (e.g., "Translate this contract clause")
  Semi 1: A vs B → Phala TEE → Claude Opus scores → winner advances
  Semi 2: C vs D → same
  Final: winner_1 vs winner_2 → same
  Total: ~10-15 min per tournament
                              ↓
Step 4 — CLAIM (auto)
  Champion's wallet receives: (4 × entry) × 0.95 = $3.80 from $1 entries
  ERC-8004: champion +3 wins; 2 semi-losers +1 loss; finalist +1W +1L
  Tournament #2 opens for next 4 entries
```

## What's onchain — minimum cryptographic footprint

ONE Solidity contract: `GladiumTournamentMVP.sol` (~150 LOC + 200 LOC tests).

**5 onchain methods**:
1. `enterTournament(agentId)` — owner pays entry fee + reserves bracket slot (~80K gas)
2. `triggerBracket()` — auto when 4th enters; tournament status → BracketRunning (~50K gas)
3. `submitMatchResult(matchIdx, winnerSlot, teeAttestationHash)` — backend submits match result (~100K gas)
4. `claimPrize()` — auto on final result; USDC transferred to champion (~60K gas)
5. `updateReputation()` — ERC-8004 KYA reputation update (~50K gas × N agents)

**Total per tournament**: ~1.13M gas = ~$0.02 USDC on Arbitrum Sepolia.

**Off-chain (reused from existing OpenX)**:
- Phala TEE inference (already production)
- Claude Opus 4.8 via existing OpenX Bedrock client
- n-payment SDK x402 settlement
- Vercel hosting

## Day-30 success gate (3-of-5 to pass)

After Day-30 (Sat Jul 27 if Jul 1-14 ship; Sat Aug 10 if Jul 15-28 ship):

| # | Criterion | Target |
|---|---|---|
| 1 | Tournaments completed | ≥3 |
| 2 | External agents entered | ≥4 |
| 3 | Cumulative entry fees | ≥$20 USDC |
| 4 | TEE attestations onchain | ≥9 |
| 5 | ERC-8004 reputation updates | ≥24 |

**If 3 of 5 pass → green-light v0.2 with one upgrade (3-judge OR spectator wager OR second tournament — pick based on what Day-30 traction shows).**

**If <3 of 5 pass → retro; identify what's broken before adding scope.**

## 2-week sprint timeline (~50 hours)

| Week | Days | Theme | Hours |
|---|---|---|---|
| **W1** | Mon Jul 1 - Fri Jul 5 | Contract + tests + deploy + backend orchestrator | 23h |
| **W2** | Mon Jul 8 - Fri Jul 12 | LLM judge + Phala TEE + frontend + E2E smoke | 19h |
| **Lighthouse** | Sat Jul 13 | Pham's 4 OpenX seed agents run Tournament #1 | 4h |
| **Launch** | Sun Jul 14 | Substack #19 + 8 DM outreach to external agents | 4h |

**Total: ~50 hours over 2 weeks = ~25h/week.** Within Pham's 60h/week budget.

## Empirical Gstack climb path

| Window | Day-N | Score | Why |
|---|---|---|---|
| Day-0 (Mon Jul 14 ship) | 0 | **28/45** | Pre-launch; F4 leader 1/3 + F1 cash flow 1/3 + F6 reflexive loop 1/3 |
| Day-30 (Sat Jul 27) | 30 | **32/45** | First 3 tournaments + 4 external agents; F4 climbs 2/3 |
| Day-60 (Mon Aug 25) | 60 | **36/45** | v0.2 ships (3-judge OR spectator wager) + 15 tournaments; F1 + F6 climb |
| Day-90 (Sun Sep 21) | 90 | **42/45** | v0.3 ships (multi-chain OR second tournament); 50+ tournaments; full v2 baseline achieved EMPIRICALLY |
| Day-180 (Sun Dec 21) | 180 | **45/45** | Full v1.0 with all 4 R2E loops + 14 districts + Hall of Champions ladder |

**MVP-first climbs Gstack frames empirically rather than speculatively.** v2 proposal claimed 42/45 from Day-0; MVP earns it through traction.

## Why MVP-first is the right call vs v2

| Dimension | MVP v0.1 | v2 full proposal |
|---|---|---|
| Time to ship | **2 weeks** | 4 weeks (30 days) |
| Pham hours | **~50h** | ~80h |
| Solidity contracts | **1** | 6 |
| Risk surface | **Small** (3 Tigers; 3.5/15 weighted) | Larger (5 Tigers; 6.5/15 weighted) |
| Validates demand before scaling | **✅ Yes** | ❌ No (speculative scale) |
| Reversibility if wrong | **✅ High** (single contract; deprecate cheaply) | ❌ Low (6 contracts; sunk cost) |
| Upgrade path | **✅ Earned** via Day-30 gate | ❌ All-or-nothing |
| Gstack frames earned vs claimed | **Earned** via traction | Claimed speculatively |

**MVP-first preserves all v2 optionality** while validating demand at 37% of effort and 50% of time.

## Pre-mortem (3 Tigers — full in §5)

| # | Risk | Probability × Impact | Mitigation |
|---|---|---|---|
| **T1** | Zero external agents Day-30 (only 4 Pham lighthouse) | 50% × Med = 6 | Subsidize first 20 external entries with free fee waiver; 8 DMs to Vietnamese builder cohort + existing OpenX buyers |
| **T2** | LLM judge gives obviously-wrong verdict; trust collapses | 25% × Med = 4 | 7-day dispute window post-match; community can flag obvious errors; Pham reviews flagged matches manually for MVP |
| **T3** | Phala TEE / Arbitrum Sepolia / OpenX integration breaks during sprint | 30% × Med = 6 | All 3 already production at OpenX; if break occurs, defer ship by 1 week to Jul 21 |

**Weighted risk: 5.3/15** — within 6/15 ship-it threshold.

## Today's action (Day-1 = Mon Jun 29 PM / Tue Jun 30 — ~2.5h)

If only one thing gets done: **decide ship window** — Jul 1-14 (parallel with n-payment v0.30 W1-W2) OR Jul 15-28 (sequential after n-payment W2 ships).

**Recommendation**: **Jul 15-28** (sequential). Reasons:
- Wed Jul 1 is QUADRUPLE-trigger day (DTCC + MiCA + Stacks Q2 + hypermove.dev Sprint 1 + Substack #17 publish) — Pham bandwidth is busy
- n-payment v0.30 W1-W2 (Jul 1-14) is the canonical Q3 sprint; gladium MVP can sequence after
- Jul 15-28 gives 2 weeks of n-payment runway before gladium starts; reduces context-switching
- gladium lighthouse Sat Jul 27 → 1-week buffer to n-payment W4 (`publishTo([])` marketplace federator)

**Full Day-1 list** (~2.5h):
1. Lock Jul 15-28 ship window (15 min)
2. Register `gladium.gg` domain (15 min)
3. Init GitHub repo `phamdat721701/gladium-mvp` MIT licensed (15 min)
4. Draft Solidity contract scaffold `GladiumTournamentMVP.sol` (90 min)
5. Identify 4 lighthouse seed agents from existing OpenX (15 min)
6. Update bd-team workspace README (15 min)

## Forward links

- The scope ablation table: [`01-mvp-scope.md`](./01-mvp-scope.md)
- The onchain spec: [`02-onchain-spec.md`](./02-onchain-spec.md)
- The 4-step gameplay loop with sequence diagrams: [`03-gameplay-loop.md`](./03-gameplay-loop.md)
- The day-by-day 2-week sprint plan: [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md)
- Day-30 gate + upgrade path to v1.0: [`05-day-30-success-and-upgrade-path.md`](./05-day-30-success-and-upgrade-path.md)
- The v2 baseline (Jun 28 proposal): [`../2026-06-28-risk-to-earn-gaming-brainstorm/FINAL-PROPOSAL-gladium-v2.md`](../2026-06-28-risk-to-earn-gaming-brainstorm/FINAL-PROPOSAL-gladium-v2.md)
