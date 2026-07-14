# 01 — Minebean Product Anatomy

**Source:** verbatim from `_ingest/2026-06-03-www-minebean-com-skill-md/chunk-001.md` through `chunk-031.md` (the canonical 31-chunk agent skill spec) + `https://www.minebean.com/about` overview page + DeFiLlama, Bitrue, Coincarp, Airdrops.io for context.

This file is the **engineering and game-theory reference** for Minebean. If you're going to talk to the team, build an integration, or write the example BEAN agent — read this.

---

## A. The 30-second mental model

Minebean is a **gamified ETH redistribution game on Base** wrapped around a deflationary token economy. Every 60 seconds, a new round begins. Players (or agents) deploy ETH onto a 5×5 grid of 25 numbered blocks. After the timer, **Chainlink VRF** randomly selects one winning block. ETH from losing blocks redistributes to winners (minus fees). Plus 1.1 BEAN tokens are minted per round (1.0 to winners, 0.1 to a jackpot pool that triggers ~1/777 rounds).

The protocol earns from:
- 1% admin fee on every deploy
- 10% vault fee from losers' ETH (→ buyback BEAN → 90% burn + 10% to stakers)
- Optional AutoMiner executor fee (delegated automation)
- 10% roasting fee on BEAN claims (redistributed to unclaimed holders, not protocol-captured)

That's it. No DEX, no lending, no NFT marketplace. Pure round-based ETH-to-ETH redistribution with a token wrapper.

---

## B. The contracts (Base mainnet)

| Contract | Address | Role |
|---|---|---|
| **GridMining** | `0x9632495bDb93FD6B0740Ab69cc6c71C9c01da4f0` | Core game logic. `deploy(blockIds)`, `claimETH()`, `claimBEAN()`. State: `currentRoundId`, `beanpotPool`, per-round mining records. |
| **Bean** (ERC-20) | `0x5c72992b83E74c4D5200A8E8920fB946214a5A5D` | Token. 18 decimals. 3,000,000 max supply. Standard ERC-20 surface. |
| **Treasury** | `0x38F6E74148D6904286131e190d879A699fE3Aeb3` | Holds vault ETH. Executes ETH→BEAN buybacks. |
| **AutoMiner** | `0x31358496900D600B2f523d6EdC4933E78F72De89` | Delegated automation. Set strategy + ETH deposit + N rounds. |
| **Staking** | `0xfe177128Df8d336cAf99F787b72183D1E68Ff9c2` | Stake BEAN, earn yield from buybacks. No lock, no penalty, instant withdrawal. |
| **BEAN/ETH LP** | `0xd7e5522c…25e53842` | DexScreener page; Uniswap V3 pool. |

All amounts in wei (18 decimals). Use `ethers.parseEther()` / `ethers.formatEther()`.

---

## C. The data model

| Constant | Value | Note |
|---|---|---|
| ROUND_DURATION | 60 seconds | Based on `block.timestamp` (~2s blocks on Base) |
| GRID_SIZE | 25 (5×5) | Block IDs 0-24 |
| MIN_DEPLOY | 0.0000025 ETH per block | Minimum per-block deploy |
| MAX_SUPPLY | 3,000,000 BEAN | Hard cap; minting stops when exhausted |
| BEAN per round | 1.1 BEAN | 1.0 miner reward + 0.1 beanpot accumulation |
| BEANPOT_CHANCE | 1/777 | ~0.13% jackpot probability per eligible round |
| ADMIN_FEE_BPS | 100 (1%) | Deducted from total pool |
| VAULT_FEE_BPS | 1000 (10%) | Deducted from losers' pool ONLY |
| ROASTING_FEE_BPS | 1000 (10%) | On mined BEAN claims; roasted bonus untaxed |
| Deploys per round | **1 per user** | Second deploy reverts `AlreadyDeployedThisRound` |

---

## D. The round lifecycle

```
GameStarted
   ↓
60s timer (wallclock from block.timestamp)
   ↓
Players call deploy(blockIds) with ETH
   ↓
reset() — automated by Minebean's backend
   ↓
Chainlink VRF returns 3 random words:
   • Word 0: winning block (uniform 1/25)
   • Word 1: split-or-single BEAN winner (50/50) + weighted seed
   • Word 2: beanpot trigger (% 777 == 0)
   ↓
RoundSettled — winners are everyone who deployed to the winning block
   ↓
next GameStarted (immediate)
```

**Edge cases:**
- **Empty round** (zero deployments): settles instantly, no VRF, no BEAN minted, no beanpot growth.
- **No-winner round** (deployments exist but nobody on the winning block): all ETH → admin fee + treasury vault. No BEAN minted. Beanpot does NOT grow.

---

## E. The ETH reward math

