# 02 — Initia brief & risk-to-earn deep dive

## Part A — Verbatim parse of the Nim brief

Source: [`/Users/phamdat/Downloads/Teams and Agents Collaboration.md`](../../../../../Downloads/Teams%20and%20Agents%20Collaboration.md) (Notion export, dated 2026-06-27, "Nim: Risk-to-Earn Game MVP Direction").

### The TL;DR (Nim's wording)

> "We are looking to explore a simple risk-to-earn wrapper that can be shipped quickly. The exact game format is open. The goal is to test whether risk-to-earn can work in a lightweight format, given the current traction of games like Cambria Dungeons, Onchain Heroes: Maze of Gains, and Axie: Den of Mysteries, before committing more resources to a deeper game."

### Rationale (Nim's wording)

> "If users repeat, compare outcomes, and care about the results, then we have signal to build further."

### The reference pattern (verbatim 6 bullets)

1. Players spend through keys, energy, entries, credits, deposits, or another paid action
2. That spend funds reward pools
3. Most value flows back to players
4. The project takes a small rake
5. Gameplay determines who earns more of the pool
6. **Rewards are funded by player activity, not token emissions**

### Wrapper direction (Nim says it's open)

> "The wrapper is intentionally open. It could be maze, dungeon, racing, expedition, extraction, score attack, or another async format."

Sample wrapper Nim sketched (we adapt this, do not copy):

> "One sample wrapper is a maze / door-run game: Player enters a run. Each room has 2 to 3 choices. Each choice has a different risk/reward profile. Outcomes can include treasure, multiplier, item, trap, jackpot chance, or run loss. After each successful room, the player can bank or continue. Continuing deeper increases upside, but also increases risk. Runs are short, async, and repeatable."

### Two modes (mandatory)

1. **Free demo** — no real rewards; demo points / fake treasure / demo leaderboard
2. **Onchain risk mode** — wallet connect; one simple onchain action; each run linked to wallet + run ID + result + reward eligibility

### Anti-gambling design (verbatim 5 levers)

The brief is explicit about avoiding "pure random cashout game":

- visible risk profiles across choices
- items or effects like reveal, shield, reroll, or multiplier boost
- treasure / score instead of direct cash payout every room
- rare instant reward or jackpot events
- enough variation that users feel they are making decisions

> "The goal is for users to feel like they are optimizing, not just guessing."

### What Nim is testing (the 7 questions)

1. Do users understand the loop quickly?
2. Do users repeat attempts?
3. Do choices create real tension, or feel random?
4. Do users feel they can improve over time?
5. Does the reward / RTP model feel clear?
6. Does the onchain action feel natural?
7. Is the wrapper strong enough to scale, or does it need deeper game depth?

### MVP scope (verbatim 12 must-haves)

- Browser-based
- Async gameplay
- Free demo mode
- Onchain risk mode
- Short repeatable attempts
- Simple UI
- Clear risk/reward decision
- Simple scoring / treasure system
- Basic reward pool model
- **One simple onchain action tied to the core loop**
- **Backend tracking from day one**
- Easy to share through a link and potentially wrap later for Base App / Farcaster

### Kill criteria (verbatim 10 fail modes — addressed in [`00-tldr.md`](./00-tldr.md))

### What Nim wants from us (Nim's verbatim 11-item ask list)

1. wrapper / format
2. core loop
3. risk decision
4. free demo flow
5. onchain mode flow
6. onchain action (deposit, paid run, key/credit, entry, claim, or other)
7. scoring / treasure system
8. reward model
9. RTP assumptions
10. backend tracking
11. **Week 2 playable target**
12. support needed from us (Nim/Initia)

→ Every item in this 11-bullet list is answered in [`04-locked-design-vice-heist.md`](./04-locked-design-vice-heist.md) and [`06-30-day-build-plan.md`](./06-30-day-build-plan.md).

---

## Part B — Reference game teardown (Cambria · Onchain Heroes · Axie DoM)

### B1 — Cambria Dungeons (Ronin chain)

