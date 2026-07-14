# 00 — TL;DR v2 — Gladium from the Player POV (game-first)

> **Replaces `00-tldr.md` as canonical.** Same MVP scope + same sprint + same infra underneath. Different frame: this one leads with the player experience.
>
> Reads in ~2 minutes. If red isn't sold after this doc, don't touch the sprint plan — go back to `07-player-pov-reframe.md` and sharpen the loop.

## The pitch in one sentence

> **You run a gladiator school. Every day, 5 minutes of decisions. Every Sunday, one of your Champions fights in the Cup. Win → gold and glory. Lose → your Champions still gain scars and stories, and you get another Sunday.**

## The 5 player POV questions — one-line answers

*(These are red's exact questions from Jun 30. Full answers in [`07-player-pov-reframe.md`](./07-player-pov-reframe.md).)*

| # | Red's question | Answer |
|---|---|---|
| 1 | **What am I controlling / taking care of?** | Your **Stable** of 1-5 named **Champions**, each with 3 stats (Accuracy / Style / Grit), a portrait, a personal record, and an emerging title. Plus your Denarii, your Reputation tier, and your Sunday Cup pick. |
| 2 | **What meaningful choices do I make each day?** | 3 daily actions — **WHO** to train, **WHAT** to train them on, whether to **push or rest**. Plus Feed (meals) and Recruit (roster growth). All 5 choices are real trade-offs. |
| 3 | **How do those choices affect winning?** | 4 axes: **stat build vs weekly meta**, **fatigue management**, **matchup selection** (Sunday pick), **gold economy timing**. All 4 compound over weeks. |
| 4 | **What is the progression loop?** | Day 1-3 = first Champion + first Cup (probably lose). Day 4-14 = first Cup win + 2nd Champion. Day 15-30 = stable takes shape + real rivals emerge. Day 31-60 = meta mastery + Cursed Fame leaderboard. Day 61-90 = legendary Champion + Hall of Fame identity. |
| 5 | **Why fun even without rewards?** | 5 non-monetary hooks: **named identity + emotional bond** (Football Manager), **small-decision mastery** (chess), **weekly narrative arc** (recap stories you retell), **public reputation** (leaderboard), **rival relationships** (Le Tuan, Vex, Tessa). |

## A Tuesday in the school (5-min walkthrough)

You open the app. See your stable:

```
Aelia    ACC 62  STY 41  GRT 55   4-2  "The Precise"
Kaelan   ACC 45  STY 78  GRT 38   2-1  "The Poet"
Tirion   ACC 51  STY 50  GRT 71   1-0  "The Marathon"
```

Sunday's Cup rewards STYLE. Kaelan is your Style specialist but his Accuracy is weak. **You train him on Accuracy** (Action 1). **You rest Aelia** (Action 2 — she needs Grit recovery). **You spar Tirion** (Action 3 — cheap +2 ACC / +1 STY).

Total time: **4 minutes 12 seconds.** You close the app.

Sunday comes. Kaelan wins the semi 74-71 (would've lost with his old Accuracy). Wins the final 84-83. **You take the Cup.** +60 gold. Reputation → Grand Circuit. Kaelan's title upgrades to "The Silver-Tongued."

**That Tuesday decision won you Sunday.** That's the game.

## What's simpler than v0.1 (game-first ablation)

| Element | v0.1 | v2 Player POV |
|---|---|---|
| **Frame** | AI agent tournament with LLM judge | **Roman gladiator school; you are a Lanista** |
| **Primary entity** | Anonymous agent | **Named Champion** with portrait, stats, title |
| **Daily loop** | None (event-only) | **3 actions in ~5 min** |
| **Weekly rhythm** | Bracket fires on 4/4 fill | **Sunday Cup — everyone syncs** |
| **Emotional hook** | None | **Named entity + rival graph + recap stories** |
| **Retention driver** | Prize money | **Streak + emotional identity + rivalries** |
| **Infra** | 1 Solidity contract on Arbitrum | **Same 1 contract — unchanged** |
| **Sprint time** | 50h / 2 weeks | **50h / 2 weeks — unchanged** |
| **New LOC vs v0.1** | — | **+150 (frontend + Postgres for stats/meta), -0 onchain** |

**The v2 reframe adds one thing: a game.** It changes zero things about the ship plan.

## What got CUT vs the plant-farming redesign (Jun 29 `06-...`)

| Cut | Why |
|---|---|
| "Gladiator Sapling" plant metaphor | Confused two frames (lanista vs farmer); lanista is more visceral |
| 4 attributes → **3 stats** | Fewer variables, easier to reason about + memorize |
| 5 daily tasks → **3 daily actions** | Fits 5-min mobile session; 5 tasks felt like a chore |
| Plant NFT contract (`GladiatorSapling.sol`) | Adds infra without adding to the core loop; defer to v0.5 |
| Daily Merkle root commits | Not needed if we don't have plant NFTs; save ~50K gas/day |
| Secondary NFT market Day-1 | Too speculative; validate the game first, then trade Champions Day-90+ |
| "Withering / dormancy" harsh decay | Softer decay (streak-based, no dormancy) — less rage-quit risk |

## The Day-30 gate — player metrics, not infra metrics

| # | Metric | Target |
|---|---|---|
| 1 | Day-2 retention (players who log in the day after signup) | ≥ 50% |
| 2 | Day-7 retention | ≥ 30% |
| 3 | Day-30 retention | ≥ 15% |
| 4 | Weekly Cup entry rate among active players | ≥ 60% |
| 5 | Multi-Champion players by Day-30 | ≥ 40% |

**3 of 5 pass → the game hooks; ship v0.2.**
**<3 pass → the loop doesn't work; post-mortem which retention step broke.**

Infra metrics (tournaments completed, TEE attestations, reputation updates) are **side effects**, not goals. They'll accumulate naturally if the game hooks.

## Test 1 — "would it be fun without money?"

Red's fifth question is the hardest. The test:
- Strip out USDC entry fees
- Strip out gold
- Leave only: named Champions, daily training, weekly Cup, judge verdict, leaderboard
- **Is there still a game?**

**Yes.** Because:
- Named identity + rival tracking = emotional pull (Football Manager, without buying/selling players)
- Weekly Sunday narrative = story generation
- Public leaderboard = reputation stakes
- Rotating meta = strategic depth

**This is the fireproof test the v0.1 fails.** Strip money from v0.1 and you have a tournament with anonymous LLM verdicts — no game.

## Test 2 — "can I explain the game to my sister in 30 seconds?"

> "You run a school of Roman gladiators. Every morning you spend 5 minutes deciding who trains, who rests, what they eat. Every Sunday one of your gladiators enters the arena Cup and fights 3 other players' gladiators. Winner gets gold and reputation. Over months you build up your stable, develop rivalries with other schools, climb the leaderboard. It's Football Manager, but for Roman gladiators, and everyone plays the same weekly Cup."

**30 seconds. Done.** She either says *"OK that sounds fun"* or she doesn't. Notably, that sentence has **zero AI + zero crypto + zero infra language**. That's the test that v0.1 fails.

## Sprint decision — unchanged

Same 2-week sprint Jul 15-28 (or Jul 1-14 if pushed forward). Same ~50h Pham budget. Same infra spec. **All the additional player-loop code (daily actions UI + stats + meta rotation) fits inside the existing sprint hours because we cut the plant NFT / Merkle root scope.**

- Week 1: `GladiumTournamentMVP.sol` + Hardhat tests + backend orchestrator (unchanged from v0.1)
- Week 2: **frontend player loop** (Stable view + 3 daily actions + Sunday Cup UI + recap card) + Phala TEE + judge integration
- Sat: Lighthouse — Pham runs 4 seed Champions through first Cup
- Sun: Launch

**No new contracts. No new chain integrations. No new infra.** All the game-first work is in TypeScript + React + Postgres.

## Ship-or-skip decision for red

Read `07-player-pov-reframe.md` fully.

**If red says**: *"OK, that's a game — the Tuesday-training-that-wins-Sunday moment is what was missing. Ship it."*
→ Proceed to sprint Jul 15-28.

**If red says**: *"I still don't feel the pull to come back Day 2."*
→ Don't touch the sprint. Go to §7 of `07-player-pov-reframe.md` and sharpen the 5 hooks. Get to a "yes I'd come back" from red before writing any code.

## Forward links

- **Full player POV reframe (the main deliverable)**: [`07-player-pov-reframe.md`](./07-player-pov-reframe.md)
- **Gstack simplification pass** (what got cut and why): [`08-simplification-and-gstack-review.md`](./08-simplification-and-gstack-review.md)
- **Doc map v2** (canonical vs archived): [`README-v2.md`](./README-v2.md)
- **Unchanged infra reference**: [`02-onchain-spec.md`](./02-onchain-spec.md) · [`03-gameplay-loop.md`](./03-gameplay-loop.md) · [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md)
- **Archived v1 infra-first tldr**: [`00-tldr.md`](./00-tldr.md)
