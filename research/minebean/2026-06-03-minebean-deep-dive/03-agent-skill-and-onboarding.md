# 03 — Agent Skill + Onboarding Flow

**Source:** `https://www.minebean.com/skill.md` (verbatim, 31 chunks, 19,517 chars), with focus on chunks 10-19 (REST + SSE), 20-23 (contract functions), 24-29 (strategy), 30 (workflow), 31 (critical rules).

This file answers the **second half** of the user's question: *how does Minebean onboard agents?* The answer is more interesting than expected — they've published a `/skill.md` that follows the emerging "AI-readable spec" convention used by mutant.fund, augurrisk.com, work402.com, and Messari's OpenClaw. **n-payment can wrap this directly.**

---

## A. The `/skill.md` convention — why it matters

Several Base / x402 agentic-economy projects now publish a `/skill.md` at root:

| Project | URL | Purpose |
|---|---|---|
| **Minebean** | `https://www.minebean.com/skill.md` | Agent spec for playing the BEAN game |
| **Mutant Fund** | `https://mutant.fund/` (skill.md ref) | Agent spec for buying ERC-8004 mutants |
| **AugurRisk** | `https://augurrisk.com/` (skill.md + openapi.json + mcp) | Deterministic Base contract admission |
| **Work402** | `https://www.work402.com/` | Agent commerce protocol seller skill |
| **agent-utils-api** | Railway hosted | Pay-per-use utility APIs (x402, USDC, Base) |
| **Messari** | docs.messari.io/user-guides/agents/x402-skill-openclaw | x402 skill for OpenClaw |

**The pattern:**
```
GET /skill.md   → Markdown agent spec (always free, always public)
GET /openapi.json → Optional formal schema
GET /mcp          → Optional local MCP wrapper download
```

The /skill.md tells the agent: contracts, data model, REST endpoints, SSE streams, contract functions, strategy hints, workflow, critical rules.

**Why it matters for n-payment:** the n-payment Gateway / paid MCP architecture should also publish a `/skill.md` for every paid MCP it hosts. **Free spec = agents discover. Paid endpoints = agents pay to call.**

---

## B. The 31-chunk Minebean skill.md — anatomy

| Chunk | Section |
|---|---|
| 1 | Overview — chain (Base 8453), URLs (app, api), objective |
| 2 | Contracts — 5 addresses (GridMining, Bean, Treasury, AutoMiner, Staking) |
| 3 | Data Model — constants (round duration, grid size, fees, max supply) |
| 4-9 | How the Game Works — round lifecycle, ETH rewards, BEAN rewards, beanpot, roasting fee, fee flow summary |
| 10-16 | REST API — round state, stats & price, user data, staking, AutoMiner, leaderboard |
| 17-19 | SSE Streams (real-time) — global events, per-user events |
| 20-23 | Contract Functions — GridMining gameplay, Bean ERC-20, Staking, AutoMiner |
| 24-29 | Strategy — EV, block selection, timing, bet sizing, BEAN management, AutoMiner vs manual |
| 30 | **Agent Workflow** — the 5-step loop |
| 31 | Critical Rules — 6 gotchas an agent must respect |

**This is exactly the structure n-payment should adopt for every paid MCP.** Replace "deploy ETH" with "call paid endpoint", and the format is portable.

---

## C. The 5-step agent workflow (verbatim from chunk-30)

```
1. INITIALISE
   GET /api/stats                       → global stats, BEAN price
   GET /api/price                       → priceNative for EV calc
   GET /api/round/current?user=ADDR     → current grid + beanpot + your position
   GET /api/user/ADDR/rewards           → pending ETH + BEAN
   GET /api/staking/ADDR                → staking position
   Connect SSE: /api/events/rounds      → real-time updates

2. EACH ROUND (~60 seconds)
   a. Observe:  SSE 'deployed' events show real-time grid state
   b. Analyse:  Calculate EV (BEAN price × 1 + beanpot EV − fees)
   c. Evaluate: Which blocks are least crowded? What's your bankroll?
   d. Decide:   Choose blocks + ETH amount (or skip this round)
   e. Execute:  GridMining.deploy(blockIds) with ETH
   f. Wait:     SSE 'roundTransition' event → see if you won

3. CLAIM REWARDS (periodically, when gas-efficient)
   Check /api/user/ADDR/rewards
   claimETH() when pendingETH is meaningful
   claimBEAN() — consider holding for roasting bonus vs claiming
   Consider BEAN price trend before claiming (holding = roasting bonus)

4. MANAGE BEAN
   If staking APR is attractive: approve() → deposit()
   Compound yield regularly: compound()
   Track performance: /api/user/ADDR/history?type=deploy (PNL per round)
   Rebalance: withdraw stake if better opportunities arise

5. RECONNECT
   On SSE drop: GET /api/round/current + reconnect SSE
```

