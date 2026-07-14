# 07 — Consolidated implementation tasklist (day-by-day)

This file collapses tasks from PRDs A through D into the **v2 Somnia-Native Edition sprint timeline** (Tue Jun 23 → Fri Jul 3 2026). Each Prophecy task is slotted into existing v2 sprint days where it has slack room.

**Total marginal effort:** ~12 hours layered on top of v2's ~79h engineering, distributed across days 1, 3, 6, 8, 9, 10, 11.

---

## Day 1 (Tue Jun 23) — v2 PRD-A asset registry + Prophecy contract discovery

### v2 sprint work (existing, ~6h)
- v2 PRD-A: SomniaCardGenerator.sol asset registry + types + amendment gates + tests

### Prophecy work (this package, ~1h)

- [ ] **A1** — Day-1 Prophecy contract discovery via `browser.somnia.network`
  - Search "PST" + "prophecy" on explorer
  - Verify deployment date matches Apr 29 2026
  - Save `PROPHECY_MARKET_ADDRESS`, `PROPHECY_PST_TOKEN_ADDRESS` to `signal/backend/.env`
  - Save ABI JSONs to `signal/backend/app/abis/`
  - Verify `MarketResolved` event topic hash
  - **If contracts not found:** capture HTTP API endpoints from prophecy.social DevTools network tab; document in `signal/backend/docs/prophecy_api_notes.md`
- [ ] **A2** — Define `prophecy_types.py` dataclasses (ProphecyCategory, MarketStatus, ProphecyMarket, ResolutionReceipt)

**End of Day 1:** Prophecy contract addresses verified, ABIs in repo, types ready for use.

---

## Day 2 (Wed Jun 24) — v2 PRD-A SwapClient curve enumeration

### v2 sprint work (existing, ~6h)
- v2 PRD-A: agent_engine_somnia.py multi-agent debate adapter
- v2 PRD-A: somnia_card_pipeline.py 5-stage pipeline scaffolding

### Prophecy work
- (none — pure v2 day)

---

## Day 3 (Thu Jun 25) — v2 PRD-A continuation + Prophecy reader implementation

### v2 sprint work (existing, ~5h)
- v2 PRD-A: integration tests for Somnia LLM Inference agent calls

### Prophecy work (this package, ~3h)

- [ ] **A3** — Direct contract reader (`prophecy_social_reader.py`)
  - Lazy web3 client init
  - Load ABI from JSON
  - `_fetch_market_struct` + `_decode_market`
  - `fetch_market(market_id)` with 60s cache
  - `fetch_open_markets(category, limit)` with batch read
- [ ] **A4** — Resolution receipt parser
  - URI fetcher (HTTPS + IPFS gateway round-robin)
  - Parse JSON → `ResolutionReceipt`
  - Indefinite cache for resolved
- [ ] **A5** — Recent resolutions via `getLogs`
- [ ] **A6** — JSON API agent fallback path
- [ ] **A7** — Caching layer
- [ ] **A8** — Health check endpoint integration
- [ ] **A9** — Tests (mocked)

**End of Day 3:** Prophecy backend reader fully functional, tests passing.

---

## Day 4 (Fri Jun 26) — v2 PRD-B KineticCardNFT.sol

### v2 sprint work (existing, ~6h)
- v2 PRD-B: KineticCardNFT.sol with on-chain SVG render
- v2 PRD-B: tests + tokenURI helpers

### Prophecy work
- (none — pure v2 day)

---

## Day 5 (Sat Jun 27) — v2 PRD-C KineticSwipeRegistry.sol

### v2 sprint work (existing, ~6h)
- v2 PRD-C: KineticSwipeRegistry.sol records APE/FADE on-chain
- v2 PRD-C: backend swipe indexer

### Prophecy work
- (none — pure v2 day)

---

## Day 6 (Sun Jun 28) — v2 PRD-C continuation + KineticProphecyBridge.sol

### v2 sprint work (existing, ~4h)
- v2 PRD-C: leaderboard endpoint reads from KineticSwipeRegistry events
- v2 PRD-C: tests

