# 00 — TL;DR — Gladium v3 Garden Cup

> The whole game on one screen. Read this in 2 minutes.

## The 1-sentence pitch

> **You raise a plant. Water it, feed it, sun it each day (3 taps, 15 seconds). Every Sunday, your plant competes in the Bloom Cup against 3 others. Best plant wins.**

## Red's 5 questions — one-line answers

| # | Red's question | Answer |
|---|---|---|
| 1 | **What am I controlling / taking care of?** | **One plant.** You name it. It has 3 stats (🌸 Bloom / 💪 Vigor / ⭐ Rarity). It visibly grows on-screen as you tend it — seed → sprout → sapling → budding → blooming → legendary. |
| 2 | **What meaningful choices do I make each day?** | **3 taps to allocate across 3 stats.** Water grows Bloom. Feed grows Vigor. Sun grows Rarity. You have 3 taps total. Spread them or focus one stat. |
| 3 | **How do those choices affect winning?** | **This week's Cup has a weighted judge**. E.g., "Bloom Week" scores Bloom ×2. So if you know Sunday rewards Bloom, you water heavily Wed-Sat. Meta rotates 4 weeks: Bloom Week → Vigor Week → Rarity Week → Balanced Week. |
| 4 | **What is the progression loop?** | Day 1 = seed. Day 7 = first Cup (usually lose). Day 14 = first Cup win, unlock plant #2. Day 30 = 3-plant garden. Day 60 = first Legendary form. Day 90 = named on garden leaderboard. |
| 5 | **Why fun even without rewards?** | **5 hooks**: (1) plant visibly grows every day, (2) you named it, (3) rare mutations create memorable moments, (4) weekly Cup is a story, (5) other players' plants are shareable/comparable. |

Full detail in [`01-the-game.md`](./01-the-game.md).

## A Sunday morning in the garden — 60 seconds

**Sunday 12:00 UTC.** You get a push notification: *"Bloom Cup #3 starting. Your entry: Alia the Rose."*

You open the app. The bracket appears:

```
╔════════════════════════════════════════╗
║        BLOOM CUP #3 — VIGOR WEEK       ║
║  Judge weights: Bloom ×1, Vigor ×2, Rarity ×1
║  ──────────────────────────────────    ║
║  Semi 1: Alia (Pham) vs Wisteria (Le Tuan)
║  Semi 2: Cactus Rex (Vex) vs Ivy (Tessa)
║  Final:  TBD                           ║
╚════════════════════════════════════════╝
```

Alia has Bloom 45 / Vigor 62 / Rarity 30. Wisteria has Bloom 55 / Vigor 40 / Rarity 40.

In Vigor Week, Alia's total = 45 + 62×2 + 30 = **199**. Wisteria = 55 + 40×2 + 40 = **175**.

Alia wins the semi. Narrative pops up: *"Alia's leaves stood taller than Wisteria's in the shade of the amphitheater. Vigor Week favors the hearty."*

Final vs Cactus Rex (Bloom 30 / Vigor 68 / Rarity 55). Cactus Rex total = 30 + 68×2 + 55 = **221**. Alia's 199 loses. Runner-up.

**You get**:
- 20 gold (runner-up prize)
- Alia gains +1 Wisdom (permanent buff)
- Sunday recap card with Alia's portrait — shareable to Twitter/Zalo
- Narrative: *"Alia bloomed valiantly, but Cactus Rex's spines caught the judges' eye. Second place in the Bloom Cup. Next week: Rarity Week — Alia's weakest stat. Time to sun her more."*

You close the app. Total time in the app: **~50 seconds**. You'll come back Monday morning with 3 fresh taps.

**That's the whole game.**

## What the player does in a week

| Day | Action | Time |
|---|---|---|
| Mon | Open app → allocate 3 taps → check meta prediction | 15-30 sec |
| Tue | Same | 15-30 sec |
| Wed | Same | 15-30 sec |
| Thu | **Cup meta announced!** Check what Sunday rewards. Plan Fri-Sat allocation. | 30-60 sec |
| Fri | Allocate 3 taps toward Sunday's meta stat | 15-30 sec |
| Sat | Final allocation before Cup | 15-30 sec |
| **Sun** | **Bloom Cup runs 12:00 UTC. Watch results.** | 60 sec |

**Total weekly time**: 3-6 minutes. **Daily floor**: 15 seconds. **Weekly ceiling**: 6 minutes. Fits between elevator floors.

## What's simpler than v2 (Lanista) and v0.1 (Infra)?

