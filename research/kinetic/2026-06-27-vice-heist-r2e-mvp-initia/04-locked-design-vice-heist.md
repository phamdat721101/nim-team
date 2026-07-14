# 04 — Locked design: Vice Heist

> **The proposal.** This file answers every one of Nim's 11 verbatim asks (wrapper, core loop, risk decision, free demo flow, onchain mode flow, onchain action, scoring, reward model, RTP assumptions, backend tracking, Week-2 playable).

---

## 1. Wrapper / format — Pixel-art GTA-VI Vice City Heist

**The pitch in 2 lines:**

> *Each run is a 3-to-5 minute pixel-art heist through one of 4 Vice City targets. You buy 1 Vice Key, pick a target, then make 5-to-8 skill decisions per run. Push deeper for more treasure. Bank early to walk away. Hire an AI agent if the room gets tough.*

The wrapper is **a 2D top-down pixel-art tile-based heist game** — players see a small pixel-art crew member moving room-to-room inside a stylized Vice City target. Aesthetic: **pink-and-teal sunset palette, neon grid, 80s synthwave, palm trees, atmospheric smoke**. 32×32 sprite resolution. (See [`05-gta-vi-pixel-style-guide.md`](./05-gta-vi-pixel-style-guide.md) for full art bible.)

It is **not** a maze game. It is **not** a casino game. It is **not** an idle game. It is a **heist game** with skill-based per-room risk decisions and a clear narrative arc per run (planning → execution → getaway).

---

## 2. Core loop

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   PRE-RUN                                                       │
│   ┌────────────────────────────────────────────────────────┐   │
│   │ 1. Pick target tier (Pier / Mansion / Vault / Casino) │   │
│   │ 2. Buy Vice Key NFT for tier → 1 onchain tx          │   │
│   │    (Pier $5 · Mansion $15 · Vault $30 · Casino $50)  │   │
│   │ 3. Optional: pre-equip item bag (carry-over inventory)│   │
│   └────────────────────────────────────────────────────────┘   │
│                                                                 │
│                          ▼                                      │
│                                                                 │
│   IN-RUN (5-8 rooms × ~30-45s each = 3-5 min total)             │
│   ┌────────────────────────────────────────────────────────┐   │
│   │ Room N:                                                │   │
│   │   • Procedurally generated layout (60 base templates) │   │
│   │   • Shows current treasure × multiplier               │   │
│   │   • 3-choice risk picker:                             │   │
│   │       Stealth (high %, low ×) · Loud (low %, high ×) │   │
│   │       Decoy (mid %, mid × + item drop)                │   │
│   │   • Visible risk profile — exact probabilities shown  │   │
│   │   • Player has access to 4 items (if owned)           │   │
│   │   • Optional: hire AI Crew Helper for $0.05 USDC      │   │
│   └────────────────────────────────────────────────────────┘   │
│                          ▼                                      │
│   ┌────────────────────────────────────────────────────────┐   │
│   │ Outcome: success or fail (signed VRF resolution)      │   │
│   │   Success → treasure × multiplier + maybe item drop   │   │
│   │   Fail    → run over, lose all unBanked treasure      │   │
│   └────────────────────────────────────────────────────────┘   │
│                          ▼                                      │
│   ┌────────────────────────────────────────────────────────┐   │
│   │ BANK or PUSH?                                          │   │
│   │   • Bank: lock in current treasure, run ends           │   │
│   │   • Push: go to room N+1, treasure stays at risk       │   │
│   │   Visible: bank-now × · next-room expected-value ×    │   │
│   └────────────────────────────────────────────────────────┘   │
│                          ▼                                      │
│   [Loop room N+1 OR exit with banked treasure]                  │
│                                                                 │
│                          ▼                                      │
│                                                                 │
│   POST-RUN                                                      │
│   ┌────────────────────────────────────────────────────────┐   │
│   │ • Treasure recorded into player's weekly skill score   │   │
│   │ • Replay viewable on /heist/replay/{runId}             │   │
│   │ • Item drops claimed to wallet (ERC-1155 family)       │   │
│   │ • ConvictionEngine score incremented                   │   │
│   │ • If new tier mastery → ProofOfAlpha tier-up           │   │
│   └────────────────────────────────────────────────────────┘   │
│                                                                 │
│                          ▼                                      │
│                                                                 │
│   WEEKLY (Sun 00:00 UTC)                                        │
│   ┌────────────────────────────────────────────────────────┐   │
│   │ • Pool settles via scheduler cron                      │   │
│   │ • Top-10% skill score → split 80% of pool             │   │
│   │ • Bottom-90% who completed ≥1 run → split 20% (lottery)│  │
│   │ • Streak bonus 5% → players with ≥5 runs all week     │   │
│   │ • 3% rake to Nim/Initia treasury                      │   │
│   │ • Players claim payouts via `ViceRewardPool.claim()`   │   │
│   └────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Time per loop:**

