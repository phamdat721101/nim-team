# 02 — PRD-Master: Kinetic × Prophecy.social card generator integration

**Status:** Approved (this BD-team substrate); **Engineering PRDs ship to** `/Users/phamdat/initia/signal/docs/PRDs/PRD-Prophecy-*.md` on Day 1 of sprint.
**Owner:** Pham
**Sprint:** v2 Somnia-Native Edition (Jun 23 → Jul 3 2026), this package adds ~12h marginal effort.
**Methodology:** Gstack 15-frame universal playbook + AutoResearch + source-grounded.

---

## 1 — Problem Statement

Kinetic v2 Somnia-Native Edition (sister session [`../2026-06-08-kinetic-v2-somnia-native-edition/`](../2026-06-08-kinetic-v2-somnia-native-edition/)) ships a fully-Somnia-native card pipeline that generates **crypto-only cards** from CoinGecko + DeFiLlama. **Three gaps remain after v2 ships:**

1. **No prediction-market category.** Kinetic's verdicts are APE/FADE on token price moves. Real-world events (sports outcomes, election results, cultural moments) are out of reach because Kinetic has no resolution oracle for non-price events.
2. **Resolution infrastructure for non-price events would cost months to build.** A registry of trusted judges, a dispute system, evidence aggregation, agent voting — all expensive.
3. **The single most aligned product on Somnia (prophecy.social) already does all of this for free.** Prophecy.social ships markets in sports/crypto/politics/culture, AI-agent resolution with public receipts, and is on the same chain Kinetic v2 is targeting. **Not integrating with prophecy.social is leaving free, validated infrastructure on the table.**

The structural read: **Kinetic doesn't need to build a prediction-market product. Kinetic needs to build the swipe-deck UX layer on top of prophecy.social's market layer.**

---

## 2 — Objectives (measurable)

By Day 11 of the v2 sprint (Fri Jul 3 2026):

| # | Objective | Measure |
|---|-----------|---------|
| O1 | Prophecy.social markets readable from Kinetic backend on Somnia mainnet 5031 | `prophecy_social_reader.fetch_open_markets()` returns ≥10 live markets |
| O2 | `KineticProphecyBridge.sol` deployed to mainnet 5031 with reactive subscription to `MarketResolved` events | Contract address recorded in `contracts/deployments/5031.json`; one test resolution propagation observed |
| O3 | Kinetic card pipeline generates a swipeable card from any prophecy.social market on demand | `prophecy_card_pipeline.generate(market_id)` returns Card object with Kinetic verdict layered on top of Prophecy odds |
| O4 | When a prophecy.social market resolves, all Kinetic swipers on the matching card have reputation auto-updated within 60 seconds | Mainnet test: 1 market resolves, ConvictionEngine state reflects within 60s |
| O5 | `/somnia/prophecy` frontend route renders prophecy.social markets as Kinetic card deck | URL serves cards; APE/FADE swipes record to Kinetic on-chain swipe registry |

By Day 90 (Fri Sep 4 2026):

| # | Objective | Measure |
|---|-----------|---------|
| O6 | At least 100 Kinetic cards generated from prophecy.social markets, distributed across 4 categories | Database count |
| O7 | Public composability post — Kinetic + Prophecy + Somnia three-product stack — published with both teams' approval | Substack / blog co-publish |
| O8 | First DM-to-partnership conversion with prophecy.social team | Signed co-marketing intent (no $ required for v1) |

---

## 3 — User Segments

| Segment | Description | Why they win with this integration |
|---|---|---|
| **Kinetic existing user** | Uses Kinetic for crypto APE/FADE on Initia / Base / Morph / Somnia-native cards | Now also gets sports/politics/culture cards in the same swipe deck — no new app to learn |
| **Prophecy.social existing user** | Stakes PST on prophecy.social for prediction markets | Discovers Kinetic's curated swipe-deck UX as a faster way to browse + bet on Prophecy markets |
| **Somnia ecosystem builder** | Wants to compose with Somnia's promoted "Markets with AI resolution" use case | Sees Kinetic + Prophecy as a model for stackable agentic-DeFi products |
| **Cohort 2 reviewer (Cracked Labs)** | Evaluating Kinetic for Dreamathon Cohort 2 admission | Sees that Kinetic doesn't just consume Somnia primitives but composes with named ecosystem partners |

---

## 4 — Value Propositions

| Audience | Value |
|---|---|
| Kinetic users | "Same swipe deck. Now sports, politics, and culture too. AI-resolved by Somnia validators, not by us." |
| Prophecy.social team | "We built the deck UX layer your product needs. Zero work on your side. We attribute every Kinetic-driven stake back to your platform via market ID." |
| Cracked Labs / Dreamathon | "Not 'a Somnia product' — a Somnia product that composes with another named Somnia product. The first stack, not the first app." |
| Somnia DevRel | "Validates the 'Markets with AI resolution' use case with a real downstream consumer." |
| Pham's BD AI | "Wider card surface = more BD signal generation per day." |

---

## 5 — Solution Architecture (one-page schematic)

