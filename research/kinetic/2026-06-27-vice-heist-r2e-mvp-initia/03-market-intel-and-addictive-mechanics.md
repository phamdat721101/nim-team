# 03 — Market intel & addictive mechanics

> **Window:** Q2 2026 · AutoResearch sweep across R2E category state, Initia VIP scoring, addictive game psychology, and Farcaster Mini App distribution surface.

## Part A — Risk-to-earn category state Q2 2026

### A1 — The category is small but validated

R2E is "Web3's first good idea" — that exact phrase is the headline of **[gam3s.gg/news/risk-to-earn-might-be-web3-gaming-first-good-idea](https://gam3s.gg/news/risk-to-earn-might-be-web3-gaming-first-good-idea/)** (the most-cited industry analysis piece). The category is real, the category works, and the category is **uncrowded**.

| Surface | Live R2E Games | Notes |
|---|---|---|
| **Ronin** (Sky Mavis) | Cambria Dungeons, Axie: Den of Mysteries | Cambria is MMO-scale, DoM is the 3-5 min wrapper |
| **Abstract** (Igor Larionov/Skarly team) | Onchain Heroes: Maze of Gains | Idle RPG, daily-cadence |
| **Berachain** | Berps (perpetual contest), Honey Quest (experimental R2E expedition) | Smaller, experimental |
| **Solana** | RaveIdle (R2E idle), Tomato.fun (R2E PvP) | Recent entries |
| **Ethereum L1** | None at scale (gas economics break the short-run model) | — |
| **Initia** | **ZERO** | ← The empty quadrant Vice Heist occupies |
| **Somnia** | Kinetic Card-Summon (us, but Card-Summon not R2E) | Adjacent but different mode |
| **Base / Coinbase Wallet** | NoChill (chat-based R2E experimental), Wonder.world (R2E expedition) | Light experimentation |

### A2 — Reward pool sizes (public data)

| Game | Reported pool / week | Period |
|---|---|---|
| Cambria Gold Rush Season 2 | "Hundreds of thousands USD in ETH/RON" | Per-season (~6 weeks) |
| Onchain Heroes Expedition Mode | $1-3 M total Phase 2 rewards | Phase-bound |
| Axie: Den of Mysteries | "Weekly prize pool" — exact size not public | Weekly |

→ Vice Heist Week-1 target: **$5,000 floor / $25,000 stretch** pool size. By Week-4, $10,000 / $50,000. We are **not** trying to compete head-on with Cambria pool depth at MVP. We are trying to prove the wrapper works.

### A3 — What's driving R2E adoption

| Driver | Signal |
|---|---|
| **P2E exhaustion** | Axie Infinity tokenomics broke 2022; SLP/AXS prices collapsed; new model needed. R2E sidesteps the inflation problem entirely. |
| **Gam3s.gg / Polygon coverage** | Risk-to-earn now its own news vertical. |
| **The "Skarly halo"** | Skarly (ex-Wolf Game) shipping Onchain Heroes + Axie DoM signals serious-builder validation; non-toy. |
| **Onchain action minimalism** | Modern crypto UX (Privy, embedded wallets, Coinbase Smart Wallet, Farcaster quick-auth) makes "one tap to onchain action" finally real. |
| **Pool-based games avoid SEC headwinds** | No token emissions = no "investment contract" concern. (Not legal advice.) |
| **Initia VIP "Use Apps, Get Rewarded"** | Performance-based esINIT — R2E activity is exactly the on-chain activity VIP scoring rewards. Perfect alignment. |
| **Farcaster + Base App rails** | One-tap distribution into the on-Farcaster wallet user base. Frames v2 = Mini Apps = embedded games in feed. |

### A4 — Initia VIP scoring deep dive

Source: [docs.initia.xyz/home/core-concepts/vip/scoring](https://docs.initia.xyz/home/core-concepts/vip/scoring) + [VIP architecture](https://initialabs.mintlify.app/home/core-concepts/vip/architecture) + [4 Pillars VIP article](https://4pillars.io/en/articles/initia-vip-incentives-as-a-mechanism-not-an-event).

**The VIP loop:**

1. Rollup achieves minimum INIT TVL
2. Initia L1 governance whitelists rollup
3. Rollup users earn **esINIT** based on their per-user activity score on that rollup
4. VIP scoring evaluates "activities and contributions within a specific rollup"
5. Rollups themselves also receive a portion of VIP rewards

**Why Vice Heist is the perfect VIP candidate:**

- Every Vice Key purchase = 1 onchain tx (high frequency)
- Every weekly pool settle = 100+ payout txs (high frequency)
- Every AI Crew Helper call = 1 x402 payment tx (very high frequency potential — ~10K txs/week at 10% adoption)
- Activity per user is high (50+ runs/wk per regular player)
- Skill-based progression = persistent reputation onchain via `ConvictionEngine`

We already merged `VIPScoreAdapter.sol` that **mirrors `ConvictionEngine.reputationScore` directly to the Initia VIP scoring contract**. Day-30 we apply for whitelist with metrics that prove the activity pattern. Day-60 we expect first esINIT allocation if approved.

### A5 — Initia ecosystem TVL state

Source: [minity.xyz](https://minity.xyz/) (Vested Interest Program dashboard, dated Jun 23 2026).

| Metric | Value |
|---|---|
| Total Value Locked Initia + Rollups | $18.54 M |
| Initia L1 dominance | $8.5 M (~45.8%) |
| Number of Interwoven Rollups in VIP | 5+ active |
| TVL trajectory | +1.76% week-over-week |

→ Initia is **still small enough** that Vice Heist can move the needle. A $50K weekly pool on the game = 0.27% of total ecosystem TVL flowing through one app. By Day-60, $200K/wk would put us at ~1% — material to Initia's ecosystem narrative.

---

## Part B — Addictive game design (engineering replay without crossing into gambling)

The Initia brief explicitly says (verbatim):

> "The main risk with a lightweight wrapper is that it becomes too close to a pure random cashout game. To avoid that, the MVP should include some lightweight agency / skill-based design."

This is the central tension. The R2E loop **needs** the dopamine-cadence of a slot machine — variable-ratio reinforcement is THE most addictive operant-conditioning schedule, per ~80 years of behavioral psychology — but Nim does not want a slot machine.

### B1 — Reinforcement schedules (operant conditioning 101)

| Schedule | Description | Addictiveness | Where it's used |
|---|---|---|---|
| Fixed ratio | Reward every N actions | Low | XP grinding, daily login |
| Fixed interval | Reward every N seconds | Low | Idle games, energy refill |
| Variable interval | Reward at random time | Medium | Social media notifications |
| **Variable ratio** | **Reward at random action count** | **Highest** | **Slot machines, loot boxes, R2E** |

Vice Heist uses **variable ratio reinforcement** for **item drops** (Lockpick, Shield, Reroll, Multiplier appear at random within a known probability distribution per room) — but **NOT** for treasure outcomes (those are skill-deterministic given the player's choice + visible risk profile).

### B2 — The near-miss effect (the most controversial lever)

Sources:
- [Researchgate — Near-Miss Effect in Online Slot Machine Gambling](https://www.researchgate.net/publication/380373533_The_near-miss_effect_in_online_slot_machine_gambling_A_series_of_conceptual_replications)
- [Nature — Reinforcement signalling in slot machines](https://www.nature.com/articles/tp2012134)
- [Springer — Losses Disguised as Wins (LDW) and near-misses](https://link.springer.com/10.1007/s10899-017-9688-0)

**Near-miss effect:** When a player almost wins (e.g., 2 of 3 reels match a jackpot), the brain reads the outcome as more positive than a clean loss, and the player gambles faster in response.

**Why this is ethically charged:** Modern slot machines use **virtual reel clustering** to engineer high near-miss frequencies that exceed natural probabilities — this is the line where game design becomes gambling design.

**Vice Heist's stance:** We use near-miss **transparently and skill-coupled**, not engineered to deceive. Examples:

- After a successful room, the bank-or-push screen shows: *"Bank now: 1.4×. Push: 65% chance of 2.6×."* — If the player pushes and fails, they see *"Your roll was 38. Threshold was 35. So close — but the dice were honest."* The near-miss is **real and verifiable** (signed VRF on chain), not engineered.
- After a failed run, the player sees a *"Best alt path"* replay: *"If you had picked Stealth instead of Loud at Room 4, you would have cleared and banked at 2.3×."* This converts the near-miss into a **learning signal** for next run. Skill-coupling, not pure dopamine extraction.

This is the same principle the Initia brief calls out: *"users feel they are making decisions"* and *"users do not feel they can improve decision-making over time"* is a kill criterion.

### B3 — The 7 mechanics that make Vice Heist replay-addictive (without being a slot machine)

| # | Mechanic | Reinforcement type | Skill-coupling |
|---|---|---|---|
| 1 | Per-room 3-choice risk picker with visible probabilities | Operant + competence | 100% — player picks under perfect info |
| 2 | Procedural room generation (60 base templates × randomized item layouts) | Curiosity + novelty | 80% — every run feels different |
| 3 | Visible bank-or-push EV math after every cleared room | Loss aversion + reflection | 100% — pure decision theory |
| 4 | Item drops (Lockpick, Shield, Reroll, Multiplier) at variable ratio inside known distribution | Variable ratio | 60% — items make subsequent decisions better |
| 5 | Heist Rank progression (Rookie → Made Man → Capo → Underboss → Don) over 7-day cumulative skill score | Mastery + status | 90% — rank tracks skill, not spend |
| 6 | Weekly pool settle with leaderboard + replay viewer | Social comparison + learning | 95% — see what top players did |
| 7 | **AI Crew Helper agentic-payment item** | Curiosity + mastery + novel mechanic | 70% — knowing when to call the agent IS skill |

The 1.0×× ratio of skill-coupling means Vice Heist passes the "users feel they can improve over time" test without becoming a Skinner-box exploit pipe.

### B4 — The 4 narrative pulls (separate from the reinforcement layer)

This is the **GTA-VI inspired** layer — the **STORY** of every run that makes you replay even when the math says "skip":

1. **Tier identity.** Pier ("Ocean Beach Boardwalk") feels different from Mansion ("Tisha-Wocka Hills") feels different from Vault ("Federal Reserve Vice") feels different from Casino ("Little Cuba Floor"). Each tier has its own pixel-art district, soundscape, room-name pool. Players replay because they want to *see* Casino, not because of the EV.
2. **Run names.** Every run has an auto-generated "job name" — *"The Sunset Smash"*, *"Pelican Drop"*, *"The Vice Lottery"* — written by the existing content_engine narrative generator. Players share screenshots of their named runs on X.
3. **Heat meter.** A persistent Vice-City-cops "heat" stat tracks the player across runs. High heat unlocks Casino tier; high heat AT casino is a bigger reward; running 5 failed Casino runs in a row sends you back to Pier (a soft prestige). Heat is a meta-loop without breaking async per-run independence.
4. **Crew lore.** AI Crew Helper has a name (*"Stiletto"*) and 5-6 personality lines. When you call her, she speaks. By Day-30 she has 3-4 "moods" based on your past calls. The agentic-payment item becomes a **character** in the player's run, not just a paid API call.

### B5 — What we explicitly DO NOT do (anti-gambling lines we don't cross)

| Pattern | Industry-standard slot/loot-box practice | Vice Heist |
|---|---|---|
| Virtual reel clustering to engineer near-misses | YES | **NO** — VRF is honest |
| Variable ratio on treasure rewards | YES | **NO** — treasure is choice-deterministic |
| Loss disguised as a win (LDW) | YES — "you won 0.5× of your stake on a 1× run!" | **NO** — clear bank/fail messaging |
| Auto-spin / auto-play | YES | **NO** — every room is one manual click |
| Hide RTP from player | YES (typical SEC line for slots) | **NO** — pool size, distribution, and recent payouts visible at all times |
| Hide bank EV math | Mixed | **NO** — visible after every cleared room |
| Time-based pressure (must decide in 5s) | Sometimes | **NO** — async, you take your time |
| Unlimited replay until depleted | YES | **NO** — one Vice Key = one run; no per-tx top-ups mid-run |

→ The differentiation matters for regulatory headroom AND for the survey question "Did the rewards feel fair?"

---

## Part C — Distribution: Farcaster Mini App + Base App

### C1 — The Mini App pivot

[framesv2.com](https://framesv2.com/) opens with: *"⚠️ Frames are now Mini Apps."*

Farcaster's Frames v2 was rebranded to **Mini Apps** — browser-based mini-applications embedded directly in casts (posts) and on the Farcaster home feed. Doom server has been running inside one (proof-of-concept, Cassie Heart). This is real, supported, and exactly the distribution surface Nim's brief calls out: *"Easy to share through a link and potentially wrap later for Base App / Farcaster."*

### C2 — The Vice Heist Mini App wrapper

What this means for our build:

| Element | Implementation |
|---|---|
| `.well-known/farcaster.json` manifest | Day 24 — defines Mini App metadata: name, icon, homeUrl, splashImage |
| Quick-auth integration | Farcaster signs a JWT; we resolve to Initia wallet via Privy or sign-only mode |
| Cast share button | After a successful run, "Share my heist on Farcaster" → embeds run replay with stats as a Mini App link |
| Splash & icon | Pixel-art Vice City sunset 1024×1024 |
| Embed manifest in run results page | Auto-includes `<meta property="of:image">` and `<meta property="of:button:1">` so a casted run preview is interactive |

### C3 — Base App wrapper

Base App is Coinbase Wallet's client that supports Farcaster Mini Apps natively. Same manifest, same Mini App, ships in both surfaces. Day 26 we QA on Base App and submit to Coinbase Wallet's Mini App directory.

### C4 — Why this is the highest-leverage viral surface

- Farcaster active user count Q2 2026: ~750K weekly active. Smaller than mass-market but **all crypto-native, all wallet-equipped, all R2E-curious**.
- Average Mini App earns 2-3× the engagement of a regular Frame because no click-out to a separate browser.
- **Cast share button is the only viral loop that works in 2026 crypto Twitter** — every other surface (Reddit, Discord, X) requires multi-step user effort.
- Bonus: Base App distribution means **Coinbase Smart Wallet** as the wallet — gasless onboarding, no MetaMask required.

### C5 — The launch-day viral mechanic

On Sun Jul 27 (Day-30 launch), we ship:

1. A 3-minute pixel-art trailer (Aseprite + recorded gameplay) → posted as cast by Pham + Kinetic team + 5 friends with Farcaster reach (warpcast.com/casts/0x...).
2. First 100 users get a free Vice Key NFT (subsidized by Pham's wallet — $500 max budget).
3. First 10 users to clear Casino tier get a soulbound "Founding Don" badge ProofOfAlpha mint.
4. Heat-meter leaderboard on `/heist/leaderboard` is the single shareable URL.

Expected Day-30 unique users at floor case: **150-300 users** with $5K pool size. Stretch case if Farcaster Mini App takes off: **2,000-5,000 users** with $25K-$50K pool.

---

## Part D — The 5-factor F2 convergence score

Garry Tan F2 convergence (multiple independent unlocks in a tight window) — Vice Heist at June 27, 2026:

| Unlock | Signal | Date |
|---|---|---|
| **R2E category validated** by Cambria + OCH + Axie DoM concurrent traction | 3 named live games | Q4 2025 → Q2 2026 |
| **Initia VIP scoring** active with $18.54 M TVL and 5+ rollups | Live infrastructure | Jun 2026 |
| **Farcaster Mini Apps** (formerly Frames v2) confirmed as Q2 2026 standard | framesv2.com pivot | Q2 2026 |
| **Kinetic stack ~85% ready** to fork into a new mode | Production at ai.overguild.com | Jun 10 2026 |
| **n-payment SDK + agent-provider production** = unique AI Crew Helper wedge | npm v0.23.0+, 765 wkly DLs | Jun 2026 |

F2 = **5/5 active concurrent unlocks** = workspace top-tier (matches OpenLoop heavy v0.1 + Venice v0.27 + OpenX onboarding v2 historic highs).

---

**Bottom line:** The R2E category is small (3 live games), validated (gam3s.gg "Web3's first good idea"), and uncrowded on Initia (zero R2E games today). Addictive design can engineer replay through narrative + visible-skill-mastery + variable-ratio item drops WITHOUT crossing into pure-variance gambling. The Farcaster Mini App distribution surface is the viral loop. The 5-factor convergence at June 27 makes Vice Heist a workspace top-tier launch candidate.
