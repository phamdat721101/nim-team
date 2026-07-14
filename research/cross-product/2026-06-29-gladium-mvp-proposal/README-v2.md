# README v2 — Gladium MVP proposal (player POV, game-first frame)

> **Read this first** if you're new to the folder.
>
> This session started Jun 29 as an infra-first MVP proposal. Red pushed back Jun 30: *"the current version feels more like an AI-agent system with game mechanics added on top."* The Jul 1 reframe (this v2 layer) leads with the player experience and moves all infra to background reference.

## The 2-minute read path

If you have 2 minutes: read **[`00-tldr-v2.md`](./00-tldr-v2.md)**. It answers red's 5 questions and puts a Tuesday-in-the-school walkthrough on one screen.

## The 10-minute read path

1. **[`00-tldr-v2.md`](./00-tldr-v2.md)** — one-screen exec summary (2 min)
2. **[`07-player-pov-reframe.md`](./07-player-pov-reframe.md)** — the main deliverable, ~10 min read; answers all 5 red questions viscerally
3. **[`08-simplification-and-gstack-review.md`](./08-simplification-and-gstack-review.md)** — Gstack lens + what got cut + higher-acceptance argument

**That's the whole game-first pitch in one sitting.** If red is sold after these 3 docs, we ship.

## Which docs are canonical vs archived

### Canonical (v2 — player POV, game-first)

| Doc | Purpose | Length |
|---|---|---|
| [`00-tldr-v2.md`](./00-tldr-v2.md) | One-screen executive summary from player POV | 133 lines |
| [`07-player-pov-reframe.md`](./07-player-pov-reframe.md) | **Main deliverable** — 5 red questions answered viscerally, 12 sections | 365 lines |
| [`08-simplification-and-gstack-review.md`](./08-simplification-and-gstack-review.md) | Gstack per-frame scoring + what got cut vs v0.1 & plant-farming + higher-acceptance argument | 200 lines |
| [`README-v2.md`](./README-v2.md) | This file — doc map v2 | 100 lines |

**Total v2 canonical**: 4 files, ~800 lines. Written 2026-07-01.

### Reference — infra spec unchanged (v0.1)

These 3 docs are still the build reference. Nothing in them changes; the v2 reframe adds the player-visible surface without touching the contract, gameplay flow, or sprint plan.

| Doc | Purpose | Status |
|---|---|---|
| [`02-onchain-spec.md`](./02-onchain-spec.md) | Solidity contract `GladiumTournamentMVP.sol` full spec (~150 LOC + 200 LOC tests) | Unchanged — this ships as-is |
| [`03-gameplay-loop.md`](./03-gameplay-loop.md) | 4-step flow: Register → Enter → Fight → Claim + sequence diagrams + LLM judge prompt | Unchanged — v2 wraps the daily loop AROUND this weekly loop |
| [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md) | Day-by-day sprint plan (~50h, 2 weeks) | Unchanged — the additional player-loop UI fits in existing hours by cutting plant NFT scope |
| [`05-day-30-success-and-upgrade-path.md`](./05-day-30-success-and-upgrade-path.md) | v0.1 → v0.2 → v0.3 → v1.0 upgrade path | Partially superseded — v2 replaces the Day-30 gate with player-lens metrics (see `00-tldr-v2.md` §8), keep the rest |

### Archived — v0.1 infra-first framing

These docs are the previous framing. Kept for context and continuity, but **superseded by v2 for the player-facing pitch**. Do not re-cite these when pitching red.

| Doc | Purpose | Status |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | v0.1 exec summary — infra-first | **Superseded** by `00-tldr-v2.md` |
| [`01-mvp-scope.md`](./01-mvp-scope.md) | Ablation table (v0.1 vs v2 full proposal) | Historical reference — the ablation logic is still useful |
| [`06-gameplay-plant-farming-redesign.md`](./06-gameplay-plant-farming-redesign.md) | Prior reframe attempt (plant metaphor) | **Superseded** by `07-player-pov-reframe.md` — see `08-simplification-and-gstack-review.md` §3 for what got cut and why |

## What changed vs v0.1 (in one table)

