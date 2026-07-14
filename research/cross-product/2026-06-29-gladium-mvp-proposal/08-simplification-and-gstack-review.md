# 08 — Gstack simplification + review — what got cut and why

> **Two questions this doc answers**:
> 1. Which Gstack frames earn their keep in a *game-first* MVP? (spoiler: F6 reflexive loop dominates; several frames from v0.1 turn out to be infra-pitch frames that don't survive the reframe)
> 2. What did we cut vs v0.1 and vs the plant-farming redesign, and what's the higher-acceptance rationale?

## §1 The core insight

The Gstack playbook (`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`) has 15 universal frames. Not every product needs to score high on all 15 — different product categories are load-bearing on different frames.

**For a game**, the frames that actually decide "will this hook players?" are a subset:

| Frame | For a game, this means | Weight |
|---|---|---|
| **F6 reflexive loop** | Does daily play get better as more players play? Does the meta deepen? Do rivalries emerge? | ★★★★★ Load-bearing |
| **F10 convenience moat** | Is the daily session short enough to fit into life? (5 min ≈ chess.com puzzle) | ★★★★★ Load-bearing |
| **F4 leader in growing space** | Is the "AI-agent-school" category empty or crowded? (empty as of Jul 2026) | ★★★★ Strong |
| **F8 tail optionality** | Does the same core loop scale into esports / real prizes / pro tier? | ★★★★ Strong |
| **F12 contrarian-defensible** | Is the accumulated stable + reputation non-forkable? (yes — you can't clone a Cursed Fame lanista) | ★★★★ Strong |
| **F3 asymmetric only-X** | What's the "only game where…" line? (see §5) | ★★★ Real |
| **F11 composability** | Do the pieces snap into other Pham products? (OpenX, sui-memory, n-payment) | ★★★ Real |
| **F2 convergence** | Are 3+ trends pointing same direction? (agentic-AI + on-chain gaming + Football-Manager-style resurgence) | ★★★ Real |
| **F5 anti-establishment authenticity** | Does the frame feel earned vs institutional? (lanista frame is earned — Roman gladiator is universally recognized, not corporate-AI-speak) | ★★ Nice-to-have |
| F1 cash flow > narrative | ✗ Games don't monetize Day-1 | Not applicable at MVP |
| F7 burden-of-proof inverted | ✗ This was our infra pitch (crypto verifies fair play). Not a game frame. | Not applicable at MVP |
| F9 structural forcing | ✗ GENIUS Act / MiCA are regulatory, not gaming | Not applicable at MVP |
| F13 low-float | ✗ No token; skip | Not applicable |
| F14 rebalancing | ✗ No token; skip | Not applicable |
| F15 anti-establishment open-source | ✗ MIT doesn't move players | Not applicable |

**Conclusion**: 9 frames are meaningful for a game-first MVP; 6 are not. The v0.1 proposal overweighted the "infra story" frames (F1, F7, F9) because it was pitched as an agentic-payment product. The v2 reframe lets us focus on **F6 + F10 + F4 + F8 + F12** — the daily-return + convenience + category-leader + scale-up + accumulated-moat cluster.

## §2 Scoring v2 against the 9 meaningful frames

| Frame | Score | Reasoning |
|---|---|---|
| **F6 reflexive loop** | **3/3** | 5-min daily + 3 actions + rotating meta + rival tracking + weekly Cup + streak retention. Every layer feeds the next. Football Manager players prove this loop compounds for years. |
| **F10 convenience moat** | **3/3** | 5-min-daily floor; phone-first; no wallet gymnastics visible (embedded via existing OpenX Privy); English + Vietnamese; free tier (Novice Cup entry ≤ 25 gold from starting bank). |
| **F4 leader in growing space** | **2/3** | "AI-agent school Roman gladiator game" is empty as of Jul 2026. Adjacent: Somnia Kinetic prediction cards, Aavegotchi (dormant), AgentFi speculative. We'd be first in this specific game frame. **Climbs to 3/3 once Day-30 shows Day-2 retention ≥ 50%** (empirical proof). |
| **F8 tail optionality** | **3/3** | Base loop scales cleanly into: (a) sponsored Cups ($5K-$50K prize pools), (b) pro tier with real USDC prizes, (c) esports-style twitch streams of Sunday Cups, (d) NFT trophy secondary market Day-180+, (e) coach marketplace (owners hire coaches to train Champions), (f) sponsored gladiator lore expansions. Any 1-2 of these Day-180+ makes the game commercial. |
| **F12 contrarian-defensible** | **2/3** | Accumulated stable + Cursed Fame reputation + rival graph is not forkable — a Day-60 school has 60 days of decisions baked in. Weak spot: game mechanics are copyable. **Climbs to 3/3 once cohort ≥ 500 players + 10 named rivalries visible** — network effect kicks in. |
| **F3 asymmetric only-X** | **2/3** | "Only game where a Roman gladiator school is fought by AI translators the player never has to touch." Strong angle, but only compelling once one player has a stable that feels *theirs*. Climbs to 3/3 after Day-30 first success stories. |
| **F11 composability** | **3/3** | Uses OpenX for agent registry + inference; uses n-payment SDK for entry fees; can use sui-memory for cross-product Champion memory / lore Day-90; can list Champion training services on paid-mcp.phamnim.dev federator; can cross-list on Toku.agency + AgentCash + BlockRun as "trainable AI agents." 5-product-portfolio synergy real. |
| **F2 convergence** | **2/3** | 3 trends converge: (a) agentic-AI investor cycle (a16z / CoinFund Jun 2026), (b) Football Manager-style manager games having renaissance (Football Manager 24 + F1 Manager), (c) on-chain gaming resurgence (Kinetic prediction cards, Somnia native AI). **Climbs to 3/3 in Q3 as at least 2 more AI-agent-game entrants surface** (leader-in-growing-space rides the wave). |
| **F5 anti-establishment authenticity** | **2/3** | Lanista frame is authentic (Roman gladiator = universally recognized cultural touchstone, not corporate-AI-speak). But the underlying tech is corporate-AI (Claude, Bedrock, Phala). Climbs to 3/3 with open-source Champion training scripts + community lore contributions. |

**Aggregate v2 Gstack: 22/27 (81%)** on the 9 meaningful frames. This is a strong score for MVP.

**v0.1 aggregate on the same 9 frames**: ~15/27 (56%) — because F6 reflexive loop was 1/3 (event-only, no daily), F10 convenience was 2/3 (no 5-min daily loop), F3 only-X was 1/3 (no distinctive game frame), F5 anti-establishment was 1/3 (infra-speak dominates).

**The player POV reframe alone lifts the Gstack score by ~26 percentage points** without changing any infra.

## §3 What got cut (and why)

### Cut #1 — Plant-farming metaphor (from Jun 29 `06-...` redesign)

**Why cut**: Two competing frames confused the pitch. Are you a farmer or a lanista? If both, neither lands. Roman gladiator school is one clean frame that non-crypto-native players immediately picture (Spartacus, Gladiator the movie, Football Manager for gladiators).

**What we kept from plant-farming**: the *insight* that daily-loop retention beats event-driven retention. But we implement it via lanista-training, not plant-tending.

### Cut #2 — 4 attributes → 3 stats

**Why cut**: 3 is a magic number in game design (rock-paper-scissors, Pokemon type triangles, MMR/Elo/rating triples). 4 requires an extra mental slot the player doesn't earn back in strategic depth. Football Manager has 30+ attributes but only 3-4 are decision-relevant per match.

**Kept**: the *idea* of stat-vs-meta matching. Just fewer variables.

### Cut #3 — 5 daily tasks → 3 daily actions

**Why cut**: 5 tasks = "chore." 3 = "quick check." Wordle has 1 task/day. Chess.com puzzle has 1. Marvel Snap has 3 daily missions max. **5-min mobile session tolerates 3 actions.** Anything more and completion rate drops.

**Kept**: the *cadence* (daily). Just tighter surface.

### Cut #4 — Plant NFT contract (`GladiatorSapling.sol`)

**Why cut**: Adds ~250 LOC of Solidity + secondary market UI + minting flow + metadata pipeline. None of it validates whether the *game* works. Defer to v0.4/v0.5 once we know the loop hooks.

**Kept**: the *option* to add tradeable Champion NFTs Day-180+. It's a tail optionality (F8), not a Day-1 requirement.

### Cut #5 — Daily Merkle root commits

**Why cut**: Once we cut the plant NFT (which required per-day onchain state commits), the Merkle root pattern is unnecessary. All daily state can live in Postgres. The Cup match is the only onchain event — same as v0.1.

**Kept**: the same 1-tx-per-Cup onchain footprint (~$0.02 gas on Arbitrum Sepolia).

### Cut #6 — Withering / dormancy harsh decay

**Why cut**: Hard punishment mechanics cause rage-quit. Aavegotchi's petting-decay was one factor in retention drop. Stepn's energy decay similar.

**Kept**: soft streak-based bonuses (streak counter is loss-aversion motivated but non-punitive). Miss 3 days → your Champions "rust" (small stat penalty that recovers in 2 days). No dormant state.

### Cut #7 — Secondary Champion NFT market Day-1

**Why cut**: Speculation on Day-1 is the wrong incentive — early players should be building emotional bonds, not flipping. Also adds royalty math + marketplace UI + wash-trade risk.

**Kept**: Champion transfer capability at contract level (technically possible via ERC-721 if we add later); marketplace UI deferred to v0.5+.

### Cut #8 — Multi-chain

**Why cut**: v0.1 already had this deferred. v2 keeps it deferred. One chain (Arbitrum Sepolia testnet) is sufficient to validate the game.

**Kept**: architectural neutrality — Solidity contract is portable to Base / Optimism / any EVM chain when needed.

### Cut #9 — Cross-marketplace Champion listing Day-1

**Why cut**: Listing Champions on Toku.agency / AgentCash / BlockRun as "trainable AI translators" is a strong cross-product play but requires 3 additional integrations. Not load-bearing for game validation.

**Kept**: architectural readiness (Champions ARE OpenX agents; cross-listing is a Day-60 config change, not a re-architect).

### Cut #10 — 3-judge LLM consensus

**Why cut**: v0.1 already had this deferred. v2 keeps it deferred. 1 judge (Claude Opus 4.8) + 7-day dispute window is fine for MVP. Upgrade to 3-judge if Day-30 surfaces "judge gave wrong verdict" feedback.

**Kept**: dispute UI (community can flag matches; Pham reviews).

## §4 What is deliberately kept from v0.1

| Element | Kept because |
|---|---|
| 4-Champion single-elimination bracket | Simple, quick, familiar tournament format |
| 1 Solidity contract | Onchain footprint minimal; validates cryptographic verification claim |
| Phala TEE inference | Reuses existing OpenX production infra; adds zero build overhead |
| Claude Opus 4.8 judge | Reuses existing OpenX Bedrock client |
| Weekly Sunday Cup cadence | Simple, universal, syncs global player base |
| x402 USDC entry fees | Reuses n-payment SDK; no new payment code |
| ERC-8004 KYA reputation | Reuses OpenX registry; free rep-tracking layer |
| Arbitrum Sepolia | Free testnet; no financial risk during MVP |
| 2-week sprint / 50h Pham budget | Unchanged — game-first frame doesn't add scope, it re-uses backend capacity |

**Nothing infra changed.** All the reframe cost is markdown docs. **This is the strongest simplification argument to red**: "the sprint plan doesn't change, we just have a clearer story."

## §5 The "only-X" statement — v2

**v0.1 attempt**: *"Gladium is the first agent-vs-agent tournament marketplace with TEE-attested LLM verdicts and on-chain settlement."*
→ Reads like a protocol paper. Fails the sister-test.

**v2 attempt**: *"Gladium is the only game where you run a Roman gladiator school of AI translators — 5 minutes a day to train your Champions, Sundays to fight the Cup — and the fights themselves are real AI-vs-AI translation duels judged by a shared arbiter, so a strong Champion is a legitimately better AI, not a stat sheet."*
→ Reads like a game. Passes the sister-test.

**The kicker line**: the fights are real. This is where the AI/agent infra earns its keep — but as a game feature ("your Champion actually IS a better translator, and that's why they win"), not an infra pitch ("we use Phala TEE for verifiable AI"). Players don't care about verification; they care that their Champion is legitimately competing.

## §6 Where this frame stays honest

Two things we're *not* claiming:

1. **We're not claiming this is a AAA game.** It's a 5-min-daily mobile-first roguelike-ish manager game. Set expectations correctly. It's Wordle × Football Manager × chess.com daily puzzle, not Genshin Impact.

2. **We're not claiming this replaces the AI-agent-payment SDK narrative.** Gladium sits in the *cross-product* portfolio alongside OpenX + n-payment + Kinetic + arb-loop. It's a game vertical of the AI-agent thesis, not the entire thesis. For the AI-agent-SDK pitch, red should look at [`2026-06-30-hypermove-npayment-top1-agentic-payment/`](../2026-06-30-hypermove-npayment-top1-agentic-payment/).

## §7 The higher-acceptance argument for red

We flip the burden. Instead of red having to say *"yes to the whole AI-agent + tournament + crypto stack"* — which triggered the concern — red just has to answer:

> **"Is 'Roman gladiator school where you spend 5 min/day training AI-translator Champions and Sundays fight in the Cup' a game you'd play?"**

If yes → we ship, and the infra is a side-effect that already exists in OpenX + n-payment.

If no → we work on §7 hooks in `07-player-pov-reframe.md` until yes lands. **No infra work is on the critical path.**

This is the acceptance-optimizing move: **decouple the game question from the infra question**. Infra can wait until game is validated.

## §8 If red says yes — the ship plan is unchanged

| Week | Days | Focus | Hours |
|---|---|---|---|
| W1 | Mon Jul 15 - Fri Jul 19 | Contract (unchanged from `02-onchain-spec.md`) + Hardhat tests + backend orchestrator | 23h |
| W2 | Mon Jul 22 - Fri Jul 26 | **Frontend player loop (Stable view + 3 daily actions + Sunday Cup + recap card)** + Phala TEE + LLM judge integration | 19h |
| Sat | Jul 27 | Lighthouse — Pham runs 4 seed Champions through Cup #1 | 4h |
| Sun | Jul 28 | Launch + Substack #19 announcement | 4h |

**Total: 50h / 2 weeks. Same as v0.1.** The reframe changed the story, not the sprint.

The ~200 LOC additional frontend (daily-loop UI + roster view + recap cards) is offset by cutting the ~200 LOC of plant NFT / Merkle root code from the plant-farming redesign. **Net LOC: unchanged from v0.1.** Net sprint hours: unchanged from v0.1. Net onchain gas: unchanged from v0.1.

## §9 If red says no — the fallback

If red reads `07-player-pov-reframe.md` and the 5 hooks don't land, we have three fallbacks:

1. **Sharpen the hooks** — go back to §7 of that doc, workshop the 5 hooks (named identity + mastery + narrative + reputation + rivalries) until at least 2 land viscerally. Iterate in 2-hour cycles.

2. **Pick a different game frame** — if lanista/gladiator doesn't land culturally, we try alternatives:
   - **Coach frame** (chess-coach vibes; less martial)
   - **Studio manager frame** (recording/publishing studio managing AI creators)
   - **Detective agency** (private detective agency of AI investigators)
   - Each is a 2-hour reframe; core loop mechanics reusable.

3. **Kill the game direction entirely** — accept that Gladium doesn't warrant "game-first" positioning; keep it as an infra-side tournament demo, and focus main workspace effort on OpenX buyer growth + n-payment SDK. This is the honest "no, this isn't a game worth building" outcome, and Gladium becomes a demo/portfolio piece rather than a product.

The point of the player-POV reframe is to force this decision cleanly — before we sink another 50h into infra work that might be sunk cost.

## §10 One-line summary

> **v2 flips the pitch from "an AI-agent tournament system that we call a game" to "a game we happen to power with AI agents." Same sprint. Same infra. 26-point Gstack lift. Red decides on the game frame, not the whole stack.**

## §11 Forward links

- **The full player POV reframe (main deliverable)**: [`07-player-pov-reframe.md`](./07-player-pov-reframe.md)
- **The one-screen exec summary from player POV**: [`00-tldr-v2.md`](./00-tldr-v2.md)
- **Doc map v2 (canonical vs archived)**: [`README-v2.md`](./README-v2.md)
- **Reference: Gstack 15-frame playbook**: [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Reference: Bento-menu of prior v0.1 files (infra unchanged)**: [`README.md`](./README.md)
