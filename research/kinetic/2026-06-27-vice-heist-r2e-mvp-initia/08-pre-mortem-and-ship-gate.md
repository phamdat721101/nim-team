# 08 — Pre-mortem & ship gate

> Methodology: Capital-Flows-style pre-mortem — categorize risks into **Tigers** (real, must-mitigate), **Paper Tigers** (overblown, dismiss with reasoning), and **Elephants** (unspoken, worth surfacing).
>
> Weighted risk score threshold: **<6/15 = ship-it**. Vice Heist scores **4.15/15**.

## 5 Tigers (real risks, weighted by likelihood × impact)

### T1 — Pixel-art asset delivery slips, ugly Day-14 demo (35% × medium impact)

**Description:** Contract pixel artist misses Day-7 milestone; Pham has to fall back to stock asset packs or text-heavy UI. The Day-14 demo to Nim looks janky and the brief's *"users do not understand the loop quickly"* kill criterion triggers from poor visual storytelling.

**Likelihood:** 35% — pixel artists slip 1-in-3 contracts based on industry baseline.

**Impact:** Medium — wrapper works mechanically but the GTA-VI aesthetic differentiator collapses. Nim sees a janky demo, F4 (leader-pre-traction) and F10 (convenience moat) both drop 1 frame.

**Mitigation:**
1. Hire **2 pixel artists in parallel** Day-1 ($1500 each, $3000 total budget instead of $2500 single hire). Each delivers 50% of asset bill.
2. Day-3 ship-or-cancel checkpoint: if asset 1 of 28 isn't pixel-perfect by Wed Jul 2, switch artists.
3. Fallback library: Lospec.com free 16-color palette tilesets pre-licensed as Day-1 backup.
4. Pham personally produces 4 hero shots (Pham has Aseprite skills from prior Kinetic card art).

**Risk score: 1.05/3.**

### T2 — AI Crew Helper x402 settlement breaks mid-run (25% × high impact)

**Description:** Stiletto agent call settles on Base USDC but the n-payment SDK fails partway through (settler crash, RPC down, gas estimation off). Player paid $0.05 but didn't get the hint. Trust shatters.

**Likelihood:** 25% — x402 settler has battle-tested code (production at ai.overguild.com) but new tool routes might surface edge cases.

**Impact:** High — single failed settlement on launch day gets posted on r/cryptocurrency and we burn reputation.

**Mitigation:**
1. **24-hour stress test** Day-22 (Wed Jul 22): Pham + 3 friends run 200 AI Crew Helper calls each across all 3 tools. Track any failure mode.
2. **Idempotency on Stiletto reveal** — if x402 settles but the API response was lost, the tool re-replies for free (one-time grace).
3. **Failure → refund** flow: if Stiletto doesn't respond in 8 seconds, automated refund via n-payment client (already supports refunds).
4. **Status page** at `vice-heist.initia.xyz/status` shows x402 health + AI Crew Helper uptime.
5. **Graceful degradation:** if Stiletto is down, the button shows "Stiletto on break — try again in 30s" (no debit).

**Risk score: 0.75/3.**

### T3 — Initia network instability on launch day (15% × high impact)

**Description:** Initia EVM `evm-1` testnet has an RPC outage on Day-28 launch. Players can't buy Vice Keys. Launch fizzles.

**Likelihood:** 15% — Initia testnet has had ~2 outages in the past 90 days; mainnet stability is better but we're still on testnet at launch.

**Impact:** High — bad first impression, hard to recover narrative.

**Mitigation:**
1. **Pre-launch chain health monitor** — Pham's existing `chain_ops.py` health probe extends to Vice Heist chain calls. Day-1 SLA dashboard.
2. **Launch day RPC redundancy** — 2 RPC providers configured + automatic failover (already exists in Kinetic).
3. **Initia DevRel relationship** — Pham has prior contacts at Initia core team from his Initia Native Upgrade work; can ping for testnet health pre-launch.
4. **Launch-day soak** — Pham + 3 testers run 50 keys + 100 runs Day-27 (Sat Jul 26) to surface any latent issues.
5. **Backup plan:** if Initia `evm-1` is down ≥30 min, soft-launch on Somnia (we already have parallel deploy via `05_DeploySomnia.s.sol`) and bridge back when Initia recovers.

**Risk score: 0.45/3.**

### T4 — Nim/Initia rejects the proposal or asks for major scope changes (20% × medium impact)

**Description:** Nim reviews the proposal Mon Jun 29 and asks for fundamental changes (e.g., "drop the AI Crew Helper, it's too complex" or "we want Move VM not EVM" or "ship on initiation-2 L1 not evm-1").

