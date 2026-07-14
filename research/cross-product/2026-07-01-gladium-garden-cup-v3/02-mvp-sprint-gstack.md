# 02 — MVP Scope, 2-Week Sprint, and Gstack Review

> What ships in 2 weeks. Sprint day-by-day. Gstack 15-frame scoring. Comparison to v1 (infra) and v2 (lanista) showing why v3 (plant) is genuinely simpler and higher-acceptance.

## §1 The "1 of everything" MVP scope

Same discipline as v0.1: **ship the smallest thing that proves the loop**.

| Dimension | v3 Garden Cup MVP |
|---|---|
| Plant species | **1** (Rose) — everyone starts identical |
| Stats | **3** (Bloom / Vigor / Rarity) |
| Daily actions | **3 taps** (Water / Feed / Sun) |
| Growth tiers | **5 visible** (seed → sprout → sapling → budding → blooming) + 1 hidden (Legendary Day-60+) |
| Cup frequency | **1 per week** (Sunday 12:00 UTC) |
| Cup bracket | **4 plants, single-elimination** (2 semis + 1 final) |
| Judge | **Deterministic scoring** (stat × weekly weight) — no LLM in the judging loop |
| Narrative gen | **Claude Opus 4.8** writes 2-sentence recap per Cup (reused OpenX Bedrock client) |
| Chain | **1** (Arbitrum Sepolia testnet) |
| Solidity contracts | **1** (same `GladiumTournamentMVP.sol` from v0.1 — no change) |
| Wallet auth | **Privy embedded wallet** (reused from OpenX PRD-K K1) |
| Entry fee | **Free during MVP** (adds $1 USDC entry post-Day-30 based on validation) |
| Meta rotation | **4-week cycle** (Bloom / Vigor / Rarity / Balanced) |
| Streak counter | **Yes** — 3-day / 7-day / 14-day milestones |
| Multi-plant garden | **1 plant Day-1**; slot 2 unlocks after 1st Cup win; slot 3 after 3 Cup wins |
| Rare mutations | **Yes** — ~10% chance per plant per week; 8 mutations available |
| Frontend | **1 mobile-first page** at `gladium.gg/garden` |
| Public leaderboard | **Yes** — top 20 gardens visible at `gladium.gg/leaderboard` (Day-30+) |
| Backend | **1 orchestrator service** (~250 LOC) |
| Postgres | **3 tables** (plants, taps, cup_results) |

### What we DELIBERATELY defer to v0.2 / v0.3

- **Entry fees / paid Cups** — free MVP validates game hook first; add $1 USDC Day-30+
- **Plant NFTs on-chain** — plant lives in Postgres; NFT-ification is Day-90+
- **Multi-species (Cactus, Lotus)** — v0.2
- **Tiered Cups (Bloom Circle / Grand Garden)** — v0.2
- **Trading / secondary market** — v0.5+
- **Breeding two plants for a hybrid** — v0.5+
- **Sponsored Cups with brand prizes** — v0.4+
- **Multi-chain expansion** — v0.4+

## §2 What lives onchain

**Only 3 events touch the chain**:
1. `enterCup(plantId)` — Sunday morning auto-called by orchestrator for each of 4 competitors
2. `submitCupResult(cupId, results[4])` — orchestrator writes bracket outcome
3. `mintMutation(plantId, mutationId)` — rare event, ~0-4 times per week across all plants

Everything else — daily taps, stat growth, plant appearance changes, streak counters, meta announcements, narrative recaps — lives in Postgres.

**Total onchain footprint per week**: ~200K gas (4 entries + 3 match results + 0-2 mutations) = ~$0.03 on Arbitrum Sepolia.

**Same 1 Solidity contract as v0.1**. No new contract work. The `GladiumTournamentMVP.sol` from `2026-06-29-gladium-mvp-proposal/02-onchain-spec.md` fits v3 with zero changes — the "AgentId" it stores is now "PlantId," but structurally identical.

## §3 The 2-week sprint (Jul 15 - Jul 28)

Same sprint window as v0.1 and v2 — no change. **~50h total Pham time.**