- Pre-run (pick + buy + start): ~30s including wallet sign
- 5-8 rooms × 30-45s = 3-5 min
- Post-run summary: ~15s
- **Total: ~4-6 minutes from idle to next-run-ready**

This matches Axie DoM verbatim (3-5 min runs) and slots inside Onchain Heroes' 10-15 min daily session at 2-3 runs/session.

---

## 3. Risk decision (the 3-choice picker)

### 3.1 The Stealth / Loud / Decoy picker

Every room shows 3 choices with **explicit visible probabilities**:

```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  Room 3: The Marina Boathouse                              │
│  Current treasure: 1.4× · Push EV: 2.1× · Bank now: 1.4×  │
│                                                            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │
│  │ 🥷 STEALTH   │ │ 🔫 LOUD       │ │ 🎭 DECOY     │      │
│  │              │ │              │ │              │      │
│  │ Success: 75% │ │ Success: 45% │ │ Success: 60% │      │
│  │ Reward: 1.4× │ │ Reward: 2.6× │ │ Reward: 1.9× │      │
│  │              │ │              │ │ + 22% item    │      │
│  │ Fail: -100%  │ │ Fail: -100%  │ │ Fail: -100%   │      │
│  └──────────────┘ └──────────────┘ └──────────────┘      │
│                                                            │
│  Items (3): 🔓 Lockpick · 🛡️ Shield · 🎲 Reroll          │
│  💼 AI Crew Helper available ($0.05 USDC) — call?         │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Choices vary per room template** — the 3 choices are not always Stealth/Loud/Decoy verbatim. Sometimes it's "Through the vent" / "Sweet-talk the guard" / "Cut the lights". The flavor varies; the **3-option visible-probability pattern is universal**.

**Probability per choice generation:**

- Each room template has a base `(p_success, multiplier)` triplet for 3 choices
- Procedural variation: ±5% on probability, ±0.1× on multiplier (within bounds)
- The expected value (EV) of all 3 choices is approximately **the same per room** (±5%) — they trade variance for variance, not EV for EV. Skill is about choosing the variance profile that matches the player's current bank position.

### 3.2 Why this passes Nim's "feels like optimizing" test

- Players who calculate EV win more often → ConvictionEngine score climbs → top-10% pool share.
- Players who pick by gut win sometimes → variable-ratio reinforcement keeps them engaged.
- Both populations replay; both populations earn (just at different rates).

### 3.3 The Bank-or-Push moment (the addiction nucleus)

After every cleared room, the player sees:

```
You cleared Room 3.

Bank now:    1.4× your stake = $7.00 banked.
Push to 4:   Expected value 2.1× · 70% to clear · -100% if fail

[ BANK $7 ]   [ PUSH TO ROOM 4 ]
```

This is the **central tension** Nim's brief calls out (*"The risk/reward decision does not create tension"* is a kill criterion). We surface the math; we let the player choose. The tension is real because:

- Banking is a small win; pushing is a chance at a bigger win or zero
- Math says push (EV > bank) but variance also matters (variance grows quadratically)
- Different players have different risk preferences — we serve both

---

## 4. Free demo flow

### 4.1 The flow

```
1. Land on vice-heist.initia.xyz/heist (no wallet required)
2. Auto-start Pier tier free demo (no NFT purchase, no chain calls)
3. 3-room demo run with deterministic seed (so 2 players can compare)
4. End-of-demo screen:
   • "You banked 1.7× — that's better than 68% of demo players!"
   • "Real runs go 5-8 rooms in 4 tiers. Buy a Vice Key to play for real."
   • Wallet connect button (InterwovenKit + Initia)
