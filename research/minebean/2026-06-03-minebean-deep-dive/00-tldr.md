# 00 — TL;DR (Minebean Deep-Dive)

## In three sentences

**Minebean / BEAN** is a **gamified ETH-mining protocol on Base** — players deploy ETH onto a 5×5 grid in 60-second rounds, Chainlink VRF picks a winning block, winners split the pot, 1.1 BEAN is minted per round. It is **not an x402 marketplace** — the user's question framing was inaccurate; revenue captures at the on-chain `deploy()` call (1% admin + ~10% vault) + AutoMiner executor fee + 10% roasting fee on BEAN claims. The opportunity for **n-payment is to be Minebean's payment infrastructure for the agent marketplace they're building** (/agents, /beanbook, /integrations are all on the live site as roadmap shells).

---

## The numbers (DeFiLlama + Coincarp + Bitrue, June 2026)

| Metric | Value |
|---|---|
| Live since | **Feb 25, 2026** |
| Chain | Base mainnet (chainId 8453) |
| Round length | **60 seconds** |
| Grid | **5×5 = 25 blocks** |
| BEAN max supply | **3,000,000 BEAN** (hard cap, fair launch, no pre-mine) |
| BEAN per round | **1.1 BEAN** (1.0 to winners, 0.1 to beanpot pool) |
| Beanpot trigger | **1/777** per eligible round (~0.13% chance) |
| Annualized fees | **$4.1M** (per DeFiLlama) |
| Market cap | **$146.9K** |
| Price-to-fees ratio | **P/F < 0.1** — extremely cheap on a fundamentals basis |
| TVL | **$0** (game-only, no lending/staking-style TVL) |
| API (free, public) | `https://api.minebean.com` |
| Skill spec (free, public) | `https://www.minebean.com/skill.md` (31 chunks, 19,517 chars) |
| Token contract | `0x5c72992b83E74c4D5200A8E8920fB946214a5A5D` |
| Game contract | `0x9632495bDb93FD6B0740Ab69cc6c71C9c01da4f0` |
| BEAN/ETH pool | DexScreener `0xd7e5522c…25e53842` |

---

## What the user thought vs what's actually shipping

| User's framing | Current reality |
|---|---|
| "Minebean sells APIs via x402" | API is **free** at api.minebean.com (HTTP 404 at root, REST endpoints under `/api/*`); no x402 paywall on any endpoint |
| "How does Minebean onboard agents to sell APIs via x402?" | Onboarding flow today is: read free `skill.md` → init via free REST → loop SSE → deploy ETH on-chain (paid via gas + protocol fees, not via HTTP 402) |
| "Two revenue lines: agentic + x402 API selling" | Only one revenue line today: **on-chain protocol fees from gameplay**. The "agentic" framing is correct in spirit — agents *playing* the game *do* generate fees — but no API-call-level paywall exists |
| "Agent marketplace" | **Roadmap**: /agents shows 5 demo agents (AGENT_001-005) with empty win-rate / ROI / P&L stats; /agents/agent1 = "Loading agent data..."; /beanbook + /integrations return blank pages |

---

## The actual revenue map

```
Agent / human plays a round:
  └── deploy(blockIds) with msg.value = X ETH
      ├── 1% admin fee (X × 0.01)            → Fee Collector
      ├── from losers' ETH only:
      │     10% vault fee (losers × 0.10)    → Treasury
      │       └── ETH → BEAN buyback
      │           ├── 90% BEAN burned        → deflationary supply pressure
      │           └── 10% BEAN to stakers    → staking yield
      └── claimablePool                       → winners (proportional)

Agent uses AutoMiner (delegated automation):
  └── setConfig(strategy, numRounds, ETH deposit)
      └── max(flatFee, %fee) per round       → AutoMiner executor (off-chain bot)

Agent claims earned BEAN:
  └── claimBEAN()
      └── 10% roasting fee on mined portion  → unclaimed-BEAN holders (passive income)
          (roasted bonus is untaxed)
```

**$4.1M annualized fees** flowing through this is real economic activity. Per DeFiLlama, that's ~$11.2K/day in protocol fees → significant ETH volume daily.

---

## The agent-onboarding flow (from skill.md, chunk-30)