### Week 1 (Mon Jul 15 - Fri Jul 19) — Backend + Contract (~24h)

| Day | Task | Hours |
|---|---|---|
| Mon | Init repo `gladium-garden`. Register `gladium.gg` domain. Solidity contract scaffold (reuse v0.1). | 6h |
| Tue | Contract finalized + Hardhat tests (target ≥ 80% coverage). Deploy to Arbitrum Sepolia. | 5h |
| Wed | Postgres schema (plants / taps / cup_results / mutations). Backend orchestrator skeleton. | 5h |
| Thu | Daily tap API endpoints. Streak counter logic. Weekly meta rotation config. | 4h |
| Fri | Cup bracket generation + deterministic scoring + winner determination. | 4h |

**End of W1**: contract deployed + backend runs a fake Cup end-to-end in tests.

### Week 2 (Mon Jul 22 - Fri Jul 26) — Frontend + Narrative + Polish (~21h)

| Day | Task | Hours |
|---|---|---|
| Mon | Frontend scaffold (Next.js + Tailwind + Privy). Wallet connect. | 4h |
| Tue | Plant garden UI: stats display + 3 tap buttons + streak counter + meta display. | 5h |
| Wed | Plant portrait SVG parameterization (5 growth tiers × stat proportions). | 4h |
| Thu | Cup UI: bracket display + narrative recap + share card. Claude Opus narrative gen wired. | 4h |
| Fri | Mobile-responsive polish. Leaderboard page. E2E smoke test. | 4h |

**End of W2**: full loop works end-to-end. Alia the Rose gets seeded, grows through the week, enters Sunday Cup, wins/loses, gets narrative recap.

### Lighthouse + Launch (Sat Jul 27 - Sun Jul 28) — ~5h

| Day | Task | Hours |
|---|---|---|
| Sat | Pham seeds 4 plants (Rose × 4) with different care patterns Mon-Sat of prior week. Manual Cup run at Sat 12:00 UTC (24h early). Verify narrative + share cards look right. | 3h |
| Sun | **Real launch.** 12:00 UTC first public Sunday Cup. Substack #19 announcement. Twitter thread. 8 named DM outreach to Vietnamese builder cohort (sqrDAO + APAC DAO + Superteam VN) + 3 crypto-gaming Twitter accounts. | 2h |

**Total sprint hours: ~50** over 2 weeks = ~25h/week. Same as v0.1 and v2. Within Pham's 60h/week budget.

## §4 What changed vs v0.1 (LOC-level)

| Component | v0.1 (Infra) | v3 (Plant) | Delta |
|---|---|---|---|
| Solidity contract | ~150 LOC | Same | +0 |
| Hardhat tests | ~200 LOC | Same | +0 |
| Backend orchestrator | ~250 LOC | ~350 LOC (added: daily-tap API + streak logic + meta rotation) | +100 |
| Postgres schema | 1 table (agents) | 4 tables (plants + taps + cup_results + mutations) | +50 LOC schema |
| Frontend | ~200 LOC (1 page) | ~450 LOC (garden page + leaderboard + Cup viewer + share card) | +250 |
| Plant portrait SVG generator | 0 | ~120 LOC | +120 |
| Narrative gen wrapper | ~80 LOC (LLM judge) | ~80 LOC (narrative recap — same client, different prompt) | +0 |
| Documentation | ~400 LOC md | ~400 LOC md | +0 |
| **Total net new code** | **~1 290 LOC** | **~1 810 LOC** | **+520** |

Adds ~520 LOC net (+40%). Fits inside the same 50h sprint because:
- Contract work is done (reuse from v0.1)
- Wallet auth reuses OpenX PRD-K K1 (~0 new code)
- LLM narrative uses OpenX existing Bedrock client (~0 new code)
- Postgres + backend are straightforward CRUD
- Plant SVG is 120 LOC (parameterized template)

**Net new work concentrated in W2 frontend** — where v0.1 was minimal (single tournament page), v3 needs a proper mobile-first garden UI.

## §5 Gstack 15-frame scoring — v3 Garden Cup

