# 2026-06-08 — Kinetic × Prophecy.social PRD package

**Topic:** Kinetic
**Date:** 2026-06-08
**Slug:** kinetic-prophecy-card-generator-prds
**Owner:** Pham (BD/builder)
**Methodology:** Gstack 15-frame universal playbook + AutoResearch 8-segment scan + Kinetic source-code analysis (`/Users/phamdat/initia/signal/`) + Somnia primary sources (5 ingested today) + Prophecy.social primary source (Somnia blog post, ingested today)
**Trigger:** *"Make full PRDs with detail tasks to implement card generator services for Kinetic using prediction data, market data from Prophecy in Somnia network"* — extension of the morning's v2 Somnia-Native Edition session ([`../2026-06-08-kinetic-v2-somnia-native-edition/`](../2026-06-08-kinetic-v2-somnia-native-edition/)) that turns the discovered prophecy.social composability surface into a shippable PRD package.

---

## Locked sentence (one-paragraph thesis)

> **Prophecy.social already runs the most expensive parts of agentic prediction markets — market creation, AI-agent resolution, public receipts — for free, on the same chain Kinetic v2 ships on. Kinetic doesn't compete; it composes. We add a 5-minute path: read prophecy.social markets via Somnia native primitives, run Kinetic's multi-agent debate on each, mint the result as a swipeable card with the prophecy.social market ID embedded, settle Kinetic swipers reactively when prophecy.social resolves. Two products on Somnia, one canonical agentic-prediction stack, zero new resolution infrastructure to build.**

---

## What ships (the 5 PRDs)

These PRDs add **~12 hours of marginal engineering** to the v2 Somnia-Native Edition 11-day sprint (Jun 23 → Jul 3). They piggyback on the same contracts + backend files already planned for v2.

| # | PRD | Scope | Marginal effort |
|---|---|---|---|
| 0 | Master ([`02-PRD-master.md`](./02-PRD-master.md)) | Problem + objectives + segments + value props + sub-PRD index + acceptance criteria for the package as a whole | doc only |
| A | Prophecy.social on-chain reader ([`03-PRD-A-prophecy-reader.md`](./03-PRD-A-prophecy-reader.md)) | New `prophecy_social_reader.py` backend module — pulls open + resolved markets from Prophecy contracts via web3 reads + JSON API Request agent fallback | ~3h |
| B | Reactive bridge contract ([`04-PRD-B-reactive-bridge.md`](./04-PRD-B-reactive-bridge.md)) | New `KineticProphecyBridge.sol` — subscribes to Prophecy `MarketResolved` events via Somnia reactive Solidity, auto-triggers Kinetic settlement | ~4h |
| C | Prophecy-aware card pipeline ([`05-PRD-C-card-pipeline.md`](./05-PRD-C-card-pipeline.md)) | New `prophecy_card_pipeline.py` + extension of `somnia_card_pipeline.py` — generates a Kinetic card from each Prophecy market, layers Kinetic's multi-agent verdict on top of Prophecy's market odds | ~3h |
| D | Resolution sync + frontend ([`06-PRD-D-resolution-sync-and-frontend.md`](./06-PRD-D-resolution-sync-and-frontend.md)) | Settle Kinetic swipers when Prophecy resolves; new `/somnia/prophecy` frontend route showing the Kinetic-on-top-of-Prophecy card deck | ~2h |

**Total marginal: ~12 hours.** Combined with v2 Somnia-Native Edition: **~91 hours engineering + ~14h docs/BD = ~105h over 11 days.** Still ~9.5h/day average, achievable.

---

## How the work threads into the v2 sprint

```
v2 Somnia-Native Edition sprint (Jun 23 → Jul 3) — already planned
├── Day 1   PRD-A asset registry + types               ← v2
├── Day 2-3 SomniaCardGenerator + agent_engine_somnia  ← v2
│           ┊
│           ┊  + this package's PRD-A prophecy_social_reader.py (3h)
│           ┊    starts during Day 3 evening
│           ┊
├── Day 4   KineticCardNFT.sol                          ← v2
├── Day 5-6 KineticSwipeRegistry.sol                    ← v2
│           ┊
│           ┊  + this package's PRD-B KineticProphecyBridge.sol (4h)
│           ┊    on Day 6
│           ┊
├── Day 7-8 KineticReactiveResolver.sol                 ← v2
│           ┊
│           ┊  + this package's PRD-C prophecy_card_pipeline.py (3h)
│           ┊    on Day 8
│           ┊
├── Day 9   KineticAgentNFT.sol                         ← v2
│           ┊
│           ┊  + this package's PRD-D /somnia/prophecy frontend (2h)
│           ┊    on Day 9
│           ┊
├── Day 10  Mainnet 5031 deploy of all contracts        ← v2 (now includes KineticProphecyBridge)
└── Day 11  README + Substack + BD outreach              ← v2 (Substack #2 now mentions Prophecy integration as a key feature)
```

**No new sprint days. No new contracts beyond v2 + 1.** The integration is structurally additive.

---

## Files in this session