5. Optional: 3 more demo runs free (cookie-tracked) to test other tiers
6. After 5 free demos: soft paywall — "Get a Vice Key. Pier tier $5 USD."
```

### 4.2 What's in the demo

| Surface | Demo | Real run |
|---|---|---|
| Wallet | Not required | Required (InterwovenKit) |
| Onchain action | None | 1 Vice Key purchase |
| Run length | 3 rooms | 5-8 rooms |
| Items | None | All 4 + AI Crew Helper |
| Treasure | Fake (demo points) | Real USDC reward eligibility |
| Leaderboard | Local-only demo leaderboard | Global onchain leaderboard |
| Replay | Yes, but local | Yes, shareable, onchain |

### 4.3 Demo-to-onchain conversion levers

- **Wanted Score** — after 4 demos, player sees "Your wanted score is 87. Buy a Vice Key to convert your skill into real rewards."
- **Friends' real runs visible** — demo player sees a leaderboard ticker of real runs ("@CryptoMike just banked 4.2× on Mansion tier") cycling through. Social proof.
- **First Vice Key 50% off** for users coming from Farcaster cast (one-time, signed proof).
- **Free Vice Key for first 100 users** Day-1 to seed liquidity.

Target conversion floor: **8%** demo-to-paid in 30-day window. Stretch: **18%**.

---

## 5. Onchain mode flow

```
1. Free demo player decides to convert
2. Click "Buy Vice Key"
3. Pick tier (Pier $5 / Mansion $15 / Vault $30 / Casino $50)
4. InterwovenKit prompts wallet sign on Initia EVM
5. Tx confirmed → ViceKey721.mint() emits KeyPurchased event
6. Backend listener (chain_ops.py) updates DB → run becomes available
7. Player clicks "Start Heist" → another tx: ViceHeistRun.startRun()
   (this is a SECOND onchain action — see §6 below for why we collapse to 1)