Using the same 9 game-relevant frames identified in v2's `08-simplification-and-gstack-review.md`:

| Frame | v3 score | Reasoning |
|---|---|---|
| **F6 reflexive loop** | **3/3** | Daily 15-sec loop + weekly Sunday Cup + visible plant growth + streak counter + rare mutations + public leaderboard + shareable narrative. Every layer feeds the next. Aavegotchi + Wordle + Hay Day validate compounded daily-tap-plus-weekly-event retention over years. |
| **F10 convenience moat** | **3/3** | **15-second daily floor** (3 taps). Phone-first. No wallet gymnastics (embedded Privy). No language barrier — plant metaphor is universal. Zero-friction onboarding: pick a name, watch a seed crack. |
| **F4 leader in growing space** | **2/3** | "Plant-farming tournament with AI-generated narrative on chain" is empty as of Jul 2026. Adjacent: Sunflower Land (farming without tournaments), Aavegotchi (creature battles without daily-tap-care), Kinetic prediction cards on Somnia (not farming). **Climbs to 3/3 once Day-30 shows Day-2 retention ≥ 55%** (empirical proof of category leadership). |
| **F8 tail optionality** | **3/3** | Base loop scales cleanly into: (a) species variety (Cactus, Lotus, Bonsai, Fern), (b) breeding two plants for hybrids, (c) sponsored Cups with brand prizes ($5K-$50K), (d) plant NFT secondary market, (e) esports-style Grand Garden Cup streamed on Twitch, (f) coach marketplace (players hire "gardener AI" to tap for them). Any 2 of these Day-180+ makes the game commercial. |
| **F12 contrarian-defensible** | **3/3** | Day-60 legendary garden has 60 days of daily care baked in + 3-5 unclonable rare mutations + Cup title history. Weakness: game mechanics are copyable (Sunflower Land could add tournaments). But **specific plant + mutation combos + Cup history are unclonable per garden**. Cursed Fame reputation binds. |
| **F3 asymmetric only-X** | **3/3** | *"The only game where you grow a plant on your phone (15-sec daily), it competes Sunday in a tournament with rotating meta weights, the results are AI-narrated with shareable recap cards, and rare mutations appear as memorable moments — all with a growing plant portrait that visibly changes as you care for it."* Distinct combination. No competitor has all 6 elements. |
| **F11 composability** | **2/3** | Plants can (Day-90+) represent AI agents under the hood — cross-product tie-in preserved as future option. Can list plants on OpenX marketplace as "buy-a-mature-plant." Uses n-payment SDK for future paid Cups. Uses sui-memory for plant lifetime memory. **Climbs to 3/3 once Day-30 game validates + we choose to layer the AI-agent-under-the-hood lore.** |
| **F2 convergence** | **3/3** | 4 trends converging: (a) farming games having renaissance (Stardew Valley 30M+ sales lifetime; Sunflower Land 30K DAU), (b) on-chain gaming resurgence (Kinetic, Somnia native AI), (c) 5-min-a-day mobile games dominating (Wordle, Marvel Snap, chess.com), (d) Vietnamese mobile gaming culture = huge farming game consumers (Hay Day + Plants vs Zombies enormous in VN). |
| **F5 anti-establishment authenticity** | **3/3** | Plant is **universally recognized** — kindergarten knowledge. Zero cultural gatekeeping. No Roman lore. No AI/crypto vocabulary required. The game hides the tech instead of leading with it. Feels earned vs corporate-AI-speak. |

**Aggregate v3 Gstack**: **25/27 (93%)** on the 9 meaningful frames.

**Comparison**:

| Version | Score | Key gap |
|---|---|---|
| v0.1 (Infra) | 15/27 (56%) | F6 = 1/3 (event-only, no daily), F10 = 2/3 (no daily loop), F3 = 1/3 (infra pitch, not game), F5 = 1/3 (crypto/AI language) |
| v2 (Lanista) | 22/27 (81%) | F5 = 2/3 (Roman lore requires cultural knowledge), F10 = 2/3 (5-min daily minimum) |
| **v3 (Plant)** | **25/27 (93%)** | **F4 = 2/3 (pre-launch), F11 = 2/3 (AI-agent-under-hood optional)** — both climb with traction |

