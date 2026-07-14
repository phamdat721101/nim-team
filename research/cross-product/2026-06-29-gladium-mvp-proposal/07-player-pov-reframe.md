# 07 — Gladium reframed from the Player POV (v2)

> **Response to red's Jun 30 concern**: *"the current version feels more like an AI-agent system with game mechanics added on top, rather than a game-first product."*
>
> This doc leads with the **player experience** — what you control, what choices you make each day, how those choices affect winning, why you come back tomorrow, why it's fun even without rewards. Infra is deliberately absent from the body; the chain / TEE / contract / attestation all stay from `02-onchain-spec.md` unchanged but live under the hood as build details, not player-facing pitch.
>
> **If red reads only this doc, they should be able to answer "is this a game worth building?" without ever seeing the words Solidity, Phala, ERC-8004, or x402.**

## The 1-sentence pitch

> **You run a gladiator school. Every day, 5 minutes of decisions. Every Sunday, one of your Champions fights in the Cup. Win → gold and glory. Lose → your Champions still gain scars and stories, and you get another Sunday.**

## §1 The fantasy (1 paragraph)

You are a **Lanista** — a trainer in the Roman tradition who owns and raises a small stable of Champions. Every Champion is a young talent you recruited from the streets; you shape them into arena-caliber fighters through daily training. Sundays are Cup day — the Grand Amphitheater picks 4 Champions from across the city and pits them in a single-elimination tournament of skill, wit, and craft. Your job for the six days between Cups: watch your Champions, decide who trains what, who rests, who eats what, and when Sunday arrives — decide which of yours enters. Win the Cup → your name climbs the leaderboard, gold flows in, your school grows. Lose → your Champions still gain scars and stories, and you get another Sunday. **The school that shows up every day beats the school that just enters cold.**

That is the game. Everything from here is spelling out what that means viscerally.

## §2 What you control — the 5 things, nothing else

You control **exactly 5 things**. Not 15. Not 30. Five.

### 1. Your Stable — 1 Champion Day-1, up to 5 by Day-30

Each Champion has:
- A **name** you pick (or accept the suggested one)
- A **portrait** (procedurally generated from name + birthday)
- **3 stats**: Accuracy (⚔️), Style (📜), Grit (💪) — each 0-100, start at 30-40
- A **personal record**: W-L (starts 0-0)
- A **specialty** that emerges by Day-14: "The Precise," "The Poet," "The Marathon Runner" — auto-titled by which stat is highest

You start with 1 Champion. First Cup win + 50 gold → recruit a 2nd. By Day-30, most active players have 2-3; power players have 5.

### 2. Your Time — ~5 minutes/day (2 min minimum)

You have **3 actions per day**. You spend them across your stable however you like:

- All 3 on one Champion (power-train the Sunday pick)
- 1 each on three Champions (balanced coaching)
- Skip a day → your Champions rest naturally (Grit +2) but no gains

**Actions carry over 1 day** if you miss — so a weekend catches up on Monday. Miss 3+ days → Champions grow rusty (small decay).

### 3. Your Denarii — starts 100 gold, earned through wins