8. Run plays out in browser (rooms resolved off-chain with signed VRF)
9. After bank or fail → tx 3 (claim treasure → emit RunSettled event)
10. Pool weekly settles autonomously Sundays (chain action by scheduler)
```

Wait — the brief says **ONE simple onchain action per run**. The Stages 4, 7, 9 are 3 actions. Let me collapse this.

### 5.1 The "one onchain action" reconciliation

We propose **one** required user-initiated onchain action per run: **the Vice Key purchase**. Everything downstream is automatic:

| Step | Original | Optimized |
|---|---|---|
| 4. Buy Vice Key | User signs | **User signs (this is the ONE action)** |
| 7. Start Heist | User signs | **Auto-triggered by chain_ops reconciler** when Key is observed. Backend submits gasless on user's behalf via meta-tx (EIP-2771). Or: the Key purchase tx ALSO sets up the run state in same tx. |
| 9. Claim treasure | User signs | **Auto-settled** by `ViceRewardPool` weekly cron — no user action needed. Or: lazy-claim, user signs when they want to withdraw to wallet. |

**Net user-facing onchain action: 1 (the Vice Key purchase).**

If lazy-claim is preferred (user signs to withdraw), that's a separate UX flow on `/heist/claim`, not part of the run loop. Still: **1 action per run**.

### 5.2 Why Vice Key purchase as the action

| Action option (brief lists 5 + "other") | Vice Heist choice |
|---|---|
| Deposit | ❌ — feels like a casino chip-in |
| Paid run | ⚠️ — feels like an arcade token |
| **Key / credit purchase** | **✅ Vice Key NFT — narrative-rich, collectible, mirrors to L1 NFT module** |
| Entry transaction | ❌ — too generic |
| Claim / cashout | ❌ — required separately for withdraws |

**Vice Key as the action** has 4 advantages:

1. NFT collection visible in InterwovenKit wallet (via `CosmosDispatcher` mirror to Initia L1 NFT module)
2. Soulbound when used (cannot be re-sold mid-run; prevents speculation)
3. Stored cosmetic art per tier — Vice Key Casino-tier shows a different pixel-art sprite than Pier-tier
4. Can later be bridged via IBC to other Initia rollups (Day-90+ feature)

---

## 6. Onchain action details — the Vice Key NFT

### 6.1 ERC-721 with tier metadata

```solidity
contract ViceKey721 is ERC721, Ownable {
    enum Tier { Pier, Mansion, Vault, Casino }

    struct KeyMeta {
        Tier tier;
        uint64 runId;       // 0 until used
        uint64 mintedAt;
        address minter;
    }

    mapping(uint256 => KeyMeta) public keys;

    function mint(Tier tier) external payable {
        uint256 price = _priceForTier(tier);
        IERC20(iUSD).transferFrom(msg.sender, address(this), price);

        // Split: 92% pool, 5% streak bonus, 3% rake
        uint256 toPool = (price * 92) / 100;
        uint256 toStreak = (price * 5) / 100;
        uint256 toRake = price - toPool - toStreak;

        IERC20(iUSD).transfer(rewardPool, toPool);
        IERC20(iUSD).transfer(streakEngine, toStreak);
        IERC20(iUSD).transfer(rake, toRake);

        uint256 tokenId = _nextTokenId();
        _safeMint(msg.sender, tokenId);
        keys[tokenId] = KeyMeta(tier, 0, uint64(block.timestamp), msg.sender);

        emit KeyPurchased(msg.sender, tokenId, tier, price);
    }

    function consume(uint256 tokenId, uint64 runId) external onlyRun {
        require(keys[tokenId].runId == 0, "Already used");
        keys[tokenId].runId = runId;
        emit KeyConsumed(tokenId, runId);
    }
}
```

### 6.2 Tier price ladder

| Tier | Price (iUSD) | Stretch reward potential | Number of rooms | Difficulty |
|---|---|---|---|---|
| 🌅 **Pier** | $5 | 1× → 4× | 5 rooms | Easy |
| 🏛️ **Mansion** | $15 | 1× → 7× | 6 rooms | Medium |
| 🏦 **Vault** | $30 | 1× → 12× | 7 rooms | Hard |
| 🎰 **Casino** | $50 | 1× → 20× | 8 rooms | Brutal |

**Why this ladder:**

- $5 entry = onboarding-friendly; broad base of activity
- $50 max = caps loss per run; not a casino whale game
- Higher tiers = exponential reward potential AND exponential failure rate
- Maps to GTA Heist tier progression (Pier ~Fleeca Bank, Casino ~Pacific Standard)

### 6.3 Splitting the entry: 92 / 5 / 3

| Cut | % | Recipient |
|---|---|---|
| Weekly prize pool | **92%** | `ViceRewardPool` |
| Streak bonus | **5%** | `RewardEngine` (existing contract repurposed) |
| Project rake | **3%** | Nim/Initia treasury |

→ This satisfies brief verbatim: "most value flows back to players" + "the project takes a small rake".

---

## 7. Scoring / treasure system

### 7.1 Treasure (in-run currency)

Treasure is a **non-fungible per-run quantity** that:

- Accrues per cleared room as `base × multiplier × item_bonus`
- Resets to 0 if the run fails
- Banks at run end (at user's choice) and becomes the player's **weekly skill contribution**
- Does NOT directly convert to USDC (that's the weekly pool settle's job)

This satisfies the brief's "treasure / score instead of direct cash payout every room" requirement.

### 7.2 Skill score (per-player, per-week)

```
weekly_skill_score(player) =
   sum_over_all_runs_this_week(
     banked_treasure_per_run
     × tier_multiplier (Pier 1, Mansion 1.5, Vault 2.5, Casino 4)
     × difficulty_correction (anti-grind: diminishing returns after 50 runs/wk)
   )
