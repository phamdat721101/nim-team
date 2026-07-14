# Kinetic on Somnia — Build Plan (the winning lane)

The implementation-grade plan to claim the 4 anchor gaps from `04-gap-analysis.md` and become Cohort 2's first agentic-DeFi entrant. Built using Gstack/Garry Tan-style overlays: **value proposition (6-part JTBD)**, **beachhead-segment**, **growth-loops**, **monetization-strategy**, **positioning-ideas**, and **opportunity-solution-tree**.

> Source: `01-product-context.md` (state of Kinetic) + `02-somnia-deep-dive.md` (chain) + `04-gap-analysis.md` (gaps to claim).
> Session: [`README.md`](./README.md)

## TL;DR

- **Positioning:** "Kinetic — onchain agentic DeFi on Somnia. A consumer card-swipe app, a tool-calling LLM agent for builders, and a B2B verdict marketplace, all native to the Agentic L1."
- **Beachhead:** Somnia builders who want AI verdicts inside their contracts (B2B), with retail card-swipe as the public proof.
- **Win lane:** ship the 4 anchor gaps (B2B marketplace + track-record bridge + ERC-8004 first-mover + `/somnia` landing) in a 7-day sprint and submit Dreamathon Cohort 2 application before mid-July.
- **Net new code:** ~500 lines + 2 README rewrites + 1 ERC-8004 deploy + 1 mainnet broadcast.

## 1. Positioning (Gstack: positioning-ideas)

### One-line positioning

> *"Kinetic — onchain agentic DeFi on Somnia, the Agentic L1."*

### Three-line elevator (for Dreamathon application)

> *"Kinetic is the first agentic DeFi product native to Somnia. End users swipe cards to get AI-verified trading verdicts (5,816+ on-chain resolved predictions @ 60.8% accuracy). Builders pay STT to consume those verdicts inside their own Somnia contracts via `SomniaAgentMarket`. The verdicts themselves are produced by a tool-calling LLM running on Somnia Agents — deterministic, validator-consensus-verified, atomic with execution."*

### Differentiation matrix

| Vector | Prophecy Social | DreamDEX | Vistara | somnia-infrakit | Kinetic |
|---|---|---|---|---|---|
| Live on Somnia | ✅ | Soon | Soon | ✅ (testnet) | ✅ (testnet, mainnet ready) |
| Paid (USDC/SOMI/STT) | ❌ free | (TBD) | (TBD) | ❌ template | **✅ x402 + per-call SOMI** |
| Multi-agent debate | ❌ single-LLM | ❌ | ❌ | ❌ | **✅ Technical+Sentiment+Fundamentals** |
| B2B contract-pays-contract | ❌ | ❌ | ❌ | ❌ | **✅ SomniaAgentMarket** |
| 12-month track record | ❌ new | ❌ | ❌ | ❌ | **✅ 5,816+ resolved** |
| Multi-rail (4 chains) | ❌ Somnia only | ❌ | ❌ | ❌ | **✅ Base + Morph + X Layer + Somnia** |
| ERC-8004 identity | ❌ | ❌ | ❌ | ❌ | **First on Somnia** |
| Consumer card-swipe UX | partial (game UX) | CLOB | (TBD) | ❌ | **✅ Tinder-grade gesture** |

Kinetic owns 7 of 8 differentiation vectors after the 7-day sprint.

## 2. Value proposition (Gstack: value-proposition, 6-part JTBD)