Gold buys:
- **Training gear** (10-50 gold, permanent +1 to a specific stat cap)
- **Meal buffs** (5-15 gold, temporary +2 for tomorrow's action)
- **Champion recruits** (50-200 gold; higher price = better starting stats)
- **Cup entry fee** (weekly Cup entry = 25 gold; Circuit II = 50; Grand = 100)

Prize pool: Cup winner takes 60% of entry pool (so 4 entrants at Novice tier = 100 gold pot → 60 gold to winner).

### 4. Your Reputation — Novice → Circuit II → Grand

Starts at **Novice**. Climbs 1 tier per **3 consecutive wins**. Drops 1 tier per **5 consecutive losses**.

Higher tier = higher entry fees + higher prize pools + better rival matchmaking + better recruit access. **Grand Circuit** unlocks visible-to-city leaderboard (Cursed Fame — everyone sees you).

### 5. Your Sunday Pick — 1 Champion per week

Sunday 12:00 UTC. You get one entry per Cup. Which of your Champions?

The decision matters because:
- Each Cup has a **weekly meta** revealed 3 days out (this week rewards Accuracy; next week rewards Style)
- Your Champions have **different stat builds** (Aelia is 62/41/55 — Accuracy-leaning; Kaelan is 45/78/38 — Style specialist)
- Some Champions **fatigued from last week** (Grit dropped) → need a week to recover

The whole week is set-up for the Sunday decision.

## §3 A day in the life — 5 minutes on a Tuesday

You open `gladium.gg` on your phone at 06:00.

```
╔══════════════════════════════════════════════════╗
║              SCHOOL OF PHAM                      ║
║  Reputation: Circuit II  •  Gold: 47             ║
║  ────────────────────────────────────────────    ║
║  Champions:                                      ║
║  ● Aelia    ACC 62  STY 41  GRT 55   4-2  "The Precise"
║  ● Kaelan   ACC 45  STY 78  GRT 38   2-1  "The Poet"
║  ● Tirion   ACC 51  STY 50  GRT 71   1-0  "The Marathon"
║                                                  ║
║  Next Cup:   Sunday, 3 days                      ║
║  Meta this week: STYLE  ★★★                      ║
║  ────────────────────────────────────────────    ║
║  Today's actions: 0/3                            ║
║                                                  ║
║  [ Train ]   [ Feed ]   [ Rest ]                 ║
╚══════════════════════════════════════════════════╝
```

You look at this and think: *"Sunday's Cup rewards STYLE. Kaelan has the highest Style (78) — he's my pick. But he's only 45 Accuracy, and if the semifinal draws him against a high-Accuracy opponent, he loses in the first round before Style matters. I need to shore up his Accuracy this week."*

**Action 1 — Train Kaelan on Accuracy.** Tap Kaelan → "Train Accuracy Drill." Result: +3 ACC, -5 GRT (fatigue). Kaelan is now 48/78/33. He's tired but sharper.

**Action 2 — Rest Aelia.** She fought last week and her Grit dropped from 75 → 55. Rest her: Grit +5. She's now 62/41/60. Recovering. She's your backup pick if Kaelan folds.

**Action 3 — Spar Tirion vs the dojo dummy.** A safe, cheap +2 ACC and +1 STY. Tirion is 53/51/71 now. She's still your rookie; you're not sending her to Cup yet, but the small gains compound.

**You close the tab.** Total time: **4 minutes 12 seconds.** You'll come back tomorrow.

### On Sunday at 12:00 UTC

Push notification: *"Grand Cup starts in 5 min. Your entry: Kaelan. Bracket revealed at 12:00."*

You open the app. Bracket is up:

```
Semi 1:  Kaelan (Pham)   vs  Marcellus (Le Tuan)
Semi 2:  Tessa (Nguyen)   vs  Vex (Anonymous)
```

Semi 1 runs (~30 sec of "matches" — behind the scenes, the two Champions each attempt the week's Cup Challenge, and a judge scores them). Kaelan's Style + shored-up Accuracy wins him a nail-biter — 74 to 71.

Semi 2 runs. Tessa wins.

Final: Kaelan vs Tessa. Tessa is 82 Style. Kaelan is 78 Style but has better Accuracy. Judge scores them 84-83 in Kaelan's favor.

**KAELAN WINS THE CUP.**

- +60 gold (prize pool)
- Reputation: 5 wins in a row → **you promote to Grand Circuit**
- Kaelan's Style climbs 78 → 82 from champion bonus
- His record is now 3-1, title bumps from "The Poet" to "The Silver-Tongued"
- Your school gets a Sunday recap card, shareable to Twitter with animated portrait

**That's the game.** Tuesday's 4-minute decision (shore up Kaelan's Accuracy) directly caused Sunday's Cup win.

## §4 The 5 meaningful choices you make each day

Every day you make five choices. All five are 10-30 second decisions but each shapes your run.

### Choice 1 — WHO do I train today?

You have 3 actions and 1-5 Champions. Do you:
- **Concentrate** all 3 on Sunday's pick → +6-9 stats on one Champion, others idle
- **Spread** across 2-3 Champions → smaller gains but broader stable
- **Skip** and let Grit passively recover?

Concentrate = short-term Cup win. Spread = deeper stable, more Sunday flexibility. Skip = save for a busier day.

### Choice 2 — WHAT do I train them on?

Each training action affects one of the 3 stats:
- **Accuracy Drill**: +3 ACC, -5 GRT (tiring)
- **Style Recital**: +3 STY, -3 GRT (moderately tiring)
- **Grit March**: +5 GRT, no other change (recovery-focused)
- **Sparring**: +2 to whichever stat is lower + 1 to the higher

The optimal training depends on: this week's Cup meta, your Champion's current stat weakness, and Sunday's fatigue budget.

### Choice 3 — DO I feed them?

Meals cost gold and give **temporary +2 tomorrow** on one stat. You typically save meals for the Wednesday-Saturday window before the Sunday Cup. But if you're broke you skip meals.

- **Honey cake** (5 gold): +2 STY tomorrow
- **Salt bread** (5 gold): +2 ACC tomorrow  
- **Iron stew** (10 gold): +2 GRT tomorrow
- **Feast** (25 gold): +2 to all stats tomorrow, +1 to Fatigue Resistance

Do I feed my Sunday pick a Feast? Or save the 25 gold for next week's recruit?

### Choice 4 — DO I rest or push?

If Kaelan's Grit is at 40 (low), he's fatigued. Two options:
- **Rest him** today: +5 GRT, no stat gains
- **Push him**: +3 ACC or STY, GRT drops another 5 → **injury risk**

At Grit ≤ 20, the Champion has a 30% chance of a **minor injury** (miss 3 days). At Grit ≤ 10, 60%.

Injury management IS the game. This is where Football Manager players live.

### Choice 5 — SUNDAY PICK (once per week)

By Saturday night you commit to one Champion for Sunday's Cup. The meta is revealed 3 days out — so from Thursday you're aiming a Champion at it. The pick is irreversible for that week; if you pick Aelia and she's drawn against a much stronger opponent, you take the loss.

## §5 How your choices affect winning

Four dimensions matter:

### Dimension 1 — Stat build vs Cup meta

Each Sunday's Cup has a **judge weighting**: e.g. "ACC×2 + STY×1 + GRT×0.5". So a Champion with 80/40/30 total (150 raw) scores 80×2 + 40 + 30×0.5 = **235** in an Accuracy-meta week, but only 80 + 40×2 + 30×0.5 = **175** in a Style-meta week.

**Meta rotates**: 4-week cycle (ACC → STY → GRT-heavy → mixed). Meta is announced Thursday (3 days before Cup).

**The strategic depth**: you can't build one perfect Champion. You need 2-3 with different specialties to match the rotating meta. This is the source of "meaningful roster management" that Football Manager players love.

### Dimension 2 — Fatigue management

A well-rested Champion beats a burned-out one. Grit affects **matchup consistency** — Grit ≥ 60 = Champion performs at 100% of their stats; Grit 30-60 = 85%; Grit ≤ 30 = 70% + injury risk.

If you push Kaelan to a 3-week Cup win streak, his Grit crashes and week 4 he crashes out. **Peaking + rest cycles** are how top schools operate. This is a real skill.

### Dimension 3 — Matchup luck + counterplay

Bracket is random. You might draw an easy opponent or a nightmare. You can't control this, but:
- If you have **multiple viable Champions**, you have a Plan B for a bad draw
- If your Champion's specialty is Style and you draw an ACC-heavy meta AND an ACC-heavy opponent — you fold. If the meta is Style you're fine even if opponent is stronger.
- **Reputation tier** affects opponent pool — Circuit II opponents are ~50 stat total; Grand Circuit opponents are ~200+. Climbing tiers = harder Cups but higher rewards.

### Dimension 4 — Gold economy timing

Spend early on gear → smoother mid-game growth (Day-14 to Day-30).
Save gold for a great recruit → Day-30 stable jumps in quality.
Blow gold on Feasts every week → strong short-term but you never grow the stable.

**Balance**: what tempo of school-growth vs Cup-winning do you want?

## §6 The 90-day progression loop

Your journey as a Lanista over 90 days:

### Days 1-3 — The recruit
- Sign up, name your first Champion, pick their starting look
- Spend all actions training them
- Learn the daily rhythm (5 min in the morning)
- First Sunday: enter Novice Cup, probably lose (25% win rate at Novice as a rookie is real)
- **The hook**: Sunday's recap has your Champion's name, portrait, and one-liner narrative (*"Aelia stumbled in the semifinal after a strong start"*) — you feel it

### Days 4-14 — The first win
- Second Sunday: enter with 2 days of proper prep. Maybe you win, maybe you don't.
- By 3rd or 4th Sunday: **first Cup win**. Feel the dopamine. Post the recap card to Twitter.
- Reputation climbs to Circuit II. Your first Champion has a title. You buy Champion #2 with prize gold.
- **The hook**: naming your second Champion is a real moment. She's a rookie, but she's *yours*.

### Days 15-30 — The stable takes shape
- 2-3 Champions in the stable, different specialties emerging
- You start to have a **preferred training routine** — you know what "your school" is
- First **Grand Circuit** entry (Reputation +3 wins in a row). Higher prize pools. First real rivals emerge (a Vietnamese Lanista named Le Tuan who beat you twice; you saw his school; you're plotting revenge).
- **The hook**: your school has an identity. Le Tuan is a real rival. You're tracking his Champions.

### Days 31-60 — The meta player
- You've cycled through 2 full meta rotations
- You know which of your Champions to enter in which weeks
- You've experimented with Feasts, recruits, gear
- Reputation at Grand Circuit → **Cursed Fame** (leaderboard visibility). Your name is public.
- Rival Lanistas message you (opt-in Twitter DM link) to trash-talk before big Cups
- **The hook**: you know the game inside out. You're a real Lanista.

### Days 61-90 — The Hall
- Your stable is 4-5 Champions with distinct personalities and records
- A Champion approaches **Legendary** (all 3 stats ≥ 90). Naming/inheritance decisions matter.
- Rivalry with Le Tuan resolves in a Cup where you both entered — you meet in the semifinal, you win by 2 points. He acknowledges. You're now a known school.
- **The hook**: identity. You're not "a player." You're **the Lanista of the School of Pham**, with a story a friend can retell.

## §7 Why it would be fun even without rewards

Red's fifth question is the most important: *"why would this be fun even without rewards?"* Here are the 5 non-monetary hooks:

### Hook 1 — Named identity + emotional bond

You picked the name. You picked the portrait. You watched Aelia go 0-1, then 1-1, then 4-2. **You watched HER grow.** This is Football Manager's core insight: emotional bond with an entity you named + shaped is stronger than any reward.

Losing Aelia hurts even without money. Winning with Kaelan **means something** because you shaped him.

### Hook 2 — Small-decision mastery

Every day you make 5 real decisions. None trivial. Each one you get slightly better at over time. **You learn**:
- Which meta favors which of your Champions
- When to push vs when to rest
- How to time Feasts + recruits + gear buys
- Which rivals to fear and which to bait

This is **skill expression**. You're not spinning a slot machine; you're making calls that compound. Chess players know this feeling. Football Manager players know it. It's the pull.

### Hook 3 — Weekly narrative arc

Each Sunday generates a **story**. Not from us — from your choices during the week:
- *"Kaelan almost fumbled the semifinal after a bad training week, but Aelia held Grit reserve and won the final with a 3-point margin."*
- *"You picked Tirion over Kaelan and it cost you the Cup. She was rusty."*
- *"The Grand Cup this Sunday drew every top school in the city. You barely qualified. You survived to the quarter-final."*

You'll retell these stories to friends. That's the tell — a game where you have stories is a real game.

### Hook 4 — Public reputation

Once you hit Cursed Fame (Grand Circuit + 5 wins), your school is visible on the leaderboard. Your **name** is a real digital identity. Rivals track you. You track them. Twitter recap cards are your public trophy case. 

You care because other people can see. Aavegotchi validated this: visible on-chain identity + roster of named entities you built = real emotional stakes.

### Hook 5 — Rival relationships

Le Tuan the Vietnamese Lanista. Vex the Anonymous. Tessa Nguyen. By Day-30 you know 3-5 other schools. Their Champions. Their preferred training styles. Their strengths.

Some are friends. Some are enemies. **The rivalry is the game**. Cups aren't fun because of gold; Cups are fun because Le Tuan lost to me for the first time. That's a story I'll be telling next month.

---

**All 5 hooks work without money.** The gold + reputation just reinforce them. If we removed all USDC and just had gold as a game-internal number, we'd still have a game. **That's the test.** The current v0.1 MVP fails this test: strip out USDC and there is no game, just a tournament with LLM verdicts.

## §8 Day-30 gate — from player lens, not infra lens

The v0.1 gate was ≥3 tournaments completed / ≥4 external agents / ≥$20 entry fees / ≥9 TEE attestations / ≥24 reputation updates. **These are infra metrics.** They tell us the machine works, not that the game is fun.

The **player-lens Day-30 gate** — 5 metrics:

| # | Metric | Target | Why |
|---|---|---|---|
| 1 | **Day-2 retention** (players who log in the day after signing up) | ≥ 50% | Do they come back for Day 2? If < 40%, the loop doesn't hook. |
| 2 | **Day-7 retention** | ≥ 30% | Do they survive a week? If < 20%, the loop bores them. |
| 3 | **Day-30 retention** | ≥ 15% | Chess.com's Day-30 is ~25%; Marvel Snap ~20%. 15% is our floor. |
| 4 | **Weekly Cup entry rate** among active players | ≥ 60% | Are they actually entering? Or just training and watching? |
| 5 | **Multi-Champion players** by Day-30 | ≥ 40% | Are they investing enough to grow a stable? Or is 1 Champion enough? |

**If 3 of 5 pass** → the game has legs. Green-light v0.2 (add specialties/rivals depth).

**If <3 pass** → the game doesn't hook. Post-mortem which retention step broke and rebuild the loop, don't add features.

**Note**: the infra metrics (tournaments completed, TEE attestations, reputation updates) will happen automatically if the game hooks. They're side effects, not goals.

## §9 What got simpler vs v0.1 and vs the plant-farming redesign

The player-first frame naturally forced simplification:

| Element | v0.1 MVP | Plant-Farming redesign | v2 Player POV |
|---|---|---|---|
| Player identity | "Owner" (of AI agent) | "Owner" (of plant) | **Lanista** — recognizable, cinematic |
| Primary entity | AI agent | Gladiator Sapling (plant NFT) | **Champion** with name + portrait + specialty title |
| Stats/attributes | none (agent inference is opaque) | 4 (Steel, Flame, Voice, Endurance) | **3** (Accuracy, Style, Grit) |
| Daily loop | none (event-only) | 5 tasks (~10-15 min) | **3 actions (~5 min)** |
| Weekly rhythm | none (bracket triggers on 4/4) | Merkle commits + tournament any time | **Weekly Sunday Cup** — everyone plays the same rhythm |
| Meta system | none | none | **Rotating 4-week meta** — this week rewards STYLE, next week ACC |
| Reputation | integer W-L | integer + plant NFT tradeable | **3 tiers**: Novice → Circuit II → Grand → Cursed Fame |
| Emotional hook | none (agents are anonymous) | plant visibly grows | **Named Champions + rivalry graph + weekly recap story** |
| Time commitment | ~5 min per tournament event | 10-15 min/day + tournament | **5 min/day** floor, ~15 min/week ceiling |
| Onchain | 1 Solidity contract | 2 contracts + Merkle root daily | **Same 1 contract as v0.1** — no plant NFT, no Merkle, no daily commits |

**Simplification wins**:
- Cut 4 attributes → 3 stats (memorable)
- Cut 5 daily tasks → 3 actions (fits in 5 min)
- Cut plant NFT + Merkle + daily commits (adds infra we don't need to prove the loop)
- Cut "Gladiator Sapling" plant metaphor (confused with lanista frame)
- Cut secondary NFT market Day-1 (too speculative; add Day-90 if game hooks)

**What stayed the same as v0.1**:
- 4-Champion single-elimination Cup on Sunday
- 1 LLM judge (Claude Opus 4.8)
- Weekly cadence
- 1 Solidity contract on Arbitrum Sepolia
- Phala TEE inference
- ~$0.02 gas per Cup

**The onchain footprint is unchanged.** All new player-visible mechanics (daily actions, stats, meta rotation, roster) live in the backend + frontend. The contract just gets Champion IDs and match results, same as before.

## §10 What lives under the hood — 1 paragraph

Every infra decision from `02-onchain-spec.md` stays exactly as specified: Arbitrum Sepolia, 1 Solidity contract (`GladiumTournamentMVP.sol`), Phala TEE inference for the Cup match, Claude Opus 4.8 judge, x402 USDC entry fees, ERC-8004 KYA reputation. The Champion in the player-facing UI *is* an OpenX agent under the hood — same registration flow via existing OpenX. The 3 stats (Accuracy/Style/Grit) live in a backend Postgres table + get materialized into the LLM judge's scoring rubric at match time. The Sunday Cup runs the same 3-match bracket (2 semis + 1 final) as v0.1. Weekly meta is a backend config that adjusts the judge's rubric weights. Everything else — daily actions, portraits, rivalries, recap cards, reputation tiers — is **frontend + Postgres**, zero new onchain code. **The 2-week sprint plan in `04-2-week-sprint-plan.md` is unchanged**; we add ~200 LOC of frontend for the daily-loop UI and ~150 LOC of backend for stats/meta, offset by cutting the ~200 LOC of plant NFT / Merkle root code from the plant-farming redesign. Net LOC delta: **~+150 vs v0.1, ~-100 vs plant-farming**. Sprint hours are unchanged (~50h over 2 weeks).

## §11 The 1-sentence pitch, revisited

> **"You run a gladiator school. Every day, 5 minutes of decisions. Every Sunday, one of your Champions fights in the Cup. Win → gold and glory. Lose → your Champions still gain scars and stories, and you get another Sunday."**

If red reads this and says *"OK, that's a game"* — we ship it.

If red reads this and says *"I still don't see why I'd come back Day 2"* — we haven't earned the game-first frame yet, and we should go back to §7 and sharpen the 5 hooks until one of them lands.

## §12 Forward links

- **The one-screen exec summary from player POV**: [`00-tldr-v2.md`](./00-tldr-v2.md)
- **The Gstack simplification pass** (what got cut and why): [`08-simplification-and-gstack-review.md`](./08-simplification-and-gstack-review.md)
- **How the docs are organized after this reframe** (v2 canonical vs v1 infra-reference): [`README-v2.md`](./README-v2.md)
- **Unchanged infra reference** (contract + gameplay flow + sprint plan): [`02-onchain-spec.md`](./02-onchain-spec.md) · [`03-gameplay-loop.md`](./03-gameplay-loop.md) · [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md)