```
                       ┌────────────────────────────────────────────┐
                       │   prophecy.social (Somnia mainnet 5031)    │
                       │   PSTToken.sol + ProphecyMarket.sol +      │
                       │   ResolutionAgentRegistry.sol               │
                       │   • Markets in sports/crypto/politics/cult │
                       │   • AI-agent consensus resolution          │
                       │   • Soulbound PST stakes                    │
                       └────────────────┬───────────────────────────┘
                                        │
                  ┌─────────────────────┼─────────────────────┐
                  │ READ                │ EVENTS              │ RESOLVE
                  ▼                     ▼                     ▼
       ┌───────────────────┐ ┌─────────────────────┐ ┌───────────────────┐
       │ PRD-A             │ │ PRD-B               │ │ PRD-D              │
       │ prophecy_social   │ │ KineticProphecyBridge│ │ Resolution sync   │
       │ _reader.py        │ │ .sol (reactive)     │ │ + ConvictionEngine │
       │ • web3 reads      │ │ • subscribes to     │ │   reputation update│
       │ • JSON API agent  │ │   MarketResolved    │ │ • reward NFTs      │
       │   fallback        │ │ • triggers Kinetic  │ │   minted to winners│
       └────────┬──────────┘ │   resolver          │ └────────┬───────────┘
                │             └──────────┬──────────┘          │
                │                        │                     │
                ▼                        ▼                     ▼
       ┌────────────────────────────────────────────────────────────────┐
       │   Kinetic backend (signal/backend, port 8001 + 8002)           │
       │                                                                │
       │   PRD-C: prophecy_card_pipeline.py                             │
       │   • Stage 1: pull market data (PRD-A reader)                   │
       │   • Stage 2: pure-logic signal analysis (verdict bias)          │
       │   • Stage 3: Somnia LLM Inference agent — "should APE on YES?"  │
       │   • Stage 4: visual (on-chain SVG with Prophecy logo + odds)   │
       │   • Stage 5: assemble + mint via SomniaCardGenerator.sol       │
       │                                                                │
       │   New card metadata field: prophecy_market_id (uint256)        │
       │   Existing 5-stage pipeline reused; just data source swapped    │
       └────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
       ┌────────────────────────────────────────────────────────────────┐
       │   Frontend (kinetic.somnia.run/prophecy)                       │
       │   PRD-D: New route                                              │
       │   • Swipe deck filtered to Prophecy-sourced cards               │
       │   • Each card shows: Kinetic APE/FADE + Prophecy YES/NO odds   │
       │   • "Stake on Prophecy" CTA links to prophecy.social market    │
       │   • Resolution receipt URL embedded for transparency           │
       └────────────────────────────────────────────────────────────────┘
```

---

## 6 — Acceptance criteria (the package as a whole ships when)

- [ ] Day 1 contract verification complete; addresses + ABI saved
- [ ] All 5 PRDs (A through D + master) approved by Pham
- [ ] All implementation tasks in [`07-implementation-tasklist.md`](./07-implementation-tasklist.md) done
- [ ] Mainnet 5031 has both v2 contracts and `KineticProphecyBridge.sol`
- [ ] Smoke test: generate 5 Kinetic cards from prophecy.social markets, swipe APE on each, observe one resolve, see ConvictionEngine reputation update
- [ ] Substack #2 published, mentions Prophecy integration as a key feature
- [ ] DM sent to prophecy.social team via Somnia DevRel intro

---

## 7 — Out-of-scope (explicit non-goals for this package)

| Item | Why excluded | Where it lands |
|---|---|---|
| Kinetic creating prophecy.social markets programmatically | Adds bidirectional complexity; v3 candidate | v3 |
| Kinetic settling stakes back into PST on Prophecy | PST is soulbound; Kinetic users may not have PST balances | v3 / never (architectural mismatch) |
| Branded cards (MLB / Universal Music) via prophecy.social | Brand IP belongs to MSquared, not Prophecy | v2.5 — separate MSquared partnership track |
| Kinetic-curated dispute resolution | Prophecy already has multi-agent consensus; building parallel infra is anti-composability | never |
| Off-chain prophecy.social mirror in Postgres | Adds maintenance burden; on-chain reads are sub-second on Somnia | never |

---

## 8 — Risks + Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Prophecy contracts are not publicly readable | Low | High | Fallback to JSON API Request agent against prophecy.social REST endpoints (PRD-A includes both paths) |
| Prophecy ABI differs from inferred shape | Medium | Low | All function calls in PRD-A go through a JSON ABI file; replacing function names is a 1-file edit |
| Reactive Solidity not yet stable on Somnia | Medium | Medium | PRD-B includes a polling-based fallback (`backend/app/prophecy_event_poller.py`) that's structurally identical |
| Prophecy.social team blocks integration via ToS | Very Low | High | All reads are on-chain or against publicly-served HTTP endpoints — no auth bypass; if blocked, pivot to an SDK partnership conversation |
| Mainnet ship delay cascades into v2 sprint | Medium | Medium | This work is structurally additive; if delayed, v2 ships without Prophecy and this package becomes v2.1 |

---

## 9 — Cross-references

- **Sister session (v2 anchor):** [`../2026-06-08-kinetic-v2-somnia-native-edition/`](../2026-06-08-kinetic-v2-somnia-native-edition/)
- **AutoResearch + Somnia state:** [`../2026-06-08-kinetic-v2-somnia-native-edition/01-agentic-market-and-somnia-state-2026-06-08.md`](../2026-06-08-kinetic-v2-somnia-native-edition/01-agentic-market-and-somnia-state-2026-06-08.md)
- **Discovery + data model (this package):** [`./01-prophecy-discovery-and-data-model.md`](./01-prophecy-discovery-and-data-model.md)
- **Sub-PRDs A-D:** [`./03-PRD-A-prophecy-reader.md`](./03-PRD-A-prophecy-reader.md), [`./04-PRD-B-reactive-bridge.md`](./04-PRD-B-reactive-bridge.md), [`./05-PRD-C-card-pipeline.md`](./05-PRD-C-card-pipeline.md), [`./06-PRD-D-resolution-sync-and-frontend.md`](./06-PRD-D-resolution-sync-and-frontend.md)
- **Implementation task list:** [`./07-implementation-tasklist.md`](./07-implementation-tasklist.md)
- **Gstack scorecard:** [`./08-gstack-15-frame-scorecard.md`](./08-gstack-15-frame-scorecard.md)