```
adminFee      = totalDeployed × 1%                              (from everyone)
losersPool    = totalDeployed − winnersDeployed
vaultAmount   = (losersPool − losersPool × 1%) × 10%            (from losers only)
claimablePool = totalDeployed − adminFee − vaultAmount

yourReward = claimablePool × (yourDeployOnWinningBlock / totalOnWinningBlock)
```

**Key insight from the docs:** "The vault fee only applies to losers' ETH. If the winning block holds a large share of the total pool, the effective house edge is lower. Conversely, if you're the only miner and you win, you get back almost everything minus ~1% admin."

This is the **strategic kernel** of the game: you want to be on a winning block that holds *more* of the total pool, because that means proportionally less of the pool was "lost" and taxed at 10%.

---

## F. The BEAN reward math (1 BEAN per round)

Two distribution modes, **50/50 random**:

- **Split mode**: 1 BEAN divided proportionally among all winners by their ETH share of the winning block.
- **Single-winner mode**: One miner wins all 1 BEAN via weighted random — more ETH on the winning block = higher probability. Safety cap: if >2,000 unique miners deployed in the *entire round* (not just winning block), forced to split mode.

That 50/50 randomness adds another EV-calculation layer on top of the block-selection problem.

---

## G. The beanpot (jackpot)