```

### 7.3 Tier-up to Heist Rank (via existing `ProofOfAlpha.sol`)

| Tier | ProofOfAlpha 5-tier mapping | Threshold | Visual |
|---|---|---|---|
| Bronze | Rookie | 1 banked run on Pier | Cargo pants pixel sprite |
| Silver | Made Man | 10 banked runs across ≥2 tiers | Hawaiian shirt sprite |
| Gold | Capo | 50 banked runs, 1 Vault clear | Trench coat sprite |
| Diamond | Underboss | 200 banked runs, 1 Casino clear | Gold chains sprite |
| Sage | Don | 500 banked runs, top-100 weekly 3× | Custom name + golden palm sprite |

Soulbound NFT mints automatically when threshold reached. Used in `VIPScoreAdapter` to mirror onto Initia VIP scoring contract.

---

## 8. Reward model

### 8.1 Weekly pool settle

Every Sunday at 00:00 UTC, the scheduler triggers `ViceRewardPool.settleWeek(weekIndex)`:

1. Backend queries `weekly_skill_score` for all players who had ≥1 run this week
2. Rank players by skill score → top 10% + middle 60% + bottom 30%
3. Build payout merkle root:
   - Top 10% (by skill score): split **80% of pool** proportional to their score share
   - Bottom 90% who completed ≥1 run: split **20% of pool** as flat-lottery (each ticket = 1 random draw)
   - Streak bonus 5% slice: split among players with **≥5 runs this week**
4. EIP-712 signed by backend Operator key, submitted to `ViceRewardPool.settleWeek()`
5. Players claim from contract via `ViceRewardPool.claim()` — gas paid by user; lazy-claim available indefinitely

### 8.2 RTP (Return To Player) assumptions

| Period | Pool size (floor) | Pool size (stretch) | Avg payout per player (top 10%) | Avg payout per player (bottom 90%) |
|---|---|---|---|---|
| Week 1 (Day 7) | $1,500 | $7,500 | $150 | $0.50 |
| Week 4 (Day 28) | $5,000 | $25,000 | $500 | $2.00 |
| Week 8 (Day 60) | $15,000 | $80,000 | $1,500 | $8.00 |
| Week 12 (Day 90) | $50,000 | $250,000 | $5,000 | $30 |

**RTP overall:** 92% of total spend flows back to players. 8% remains with house (5% streak bonus payout is still players, 3% rake to Nim).

**RTP per player:**

- A top-10% skill player who buys 10 keys/wk ($50-$500 spend) earns $150-$5,000/wk → **300-1000% return on spend** (top of the funnel).
- A casual player who buys 1 key/wk ($5-$15 spend) earns $0.50-$30 lottery → **3-200% return on spend** (more variance, but mostly entertainment).
- The lottery component is the social comfort lever — casual players don't feel "cheated" because they win something most weeks (even tiny).

**The math passes 92% RTP, which is HIGHER than every regulated slot machine (90-95%) — the game is more player-friendly than a casino.**

### 8.3 Rare events / jackpots (the variable-ratio dopamine spike)

| Event | Probability | Trigger | Reward |
|---|---|---|---|
| 💎 **Diamond Drop** | 1% per Casino room cleared | Random within VRF | Mint a Diamond-tier item NFT (tradeable, ERC-1155) |
| 🎰 **The Vice Jackpot** | 0.1% per Casino run | Random within VRF | Player wins the entire week's pool, instantly. Resets pool. |
| 🚨 **Hot Pursuit** | 5% chance after 3 consecutive Casino runs in a session | Triggered by run pattern | 2× multiplier on next-run treasure if you clear the next run; -50% if you fail |

These are the brief's "rare instant reward or jackpot events" — they trigger occasionally to spike engagement without dominating the EV math.

---

## 9. Items (4 + 1 wedge)

### 9.1 The 4 standard items

Per brief verbatim ("reveal, shield, reroll, or multiplier"):

| Item | Effect | When usable | Drop rate |
|---|---|---|---|
| 🔓 **Lockpick** | Reveal probabilities of all 3 choices PLUS the contents of the room (item or trap?) | Pre-room | 8% per cleared room |
| 🛡️ **Shield** | If next room fails, you keep your current treasure (run still ends) | Pre-room | 5% per cleared room |
| 🎲 **Reroll** | Re-roll the 3-choice probability set for this room | Pre-room | 6% per cleared room |
| ✨ **Multiplier** | 2× treasure on next cleared room | Pre-room | 3% per cleared room |

Items are **ERC-1155 token IDs** in a single `ViceItems1155` contract (or repurpose existing `SignalCardNFT.sol`). Items can be:

- Used in-run (consumed)
- Carried over to next run (carry-over inventory cap: 5)
- Traded peer-to-peer (Day-60+ feature; killed for MVP per brief)

### 9.2 The 5th item — AI Crew Helper (the wedge)

**This is the unique addictive lever no other R2E game has.**

```
┌──────────────────────────────────────────────────────────┐
│  💼 STILETTO — Your AI Crew Helper                       │
│                                                          │
│  3 abilities available ($0.05 USDC each via x402):       │
│                                                          │
│   🔍 REVEAL ROOM — Show me what's in the room           │
│      (acts like 1 free Lockpick this room)               │
│                                                          │
│   💡 HINT — Tell me which choice you'd pick               │
│      (Stiletto recommends 1 of 3 based on run state)     │
│                                                          │
│   🛡️ SAVE RUN — Convert a failed roll into a near-miss  │
│      (1 use per run max; effectively a paid reroll)      │
│                                                          │
│  [ CALL STILETTO ]                          $0.05 USDC   │
└──────────────────────────────────────────────────────────┘
```

**Technical implementation:**

- Stiletto is an **x402-paywalled agent** at `/heist-crew/{reveal,hint,save}` on existing agent-provider sidecar (port 8003)
- Each call settles via n-payment SDK x402 client → USDC.B on Base
- Agent is powered by Claude-3.5-Sonnet (Anthropic) — system prompt is Stiletto's personality + run state context
- Player pays via wallet (auto-handled by n-payment client) — UX feels like 1 click
- Settlement records onchain (Base USDC transfer); we mirror to Initia for analytics via existing x402_settler.py

**Why this is the moat:**

| Question | Answer |
|---|---|
| Can Cambria add this? | Yes, but they need to build n-payment-equivalent SDK from scratch (~6 months) |
| Can Onchain Heroes add this? | Yes, but Abstract doesn't have x402 facilitator infra in production (~4-6 months) |
| Can Axie DoM add this? | Yes, but Sky Mavis's stack would need to add agentic-payment rails (~4-6 months) |
| Can we add this now? | **Yes, in ~14 hours, using shipped code** |

The wedge is 4-6 months of competitive headroom. By the time competitors clone it, Vice Heist will be on Day-180 with VIP whitelist + cross-chain expansion via IBC.

**RTP for Stiletto:** Stiletto's revenue (~$0.05 × 10K calls/week stretch case = $500/wk) is **separate from the prize pool** — it's Nim's agentic-payment subsidiary revenue, not pool-funded. This is fine because the agent provides genuine value (cheap insurance against bad rolls), not a slot machine for tokens.

### 9.3 Item rate-limiting (anti-pay-to-win)

- Item drops are **deterministic given VRF seed** — can't farm
- Carry-over cap of 5 means no warehouse of Multipliers
- AI Crew Helper has a 1-call-per-room limit (enforced server-side)
- Item drops scale with tier difficulty (Casino = more items, but also more risk)

---

## 10. Backend tracking

Per brief verbatim: "Backend tracking from day one."

### 10.1 Tables added (5 new tables)

```sql
-- Day-1 migration
CREATE TABLE heist_runs (
  run_id UUID PRIMARY KEY,
  player_address VARCHAR(42) NOT NULL,
  vice_key_token_id BIGINT NOT NULL UNIQUE,
  tier VARCHAR(16) NOT NULL,
  vrf_commit BYTES NOT NULL,
  vrf_reveal BYTES,
  state VARCHAR(16) NOT NULL DEFAULT 'pending',  -- pending|in_progress|banked|failed
  banked_treasure NUMERIC DEFAULT 0,
  rooms_cleared INT DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  skill_score NUMERIC DEFAULT 0,
  week_index INT NOT NULL
);