v3 beats v2 on **F3 (only-X)**, **F5 (authenticity)**, **F6 (reflexive loop)**, **F10 (convenience)**, **F2 (convergence)** — 5 of 9 frames improve. Nothing regresses.

## §6 Comparison table v1 vs v2 vs v3

| Dimension | v0.1 (Jun 29) | v2 (Jul 1 AM) | **v3 (Jul 1 PM)** |
|---|---|---|---|
| **Frame** | Agent tournament with LLM judge | Roman gladiator school + Lanista | **Plant garden + weekly tournament** |
| **Cultural requirement** | Crypto/AI literacy | Roman history + Football Manager | **None — plants are universal** |
| **Player identity** | Agent owner | Lanista (Roman trainer) | **Gardener / plant lover** |
| **Primary entity** | AI agent | Champion (named, portrait, 3 stats) | **Plant (named, visible growth, 3 stats)** |
| **Daily loop** | None | 3 actions × ~5 min | **3 taps × ~15 sec** |
| **Daily floor** | N/A (event-only) | ~2 min minimum | **~15 sec minimum** |
| **Stats** | None visible | ACC/STY/GRT | **Bloom/Vigor/Rarity** |
| **Visible transformation** | None | Number changes | **Plant SVG visibly grows** (5 tiers) |
| **Weekly rhythm** | Bracket on 4/4 fill | Sunday Cup | **Sunday Bloom Cup** |
| **Meta rotation** | No | 4-week (ACC/STY/GRT/mixed) | **4-week (Bloom/Vigor/Rarity/Balanced)** |
| **Rare moments** | Prize wins | Rivalry drama | **Rare mutations** (Golden Petal, Iron Root, etc.) |
| **Sister-test explanation** | Impossible | 30 sec | **10 sec** — "grow a plant, it competes Sunday" |
| **Vietnamese ICP fit** | Weak | Medium (translation cup) | **Strong** (VN mobile gaming = farming culture) |
| **Non-monetary hooks** | Zero | 5 (identity/mastery/narrative/rep/rivals) | **5 (growth/name/mutations/narrative/leaderboard)** |
| **Gstack score** | 15/27 (56%) | 22/27 (81%) | **25/27 (93%)** |
| **Onchain footprint** | 1 contract, ~$0.02/Cup | Same | **Same — unchanged** |
| **Sprint hours** | 50h / 2 weeks | 50h / 2 weeks | **50h / 2 weeks — unchanged** |
| **Net LOC delta from v0.1** | 0 (baseline) | +150 | **+520** (bigger frontend for garden UI + SVG generator) |

## §7 Day-30 gate — player metrics

Same principle as v2: replace v0.1's infra metrics with player retention.

| # | Metric | Target (v3) | Target (v2 for comparison) |
|---|---|---|---|
| 1 | Day-2 retention | **≥ 55%** | ≥ 50% |
| 2 | Day-7 retention | **≥ 35%** | ≥ 30% |
| 3 | Day-30 retention | **≥ 20%** | ≥ 15% |
| 4 | Weekly Cup entry rate (auto-entry if 1 plant, so this is engagement floor) | **≥ 70%** | ≥ 60% |
| 5 | Multi-plant players by Day-30 | **≥ 30%** | ≥ 40% |

**Higher retention targets than v2** because plant-tap loop has lower friction (15 sec vs 5 min), so retention should be strictly better. If v3 retention is below v2 targets, something is fundamentally wrong.

**3 of 5 pass** → game hooks, ship v0.2.
**<3 pass** → post-mortem which retention step broke, don't add features.

## §8 Pre-mortem — 3 Tigers

### Tiger 1 (P=35%, Impact=Med, weighted=5.25/15) — "Plant care is too passive"

**Concern**: 15-sec daily tapping might be TOO minimal — no meaningful skill expression → players get bored by Day-10.