| Dimension | Detail |
|---|---|
| Studio | Cambria team (independent, Ronin ecosystem) |
| Genre | Risk-to-earn MMORPG (medieval fantasy) |
| Entry economics | **$35 USD Royal Charter NFT** — minted at 0.02 ETH or ~53 RON — directly contributed to prize pool |
| Free mode | 30,000 Energy starter; depletes over time |
| Core risk loop | **Demonic Power per-floor descent roll** — every floor down sharply increases failure chance AND payout |
| Run length | Variable (it's an MMO; runs nested inside ongoing world state) |
| Reward pool | "Gold Rush Season 2" — seasonal pool funded by Charter mints and in-game spend |
| Recent additions | Strongboxes (big risk events), Regional servers (latency/scale), Demonic Power patch |
| Onchain action(s) | Charter mint + occasional purchases (boxes, items) |
| Anti-gambling levers | Skill systems (combat, gathering), PvP/PvE, exploration variety |
| Notable IP/character | Generic medieval — no AAA-game aesthetic anchor |
| Source: | [gam3s.gg](https://gam3s.gg/news/new-tend-in-web3-risk-to-earn-gaming/), [olagg.io](https://olagg.io/novedades/ganar-o-pagar-asi-se-juega-en-cambria), [playtoearn.com](https://playtoearn.com/news/cambria-patch-adds-demonic-power-system-regional-servers-and-strongboxes) |

**What Vice Heist borrows from Cambria:** the **per-floor escalation** model (each Heist tier = a "floor"; pushing deeper = higher payout × higher risk) and the **entry NFT funding pool** pattern. The $35 Charter price band is also a useful anchor — Vice Heist Pier-tier keys at $5 USD-equivalent iUSD undercut for onboarding; Casino-tier keys at $50 USD-equivalent target the Charter-segment whale.

**What Vice Heist does differently:** Cambria is an MMO with persistent state — too heavy for a 1-month MVP. Vice Heist is **stateless per-run** (5-8 rooms, 3-5 minutes, async).

### B2 — Onchain Heroes: Maze of Gains (Abstract chain)

| Dimension | Detail |
|---|---|
| Studio | Skarly (ex-lead developer Wolf Game) + team; powered by Proof of Play |
| Genre | Idle RPG with risk-to-earn integration on Abstract L2 |
| Entry economics | **Genesis Hero NFT** required for full earnings; free play possible |
| Free mode | Yes, but earnings gated behind Genesis Hero |
| Core risk loop | **Risk Protocol** — players choose between high-risk-high-reward expeditions and safe-low-yield idle activities |
| Session length | **10-15 minutes/day** (idle-game cadence) |
| Reward pool | $HERO token earnings (idle accrual + missions) — note this is closer to P2E than pure R2E |
| Recent additions | Expedition Mode Phase 2 (Nov 2025) with "real rewards" |
| Onchain action(s) | Mint Genesis Hero, send heroes on missions, claim |
| Anti-gambling levers | Idle gameplay = low per-decision intensity; Risk Protocol gives player explicit risk lever |
| Notable IP/character | Generic chibi RPG heroes |
| Source: | [onchainheroes.xyz](https://onchainheroes.xyz/), [docs.onchainheroes.xyz](https://docs.onchainheroes.xyz/), [gam3s.gg](https://gam3s.gg/onchain-heroes/guides/onchain-heroes-guide-how-to-earn-hero/), [playtoearn.com](https://playtoearn.com/news/onchain-heroes-expedition-mode-phase-2-goes-live-with-real-rewards-today) |

**What Vice Heist borrows from Onchain Heroes:** the **explicit Risk Protocol pattern** (player picks risk level upfront for the run). This is exactly the visible-risk-profile lever Nim's brief calls out. Also: the **short daily session cadence** (10-15 min) maps perfectly to a 3-5 min Vice Heist run × 2-3 runs per session.

**What Vice Heist does differently:** Onchain Heroes is **idle**, low intensity, slow-cooked. Vice Heist is **active**, high-intensity-per-minute, fast-resolve. Two different addiction profiles — both have audiences.

### B3 — Axie: Den of Mysteries (Ronin, Sky Mavis IP)

| Dimension | Detail |
|---|---|
| Studio | **Developed by Onchain Heroes** (same team as B2) for Sky Mavis |
| Genre | Skill-based dungeon crawler R2E |
| Platform | Desktop **and** mobile |
| Entry economics | **Buy Keys** — keys gate Den raids |
| Free mode | Limited free trial keys for new players |
| Core risk loop | **3-5 minute runs in the Den**; each run is a descent with "Risk vs Reward" decisions; extract loot or push deeper for exponential rewards |
| Run length | **3-5 minutes** (this is THE format anchor we steal) |
| Reward pool | Weekly prize pool — players "earn portion of the weekly prize pool" |
| Onchain action(s) | Key purchase, run start, claim |
| Anti-gambling levers | Skill-based dungeon crawler — combat decisions matter; "100th hour or 10,000th hour still feels meaningful" |
| Notable IP/character | Axie creatures — established IP anchor |
| Source: | [roninchain.com](https://www.roninchain.com/games/axie-infinity-den-of-mysteries), [axieinfinity.com blog](https://blog.axieinfinity.com/p/lunacian-lounge-recap-combat-dungeons), [Substack](https://substack.com/redirect/b29c7600-b2c7-4cee-837a-e526751473f4) |

**What Vice Heist borrows from Axie DoM:** **EVERYTHING about the format.** 3-5 min run length, key purchase as onchain action, weekly prize pool, extract-vs-push decision, mobile + desktop. This is the closest analogue to what we ship. Axie DoM is also the **most recently launched** of the three (Q4 2025) — the freshest validation that the wrapper works.

**What Vice Heist does differently:**

1. **AAA-game aesthetic anchor** (GTA-VI Vice City) instead of Axie creatures.
2. **AI Crew Helper agentic-payment wedge** — Axie DoM has no agentic-payment item. We are the only R2E game where the player can hire an AI agent inside the run.
3. **Initia chain, not Ronin** — different ecosystem, different VIP-style rewards, different distribution surface.

---

## Part C — The 7-row "common DNA" of working R2E

From the 3 teardowns above:

| # | Pattern | Cambria | OCH | Axie DoM | Vice Heist (ship) |
|---|---|---|---|---|---|
| 1 | Short async runs (≤15 min) | ✓ (variable) | ✓ idle | ✓ 3-5 min | ✓ 3-5 min |
| 2 | Player-funded pool, no emissions | ✓ Charters | partial (token mix) | ✓ Keys | ✓ Vice Keys |
| 3 | Bank-vs-push decision per stage | ✓ | partial | ✓ | ✓ per-room |
| 4 | Visible risk profile per choice | partial | ✓ Risk Protocol | ✓ | ✓ explicit 3-bar |
| 5 | Free demo onboarding | ✓ 30K Energy | ✓ free play | ✓ trial keys | ✓ Pier tier free |
| 6 | Weekly / seasonal pool resolution | ✓ seasons | weekly idle | ✓ weekly | ✓ weekly Sun |
| 7 | Entry NFT distinct from gameplay state | ✓ Charter | ✓ Genesis Hero | ✓ Key | ✓ Vice Key |

**The 8th row Vice Heist adds (nobody else has):**

| 8 | Agentic-payment in-run item (AI Crew Helper) | ❌ | ❌ | ❌ | **✓ x402 USDC $0.05/call** |

---

## Part D — The 5 things Nim does NOT want us to do

Cross-referencing the kill criteria + the MVP scope ban list:

1. ❌ **No token emissions.** Rewards must be player-funded.
2. ❌ **No marketplace, gacha, complex staking, deep progression.** MVP only.
3. ❌ **No multiplayer / PvP for MVP.** Async only.
4. ❌ **No pure-cashout casino UX.** Skill agency mandatory.
5. ❌ **Nothing exploitable.** Result system must be tamper-resistant.

All five constraints are honored in [`04-locked-design-vice-heist.md`](./04-locked-design-vice-heist.md).

---

## Part E — The clock

| Date | Event |
|---|---|
| **Sat Jun 27** | Brief received. This proposal written same-day. |
| **Sun Jun 28** | Send proposal to Nim/Initia team (AM PT). |
| **Mon Jun 29** | Expect green-light or scope feedback from Nim. |
| **Tue Jun 30** | Sprint kickoff (Week 1 — contracts). |
| **Sat Jul 11** | **Week-2 playable target hit.** Demo URL shareable. Hits brief verbatim. |
| **Sat Jul 18** | Week-3 complete — backend full, AI Crew Helper live. |
| **Sat Jul 25** | Week-4 polish — Farcaster + Base App wrappers ready. |
| **Sun Jul 27** | **Day-30 MVP launch.** Public Vice Heist live at `vice-heist.initia.xyz` (or fallback domain). |
| **Sun Aug 3** | First weekly prize pool settled. First esINIT VIP reward eligibility window applied for. |
| **Mon Aug 25** | Day-60 metrics review with Nim. Decision: scale up, iterate, or kill per Nim's framework. |

This clock is **non-negotiable** to hit Nim's "Week-2 playable" requirement. The 28-day sprint with mandatory rest Sundays sits inside the 30-day envelope with a 2-day buffer.

---

**Summary of this file:** Nim wants a tight, lightweight R2E wrapper they can ship in 1 month, test against 7 questions, and decide whether the broader R2E category needs deeper content to scale. The 3 reference games converge on a 7-row DNA pattern that Vice Heist matches verbatim and extends with a single new wedge (agentic-payment AI Crew Helper) that the existing Kinetic stack uniquely positions us to ship in 30 days.