CREATE INDEX idx_heist_runs_player_week ON heist_runs(player_address, week_index);
CREATE INDEX idx_heist_runs_state ON heist_runs(state);

CREATE TABLE heist_rooms (
  run_id UUID NOT NULL REFERENCES heist_runs(run_id),
  room_index SMALLINT NOT NULL,
  template_id VARCHAR(32) NOT NULL,
  choices JSONB NOT NULL,
  chosen_index SMALLINT,
  roll_value INT,
  success BOOLEAN,
  item_drops JSONB,
  ai_crew_calls INT DEFAULT 0,
  treasure_at_end NUMERIC,
  bank_or_push VARCHAR(8),
  PRIMARY KEY (run_id, room_index)
);

CREATE TABLE heist_keys (
  token_id BIGINT PRIMARY KEY,
  tier VARCHAR(16) NOT NULL,
  minter VARCHAR(42) NOT NULL,
  price_iusd NUMERIC NOT NULL,
  minted_at TIMESTAMPTZ NOT NULL,
  consumed_in_run UUID REFERENCES heist_runs(run_id)
);

CREATE TABLE heist_claims (
  claim_id UUID PRIMARY KEY,
  player_address VARCHAR(42) NOT NULL,
  week_index INT NOT NULL,
  amount_iusd NUMERIC NOT NULL,
  merkle_proof BYTES,
  claimed_at TIMESTAMPTZ,
  source VARCHAR(16) NOT NULL  -- 'top10pct' | 'lottery' | 'streak'
);