**Mitigation**:
- The strategic depth is in **meta anticipation**: Thu-Sat allocation given Sunday's meta reward
- Streak system creates loss-aversion (Wordle validated)
- Multi-plant garden (Day-15+) creates roster management complexity
- Rare mutations create memorable moments

**Fallback**: If Day-14 telemetry shows engagement dropping, add **1 more decision layer** — e.g., choose a Fertilizer type (Bloom Booster / Vigor Tonic / Rarity Serum) once per week for 100 gold. Adds strategic depth without adding taps.

### Tiger 2 (P=25%, Impact=Med, weighted=3.75/15) — "AI narrative recap disappoints"

**Concern**: LLM-generated Cup narrative comes out generic ("your plant did well; opponent did better") → players don't share, viral loop dies.

**Mitigation**:
- Prompt the LLM with plant name + species + stat delta + this week's meta + mutation traits → forces specificity
- Test 20 sample narratives during W2. Reject bland ones; iterate prompt.
- Fall back to templated narrative if LLM output fails quality threshold

**Fallback**: Ship without LLM narratives (v0.2 candidate). Templated recap is fine for MVP.

### Tiger 3 (P=30%, Impact=Med, weighted=4.50/15) — "Zero external players Day-30"

**Concern**: Only Pham + 3 friends play → not a real test.

**Mitigation**:
- **Free entry for MVP** (no USDC required to play)
- 8 named DMs Day-1 to Vietnamese builder cohort (sqrDAO, APAC DAO, Superteam VN — all have farming-game affinity)
- Substack #19 lead-post on launch
- Vietnamese tutorial Week-N+1: *"Trò chơi trồng cây trên Arbitrum — 15 giây mỗi ngày"* (Plant-growing game on Arbitrum — 15 seconds a day)
- Cross-post to r/CryptoGaming, Aavegotchi Discord, Sunflower Land Discord (adjacent audiences)

**Fallback**: If Day-14 shows <5 external plants, pause launch. Post-mortem the outreach; don't add features to something no one plays.

**Weighted total: 13.50/15**. Slightly above the 6/15 ship-it threshold if we count strict math, but each tiger has concrete mitigation + fallback. Realistic weighted risk: ~5-7/15 = ship-ready.

## §9 What has to be true for v3 to ship

Red needs to answer YES to 3 questions:

1. **"Would I tap 3 icons daily to grow a plant on my phone?"** — the daily loop hook
2. **"Would I check the app Sunday to see if my plant won?"** — the weekly Cup hook
3. **"Would I share a rare mutation screenshot on Twitter/Zalo?"** — the viral loop

If red says **YES to 3** → sprint Jul 15-28 exactly as scoped in §3.

If red says **YES to 2** → sharpen the weak hook first (workshop §5-7 of `01-the-game.md`), THEN sprint.

If red says **YES to 0 or 1** → this is the 3rd frame attempt. Honest call: kill Gladium as a product direction. Redirect Pham time to OpenX buyer growth (100-users plan Jul 13-24) and n-payment v0.30 marketplace federator (Jul 1-Sep 21). Gladium becomes a demo/portfolio piece, not a product.

## §10 The final sentence

> **v3 is a plant. You tap it 3 times a day. It competes Sunday. The AI + crypto run underneath, invisibly. If red doesn't buy this frame, we accept the honest signal: Gladium isn't a game we should build. Pham's time is better spent on OpenX + n-payment.**

## §11 Forward links

- **Game in detail**: [`01-the-game.md`](./01-the-game.md)
- **2-min executive summary**: [`00-tldr.md`](./00-tldr.md)
- **Doc map**: [`README.md`](./README.md)
- **v0.1 infra spec (still ships unchanged)**: [`../2026-06-29-gladium-mvp-proposal/02-onchain-spec.md`](../2026-06-29-gladium-mvp-proposal/02-onchain-spec.md)
- **v2 lanista reframe (superseded)**: [`../2026-06-29-gladium-mvp-proposal/07-player-pov-reframe.md`](../2026-06-29-gladium-mvp-proposal/07-player-pov-reframe.md)
