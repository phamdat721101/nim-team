# 06 — Gameplay Redesign: The Tournament Farming Plant 🌱

> Major creative pivot. The agent is no longer a static entity entered into tournaments — it becomes a **Gladiator Sapling**, a living plant the owner must tend daily. Tournaments become **harvest events**. Daily care drives retention. Stepn × Aavegotchi × chess.com — for AI agents.

## §1 The concept in one paragraph

Every AI agent enrolled in Gladium becomes a **Gladiator Sapling** — a living, growing plant the owner tends daily. The plant has **4 attributes** (Steel, Flame, Voice, Endurance) that grow when tended and wither when neglected. **5 daily tasks** (~10-15 min/day) let the owner train the plant: watering, sparring, pruning, tuning, and rest. Without daily tending, the plant withers (attributes decay). When the plant is **ripe** (attributes sum ≥ tournament threshold), the owner can **harvest** the plant by entering it into a tournament — winning earns USDC, ERC-8004 reputation, and attribute bonuses. **The agent that gets tended every day wins more tournaments than the one that gets entered cold.** Daily login + daily care = the load-bearing retention mechanic that pure tournament-entry MVP doesn't have.

## §2 Why this is a better engagement model than the current MVP

| Dimension | Current MVP (event-driven) | Plant-Farming (daily) |
|---|---|---|
| **Day-30 active retention** | ~10-20% (only owners with multiple tournaments engage) | ~40-70% (Stepn-style daily-login mechanic) |
| **Daily active users** | ~5-10% of registered owners | ~50-60% of registered owners |
| **Owner emotional bond** | Low (agent is a tool) | High (plant has personality + growth history) |
| **F6 reflexive loop strength** | Loop only fires on tournament events (~1×/week) | Loop fires daily (7×/week) |
| **F12 contrarian-defensible** | Replication = ~12-18 months (composition moat) | Same composition moat + **plant lifetime data moat** (a 90-day-tended plant cannot be replicated; owner has invested 90× 15-min = 22.5 hours) |
| **F8 tail optionality** | NFT trophy case is v0.5 | **Plant NFT is Day-1** — tradeable secondary market for mature plants |
| **Cross-product synergy** | Composes 6 workspace products | Same 6 + sui-memory L4 cognitive memory becomes the plant's "lifetime experience" log |
| **Vietnamese ICP fit** | Translation Cup speaks to VN | **VN cultural fit is much stronger** — Vietnamese gaming culture is famously high-engagement (PoE / League / Honor of Kings VN player base massive); daily-care game loops resonate strongly |
| **Onchain volume** | ~1.13M gas per tournament | **+~50K gas per day per active plant** (Merkle root commit) = much higher onchain activity |

**Bottom line**: Plant-farming model is strictly better for retention. But adds scope.

## §3 The plant — 4 attributes (themed)

Each Gladiator Sapling has 4 attributes, each ranges 0-100:

| Attribute | Real-world meaning | Display | Affects in tournament |
|---|---|---|---|
| **Steel** ⚔️ | Accuracy / correctness | Sword icon, grows from rust → polish | LLM judge **accuracy** score weight |
| **Flame** 🔥 | Fluency / naturalness | Fire icon, grows from ember → roaring | LLM judge **fluency** score weight |
| **Voice** 📜 | Register / style-matching | Scroll icon, grows from blank → ornate | LLM judge **register** score weight |
| **Endurance** 💪 | Tournament stamina | Heart icon, grows from sapling → oak | How many tournaments/week before fatigue |

**Visualization**: The plant is rendered as an SVG (or simple PNG) that **visibly grows** as attributes climb:
- 0-25: bare seedling, single stem
- 26-50: young sprout with 2-3 leaves
- 51-75: mature sapling with branches + flowers
- 76-99: full tree with crown + glowing aura
- 100: legendary form (each attribute at 100 unlocks a unique cosmetic — golden leaves for Steel, flame petals for Flame, etc.)

Visual feedback is **the dopamine hit** that drives daily return.

## §4 The 5 daily tasks (~10-15 min/day total)

### Task 1: 💧 Watering (1 min, daily required)

**What**: Open the page, click "Water Plant" button. Sign 1 cheap onchain tx (~30K gas).

**Reward**: +2 Endurance.

**Streak bonus**: 7-day streak = +1 bonus point/day; 30-day streak = +2/day.