```
2026-06-08-kinetic-prophecy-card-generator-prds/
├── README.md                                       ← you are here
├── 01-prophecy-discovery-and-data-model.md         ← AutoResearch findings + ABI hypothesis + Day-1 verification checklist
├── 02-PRD-master.md                                ← master orchestrator PRD
├── 03-PRD-A-prophecy-reader.md                     ← FULL PRD — backend reader module + tasks
├── 04-PRD-B-reactive-bridge.md                     ← FULL PRD — Solidity contract + tasks
├── 05-PRD-C-card-pipeline.md                       ← FULL PRD — card generation pipeline + tasks
├── 06-PRD-D-resolution-sync-and-frontend.md        ← FULL PRD — settlement + UI + tasks
├── 07-implementation-tasklist.md                   ← Consolidated day-by-day task list across all 5 PRDs
└── 08-gstack-15-frame-scorecard.md                 ← Score the package on Garry Tan's frames
```

---

## Why this is Gstack-clean (the 5 strongest frames)

Per the full 15-frame scorecard in [`08-gstack-15-frame-scorecard.md`](./08-gstack-15-frame-scorecard.md), aggregate score is **44/45** — slightly above the v2 Somnia-Native Edition's 42/45 because composability + contrarian-defensible both lift to full marks.

| Frame | Score | Why |
|---|---|---|
| **Frame 12 — Composability** | 3/3 | Two Somnia products composing into a single canonical stack, zero contracts duplicated, every resolution mechanism reused |
| **Frame 15 — Contrarian-defensible** | 3/3 | Consensus says "Kinetic + Prophecy = competitors." Contrarian: they're complementary layers (market + curation + execution), proven by the architectural fit |
| **Frame 9 — Tail optionality** | 3/3 | If Prophecy.social hits 100K users, Kinetic captures the swipe-deck UX layer for free. If Prophecy stagnates, Kinetic's own card pipeline is unaffected. |
| **Frame 11 — Convenience moat** | 3/3 | User opens `kinetic.somnia.run/prophecy`, sees prophecy.social markets as swipeable Kinetic cards. The bare-metal alternative is "go to prophecy.social, hunt for a market, place a stake." Kinetic compresses to a single swipe. |
| **Frame 6 — Reflexive loop** | 3/3 | Every prophecy.social market resolution → reactive Kinetic card resolution → Kinetic reputation update → discovered users find Kinetic cards → users back-trace to prophecy.social to stake PST. Both products' on-chain activity grows together. |

---

## Critical assumption + Day-1 verification

The ONE assumption this package depends on:

> **Prophecy.social contracts are deployed on Somnia mainnet 5031, are publicly readable, and emit `MarketCreated` + `MarketResolved` events with inspectable shape.**

This is highly likely (the Somnia blog post explicitly says "outcomes recorded permanently on Somnia") but the contract addresses are not yet listed in the public Somnia smart-contracts directory. **The first task on Day 1 of the sprint is contract discovery via `browser.somnia.network`.** Full verification checklist is in [`01-prophecy-discovery-and-data-model.md`](./01-prophecy-discovery-and-data-model.md).

If contract addresses prove unreadable or Prophecy.social uses an off-chain database that's only partially mirrored on-chain, the package falls back to **JSON API Request agent against prophecy.social's REST endpoints** (Path 3 in the previous session's response). All 5 PRDs include this fallback — **no rebuild required, just a config flag.**

---

## Sprint integration with the v2 Somnia-Native Edition

This session is a **superset / refinement** of [`../2026-06-08-kinetic-v2-somnia-native-edition/`](../2026-06-08-kinetic-v2-somnia-native-edition/). Specifically:

- v2 ships a Kinetic-only card pipeline. **This package extends that pipeline to consume prophecy.social as a market data source** — making each card map 1:1 onto a prophecy.social market.
- v2 already ships `SomniaCardGenerator.sol`. **This package adds `KineticProphecyBridge.sol`** as a peer contract that imports + calls `SomniaCardGenerator`.
- v2 already ships `KineticReactiveResolver.sol`. **This package extends the reactive resolution code path** to also handle Prophecy `MarketResolved` events.

**The result:** Kinetic v2 ships with two card categories on Day 11:
1. **Native Kinetic cards** — generated from CoinGecko + DeFiLlama via Somnia LLM Inference agent (the v2 anchor)
2. **Prophecy-sourced cards** — generated from prophecy.social market data + layered with Kinetic verdict (this package)

The Substack #2 launch post moves from *"We rebuilt our content engine on Somnia"* → *"We rebuilt our content engine on Somnia AND wired into prophecy.social — every prediction-market on Somnia is now a Kinetic swipe card."*

---

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Verify Prophecy.social = Somnia ecosystem product (not external) | ✅ done — Somnia blog post Apr 29 2026 | Pham |
| AutoResearch on Prophecy contract surface | ✅ done — see [`01`](./01-prophecy-discovery-and-data-model.md) | Pham |
| Write master PRD | ✅ done — see [`02`](./02-PRD-master.md) | Pham |
| Write PRDs A-D (full) | ✅ done — see [`03`-`06`] | Pham |
| Write consolidated implementation tasklist | ✅ done — see [`07`](./07-implementation-tasklist.md) | Pham |
| Gstack 15-frame scoring | ✅ done — see [`08`](./08-gstack-15-frame-scorecard.md); aggregate 44/45 | Pham |
| Update topic + workspace READMEs | TODO immediately | Pham |
| **Day 1 of sprint (Tue Jun 23):** verify Prophecy contracts on `browser.somnia.network` | TODO | Pham |
| **Day 11 of sprint (Fri Jul 3):** mainnet ship + Substack #2 + Prophecy team DM | TODO | Pham |