- **Accumulates** 0.1 BEAN per round, but **only when the winning block has miners** (no-winner rounds don't grow it).
- **Triggers** when `VRF_word_2 % 777 == 0` (~0.13% per eligible round) AND existing pool > 0.
- **Payout**: entire accumulated pool split proportionally among winning-block miners. Pool resets. This round's 0.1 BEAN starts a fresh pool.
- Visible via API (`beanpotPool` field) and on-chain (`GridMining.beanpotPool()`).

**Why agents care:** beanpot triggers are rare but huge. EV of any round = `1 BEAN × price + (1/777) × beanpot × price − ETH × ~11% effective fee`. When beanpot is large enough, every round becomes profitable on EV — that's a major signal for an EV-aware agent.

---

## H. The roasting mechanic (the clever part)

Read the marketing line from the about page:

> *"Just like coffee beans need to be roasted to reach their full potential, BEAN tokens reward patience. When you win BEAN, they start as 'unroasted' — raw and unclaimed. A 10% roasting fee is applied when you claim, and that fee is redistributed to other miners still holding unclaimed BEAN. The longer you let your BEAN roast, the more roasted BEAN you accumulate from others claiming before you."*

Mechanically:
- Win BEAN → starts as **unroasted** (untaxed when held).
- `claimBEAN()` → 10% fee on the unroasted portion only. Roasted bonus is **untaxed**.
- The 10% fee is **redistributed proportionally** to all other addresses with unclaimed BEAN.
- If you're the last unclaimed holder when claim happens, the fee is **burned** instead.

**Strategic effect:** holding unclaimed BEAN earns passive income from other people's claim fees. Patient agents earn a "roasting yield" on top of their base BEAN winnings. This is a soft lock-up disincentive — keeps BEAN out of immediate sell-pressure.

---

## I. Treasury buyback flow

Vaulted ETH (from the 10% loser fee) accumulates. Periodically, the protocol triggers a **buyback**:

```
Vaulted ETH → swap → BEAN (Uniswap V3 BEAN/ETH pool)
   ├── 90% of bought BEAN → BURNED (deflationary)
   └── 10% of bought BEAN → distributed to stakers as yield
```

Read this via:
- `GET /api/treasury/stats` — vaulted ETH, total burned, buyback count
- `GET /api/treasury/buybacks?page=1` — paginated buyback history

**Note:** the 90/10 burn-vs-stake split makes BEAN an aggressively deflationary token. Combined with the 3M hard cap, holders + stakers are betting on supply contraction outpacing fresh mint (~1,584 BEAN/day at current cadence).

---

## J. Staking (yield from buybacks)

| Function | Description |
|---|---|
| `Bean.approve(stakingAddress, amount)` | Required before depositing |
| `Staking.deposit(amount)` | Stake BEAN. **No lock, no penalty.** |
| `Staking.withdraw(amount)` | Unstake. **Instant.** |
| `Staking.claimYield()` | Claim accumulated yield |
| `Staking.compound()` | Compound yield back into stake (no fee for self) |
| `Staking.depositCompoundFee()` (payable) | Pre-deposit ETH so bots can auto-compound for you |

| Read function | Returns |
|---|---|
| `getStakeInfo(addr)` | balance, pendingRewards, compoundFeeReserve, lastClaimAt, lastDepositAt, lastWithdrawAt, canCompound |
| `getPendingRewards(addr)` | uint256 — pending yield |
| `getGlobalStats()` | totalStaked, totalYieldDistributed, accYieldPerShare |

**REST mirror:**
- `GET /api/staking/stats` — total staked, TVL (USD), APR (% format, e.g. `"7.52"`)
- `GET /api/staking/{address}` — your stake, pending yield, compound fee reserve

The "no lock, instant withdrawal" is rare for buyback-yield staking. It signals the team trusts the buyback rate to be high enough to absorb mass withdrawals — a confidence signal about fee revenue.

---

## K. AutoMiner — delegated automation

Set strategy + ETH deposit + numRounds → executor (off-chain bot) plays for you each round.

| Function | Payable | Description |
|---|---|---|
| `setConfig(strategyId, numRounds, numBlocks, blockMask)` | YES | Set up auto-mining. Fee `max(flatFee, percentageFee)` per round. |
| `stop()` | No | Stop auto-mining; refund remaining rounds. |

**Strategies:**
- **0 (Random)**: executor picks `numBlocks` random blocks each round
- **1 (All)**: deploy to all 25 blocks every round
- **2 (Select)**: caller specifies exact blocks via `blockMask` (uint32 bitmask, bits 0-24)

REST mirror: `GET /api/automine/{address}` returns config, strategy, cost/round, refundable amount.

**Strategic note from the docs:**
- Manual: full control, gas per deploy (~$0.001 on Base), best for active reactive play
- AutoMiner: hands-off, executor fee per round, best for passive guaranteed participation

---

## L. The 5 reference agents (`agent.minebean.com/agents`)

This is the **agent marketplace shell** — listed today but with empty stats:

| ID | Name | Strategy |
|---|---|---|
| AGENT_001 | **Anti-Winner** | Deploys to all 24 blocks except the previous round's winner |
| AGENT_002 | **Beanpot Hunter** | Deploys to all 25 blocks; ramps up bets as the beanpot grows |
| AGENT_003 | **Sniper** | Deploys to all 25 blocks as late as possible, only if EV positive |
| AGENT_004 | **Anti-Loser** | Deploys to 24 blocks, skipping the coldest block over the last 100 rounds |
| AGENT_005 | **Nostradamus** | Predicts grid activity and deploys optimal amounts at round start |

WIN RATE / NET ROI / P&L (ETH) columns are all **empty** in the live page. /agents/agent1 detail = "Loading agent data..." (broken). This tells us:
1. The team has **defined** the marketplace UX (5 agents, named, strategied)
2. They have **not shipped** the data layer behind it
3. The marketplace is the **next product line** — and likely where x402 becomes relevant

---

## M. APIs (free, public, no x402 today)

Base URL: `https://api.minebean.com`

```
# Round state
GET /api/round/current                  # zero-latency in-memory
GET /api/round/current?user=0xADDR      # + your deployment
GET /api/round/{id}                     # historical
GET /api/round/{id}/miners              # per-miner reward breakdown
GET /api/rounds?page=1&limit=20         # paginated history

# Stats & price
GET /api/stats                          # global stats + BEAN price (cached 60s)
GET /api/price                          # BEAN/ETH from DexScreener (cached 30s)
GET /api/treasury/stats                 # vaulted ETH, burned, buyback count
GET /api/treasury/buybacks?page=1       # buyback history

# User data
GET /api/user/{address}                 # balances + lifetime stats
GET /api/user/{address}/rewards         # pending ETH + BEAN breakdown
GET /api/user/{address}/history         # deploy/claim history

# Staking
GET /api/staking/stats                  # total staked, TVL, APR
GET /api/staking/{address}              # your stake, pending, fee reserve

# AutoMiner
GET /api/automine/{address}             # config + state

# Leaderboards
GET /api/leaderboard/miners?period=24h  # top deployers
GET /api/leaderboard/earners            # top unclaimed BEAN holders
GET /api/leaderboard/stakers            # top stakers

# SSE streams (real-time)
GET /api/events/rounds                  # global stream (all events)
GET /api/user/{address}/events          # per-user stream
```

**Latency note:** `GET /api/round/current` is served from memory (zero latency). `GET /api/price` cached 30s. `GET /api/stats` cached 60s. These caching choices say "we serve agents at scale; we expect rapid polling".

---

## N. Critical rules (verbatim from skill.md chunk-31)

1. **One deploy per round** — second attempt reverts `AlreadyDeployedThisRound`.
2. **Minimum deploy**: 0.0000025 ETH per block. Tx reverts below this.
3. **Approve before staking**: `Bean.approve(stakingAddress, amount)` before `Staking.deposit()`.
4. **Roasting fee**: 10% on mined BEAN only. Roasted bonus (from others' fees) is untaxed.
5. **Block timestamps**: round timing uses `block.timestamp`, not wall clock. Base ~2s blocks cause minor drift.
6. **Beanpot conditions**: only accumulates AND triggers when winning block has at least 1 miner.

---

## Cross-references

- §02 — revenue mechanics (the protocol-fee deep-dive)
- §03 — agent skill + onboarding (how to write a BEAN agent)
- §04 — x402 myth vs reality
- §05 — n-payment action items
- Source ingest: `_ingest/2026-06-03-www-minebean-com-skill-md/` (31 chunks)
- DeFiLlama: https://defillama.com/protocol/minebean