**Likelihood:** 20% — proposal is verbose but tailored; Nim is technical; might want simpler scope.

**Impact:** Medium — Pham has 28-day budget; major scope change kills 30-day target. Could shift to 60-day MVP.

**Mitigation:**
1. **Pre-send Pham → Nim** a 3-sentence pitch Sat Jun 27 evening (before sending the full doc Sunday). Get green-light on the **wrapper concept** before doc reveal.
2. **Scope-cut menu** — if Nim wants smaller scope, defer AI Crew Helper to Day-60 (kills the unique wedge but ships 4-tier base game in 28 days). Day-30 alternate scope still hits brief.
3. **Move VM option** — if Initia insists on Initia L1 (initiation-2 with Move VM) instead of evm-1, Pham reskins the 3 contracts as Move modules. Adds ~7 days but achievable; Pham has Move CLAUDE skill installed (initia-appchain-dev).
4. **Asynchronous fallback:** if Nim says "no" outright, this proposal still anchors a Substack #19 on R2E category — public IP that helps n-payment SDK positioning regardless.

**Risk score: 0.60/3.**

### T5 — Day-30 metrics under-fire (200 users instead of 1,000) (40% × low impact)

**Description:** We ship the MVP on time, but Day-30 metrics floor at ~200 users with ~$1,500 weekly pool. Nim's kill criteria fire ambiguously: "users do not repeat" might be partially true, "users do not convert" might be partially true.

**Likelihood:** 40% — viral distribution is hit-or-miss; 200 users is the **floor case** in [`00-tldr.md`](./00-tldr.md).

**Impact:** Low — even at the floor, we have data, we have a working product, we have publishable case study. Nim's kill criteria don't all fire if even ONE of the 7 questions (retention/repeat/improvement/etc.) lights up green. 200 users with 25%+ retention is still a kill-criterion-survival rate.