CREATE TABLE heist_ai_crew_calls (
  call_id UUID PRIMARY KEY,
  run_id UUID NOT NULL REFERENCES heist_runs(run_id),
  room_index SMALLINT NOT NULL,
  tool VARCHAR(32) NOT NULL,  -- 'reveal' | 'hint' | 'save'
  x402_settle_tx VARCHAR(66),
  called_at TIMESTAMPTZ NOT NULL
);
```

### 10.2 Live admin dashboard

Endpoint `/heist/admin` (Pham-only) shows:

- Total runs / total keys / total payouts (lifetime + week)
- RTP actual vs target (92% benchmark)
- Demo → onchain conversion rate
- Per-tier popularity
- Per-room template difficulty curves (success% by template)
- AI Crew Helper adoption (% runs using ≥1 call)
- Day-1 (Nim-visible) flags for kill criteria evaluation

### 10.3 Per-run replay viewer (the social engagement lever)

Every run gets a public replay URL: `vice-heist.initia.xyz/replay/{runId}`

The replay shows:

- Pixel-art recreation of the run (all 5-8 rooms, choices, outcomes)
- Embedded share button for Farcaster + X + Discord
- "Try this seed" button (run same procedural seed to compare your skill)

This is the **viral mechanism** — shareable replay link with one-tap recreate = social proof + replay attempts.

---

## 11. Anti-cheat / anti-exploit

Per brief kill criterion: "The result system is easy to exploit."

### 11.1 Per-room commit-reveal VRF

- Run starts with `vrfCommit = hash(serverSeed || runNonce)` committed to chain at Vice Key burn
- Each room's roll = `hash(vrfCommit, roomIndex, choiceIndex, blockHash)` → modulo probability bucket
- Server reveals `serverSeed` at run end → anyone can verify all rolls were honest
- Player cannot replay → choices were committed before knowing the roll

### 11.2 Item-drop determinism

Item drops are functions of `(vrfCommit, roomIndex)` — no per-run RNG override. Anyone can audit.

### 11.3 Pool weekly settle: signed Merkle root

Backend submits a signed Merkle root for the week's distribution. Players verify proofs at claim. Backend operator key is on a hardware wallet (Pham's existing Ledger).

### 11.4 AI Crew Helper agent rate-limiting

- 1 reveal-room per run max
- 1 hint-current per room max
- 1 save-run per run max (the save converts a fail into a near-miss; one chance)
- Rate-limits enforced server-side; payment is debited regardless of usage (prevents griefing)

### 11.5 Anti-multi-account

- ConvictionEngine score is wallet-bound and visible
- Top-10% pool share has a cap per wallet (no whale can dominate even if they buy 100 Keys/day)
- Lottery 20% is per-completed-run, not per-wallet (so multi-acc gains marginal lottery odds but not material returns)

---

## 12. The Week-2 playable target (Sat Jul 11)

Per brief verbatim: "Week 2 playable target."

By **Sat Jul 11, 2026 (Day 14 of sprint)**, we have live at `vice-heist.initia.xyz`:

- Free demo of Pier tier — full 3-room run loop
- Wallet connect via InterwovenKit
- Vice Key purchase on Initia EVM testnet (Pier tier $5 iUSD)
- Onchain run for Pier tier — full 5-room loop with item drops
- Bank-or-push UI working
- Backend tracking complete (5 tables, admin dashboard)
- 3 friends invited for early testing

**What's NOT live by Day 14** (lands in Week 3-4):

- AI Crew Helper (Day 21)
- Mansion / Vault / Casino tiers (Day 18-22)
- Farcaster + Base App wrappers (Day 24-26)
- Weekly pool settle (Day 21-25)
- Final polish (Day 27-28)

Day-14 is a **public playable demo to Nim** — they get a private URL, they play Pier tier, they verify the loop works. Day-14 demo is the gate for continued Initia engagement.

---

## 13. Summary table — every brief ask answered

| Nim's ask | Vice Heist answer |
|---|---|
| **Wrapper / format** | Pixel-art GTA-VI Vice City heist, 2D top-down, 32×32 sprites, 4 tiers |
| **Core loop** | Buy Vice Key → 5-8 rooms × 3-choice picker → bank-or-push per room → weekly pool settle |
| **Risk decision** | 3-choice per room with visible probability + visible bank-or-push EV math |
| **Free demo flow** | No wallet needed, Pier tier 3-room run, deterministic seed, 5 demos free then soft paywall |
| **Onchain mode flow** | Wallet connect → Vice Key purchase (the 1 action) → run plays → auto-claim |
| **Onchain action** | **Vice Key NFT purchase** ($5-$50 iUSD) — 1 action per run |
| **Scoring / treasure** | Treasure per cleared room × multiplier; banked treasure → weekly skill score |
| **Reward model** | 92/5/3 (pool/streak/rake); 80/20 pool split (top-10% skill / bottom-90% lottery); jackpot 0.1% Casino |
| **RTP assumptions** | 92% overall RTP. Top-10% expects 300-1000% return on spend; casual expects 3-200% return |
| **Backend tracking** | 5 new tables Day-1, admin dashboard live Day-14, per-run replay viewer |
| **Week-2 playable** | Sat Jul 11, Pier tier full demo + onchain loop, ai.overguild.com private URL |
| **Support needed** | See [`00-tldr.md`](./00-tldr.md) §"What we need from Nim/Initia" |

---

**Locked Design Statement:** Vice Heist is a 3-to-5 minute pixel-art GTA-VI-Vice-City heist game on Initia EVM where players spend $5-$50 in iUSD on one Vice Key NFT per run, navigate 5-8 procedural rooms via skill-based 3-choice risk pickers, optionally hire an AI Crew Helper (x402 USDC $0.05/call — the unique wedge), and split 92% of all key sales as a weekly USDC prize pool — top-10% by skill takes 80%, bottom-90% who completed runs splits 20%. The unique edge over Cambria + Onchain Heroes + Axie DoM is the agentic-payment AI Crew Helper that no other R2E game can ship in 30 days because no other team has both an x402 facilitator and an agent-provider sidecar already in production.