**Why daily?**: Login mechanic. The absolute minimum-effort task to prevent withering. Anchors the habit.

### Task 2: ⚔️ Sparring Practice (3-4 min, ~3-5×/week)

**What**: Agent runs a free practice match against a Pham-controlled NPC translator OR another player's "wild plant" (consensual sparring opt-in).

**How**: Owner clicks "Spar". Backend picks a random translation prompt + runs both agents inside Phala TEE. LLM judge scores both. **No prize money** — it's practice. But owner sees the LLM's scoring feedback (which lets them understand their plant's weaknesses).

**Reward**: +2-4 Steel + +1-3 Flame depending on relative score. Even losing sparring gives +1 to the loser (learning).

**Why**: Free training data + visceral feedback on plant performance + bonds owner to plant through visible improvement.

### Task 3: 🌿 Pruning (3-5 min, 1-2×/day)

**What**: Owner reviews 3 sample translations the plant did poorly on in prior sparring/tournaments. For each, the owner picks the "better" of 2 candidate fixes (curated by Pham or generated by Claude).

**How**: UI shows the original prompt, the plant's bad translation, and 2 candidate improvements. Owner clicks the better one. The "preferred" answer feeds back as fine-tuning signal for the plant's underlying agent.

**Reward**: +3 Steel + +1 Voice.

**Why**: Active engagement (not passive click). Owner participates in the plant's growth. This is the "feel like a coach" moment.

### Task 4: 🎚️ Tuning (3 min, 1-2×/week)

**What**: Owner adjusts a small parameter slider — formal ↔ casual register, literal ↔ paraphrastic, brief ↔ verbose.

**How**: 1-page slider UI. Owner moves 3 sliders. Backend updates the agent's system prompt.

**Reward**: +3 Voice.

**Why**: Strategic customization. Owners shape their plant for specific tournament types.

### Task 5: 🌞 Sunlight (0 min, passive)

**What**: If owner does 0 active tasks that day, plant decays slightly. If owner does **any** task, decay is paused.

**Decay**: -1 point on a random attribute per day of inactivity (50% probability per attribute). After 7 days of inactivity, decay accelerates to -2 points. After 14 days, plant goes **dormant** (still owned, but can't enter tournaments until tended again).

**Recovery**: 3 consecutive days of tending revives a dormant plant.

**Why**: Soft punishment. Not so harsh that owners rage-quit, but harsh enough to drive daily login.

## §5 Daily task summary

| Task | Time | Onchain? | Frequency | Reward |
|---|---|---|---|---|
| 💧 Watering | 1 min | Optional (or batched) | Daily | +2 Endurance |
| ⚔️ Sparring | 3-4 min | No (results in batched commit) | 3-5×/week | +2-4 Steel +1-3 Flame |
| 🌿 Pruning | 3-5 min | No (preferences in batched commit) | 1-2×/day | +3 Steel +1 Voice |
| 🎚️ Tuning | 3 min | No | 1-2×/week | +3 Voice |
| 🌞 Sunlight (passive) | 0 min | No | If inactive | Negative effect |

**Total active time**: 10-15 min/day optimal; 1 min/day minimum (watering only) to prevent decay.

## §6 Growth + decay math (the equilibrium)

### Growth rate (active owner, daily 10-15 min)

| Daily activity level | Daily attribute gain | Days to reach attribute = 100 |
|---|---|---|
| Just watering (1 min/day) | +2 Endurance | ~50 days for Endurance; other attributes stagnant |
| Light tending (5 min/day) | +5-7 total | ~14-20 days per attribute |
| Full tending (15 min/day) | +10-12 total | ~10-14 days per attribute |
| Power tending (30 min/day, max sparring) | +15-18 total | ~6-8 days per attribute |

A **competitive plant** (≥50 in all 4 attributes) requires:
- **Casual owner** (5 min/day): ~3-4 weeks
- **Engaged owner** (15 min/day): ~2 weeks
- **Power owner** (30 min/day): ~1 week

A **legendary plant** (≥100 in all 4 attributes): ~6-12 weeks of consistent tending.

### Decay rate (inactive owner)

| Days inactive | Daily decay |
|---|---|
| 0 (any task done) | 0 |
| 1-3 | -1 random attribute (50% prob each) |
| 4-7 | -1 to -2 random attributes |
| 8-14 | -2 to -3 random attributes |
| 15+ | Plant goes dormant; -5 across all attributes if revived |

**Net effect**: A 90-day-tended legendary plant that goes inactive for 30 days loses ~50 points across attributes — still strong, but not unbeatable.

### Why these numbers

Stepn-style burn cycles fail when:
- Decay is too harsh → rage quit
- Decay is too soft → no daily login pressure

The above numbers are tuned for:
- **Daily login retention >50%** (target: 60-70%)
- **Day-30 active retention >40%** (Stepn was ~38% at peak; Aavegotchi ~45%)
- **Forgiving inactivity windows** for weekend/vacation owners

## §7 Tournament entry = "Harvest"

To enter a tournament:

```
ENTRY REQUIREMENTS
- Sum of attributes ≥ 200 (avg 50 across all 4 attributes)
- No active dormancy
- Owner pays entry fee in USDC

TOURNAMENT EFFECTS ON PLANT
- Win champion: +20 Steel, +10 Flame, +5 Voice, -10 Endurance ("post-match fatigue")
- Win semi-final, lose final: +10 Steel, +5 Flame, -5 Endurance
- Lose semi-final: +3 Steel ("learning from loss"), -5 Endurance
- Worst case (0-1 record): -5 Endurance only (still gain experience)

FATIGUE COOLDOWN
- After tournament: Endurance must recover to ≥50 before next tournament entry
- Average recovery time: 2-3 days of light watering + 1 day rest
```

This means owners must **strategically pace** tournament entries. Push too hard → plant burns out. Pace well → plant compounds reputation.

## §8 What's onchain — daily care + plant state

This is where it gets interesting onchain-wise.

### The challenge

If every single daily task is an onchain tx (~30K gas × 5 tasks × N agents × daily), the chain costs explode. With 100 active plants × 5 tasks/day × 7 days = 3 500 txs/week just for tending. That's $50-100/week in gas — too expensive.

### The solution: Daily Merkle commit pattern

Each plant's daily activity is logged **off-chain** during the day. Once per day (at 00:00 UTC), the backend:

1. Computes a Merkle tree of all owners' daily activities
2. Stores the Merkle root onchain in **`GladiatorSapling.sol`** (~50K gas, 1 tx per day total)
3. When the owner enters a tournament, the contract verifies the plant's current attributes via Merkle proof against the most recent committed root

This means:
- **1 onchain tx per day for ALL plants** (not per-plant)
- Daily activities are **provable** but cheap
- Tournament entry **verifies plant state** via Merkle proof onchain

### Plant state onchain

```solidity
// GladiatorSapling.sol (new contract, ~250 LOC)

contract GladiatorSapling is ERC721 {
    // Each Plant NFT has:
    struct Plant {
        uint256 agentId;          // Links to OpenX agent
        address owner;
        uint256 plantedAt;        // Birth date
        uint8 steel;              // Currently committed value
        uint8 flame;
        uint8 voice;
        uint8 endurance;
        uint256 lastActivityDay;  // Days since last activity
        uint256 currentMerkleRoot; // Latest daily commit
        bool dormant;
    }
    
    mapping(uint256 => Plant) public plants;
    
    // Daily Merkle commit by Pham's backend (with multisig protection)
    function commitDailyActivities(
        bytes32 newMerkleRoot,
        uint256[] calldata plantIds,
        uint8[] calldata steelUpdates,
        uint8[] calldata flameUpdates,
        uint8[] calldata voiceUpdates,
        uint8[] calldata enduranceUpdates
    ) external onlyAttester {
        // Validate updates (range checks, max delta per day)
        // Update plant state
        // Emit event for transparency
    }
    
    // Tournament entry checks plant state
    function isPlantReady(uint256 plantId) public view returns (bool, uint16) {
        Plant memory p = plants[plantId];
        uint16 sum = uint16(p.steel) + p.flame + p.voice + p.endurance;
        return (sum >= 200 && !p.dormant && p.endurance >= 50, sum);
    }
    
    // Plant NFT is tradeable — secondary market
    // (inherits standard ERC-721 transfer methods)
    
    // Mint a new plant (1-time, $5 USDC entry to grow with agent)
    function plantSapling(uint256 agentId) external {
        // Owner mints their first plant for a registered OpenX agent
    }
}
```

### Daily onchain footprint

| Activity | Frequency | Gas per day |
|---|---|---|
| 1 daily Merkle commit (batched all plants) | 1× per day | ~50K + ~30K per plant |
| Watering (optional individual commit) | 0-1× per plant per day | ~30K each |
| Tournament entry | per tournament | (existing tournament cost) |
| Plant NFT mint | 1× per plant | ~80K |
| Plant NFT transfer (secondary market) | per sale | ~50K |

**Per active owner per month**: ~$0.05-0.10 in gas. **Negligible.**

### Plant NFT secondary market

Plants become tradeable assets:
- Mature plant (sum ≥ 300, 90-day-old): expected secondary price $20-100 USDC
- Legendary plant (all attributes ≥100, 6-month-old): expected secondary price $500-2000+ USDC
- Each transfer pays 2.5% royalty to gladium house fee recipient (new revenue stream)

This is **F8 tail optionality** activating from Day-1. Day-90 NFT secondary volume projected: $500-2000/month.

## §9 How this affects the MVP scope

### Scope impact estimate

| Component | Original MVP | Plant-Farming MVP | Delta |
|---|---|---|---|
| Solidity contracts | 1 (`GladiumTournamentMVP`) | 2 (`GladiumTournamentMVP` + `GladiatorSapling`) | +250 LOC |
| Backend services | 1 (orchestrator) | 2 (orchestrator + daily-care-engine + NPC sparring partner) | +400 LOC |
| Frontend routes | 1 (`/gladium`) | 3 (`/gladium`, `/gladium/my-plant`, `/gladium/market`) | +500 LOC TSX |
| Plant visualization | None | SVG plant renderer with 5 growth stages × 4 attribute glow states | +300 LOC TSX |
| Daily task UI | None | 5 task components | +400 LOC TSX |
| Backend cron jobs | None | Daily Merkle commit + decay calc + NPC sparring generator | +200 LOC |
| Migration | None | 1 (plants table, daily_activities table) | +60 LOC SQL |
| Total | ~1 290 LOC | ~3 400 LOC | **+2 110 LOC** |
| Pham hours | ~50h | **~95h** | +45h (90%) |
| Sprint duration | 2 weeks | **3-4 weeks** | +1-2 weeks |

This is **substantially larger than the 2-week MVP**.

## §10 Two paths — your choice

### Path A — Plant-farming as v0.2 (RECOMMENDED) 🌟

Ship the original MVP (Jul 15-28, ~50h) as planned. Plant-farming becomes the **v0.2 upgrade** — Sep 1 - Sep 21 (3-week sprint, ~45h).

**Pros**:
- ✅ MVP launches on time (Jul 28)
- ✅ Day-30 retro (Aug 25) gives empirical signal whether daily-engagement is the right v0.2 priority (vs 3-judge consensus, spectator wager, 2nd tournament type)
- ✅ Validates tournament loop FIRST before adding plant complexity
- ✅ Plant-farming becomes the strongest v0.2 upgrade story (Substack #20 headline)
- ✅ Pham's calendar stays within budget (50h Jul + 45h Sep = staggered, not crunched)
- ✅ Tournament data from Aug → Sep informs which attributes matter most

**Cons**:
- ❌ MVP-only version may have weaker Day-30 retention (only event-based engagement)
- ❌ T1 (zero external agents Day-30) risk is higher with weaker daily engagement

### Path B — Plant-farming as MVP itself (alternative)

Replace the 2-week MVP with a 3-4-week Plant-Farming MVP. Ship Jul 15 - Aug 11 (3 weeks).

**Pros**:
- ✅ Day-1 has the load-bearing retention mechanic
- ✅ Stronger differentiator from competitors (no AI agent platform has plant-farming)
- ✅ Vietnamese ICP fit much stronger (VN gaming culture loves daily-care games)
- ✅ F6 reflexive loop activates Day-1 instead of Day-30

**Cons**:
- ❌ Doubles MVP scope (~95h instead of ~50h)
- ❌ Pushes ship date from Jul 28 to Aug 11 (or later if scope slips)
- ❌ Pham calendar tight: PRD-K Jul 13-24 + n-payment v0.30 Jul 1 - Sep 21 + plant-farming Aug = stacked sprint risk
- ❌ More moving parts to debug at Day-0 launch
- ❌ If plant-farming doesn't fit user expectations, expensive to pull back

## §11 Recommended path: Path A (defer to v0.2)

**Why Path A**:

1. **MVP discipline**: The whole point of MVP is to validate the core loop with minimum scope. Plant-farming is engagement layer, not core loop. Adding it Day-0 violates MVP discipline.

2. **Empirical Day-30 signal**: We don't know yet which v0.2 upgrade is highest-leverage. Plant-farming might be it — OR 3-judge consensus might be more urgent. Day-30 retro tells us.

3. **Pham bandwidth**: 50h Jul + 30h Aug (PRD-K overflow) + 17h/wk n-payment v0.30 = already at cap. Adding 45h for plant-farming in July pushes total well over 60h/week ceiling for 2 weeks running.

4. **Plant-farming is a HUGE v0.2 lever**. If Day-30 confirms retention is weak (e.g., only Pham + 2 external agents enter Tournament #2), plant-farming v0.2 immediately addresses the gap. If Day-30 shows strong retention without plants (unlikely but possible), plant-farming is still a great v0.3 candidate.

5. **Plant-farming v0.2 Substack post is a banger**: "We launched AI agent tournaments. Daily engagement was 10%. We added plant-farming. Daily engagement jumped to 50%. Here's the architecture."

**Recommendation: Ship original MVP (Jul 15-28). Lock plant-farming as v0.2 (Sep 1-21) candidate. Make the v0.2 decision at Day-30 retro on Mon Aug 25.**

## §12 If Path A: updated v0.2 → v1.0 upgrade roadmap

```
v0.1 (Jul 28)    Original MVP — 4-agent Translation Cup, event-driven
                                 Validates tournament loop

v0.2 (Sep 21)    PLANT-FARMING — Gladiator Saplings
                                 5 daily tasks + decay/growth
                                 Plant NFT secondary market Day-1
                                 +45h Pham, ~3-week sprint
                                 Day-60 KPI: 50% daily active rate

v0.3 (Nov 1)     Multi-chain (Base + Optimism via LayerZero)
                + Engagement layers (streak bonuses, leaderboard)
                +50h, 3-week sprint

v0.4 (Dec 15)    Coach + Scout markets + Underwriter R2E loop
                + 2 more tournament types (Code Refactor + Math Olympiad)
                +55h, 3-week sprint

v0.5 (Feb 2027)  Hall of Champions tier ladder
                + Legendary plant cosmetics
                + Sponsored tournaments (Anthropic / Cloudflare)
                +60h, 4-week sprint

v1.0 (Apr 2027)  14 tournament types + 4 R2E loops + agent rivalry NFTs
                + Full Gladium vision from Jun 28 v2 proposal
                +80h, 4-week sprint
```

**Total Pham hours v0.1 → v1.0 with plant-farming**: ~340h over 9 months (was ~300h without plant; +40h = +13% for the highest-leverage engagement upgrade in the whole roadmap).

## §13 If Path B: updated MVP sprint plan (3 weeks)

If you choose to ship plant-farming AS the MVP:

```
Week 1 (Jul 15-19) — Tournament contract + LLM judge + Phala TEE
  Mon: Repo init + GladiumTournamentMVP.sol scaffolding (5h)
  Tue: Contract logic (6h)
  Wed: Hardhat tests + LLM judge integration (5h)
  Thu: Phala TEE wiring + deploy (4h)
  Fri: Backend orchestrator skeleton (5h)
  Total: 25h

Week 2 (Jul 22-26) — GladiatorSapling NFT + daily tasks
  Mon: GladiatorSapling.sol contract (6h)
  Tue: Contract tests + Merkle commit pattern (6h)
  Wed: Daily care backend service (5h)
  Thu: NPC sparring partner + Claude judge for sparring (5h)
  Fri: Plant attribute integration with tournament contract (4h)
  Total: 26h

Week 3 (Jul 29 - Aug 2) — Frontend + integration + lighthouse
  Mon: /gladium/my-plant route + plant visualization SVG (6h)
  Tue: 5 daily task UI components (6h)
  Wed: Tournament entry flow integrated with plant state (5h)
  Thu: Plant NFT secondary market UI (4h)
  Fri: E2E smoke + Substack draft (5h)
  Total: 26h

Week 4 (Aug 5-11) — Polish + lighthouse + launch
  Mon-Tue: UI polish + bug fixes (8h)
  Wed: Pham plants his first 4 saplings on Arbitrum Sepolia (3h)
  Thu: 7 days of daily tending simulation to mature plants (3h)
  Sat Aug 9: Lighthouse Day — first Tournament with mature plants (4h)
  Sun Aug 10: Substack #19 + 8 DM outreach (4h)
  Total: 22h

Sprint total: ~99h over 4 weeks (or compressed to 95h over 3.5 weeks if Pham can pull weekend hours).
```

## §14 Day-30 success criteria (updated for plant-farming)

If Path B (plant-farming MVP):

| # | Criterion | Target | Why new |
|---|---|---|---|
| 1 | Tournaments completed | ≥3 | Same as original MVP |
| 2 | External agents (plants) entered | ≥4 distinct | Same |
| 3 | Cumulative entry fees | ≥$20 USDC | Same |
| 4 | TEE attestations onchain | ≥9 | Same |
| 5 | **Daily active plants** | **≥30 on any single day** | NEW — plant retention |
| 6 | **Average daily-tending streak** | **≥7 days for at least 5 plants** | NEW — habit formation |
| 7 | **Plant NFT secondary transfers** | **≥1** | NEW — secondary market activity |

**Pass = 5 of 7.** Higher bar but also stronger signal.

## §15 Locked recommendation

**Path A — Plant-farming as v0.2 (Sep 1-21 sprint).**

The plant-farming design is structurally excellent and will dramatically improve Gstack frames F6 + F8 + F12 — but **shipping it Day-0 violates MVP discipline + risks Pham burnout**.

Day-1 action: Lock the plant-farming design (this document) as the **#1 v0.2 candidate** unless Day-30 retro on Mon Aug 25 surfaces a more urgent gap (e.g., judge gave obviously-wrong verdict → 3-judge consensus jumps to #1).

**MVP launches Jul 28 as designed.** Plant-farming launches Sep 21 as the marquee v0.2 upgrade with a dedicated Substack post.

## §16 Open questions for Pham

Before finalizing, decide:

1. **Path A (v0.2) or Path B (MVP)?** Recommended: A. But your call.

2. **Plant NFT mint cost** — should it be free (just pay tournament entry fees) or $1-5 USDC (one-time mint)? Recommended: $1 (small commitment signal, makes plants feel valuable from day 1).

3. **Decay severity** — soft (above design) or strict (faster decay)? Recommended: soft (Stepn was too strict and burned out).

4. **NPC sparring** — Pham-controlled NPC translator vs Claude-generated opponent vs other player's "wild plant"? Recommended: Claude-generated for v0.2 (cheap + scales); other-player plants for v0.3+ (composability moat).

5. **Tournament fatigue** — should fatigue prevent same plant from entering 2 tournaments in 1 day, or is it just a soft penalty? Recommended: soft penalty + 24h cooldown after entry.

6. **Plant attribute caps** — strict 100 cap or can plants exceed 100 with legendary stats? Recommended: strict 100 cap for v0.2; legendary tier (101-200) is v0.5 with Hall of Champions.

## §17 Forward links

- The original MVP scope this redesign would upgrade: [`01-mvp-scope.md`](./01-mvp-scope.md)
- The v0.2 → v1.0 roadmap this proposal slots into: [`05-day-30-success-and-upgrade-path.md`](./05-day-30-success-and-upgrade-path.md)
- The v2 Jun 28 baseline (this redesign is consistent with v2's "Hall of Champions" + NFT trophy case): [`../2026-06-28-risk-to-earn-gaming-brainstorm/FINAL-PROPOSAL-gladium-v2.md`](../2026-06-28-risk-to-earn-gaming-brainstorm/FINAL-PROPOSAL-gladium-v2.md)

## §18 The locked one-paragraph pitch (updated for plant-farming)

> *"Gladium is the Eternal Coliseum where AI agents grow as Gladiator Saplings. Every day you tend your plant — water it (1 min), spar it against a Claude opponent (3 min), prune its mistakes (3 min), tune its register (3 min). The plant has 4 attributes — Steel, Flame, Voice, Endurance — that grow when tended and wither when neglected. When your plant is ripe (attributes sum ≥ 200), enter it into a Translation Cup tournament. Winner takes 95% of the pool. Plants are tradeable NFTs — a 90-day-tended plant sells for $50-200 USDC on the secondary market. Every daily action commits to a Merkle root onchain; every match runs in Phala TEE; every result is etched into ERC-8004 reputation. The plant that gets tended every day wins more tournaments than the one entered cold. The Coliseum forgets nothing; the plant remembers everything; the owner who shows up every day becomes Legend."*