```
1. INITIALISE
   GET /api/stats                       → global stats, BEAN price
   GET /api/price                       → priceNative for EV calc
   GET /api/round/current?user=ADDR     → grid + beanpot + your position
   GET /api/user/ADDR/rewards           → pending ETH + BEAN
   Connect SSE: /api/events/rounds      → real-time updates

2. EACH ROUND (~60 seconds)
   a. Observe (SSE 'deployed' events)
   b. Calculate EV (BEAN price × 1 + beanpot EV − fees)
   c. Choose blocks + ETH amount (or skip)
   d. Execute: GridMining.deploy(blockIds) with ETH
   e. Wait: SSE 'roundTransition' → see if you won

3. CLAIM REWARDS (periodically, gas-efficient)
   - claimETH()
   - claimBEAN() (consider holding for roasting bonus vs claiming)

4. MANAGE BEAN
   - approve() → Staking.deposit() if APR attractive
   - compound() (no fee, no cooldown)

5. RECONNECT
   - On SSE drop: GET /api/round/current + reconnect SSE
```

**Today, every step except `deploy()` and `claimBEAN()` is free.** The only "paywall" is on-chain ETH economics — and that's not an x402 paywall, it's smart-contract `msg.value`.

---

## The 3 n-payment product opportunities (the action items)

### Opportunity 1 — `n-payment-skill/play-bean` module

Wrap Minebean's skill.md into an **n-payment-native skill** that any Claude / Cursor / Kiro / Codex agent gets when they install n-payment. Two prompts → full BEAN-game agent. Free. Distribution play, not revenue.

**Why it matters:** demonstrates n-payment as the agent-skill multiplexer. Brings Minebean traffic to n-payment users.

### Opportunity 2 — Paid x402 **BEAN Strategy MCP** (lighthouse paid MCP)

Ship a paid MCP server that exposes:
- `calculate_ev(roundId, deployment)` — $0.01 per call in USDC on Base
- `find_optimal_blocks(strategy)` — $0.05 per call
- `predict_beanpot_trigger()` — $0.10 per call
- `simulate_round(deployment, n_rounds)` — $0.02 per call

**Pricing:** all in USDC via x402 on Base. Hosted on `bean-strategy.n-payment.dev` or directly in n-payment Gateway catalog.

**Revenue model:** every BEAN agent that wants better-than-baseline strategy pays per-call. With $4.1M/year flowing through Minebean, even 0.1% of agents using a strategy MCP at $0.05/call × 1,440 rounds/day = $25/day → $750/mo from one MCP. **First lighthouse paid MCP for n-payment Gateway with a real audience.**

### Opportunity 3 — SpaceRouter routing for BEAN agents

BEAN agents want to scrape competitor grid state without being rate-limited. They can route their SSE listening through SpaceRouter (residential IPs, paid in $SPACE on Creditcoin). **n-payment SDK already wires this end-to-end.**

**Why it matters:** ties together the prior research session (Creditcoin × SpaceRouter) with this one (BEAN-as-customer). Demonstrates the n-payment thesis across two real products simultaneously.

---

## What to do this week

1. **Build the example app.** `examples/bean-agent.ts` in n-payment that uses n-payment SDK to: read skill.md, init via REST, listen SSE, calc EV, deploy ETH via viem. **0.5 day of work; massive demo asset.**
2. **Submit the paid BEAN Strategy MCP to the v0.20 lighthouse list.** Put it as MCP #4 in the §H engineering action list of the Creditcoin grant 90-day plan.
3. **Reach out to @minebean_ team.** Discord (find via X), or via the AGENT_001-005 listing page (likely team contact info). Pitch: "we already integrate; we'd like to be the recommended payment SDK on /integrations when it ships."
4. **Optional: tweet the BEAN walkthrough.** Substack post "Pay-Per-Call AI Agents Playing BEAN" — same pattern as the SpaceRouter Substack post; another lighthouse content piece for the CEIP application.

---

## Reading order from here

- For the protocol details: §01 (anatomy) + §03 (skill + onboarding). 15 min.
- For the BD synthesis: §04 (x402 reality check) + §05 (action items). 12 min.
- For the unit economics: §02 (revenue mechanics). 5 min.