**Engineering observations:**
- Steps 1-3 are entirely free (REST + SSE + on-chain reads). Cost = gas only on `deploy()` / `claim*()`.
- Step 4 is optional but high-value (staking APR + roasting bonus on hold).
- Step 5 (reconnect resilience) is **standard agent infrastructure** that the n-payment SDK already abstracts (smart fallback, retry logic, EIP-712 receipt buffering). **Drop-in fit.**

---

## D. The 4 SSE event types (real-time data)

### D1. Global stream — `/api/events/rounds`

| Event | Trigger | Payload (key fields) |
|---|---|---|
| `deployed` | Someone deployed | full grid snapshot (blocks[].deployed, totalDeployed, user, isAutoMine) |
| `roundTransition` | Round ended + new round begins | settled (winningBlock, topMiner, beanpotAmount), newRound (roundId, startTime, endTime, beanpotPool) |
| `heartbeat` | Every 30 seconds | timestamp |

### D2. Per-user stream — `/api/user/{address}/events`

| Event | Trigger | Payload |
|---|---|---|
| `checkpointed` | Round settled, your rewards updated | roundId, ethReward, beanReward |
| `claimedETH` | Your `claimETH()` mined | amount, txHash |
| `claimedBEAN` | Your `claimBEAN()` mined | minedBean, roastedBean, fee, net |
| `stakeDeposited` | Your `Staking.deposit()` mined | amount, newBalance |
| `stakeWithdrawn` | Your `Staking.withdraw()` mined | amount, newBalance |
| `yieldClaimed` | Your `Staking.claimYield()` | amount |
| `yieldCompounded` | Your `Staking.compound()` | amount, fee |

The team has clearly engineered for **agent-first, browser-second** UX: SSE is a more durable real-time mechanism than WebSocket for AI-agent runtimes (no socket-reconnect dance, just reconnect HTTP and resume).

---

## E. The strategy primitives — how an agent decides

From chunks 24-29, the strategy surface area is **entirely calculable** from the public APIs:

| Primitive | Inputs | Output | Signal strength |
|---|---|---|---|
| **EV per round** | priceNative, beanpotPool, deployedETH | `BEAN_value + (1/777)×beanpot×price − ETH × ~0.11` | Strong — when positive, play |
| **Block selection** | per-block `deployed` snapshot from SSE | Pick least-crowded block(s) for higher proportional share | Medium — counter-strategies dilute it |
| **Timing** | round timer (block.timestamp) | Deploy late = less reactive counter; deploy early = others may pile on | Weak — Base ~2s blocks add drift |
| **Bet sizing** | bankroll, totalDeployed | Don't risk >1-3% bankroll/round (variance is high; 1/25 base win prob) | Strong — bankroll math is real |
| **BEAN management** | unclaimed balance, staking APR, BEAN price | Hold for roasting bonus OR stake OR sell | Medium — depends on agent's time horizon |

**Engineering takeaway:** all 5 primitives can be implemented in pure JavaScript with no ML models, no off-chain inference. Any agent can compute them deterministically from the public API. **This is exactly the "deterministic, agent-friendly" surface that x402 paid MCPs are built for.** A premium MCP could just expose these primitives at higher quality (better caching, lower latency, smarter EV models) for a fee.

---

## F. The 6 critical rules every agent must respect

From skill.md chunk-31, verbatim:

