# TL;DR — Kinetic on Somnia

> Source: this session's `README.md`
> Audience: anyone who needs one screen of context before reading anything else.

## The 6-line decision

1. **Somnia self-identifies as "the Agentic L1"** with native onchain Agents (deterministic LLM consensus, JSON API agents, Parse Website agents). Most agentic-flavored chain in market.
2. **Kinetic already ships a Somnia-native stack** (4 contracts, deploy script, 8+ Foundry tests, `/somnia-api/*` x402 rail) committed to `/Users/phamdat/initia/signal/`. Code comments say "Agentathon" — Pham was already targeting this.
3. **Somnia ecosystem has 8 specific gaps in agentic DeFi** that Kinetic's existing surface fills directly. The unique anchor is **`SomniaAgentMarket.sol`** — a B2B contract-pays-contract verdict marketplace. No equivalent exists on Somnia or anywhere else in agentic-finance.
4. **Somnia Dreamathon is the primary GTM vehicle.** 8 weeks, $200K, 10 teams × $20K each, applications close **Aug 31, 2026**. First cohort (LIKWID, BALL3, +8) had no agentic-finance entrant. Kinetic walks in as the first.
5. **Effort to win Cohort-2 admission ≈ 5–7 days of focused work**, mostly repositioning + a Dreamathon-specific landing page + 1 mainnet deploy. Net new code is ~500 lines + 2 README rewrites.
6. **Risk is mostly story risk, not technical risk.** Kinetic's front door still says "Uniswap-v4 cards on X Layer." Without a Somnia-first README, judges miss that the agentic stack is already real.

## The win lane (one sentence)

> *"Kinetic — onchain agentic DeFi: a card-swipe consumer app for retail traders, a tool-calling LLM signal agent inside every Somnia smart contract for builders, and a B2B verdict marketplace for any contract that wants to consume AI calls onchain — all native to Somnia, the Agentic L1."*

## What we ship to win Dreamathon admission

| Asset | Owner | Effort | Status |
|---|---|---|---|
| Mainnet deploy of 4 Somnia contracts (chain 5031) | A | 1 day | already deployed on testnet 50312 |
| Somnia-native landing page `/somnia` on `ai.overguild.com` | A | 0.5 day | parallel to Morph `/morph` page |
| Live demo: agent-to-agent purchase via `SomniaAgentMarket.requestVerdict()` | B | 0.5 day | tests already pass |
| `agentic-skill.json` Skill Hub manifest at `/.well-known/` | A | 0.5 day | rename of existing `morph-skill.json` |
| ERC-8004 identity registration of Kinetic agent on Somnia | A | 1 day | first-mover on Somnia (no other project has) |
| 200-word Dreamathon application paragraph | B | 0.5 day | template in [`06-gtm-and-action-list.md`](./06-gtm-and-action-list.md) |
| 2-min demo video (multi-rail x402, Somnia Agents call, AgentMarket buy) | A+B | 1 day | reuse Morph video shell, swap rail-specific segments |
| README rewrite: lead with Somnia | A | 0.5 day | preserves Morph + Base + X Layer rails as multi-rail proof |

**Total: ~5–7 person-days. Calendar deadline: Aug 31, 2026 application cutoff. Strong bias to ship in early-July to get on the early-review queue.**

## What unlocks (post-admission)

- **$20K Dreamathon grant** + Cracked Labs + Supafund mentor matching + Demo Day ecosystem spotlight.
- **First-mover position** in the agentic-DeFi vertical on Somnia (the chain that's actually called "the Agentic L1").
- **Reference customer status** for Somnia Agents — Kinetic becomes the docs example for "how to build a B2B verdict marketplace on Somnia."
- **A Somnia-native x402 rail** — Kinetic ships one of the first Somnia-aware x402 facilitators if Coinbase's CDP doesn't already cover chain 5031.
- **Path to a follow-on round** with the same backers funding Dreamathon (Improbable + MSquared + a16z + SoftBank + Mirana + BitGo + Google Cloud + Fireblocks have $270M of ecosystem capital deployed).

## What we are explicitly NOT doing

- **No new chain integration** — Kinetic stays on its 3 existing rails (Base, Morph, X Layer) and adds Somnia as the 4th. Not Solana, not TON, not Sui.
- **No fund management product.** Kinetic stays signal/conviction/proof-of-alpha + AgentMarket. Not a vault, not a custodian, not a dHEDGE clone.
- **No new AI model investment.** Use Somnia's deterministic LLM Inference (Qwen3-30B per code) as the rail. Don't host our own.
- **No replatforming of the Uniswap v4 hook.** That stays on X Layer as appendix proof of NFT-as-LP-recipe novelty. Somnia doesn't have v4 today; defer.
- **No multi-product pivot.** Card-swipe consumer + agent API + verdict marketplace = the 3 surfaces. Not 4.

## Take-aways

- The hardest decision is **whether to ship before Aug 31 or wait for Cohort 3.** The market timing (HOOD launching AI agents May 28; Q1 2026 x402 numbers; ERC-8004 ratified Jan 2026) argues "ship now while the agentic-DeFi narrative is still ascending."
- **The single most leveraged action this week is renaming the front door.** Repo README + ai.overguild.com landing must say "Somnia, the Agentic L1" within Kinetic's first three lines.
- **The unique pitch is the B2B verdict marketplace, not the consumer card UX.** Other Somnia projects do consumer-AI (Prophecy Social) and AI-app factories (Vistara). Nobody else does **paid agent-to-agent verdict commerce backed by 5,816+ resolved on-chain predictions.**
- **Read [`05-kinetic-build-plan.md`](./05-kinetic-build-plan.md) next** for the implementation-grade plan, then [`06-gtm-and-action-list.md`](./06-gtm-and-action-list.md) for the 7-day sprint.