### Prophecy work (this package, ~4h)

- [ ] **B1** — Verify Somnia reactive Solidity syntax (read docs.somnia.network/developer)
- [ ] **B2** — Write `KineticProphecyBridge.sol`
  - Storage: `prophecyToKineticCard`, `resolutionPropagated`, `authorizedBinders`
  - `bindMarketToCard` (permissioned)
  - `onProphecyMarketResolved` (reactive entry point)
  - `triggerResolution` (manual fallback)
  - `_propagate` (internal)
  - `_verifyOutcomeOnChain` (defense in depth)
- [ ] **B3** — Modify `KineticReactiveResolver.sol` (v2 contract)
  - Add `PROPHECY_BRIDGE` field
  - Add `resolveProphecyCard` function
  - Refactor `_settleSwipers` for reuse
- [ ] **B4** — Tests for bridge contract

**End of Day 6:** Bridge contract complete, tested, ready for mainnet deploy on Day 10.

---

## Day 7 (Mon Jun 29) — v2 PRD-D KineticReactiveResolver.sol

### v2 sprint work (existing, ~6h)
- v2 PRD-D: KineticReactiveResolver.sol reactive subscription to oracle events
- v2 PRD-D: tests for native card resolution path

### Prophecy work
- (none — pure v2 day)

---

## Day 8 (Tue Jun 30) — v2 PRD-D continuation + Prophecy card pipeline

### v2 sprint work (existing, ~3h)
- v2 PRD-D: hybrid mode fallback (scheduler.py retained as backup)
- v2 PRD-D: integration tests

### Prophecy work (this package, ~3h)

- [ ] **C1** — Pipeline scaffolding (`prophecy_card_pipeline.py`)
- [ ] **C2** — Stage 1 Harvest (calls `prophecy_social_reader.fetch_market`)
- [ ] **C3** — Stage 2 Signal analysis (pool imbalance, time remaining)
- [ ] **C4** — Stage 3 Multi-agent debate
  - 5 prompt templates per category
  - Sequence the LLM Inference calls via SomniaSignalAgent
- [ ] **C5** — Stage 4 On-chain SVG (modify SomniaCardGenerator.sol)
- [ ] **C6** — Stage 5 Assemble + mint + bind
- [ ] **C7** — Batch generator
- [ ] **C8** — Pipeline mode dispatch in v2 somnia_card_pipeline.py
- [ ] **C9** — Configuration in config.py
- [ ] **C10** — Tests (mocked)

**End of Day 8:** Prophecy card pipeline functional. Can generate `KineticCard` from any open Prophecy market.

---

## Day 9 (Wed Jul 1) — v2 PRD-E KineticAgentNFT.sol + Prophecy frontend + sync

### v2 sprint work (existing, ~6h)
- v2 PRD-E: KineticAgentNFT.sol transferable agent config
- v2 PRD-E: agent_nft_helpers.py + frontend mint modal

### Prophecy work (this package, ~2h)

- [ ] **B6** — Card pipeline backend hook into `KineticProphecyBridge.bindMarketToCard`
- [ ] **B7** — Polling fallback (`prophecy_event_poller.py`) — wired into scheduler_worker.py
- [ ] **D1** — Prophecy resolution listener (`prophecy_resolution_listener.py`)
- [ ] **D2** — Swiper notifications on resolution
- [ ] **D3** — Backend endpoint `GET /api/cards/prophecy`
- [ ] **D4** — Extended `GET /api/cards/{id}` to include Prophecy fields

**End of Day 9:** Backend resolution flow + endpoints complete.

---

## Day 10 (Thu Jul 2) — Mainnet deploy + frontend

### v2 sprint work (existing, ~4h)
- v2 PRD-F day 1: mainnet 5031 deploy of all v2 contracts
- v2 PRD-F: smoke test scripts

### Prophecy work (this package, ~2h)

- [ ] **B5** — Extend `06_DeploySomniaV2.s.sol` to deploy `KineticProphecyBridge`
  - Pass real Prophecy contract addresses from Day-1
  - Authorize Kinetic backend hot wallet as binder
  - Update `KineticReactiveResolver.PROPHECY_BRIDGE` via setter