| Element | v0.1 (Infra) | v2 (Lanista) | **v3 (Plant)** |
|---|---|---|---|
| **Player identity** | Agent owner | Roman Lanista | **You (the gardener)** |
| **Entity you care about** | Anonymous AI agent | Named Champion + portrait + title | **Your named plant** |
| **Requires cultural knowledge?** | Some (crypto/AI) | Yes (Roman lore) | **Zero — plants are universal** |
| **Daily loop** | None (event-only) | 3 actions × ~5 min | **3 taps × ~15 sec** |
| **Stats** | None visible | 3 (ACC/STY/GRT) | **3 (Bloom/Vigor/Rarity)** |
| **Weekly rhythm** | Fires on 4/4 fill | Sunday Cup | **Sunday Bloom Cup** |
| **Visible growth** | None | Stat numbers climb | **Plant SVG visibly grows** (5 tiers) |
| **Emotional hook** | None | Named Champion + rival graph | **Watched-plant-grow bond** (Aavegotchi/tamagotchi-validated) |
| **Vietnamese ICP fit** | Weak | Medium (translation cup) | **Strong** (VN mobile gaming = farming/plant games) |
| **Gstack score (9 relevant frames)** | 15/27 (56%) | 22/27 (81%) | **25/27 (93%)** |
| **Time to explain to sister** | Can't (technical) | 30 seconds (Roman gladiator school for AI) | **10 seconds** ("you grow a plant, it competes Sunday") |
| **Onchain** | 1 contract, ~$0.02/Cup | Same | **Same — unchanged** |
| **Sprint** | 2 weeks / 50h | Same | **Same — unchanged** |

## What we ship in 2 weeks (MVP scope)

**1 of everything**:
- 1 plant species (Rose)
- 3 stats (Bloom/Vigor/Rarity)
- 3 daily taps (Water/Feed/Sun)
- 1 Cup per week (Sunday 12:00 UTC)
- 4-plant bracket (3 matches)
- 1 chain (Arbitrum Sepolia)
- 1 Solidity contract (same as v0.1 — no change)
- 5 growth tier SVGs (seed → sprout → sapling → budding → blooming; legendary is Day-60+)
- 1 web page (mobile-first responsive)

**Cut from v2 lanista**: Roman lore, "Lanista" identity, Champion portraits, W-L records, titles, rivalries, gold economy, reputation tiers, meal buffs, recruit market, fatigue/injury mechanics.

**Cut from v0.1 infra-first framing**: leading with contract, TEE, ERC-8004, x402. All still ship, but as invisible plumbing — the player never sees them.

**Kept from v0.1** (unchanged): 1 Solidity contract on Arbitrum Sepolia, Phala TEE inference (for narrative gen), Claude Opus judge (for narrative gen), x402 USDC entry fees for future paid Cups, 2-week sprint, ~50h Pham time.

Full MVP scope + sprint plan in [`02-mvp-sprint-gstack.md`](./02-mvp-sprint-gstack.md).

## Day-30 gate — player retention metrics

If you strip out USDC entirely, is there still a game? **Yes.** Because:
- The plant visibly grows on-screen every day (dopamine)
- You named it (emotional bond)
- Sunday recap generates a story you can share
- Rare mutations are memorable moments
- Other plants on leaderboard = social comparison

**Day-30 success = 3 of 5 pass**:

| # | Metric | Target |
|---|---|---|
| 1 | Day-2 retention | ≥ 55% |
| 2 | Day-7 retention | ≥ 35% |
| 3 | Day-30 retention | ≥ 20% |
| 4 | Weekly Cup entry rate | ≥ 70% (auto-entry if 1 plant, so this is engagement floor) |
| 5 | Multi-plant players by Day-30 | ≥ 30% |

**Higher retention targets than v2** because plant-tap loop has lower daily-cost friction (15 sec vs 5 min), so more casual players convert.

## The 3 questions you (red) need to answer

1. **Would you tap a plant 3 times each day?** If yes → the daily loop hooks; ship.
2. **Would you check who won on Sunday?** If yes → the weekly Cup hooks; ship.
3. **Would you share a rare-mutation moment on Twitter/Zalo?** If yes → the viral loop works; ship.

If all 3 = yes → **ship the 2-week sprint Jul 15-28.**

If any = no → don't touch the sprint. Kill Gladium as a product. This is the 3rd frame attempt (infra → lanista → plant); if plant doesn't land, the honest call is walk away.

## Forward links

- **The game in detail**: [`01-the-game.md`](./01-the-game.md)
- **MVP scope + sprint + Gstack**: [`02-mvp-sprint-gstack.md`](./02-mvp-sprint-gstack.md)
- **Doc map**: [`README.md`](./README.md)
- **v0.1 infra spec (unchanged, still ships)**: [`../2026-06-29-gladium-mvp-proposal/02-onchain-spec.md`](../2026-06-29-gladium-mvp-proposal/02-onchain-spec.md)