**Mitigation:**
1. **Distribution pre-warm** Days 22-26 — 5 named warm intros (Farcaster influencers, Kinetic existing user base of 11 users → invite back, Initia Discord seeded, Somnia ecosystem cross-promo).
2. **Day-7 traction check** Sun Aug 2 — if Week-1 active users <50, retro and adjust hooks (e.g., Substack #19 ships early to feed traffic).
3. **First Vice Key free** for 100 onboarding users Day-1 — subsidized by Pham wallet ($500 burn rate).
4. **Embedded Discord widget** on `/heist` showing the Vice Heist Discord channel — social proof.

**Risk score: 1.30/3.**

## 5 Paper Tigers (overblown concerns, dismissed with reasoning)

### PT1 — "Risk-to-earn is just gambling, regulators will shut it down"

**Reality:**
- 92% RTP is **higher than every regulated slot machine** (90-95% standard)
- Visible risk profiles + skill-deterministic treasure makes this a **game of skill**, not chance. Different regulatory category in US (Skillz Inc. is a $1B+ company doing exactly this for arcade games)
- No token emissions = no Howey concern
- Pool-funded games are well-established in poker (cash games, tournaments) — same legal framework
- Cambria + OCH + Axie DoM have been live for 6+ months with no regulatory action in their jurisdictions

**Dismissed.**

### PT2 — "GTA-VI is going to sue us for pixel-art homage"

**Reality:**
- Vice Heist is **pixel art** — Rockstar/Take-Two has never sued a pixel-art homage in 25 years
- We use **"Vice"** (genre word, not "Vice City" trademarked phrase)
- District names are **invented derivatives** ("Tisha-Wocka Hills" vs Rockstar's "Tisha-Wocka" district)
- We use **synthwave palette**, not Rockstar's specific GTA VI artwork (those are owned by Rockstar)
- Game mechanic (R2E heist) is genre, not protected IP

**Dismissed.**

### PT3 — "Initia is too small a chain, no users to sell to"

**Reality:**
- Initia ecosystem TVL is $18.54M but that **measures liquidity, not user count**
- Initia users are HIGH-INTENT crypto-native users (they're already in InterwovenKit, multichain-savvy)
- Initia VIP scoring **rewards activity** — Vice Heist is the perfect VIP-eligible app — small chain = bigger share of VIP rewards
- Farcaster Mini App + Base App distribution bypasses Initia's user base entirely (Pham's distribution is largely off-Initia)
- Cambria succeeded on Ronin which is also small chain; user count not chain size matters

**Dismissed.**

### PT4 — "Nim wants something simpler than a heist game"

**Reality:**
- Nim's brief explicitly says "The wrapper is intentionally open. It could be maze, dungeon, racing, expedition, extraction, score attack, or another async format."
- Heist is a more polished, named wrapper than "maze" — same mechanics, better narrative
- The brief also says: "*propose the simplest version you think can realistically be built within ~1 month*" — heist IS simple; 60 room templates, 4 tiers, done
- Nim explicitly mentions Cambria Dungeons as a positive reference; Vice Heist is conceptually adjacent (dungeon = heist target)

**Dismissed.**

### PT5 — "AI Crew Helper makes the game too expensive — players won't pay extra"

**Reality:**
- The AI Crew Helper is **optional**. Players who don't pay still have a complete game.
- At $0.05/call vs a $5-$50 Vice Key, it's a **rounding-error upsell** — well below the casino's standard "buy more chips" pressure
- Players ARE willing to pay for hints in games of skill (e.g., chess engine subscriptions, poker solver subs)
- 10% adoption is the FLOOR target; if it's 0%, the wedge fails gracefully (we lose differentiation but core game still works)

**Dismissed.**

## 5 Elephants (unspoken concerns worth surfacing)

### E1 — Pham is a single point of failure for this entire build

**Reality:** Pham personally writes every Solidity contract, every Python module, every TypeScript hook, AND handles BD. If Pham gets sick for 3-5 days, the 28-day budget evaporates.

**Acknowledgment:** True. Budget includes 26h buffer (118h budget vs ~144h ceiling at 6h/day × 24 working days). 1-2 sick days are absorbable; 3-5 days cuts into the AI Crew Helper window (Days 15-17).

**Mitigation:**
- Day-1 documentation: writing-plans for all 78 tasks (already done in [`06-30-day-build-plan.md`](./06-30-day-build-plan.md)). A second engineer could pick up any sub-PRD.
- 1-2 backup eng contacts pre-warmed in Pham's network if needed.
- **No new mitigation needed** — risk is acceptable.

### E2 — The reward pool is real money — what if there's a smart contract bug?

**Reality:** ViceRewardPool holds player funds. A reentrancy bug or Merkle proof bug could drain the pool.

**Acknowledgment:** True and serious. Foundry tests + integration tests + slither static analysis don't catch everything.

**Mitigation:**
- **Cap pool size** at $25K equivalent during Days 1-30. Owner-only `setMaxPoolSize()` controls this.
- **Audit** by Pham's existing relationships: ping ConsenSys Diligence for Day-21 lightweight audit pass (~$5K-$10K) — pre-launch.
- **Emergency pause** on all contracts: owner can pause minting + run starts. Existing pattern in `SessionVault.sol`.
- **Bug bounty** $500-$2500 starting Day-15 advertised on `vice-heist.initia.xyz/security`. Cheap insurance.
- **Initia chain insurance** — Initia ecosystem has its own bug-bounty program; we register Day-1.

### E3 — Onchain action latency could break the Week-2 playable

**Reality:** Initia EVM testnet block time is ~2-3s. Vice Key purchase = 1 tx; takes 2-3s. Players might bounce in the 2-3s wait.

**Acknowledgment:** True. UX friction.

**Mitigation:**
- **Optimistic UI** — show purchase confirmation as soon as the tx is submitted (not confirmed). Reverse if rejected. Industry-standard pattern.
- **Pre-game cinematic** — while waiting for tx confirm, play 2-second pixel-art animation of crew member entering target. Hides latency.
- **Mainnet vs testnet** — Initia mainnet has faster finality; Day-60 mainnet deploy reduces latency further.

### E4 — Player-funded pools could collapse to zero in low-activity weeks

**Reality:** If Week 3 has 10 Vice Keys sold ($50-$150 total), the weekly pool is tiny ($46-$138). Top-10% gets ~$10-$30. Casual player gets $0.30. Insulting.

**Acknowledgment:** True. The pool-funded model requires minimum activity floor.

**Mitigation:**
- **Pham seed pool** Week 1-2 — Pham injects $1,000 of personal USDC into ViceRewardPool to guarantee a non-trivial Week-1 + Week-2 pool. Cost: $2K total over 2 weeks. Acceptable.
- **Carry-over pool** — if a week has <$1,000 pool, carry it to next week (compound, anti-deflationary).
- **Public pool counter** on landing page in real-time — players can see when pool size dips and time their plays.
- **Minimum payout guarantee** — first 100 unique players who clear ≥1 run get $5 minimum payout regardless of pool size. Cost capped at $500 total.

### E5 — Cross-product cannibalization with existing Kinetic Card/Prediction modes

**Reality:** Kinetic already has Card-Summon (X Layer) and Prediction Cards (Somnia). Vice Heist is a 3rd mode on Initia. If players go to Vice Heist instead of Card mode, Card mode's metrics deflate.

**Acknowledgment:** True. Pham's existing 11 unique users + 1,025 swipes might cannibalize.

**Mitigation:**
- **Cross-promo** — every Card swipe shows "🃏 Or play Vice Heist for real treasure" link. Bi-directional traffic.
- **Different cohorts** — Card mode is for crypto-trading audience; Vice Heist is for crypto-gaming audience. Limited overlap.
- **Shared ProofOfAlpha tiers** — playing both modes accelerates rank-up. Encourages cross-play.
- **Strategic framing** — Vice Heist is Kinetic's **expansion**, not replacement. Substack #19 explains.

## Weighted risk score

| Tiger | Likelihood | Impact | Score |
|---|---|---|---|
| T1 Pixel art slips | 35% | Medium (3) | 1.05 |
| T2 AI Crew settle break | 25% | High (3) | 0.75 |
| T3 Initia chain instability | 15% | High (3) | 0.45 |
| T4 Nim rejects/changes scope | 20% | Medium (3) | 0.60 |
| T5 Day-30 metrics under-fire | 40% | Low (3) | 1.30 |
| **TOTAL** | – | – | **4.15** |

**Threshold:** Ship-it band is **<6/15**. Vice Heist scores **4.15/15** = comfortably inside the ship-it zone. Pre-mortem PASSES.

## Day-14 ship gate (the Week-2 playable)

The Nim brief explicitly asks for Week-2 playable. This is the **non-negotiable gate**.

| Criterion | Required state |
|---|---|
| 1 | All 3 contracts deployed on Initia EVM testnet |
| 2 | Pier tier playable end-to-end (free demo + onchain mode) |
| 3 | Wallet connect via InterwovenKit working |
| 4 | Backend tracks all runs in `heist_runs` table |
| 5 | Admin dashboard `/heist/admin` shows real-time metrics |
| 6 | At least 5 successful manual full-runs (Pier tier) |
| 7 | Demo URL delivered to Nim Mon Jul 13 |
| 8 | 3 internal testers + 2 external testers have played |

**Decision rule on Day-14:**

- ≥7 of 8 green → Sprint continues full speed; Week 3 unlocks AI Crew Helper + 3 more tiers
- 5-6 of 8 green → Sprint extends by 3-5 days; Week-2 playable slips but recoverable
- ≤4 of 8 green → **HALT**. Retro. Likely descope (drop Casino tier; ship 3-tier MVP)
- 0-1 of 8 green → **KILL**. Send signal back to Nim that R2E wrapper is harder than the brief assumed; defer 60-day plan

## Day-30 kill criteria (post-launch metrics test)

If at Day-30, the metrics floor under-fires the brief's 7 testing questions:

| Question | Pass threshold | Action if fail |
|---|---|---|
| Q1 Users understand loop quickly | ≥70% complete free demo before bouncing | Add tutorial overlay |
| Q2 Users repeat attempts | ≥25% Day-7 retention | Add stronger reasons to return (daily streak rewards) |
| Q3 Choices create real tension | ≥50% Discord/Twitter sentiment "felt tense" | Increase variance per choice |
| Q4 Users feel they improve | ≥40% rank up across 14 days | Improve replay viewer + path comparison |
| Q5 RTP feels clear | ≥70% survey "fair payout" | Improve in-game RTP transparency |
| Q6 Onchain action feels natural | ≥80% don't abandon at Vice Key purchase | Reduce purchase friction (Coinbase Smart Wallet default) |
| Q7 Wrapper strong enough | Either Q1-Q6 mostly pass OR strong qualitative signal | Decide kill vs deepen |

If 5+ of 7 pass at Day-30 → continue scaling. If 4 or fewer → retro with Nim and decide whether to add depth, pivot, or kill.

**Pre-defined kill point:** if at Day-60, fewer than 500 unique users have played, Pham officially closes Vice Heist as an experiment and publishes the retro. No emotional sunk cost — the experiment results inform the broader R2E category thesis.

---

**Bottom line for the pre-mortem:** 5 Tigers add up to 4.15/15 weighted risk — comfortably inside the <6/15 ship-it band. The largest single risk is Day-30 metrics under-fire (T5 = 1.30/15) but even that scenario produces usable data and a publishable case study. The 5 Paper Tigers are all dismissable with reasoning. The 5 Elephants are all manageable with cheap mitigations (~$2K-$15K total). Day-14 ship gate has explicit decision rules. Day-30 kill criteria are pre-defined and metrics-bound. The proposal SHIPS with confidence.