- [ ] **D5** — Frontend `ProphecyDeckPage.tsx`
- [ ] **D6** — `useProphecyCards` hook
- [ ] **D7** — `ProphecyCard.tsx` component
- [ ] **D8** — `ProphecyOddsBar.tsx` component
- [ ] **D9** — `ResolutionReceiptModal.tsx`
- [ ] **D10** — Leaderboard tabs (native / prophecy / all)
- [ ] **D11** — Update `SomniaPage.tsx` with link to `/somnia/prophecy`

**End of Day 10:** Everything deployed to mainnet 5031, frontend rendering Prophecy cards.

---

## Day 11 (Fri Jul 3) — Polish + Substack #2 + ship

### v2 sprint work (existing, ~6h)
- v2 PRD-F day 2: README rewrite + Substack #2 + Dreamathon application drafted

### Prophecy work (this package, ~1h slack)

- [ ] Smoke test: generate 5 Kinetic cards from prophecy.social markets
- [ ] Swipe APE on each via mainnet
- [ ] Wait for one to resolve (or use a prior resolved one for backfill test)
- [ ] Verify ConvictionEngine reputation update propagates
- [ ] Update Substack #2 to mention Prophecy integration prominently:
  > *"And we wired into prophecy.social — Somnia's free-to-play prediction market. Every prophecy.social market is now a Kinetic swipe card. Two products composing into one canonical agentic-prediction stack on Somnia."*
- [ ] Send DM to prophecy.social team via Somnia DevRel intro

**End of Day 11:** v2 + Prophecy package shipped. Mainnet deployments complete. Substack live. Partner DM sent.

---

## Buffer days (Sat Jul 4, Sun Jul 5)

Reserved for:
- Mainnet smoke test issues
- Substack copy iteration
- Dreamathon Cohort 2 application polish
- Prophecy team partnership conversation if it lands warm

---

## Submit Day (Mon Jul 6)

- [ ] Submit Dreamathon Cohort 2 application (now mentions Prophecy integration as proof of composability)
- [ ] Send 7 partner DMs (including a fresh one to prophecy.social team)

---

## Total marginal task accounting

| PRD | Tasks | Effort |
|---|---|---|
| A | A1-A9 | ~5h (3h marginal in slack) |
| B | B1-B7 | ~5h (4h marginal in slack) |
| C | C1-C10 | ~4.5h (3h marginal) |
| D | D1-D11 | ~5h (2h marginal — heavy frontend reuse) |
| **Total** | **37 tasks** | **~19.5h gross / ~12h marginal** |

The marginal estimate is conservative because many tasks (A2, B6, C8, C9, D2, D10, D11) explicitly land in slack time created by reusing v2 patterns. Ship target on time without sprint extension.

---

## Daily standup checklist

For each sprint day, the engineer asks:

1. **Did the v2 task land?** (Critical-path)
2. **Did the Prophecy task land?** (Additive)
3. **If Prophecy task slipped:** is the v2 critical-path affected? (Almost always no — this work is structurally additive)
4. **Update this file:** check off completed tasks, leave incomplete ones for tomorrow

---

## What ships if Prophecy work falls behind

Sequencing fallback (in order of "drop priority" — drop these first if behind):

1. **D11** (Somnia page link) — cosmetic, ships on Day 12 if needed
2. **D10** (leaderboard tabs) — UX nice-to-have
3. **D9** (receipt modal) — adds depth but not core
4. **B7** (polling fallback) — only matters if reactive Solidity isn't stable
5. **D5-D8** (full frontend deck) — core UX; delay only if mainnet deploy issues
6. **A1-A9 + B1-B5 + C1-C10** — the core integration; **NEVER drop**

If everything below D5 ships but D5-D11 slip to Day 12-13, the integration is functional (Prophecy cards generatable + bound + resolvable on-chain) but lacks frontend UX. v2.0.1 patch (Day 16, Jul 13) catches up.