1. **One deploy per round** — second attempt reverts `AlreadyDeployedThisRound`.
2. **Minimum deploy**: 0.0000025 ETH per block. Tx reverts below this.
3. **Approve before staking**: `Bean.approve(stakingAddress, amount)` before `Staking.deposit()`.
4. **Roasting fee**: 10% on mined BEAN only. Roasted bonus (from others' fees) is untaxed.
5. **Block timestamps**: round timing uses `block.timestamp`, not wall clock. Base ~2s blocks cause minor drift.
6. **Beanpot conditions**: only accumulates AND triggers when winning block has at least 1 miner.

These are **classic on-chain footguns** the n-payment SDK already handles for similar protocols — per-wallet mutex, allowance pre-check, idempotency, drift handling. We can wrap them once.

---

## G. The end-to-end onboarding journey (today vs n-payment-augmented)

### G1. Today — vanilla agent flow (ethers/viem only)

```ts
import { ethers } from 'ethers';

// 1. Read skill.md (manual)
// 2. Read addresses + ABIs
const grid = new ethers.Contract(GRID_ADDRESS, GRID_ABI, signer);
const eventSource = new EventSource('https://api.minebean.com/api/events/rounds');

// 3. Per-round loop
eventSource.addEventListener('roundTransition', async (e) => {
  const stats = await fetch('https://api.minebean.com/api/stats').then(r => r.json());
  const round = await fetch('https://api.minebean.com/api/round/current').then(r => r.json());
  const ev = computeEV(stats, round);  // your custom code
  if (ev > 0) {
    const blockIds = pickBlocks(round);  // your custom code
    const tx = await grid.deploy(blockIds, { value: ethers.parseEther('0.001') });
    await tx.wait();
  }
});
```

**Lines of code: ~80-120** to ship a working agent. Plus EV math, block selection, error handling, gas tuning, retry, SSE reconnect, claim scheduler.

### G2. With n-payment SDK + a published `bean-skill` module

```ts
import { fetchWithPayment, BeanGameClient } from 'n-payment';

const bean = new BeanGameClient({
  chain: 'base-mainnet',
  signer,
  // optional: route SSE through SpaceRouter for residential IPs
  proxy: 'spacerouter',
});

// One-line round loop — SDK handles SSE reconnect, claim scheduling, EV math
bean.startAutoPlay({
  strategy: 'positiveEvOnly',  // or 'antiWinner', 'beanpotHunter', etc.
  bankroll: ethers.parseEther('0.1'),
  maxRiskPerRound: 0.02,  // 2% bankroll
});
```

**Lines of code: ~10-15** to ship a working agent. The SDK ships the strategies as classes, the EV math as a primitive, the SSE reconnect as a default.

**This is the lighthouse demo.** Ship it as `examples/bean-agent.ts` in v0.20. Substack post: *"From 120 lines to 10 lines — n-payment SDK turns Minebean's skill.md into a one-line agent."*

---

## H. The "play BEAN" tool added to every n-payment-installed agent

If we add a `bean-game` skill to the n-payment-skill repo (the one that gets installed via `npx github:phamdat721101/payment-skill`), every Claude / Cursor / Kiro / Codex / Continue agent gets:

```
n-payment-skill tools call bean_check_round '{}'
n-payment-skill tools call bean_calculate_ev '{}'
n-payment-skill tools call bean_deploy '{"strategy":"random","bankrollEth":"0.01"}'
n-payment-skill tools call bean_claim_eth '{}'
n-payment-skill tools call bean_claim_bean '{}'
n-payment-skill tools call bean_stake '{"amount":"10"}'
```

User says to their agent in plain English: *"check the current BEAN round, calculate EV, deploy 0.005 ETH if positive."* The skill does the rest.

**Distribution effect:** every n-payment agent (today: hobbyists in our beta; tomorrow: thousands via Coinbase Bazaar listing) gets a one-prompt path to playing BEAN. Minebean's user count grows. They love us.

---

## I. The likely roadmap for paid x402 endpoints (inferred)

The /agents page exists with 5 demo agents and empty stats. /beanbook is blank. /integrations is blank. **The pattern is: shells before content.** Likely roadmap:

| Roadmap shell | Probable monetization |
|---|---|
| **/agents** (custom agents marketplace) | List your custom strategy agent for a BEAN/USDC fee; subscribers pay per-round to use your agent (x402) |
| **/beanbook** (probably an alpha/strategy book) | Premium content paid in $BEAN; behind x402 paywall |
| **/integrations** (third-party integrations) | Featured listing fee; revenue share; **this is where n-payment integration could land** |

**Strategic takeaway:** if we move now, we can be on /integrations as **"the recommended payment SDK"** when it launches. That's free distribution to every BEAN agent in the ecosystem.

---

## Cross-references

- §01 — Minebean product anatomy
- §02 — Revenue mechanics
- §04 — x402 myth vs reality (where the user's framing breaks down)
- §05 — n-payment action items
- skill.md ingest: `_ingest/2026-06-03-www-minebean-com-skill-md/` (chunks 1-31)
- Pattern reference: mutant.fund, augurrisk.com, work402.com — other `/skill.md` projects