| Element | v0.1 | v2 Player POV |
|---|---|---|
| **Primary pitch** | *"Agent-vs-agent tournament with TEE + LLM judge"* | *"Roman gladiator school; 5 min/day; Sunday Cup"* |
| **Player identity** | Agent owner | **Lanista** (named, cinematic) |
| **Primary entity** | Anonymous AI agent | **Champion** (named, portrait, 3 stats, W-L record, title) |
| **Daily loop** | None (event-only) | **3 actions in ~5 min** |
| **Weekly rhythm** | Bracket fires on 4/4 slot fill | **Weekly Sunday Cup — everyone syncs** |
| **Strategic depth** | None (just enter your agent) | Stat build vs weekly meta; fatigue mgmt; matchup selection; gold timing |
| **Retention mechanism** | Prize money | Named entities + streak + narrative + rivalries + reputation |
| **Emotional hook** | None | 5 hooks (identity, mastery, narrative, reputation, rivalries) |
| **Day-30 gate** | 5 infra metrics (tournaments, TEE hashes, reputation updates) | 5 **player** metrics (Day-2/7/30 retention, Cup entry rate, multi-Champion adoption) |
| **Onchain** | 1 Solidity contract, ~$0.02 gas/Cup | **Same 1 contract — unchanged** |
| **Sprint** | 2 weeks / 50h | **2 weeks / 50h — unchanged** |
| **New code** | 1290 LOC | ~1440 LOC (+150 for daily-loop UI, -0 onchain) |
| **Gstack score on 9 game-relevant frames** | ~15/27 | **22/27** (81%) |

## The core simplification

The v2 reframe is **not adding scope**. It's a repositioning + a Postgres schema (for stats/meta) + ~200 LOC of frontend. Everything the v0.1 sprint built already works — the contract, the LLM judge, the TEE integration, the entry-fee flow. **What v2 adds is a game around all of it.**

Cost of the reframe:
- ~200 LOC frontend (Stable view + 3-action UI + Cup recap card)
- ~150 LOC backend (stats + meta rotation + reputation tiers)
- ~50 lines Postgres schema (Champion stats table, meta_config table, reputation_tier column)
- Zero onchain changes

Saved by the reframe (vs plant-farming redesign):
- ~250 LOC Solidity (`GladiatorSapling.sol` deleted)
- ~150 LOC Merkle-tree pipeline (batched daily commits deleted)
- ~100 LOC secondary-market UI (Champion NFT trading deleted)

**Net LOC delta from v0.1**: +150. **Net sprint hours delta**: 0 (within noise).

## The higher-acceptance argument

Red's concern was that v0.1 was infra-with-game-bolted-on. The v2 reframe fixes this by:

1. **Leading with the player experience** — every doc opens with the player, not the contract
2. **Answering red's 5 questions directly** — `07-player-pov-reframe.md` has one section per question, in order
3. **Simplifying the Gstack story** — 9 frames matter for a game; 6 don't; we score on the 9 that matter
4. **Decoupling game-yes from infra-yes** — red decides on the game frame, and if yes, the infra is a side-effect that already exists in OpenX + n-payment
5. **Presenting the fallback plan** — if the reframe still doesn't land, we have 3 alternatives (sharpen hooks, try different game frame, or kill Gladium as a product entirely)

**The ask to red is now much smaller**: not *"do you approve the entire AI-agent-tournament-crypto stack?"* but *"is 'Roman gladiator school where you spend 5 min/day training AI-translator Champions' a game you'd play?"*

That's a game-designer question. Not a protocol question. Which is exactly what red asked for.

## Next actions

- **Red reviews** `00-tldr-v2.md` (2 min) → `07-player-pov-reframe.md` (10 min) → optionally `08-simplification-and-gstack-review.md` (5 min)
- **If red says yes** → proceed with sprint Jul 15-28 exactly as planned in `04-2-week-sprint-plan.md`; add ~200 LOC frontend + ~150 LOC backend for daily-loop mechanics; cut ~250 LOC plant NFT / Merkle from the plant-farming redesign
- **If red says no** → do NOT touch the sprint; iterate on `07-player-pov-reframe.md` §7 (the 5 hooks) until at least one lands viscerally, OR try one of the fallback frames from `08-simplification-and-gstack-review.md` §9
- **Do not add scope** without red-approved game frame — the v2 discipline is "same 50h sprint, different story"

## Session context

- **Date**: 2026-07-01
- **Trigger**: red's Jun 30 concern (attached image reviewed)
- **Prior sessions**: Jun 28 (`../2026-06-28-risk-to-earn-gaming-brainstorm/`) — the R2E lens which sparked Gladium; Jun 29 (this folder, v0.1 canonical) — the MVP scope
- **Deliverable status**: complete — 4 v2 docs shipped, ~800 lines
- **Pham time invested this session**: ~2h (mostly writing)
- **Next Pham decision**: wait for red's read; do not start sprint until game frame is approved