| Part | Content |
|---|---|
| **Who** | Two distinct ICPs (see `Beachhead` below). |
| **Why** (motivation) | (a) Retail traders want signals they can trust, can't afford $24K/yr Bloomberg; (b) Solidity builders on Somnia want to invoke AI verdicts inside their contracts but don't want to build a multi-agent debate framework or score AI accuracy themselves. |
| **What before** | (a) Retail buys signals on Telegram from anonymous "alpha" sellers, no track record, no settlement guarantees. (b) Builders either trust off-chain AI APIs (counterparty + latency risk) or shoehorn Chainlink for non-price queries (only one off-chain source, no LLM consensus). |
| **How** (Kinetic's solution) | (a) Free swipe card UX with on-chain verifiable accuracy + paid agent micropayments behind the scenes. (b) Single Solidity call to `SomniaAgentMarket.requestVerdict(symbol, context, callbackSelector)` with `msg.value = pricePerVerdict + agentDeposit`; verdict lands in the buyer's callback as `(string verdictStr, address router, bytes data)` ready for atomic execution. |
| **What after** (outcome) | (a) Retail makes signal-driven decisions with 60.8% historical accuracy backstop, $0 floor cost. (b) Builders ship onchain-AI-driven prediction markets, lending markets, vault rebalancers, or DEX routers without owning a multi-agent debate stack. |
| **Alternatives** | (a) Cookie-cutter Telegram alpha groups, paid signal services like Bloomberg Terminal, free Twitter alpha. (b) Olas Mech Marketplace (off-chain agent), Brian (intent-only), Chainlink Functions (no LLM consensus), build-your-own. |

## 3. Beachhead segment (Gstack: beachhead-segment)

### Two ICPs, ranked by 4 criteria (burning pain × willingness to pay × winnable share × referral potential)

#### ICP-1 — Somnia Solidity builders who want AI verdicts in their contracts (PRIMARY beachhead)

| Criterion | Score | Why |
|---|---|---|
| Burning pain | 4 | Building a verdict pipeline = solver design + validator selection + LLM cost + reputation system. Hard to bootstrap. Kinetic eliminates 100% of it. |
| Willingness to pay | 5 | These are sophisticated builders. STT/SOMI per call is acceptable economics if it saves 6-month build effort. |
| Winnable share | 5 | Zero competing B2B verdict-marketplace contracts on Somnia. First-mover wins by definition. |
| Referral potential | 5 | Builders talk to builders. One Dreamathon cohort → a dozen builds. Plus Somnia DevRel `@emreyeth` channel. |
| **Total** | **19/20** | **Primary beachhead.** |

The pitch is *narrow*: "If you're shipping a prediction market, vault, or rebalance bot on Somnia, you can outsource your AI verdict to Kinetic via one Solidity call." Show the 30-line code example.

#### ICP-2 — Somnia retail traders / SEA OFW persona (SECONDARY beachhead)

| Criterion | Score | Why |
|---|---|---|
| Burning pain | 3 | Real, but less acute than the builder ICP — Telegram-alpha is "good enough" for many. |
| Willingness to pay | 1 | Free is the only price point that wins retail. Revenue floor must come from agents (ICP-1 + agentic.market). |
| Winnable share | 4 | Maria Reyes persona narrative is tested in the Morph session; reusable. |
| Referral potential | 3 | Word-of-mouth via Discord + Twitter; slower than B2B. |
| **Total** | **11/20** | **Secondary beachhead.** Uses ICP-1 revenue to subsidize. |

This is the *consumer story* that humanizes the pitch. **Don't lead with it for Dreamathon** — Cracked Labs + Supafund are technical reviewers and care more about ICP-1.

## 4. Growth loops (Gstack: growth-loops)

### Loop 1 — Reputation flywheel (Reputation loop)

```
Kinetic verdicts execute → ConvictionEngine resolves correct/incorrect →
  ProofOfAlpha mints tier NFT to user wallet →
    Tier NFT visible on OpenSea + on-chain → social proof →
      More users swipe → more verdicts produced →
        ConvictionEngine has more data → AI accuracy improves →
          Builders trust Kinetic AgentMarket more → more B2B calls →
            More micropayment revenue → product investment →
              Loop continues with better signals
```

**Speed:** Daily granularity (each card resolves in 24h).
**Defensibility:** 5/5 — track record + tier NFTs are non-clonable.

### Loop 2 — Bundle distribution loop (Collaboration loop)

```
Kinetic ships agentic-skill.json manifest →
  agentic.market / Bazaar / A2A discovery surfaces index it →
    Builder agents discover Kinetic as a paid service →
      Some agents pay; some integrate Kinetic into composite bundles →
        Composite bundles drive cross-pollination of users →
          New users see Kinetic in agentic.market featured bundles →
            More direct integration → more bundle authors include Kinetic
```

**Speed:** Weekly (depends on Bazaar indexer cadence).
**Defensibility:** 3/5 — replicable, but the data + accuracy moat compounds.

### Loop 3 — Builder education loop (User-generated loop)

```
Pham publishes "How to consume Kinetic verdicts in your Somnia contract" →
  Builders fork the example → ship their contract →
    They @-mention Kinetic in their build-in-public →
      Their followers discover Kinetic →
        New builders fork the example → ship more contracts →
          Loop continues
```

**Speed:** Slow (weekly–monthly).
**Defensibility:** 4/5 — builder-relationship moat is sticky.

## 5. Monetization (Gstack: monetization-strategy)

### Three revenue lines

| Line | Pricing | Volume hypothesis | Notes |
|---|---|---|---|
| **B2B verdict (`SomniaAgentMarket`)** | 0.5 STT margin per verdict (configurable via `setPricing`) | 100–1000 verdicts/day at maturity | Highest-margin; treasury-controlled |
| **x402 paid API (`/somnia-api/*`)** | $0.001–$0.01/call | 10K–100K calls/day at maturity | Same as Base/Morph rails; agent micropayments |
| **Tier-NFT secondary** | Royalty on OpenSea | Long-tail | ProofOfAlpha tier NFTs (BRONZE/SILVER/GOLD/DIAMOND/SAGE) |

### Revenue floor (worst case) and ceiling (best case)

- **Floor:** Zero retail revenue. Agent-only revenue at 1K calls/day × $0.005 = $5/day = $1.8K/year. Subsistence.
- **Ceiling:** 1K B2B verdicts/day × 0.5 STT (≈ $0.5–$5 depending on SOMI price) + 100K agent calls/day × $0.005 = $1K–$5K/day. Real revenue.

### Revenue subsidizes free retail

The narrative anchor: **"AI agents pay $0.001 per Kinetic call. That micropayment subsidizes Maria Reyes (Cebu OFW) swiping cards for free."** Same content, two surfaces, one revenue model.

## 6. Opportunity Solution Tree (Gstack: opportunity-solution-tree)

```
DESIRED OUTCOME: Kinetic becomes the default agentic-DeFi product on Somnia within 12 months
│
├── Opportunity A: Solidity builders need AI verdicts inside their contracts
│   ├── Solution A1: Ship SomniaAgentMarket on mainnet + 30-line integration example  ← THIS WEEK
│   │   └── Experiment A1a: Deploy 1 reference buyer contract that pays Kinetic and emits verdict
│   ├── Solution A2: Publish "How to consume Kinetic verdicts on Somnia" tutorial
│   │   └── Experiment A2a: Cracked Labs co-publish with Kinetic
│   └── Solution A3: ERC-8004 identity registration (be the canonical Somnia agent)
│       └── Experiment A3a: Deploy 3 ERC-8004 registries to Somnia mainnet  ← THIS WEEK
│
├── Opportunity B: Retail traders want signals with verifiable accuracy
│   ├── Solution B1: Somnia-native landing page on ai.overguild.com/somnia  ← THIS WEEK
│   ├── Solution B2: Maria Reyes / Tagalog persona mode (defer to post-Cohort)
│   └── Solution B3: Tier NFT marketplace listing on OpenSea (already shipped on X Layer; mirror to Somnia)
│
└── Opportunity C: Discoverability via the agent-economy meta-layer
    ├── Solution C1: Rename morph-skill.json → agentic-skill.json with Somnia chain entry  ← THIS WEEK
    ├── Solution C2: Submit to agentic.market when Coinbase indexes chain 5031
    └── Solution C3: Build-in-public on @SomniaDevs and @SomniaEco hashtags  ← DAILY
```

The thick branches (this week) drive Cohort 2 admission. The thin branches (post-Cohort) deepen the moat over months.

## 7. The 7-day sprint plan

### Day 0 (today, Sat May 30) — Inventory + Setup

| Hour | Owner | Task |
|---|---|---|
| H1 | A | Confirm Somnia Agents Platform address `0x037Bb9...6776` is current via the docs quickstart page |
| H1 | B | Open Somnia Discord, request STT testnet faucet from `@emreyeth`; obtain SOMI for mainnet deploy |
| H2 | A | Run `forge test --match-contract SomniaTest --via-ir` — confirm green |
| H2 | B | Read this session's `05-kinetic-build-plan.md` end-to-end; confirm understanding |

### Day 1 (Sun May 31) — Mainnet deploy + Front door rewrite

| Hour | Owner | Task |
|---|---|---|
| H1–3 | A | `forge script script/05_DeploySomnia.s.sol --rpc-url somnia_mainnet --broadcast --via-ir` with mainnet env; capture `deployments/5031.json`; verify on `explorer.somnia.network` |
| H1–4 | B | Rewrite `README.md` top section: lead with **"Kinetic — agentic DeFi on Somnia, the Agentic L1."** Move Uniswap v4 / Morph / Base content to "Multi-rail" section. Preserve the 5,816-prediction stat. |
| H4 | A | Deploy 3 ERC-8004 registries (Identity, Reputation, Validation) to Somnia mainnet; register Kinetic as agent #1 |
| H5 | A | `git tag somnia-mainnet-deploy-v1`, push, build-in-public post #1 (with explorer link) |

### Day 2 (Mon Jun 1) — `/somnia` landing + Skill manifest

| Hour | Owner | Task |
|---|---|---|
| H1–4 | A | Build `frontend/src/pages/Somnia.tsx` — mirror `Morph.tsx` structure: persona (builder ICP-1 + retail ICP-2), 4-rail diagram, live `/api/v2/agent/stats` panel, "Try paying me as a contract" CTA |
| H1–2 | B | Rename `/.well-known/morph-skill.json` to `/.well-known/agentic-skill.json`; expand `chains` array to `[base, morph-hoodi, x-layer, somnia-mainnet, somnia-testnet]`; preserve old URL with 301 redirect |
| H3 | B | Add `/somnia-api/*` to the routes-listed array; update OpenAPI metadata |
| H4 | B | Build-in-public post #2 with screenshot of `/somnia` page + manifest |

### Day 3 (Tue Jun 2) — Reference buyer + live demo

| Hour | Owner | Task |
|---|---|---|
| H1–2 | A | Write `contracts/src/SomniaBuyerExample.sol` — minimal Solidity contract that calls `SomniaAgentMarket.requestVerdict()` and logs the verdict. ≈ 30 lines + a Foundry test. |
| H3–4 | A | Deploy `SomniaBuyerExample` to mainnet; trigger one paid call from a Foundry script; capture tx hashes (request → verdict consensus → callback → emit). |
| H1–4 | B | Record 90-second demo video: open `/somnia` page, click "Try contract pay" CTA, show four explorer tabs (request tx, verdict tx, callback tx, treasury tx). Voice-over: "30 lines of Solidity, one paid verdict, atomic." |

### Day 4 (Wed Jun 3) — Stats endpoint + cross-rail proof

| Hour | Owner | Task |
|---|---|---|
| H1–2 | A | Update `/api/v2/agent/stats` to add `somnia` rail block: `calls_30d`, `revenue_stt_30d`, `verdicts_executed`, `last_verdict_tx` |
| H3 | A | Update health endpoint `/api/health` to expose `somnia_configured`, `somnia_mainnet_chain_id`, `somnia_agent_market_address` |
| H1–3 | B | Write `docs/SOMNIA-DEPLOY.md` (mirror of `MORPH-DEPLOY.md`): chain IDs, env vars, faucet flow, verification steps. ≈ 1500 words. |
| H4 | Both | Build-in-public post #3 with stats endpoint screenshot |

### Day 5 (Thu Jun 4) — Pitch document + application draft

| Hour | Owner | Task |
|---|---|---|
| H1–2 | B | Draft Dreamathon Cohort 2 application paragraph (200 words) — see template in `06-gtm-and-action-list.md` |
| H3–4 | B | Write `docs/SOMNIA-PERSONA-Builder.md` — the ICP-1 builder persona (akin to Maria for Morph) |
| H1–4 | A | Polish the demo video: edit 90s → 2 min, add subtitles, upload to YouTube, embed on `/somnia` page |
| H5 | Both | Build-in-public post #4 (the video) |

### Day 6 (Fri Jun 5) — Tutorial + integration example

| Hour | Owner | Task |
|---|---|---|
| H1–4 | A | Write `docs/SOMNIA-INTEGRATION-TUTORIAL.md` — step-by-step "how to consume Kinetic verdicts in your Somnia contract" with copy-pasteable Solidity. Cite `SomniaBuyerExample.sol`. |
| H1–4 | B | Cross-post tutorial to: dev.to, Hashnode, ai.overguild.com/blog |
| H5 | B | Build-in-public post #5 (the tutorial) |

### Day 7 (Sat Jun 6) — Submit + buffer

| Hour | Owner | Task |
|---|---|---|
| H1–2 | B | Submit Dreamathon application via `dreamathon.supafund.xyz` with: 200-word paragraph, video link, repo link, live URL, X Layer tx, Somnia mainnet tx |
| H3 | A | Email `[email protected]` with the application reference + a polite note pinging DevRel |
| H4 | Both | Build-in-public post #6 (submission live) — final post anchors the cadence |

**Total: ~5–7 person-days across 7 calendar days. 2 builders parallel; reduce to 1 with 1.5x calendar.**

## 8. Code-delta summary (concrete diffs)

### Net-new code

| File | Lines | Purpose |
|---|---|---|
| `frontend/src/pages/Somnia.tsx` | ~250 | Somnia-native landing page |
| `contracts/src/SomniaBuyerExample.sol` | ~40 | 30-line integration example for ICP-1 |
| `contracts/test/SomniaBuyerExample.t.sol` | ~50 | Foundry test for the buyer |
| `contracts/script/06_DeployERC8004.s.sol` | ~100 | Deploy 3 ERC-8004 registries to Somnia |
| `frontend/public/.well-known/agentic-skill.json` | ~50 | Renamed skill manifest with chains[] expanded |
| `docs/SOMNIA-DEPLOY.md` | ~250 | Mirror of MORPH-DEPLOY.md |
| `docs/SOMNIA-INTEGRATION-TUTORIAL.md` | ~400 | Builder tutorial |
| `docs/SOMNIA-PERSONA-Builder.md` | ~300 | ICP-1 persona doc |
| **Total net new** | **~1,440** | |

### Edit-only

| File | Edit |
|---|---|
| `README.md` | Top section rewrite: lead with Somnia |
| `backend/app/agent_api.py` | Add `somnia` rail to `/api/v2/agent/stats` |
| `backend/app/main.py` (or wherever health is) | Add `somnia_configured` to `/api/health` |

## 9. Pre-mortem (Gstack: pre-mortem)

What goes wrong, and how we mitigate.

| Risk | Severity | Probability | Mitigation |
|---|---|---|---|
| **Tigers (real problems)** | | | |
| Mainnet deploy fails (gas, RPC, env) | High | Medium | Deploy script tested on testnet; do a dry run first; use Validation Cloud RPC as fallback |
| Somnia Agents Platform address changed | High | Low | Verify against docs quickstart page on Day 0 |
| ERC-8004 registry contract mismatch with Eth mainnet version | Medium | Medium | Use the canonical EIP-8004 reference repo; verify bytecode against Polygon's deployment |
| Demo video records but `target.call(data)` fails on mainnet (LI.FI router not whitelisted yet) | High | Medium | Day 0: whitelist `MockUSDC` as fallback target for the demo; LI.FI integration as separate post-submit task |
| Build-in-public posts get zero traction | Low | Medium | Tag `@SomniaDevs`, `@SomniaEco`, `@CrackedLabsXYZ`, `@supafund_xyz` directly; lead with the on-chain tx hash |
| **Paper Tigers (overblown concerns)** | | | |
| Cohort 2 quota fills before submission | Low | Low | Apps reviewed continuously, not first-come; quality over speed |
| Kinetic perceived as "Morph project" | Low | Low | Multi-rail story explicitly counters; `/somnia` page leads |
| **Elephants (unspoken worries)** | | | |
| Pham burns out trying to ship before Aug 31 | Medium | Medium | Sprint is 7 days, not 7 weeks; defer Phase 2 items |
| Submitting to multiple programs (Dreamathon + Morph + Stellar SCF + Fhenix Buildathon) dilutes focus | High | High | **Ship Morph first (already in progress), then Somnia, then evaluate Stellar/Fhenix.** One Cohort at a time. |

## 10. Take-aways

- The 7-day sprint is **mostly already-done work surfaced cleanly** — repo state is the heaviest lift; the rewrites + 1 new contract + 2 deploys are quick.
- The 4 anchor pitches (`SomniaAgentMarket` + 5,816 track record + ERC-8004 first-mover + `/somnia` page) carry the application alone. Everything else is bonus.
- **Day 1 (mainnet deploy + README rewrite) is the highest-leverage day.** If only one day is shipped, ship Day 1.
- Read `06-gtm-and-action-list.md` next for the Dreamathon application paragraph + 7-day execution checklist + post-submit follow-on.
