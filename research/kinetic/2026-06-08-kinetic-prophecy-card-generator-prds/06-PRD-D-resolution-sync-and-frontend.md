# 06 — PRD-D: Resolution sync + frontend (`/somnia/prophecy` route)

**Component:** Backend resolution handler + frontend route
**Owner:** Pham
**Dependencies:** PRD-A (reader) + PRD-B (bridge) + PRD-C (card pipeline) + v2's `KineticReactiveResolver.sol` + frontend `SomniaPage.tsx`
**Sprint slot:** Day 9 (2h marginal effort, parallel with v2 KineticAgentNFT)

---

## 1 — Problem

After PRDs A-C ship, Kinetic generates cards from Prophecy markets and they're swipeable. But two integration gaps remain:

1. **Resolution synchronization.** When Prophecy resolves a market, `KineticProphecyBridge.onProphecyMarketResolved` (PRD-B) propagates the outcome on-chain. But Kinetic's user-facing flows (notifications, leaderboard updates, swipe-payout messaging) need to know about the resolution too. PRD-D wires the on-chain event to off-chain user UX.
2. **Frontend surface.** No page exists for users to discover and swipe Prophecy-sourced cards. PRD-D adds `/somnia/prophecy` as a curated deck.

---

## 2 — Objectives

1. Backend listener for `ProphecyCardResolved` events from `KineticReactiveResolver.sol`, indexed for ≤60s lag.
2. User notifications for swipers whose card was just resolved (winning + losing variants).
3. New frontend route `/somnia/prophecy` showing a swipe deck filtered to Prophecy-sourced cards.
4. Per-card UI shows: question, category badge, Prophecy current odds, Kinetic verdict, "View on Prophecy" CTA, resolution receipt link (post-resolve).
5. Updated leaderboard at `/somnia/leaderboard` shows accuracy split by card source (native vs Prophecy).

---

## 3 — Solution: file structure

```
signal/backend/app/
├── prophecy_resolution_listener.py    ← NEW (~120 LOC)
├── agent_api.py                        ← MODIFIED (+1 endpoint, ~50 LOC)
└── main.py                             ← MODIFIED (+2 endpoints, ~80 LOC)

signal/frontend/src/
├── pages/
│   ├── ProphecyDeckPage.tsx            ← NEW (~180 LOC)
│   └── SomniaPage.tsx                  ← MODIFIED (link to /somnia/prophecy)
├── components/
│   ├── ProphecyCard.tsx                ← NEW (~120 LOC)
│   ├── ProphecyOddsBar.tsx             ← NEW (~60 LOC)
│   └── ResolutionReceiptModal.tsx     ← NEW (~80 LOC)
└── hooks/
    └── useProphecyCards.ts             ← NEW (~70 LOC)
```

---

## 4 — Implementation: tasks

### Task D1 — Resolution listener (45 min)

**File:** `signal/backend/app/prophecy_resolution_listener.py`

- [ ] D1.1: Background asyncio task — subscribe to `ProphecyCardResolved` events on `KineticReactiveResolver`
- [ ] D1.2: Pattern follows existing `signal/backend/app/ibc_listener.py`:
  - Cold-start lookback (200 blocks)
  - Continuous poll with 10s interval
  - Use `chain_ops.compute_key` for idempotency (`tx_hash + log_index + cardId`)
- [ ] D1.3: For each event, fetch the resolution receipt URI via `prophecy_social_reader.fetch_resolution_receipt(prophecyMarketId)`
- [ ] D1.4: Update Postgres `cards` table: set `resolved_at`, `outcome`, `resolution_receipt_uri`
- [ ] D1.5: Trigger swiper notifications (D2)
- [ ] D1.6: Wire into `signal/backend/app/scheduler_worker.py` startup task list

### Task D2 — Swiper notifications (30 min)

**File:** `signal/backend/app/db.py` (extend the existing notification function)

- [ ] D2.1: For each swipe on the resolved card:
  - Determine if win (swipe.action == "ape" and outcome == True) or loss (swipe.action == "fade" and outcome == False, or vice versa)
  - Call `db.insert_agent_notification(user_address, card_id, message)` with appropriate text
- [ ] D2.2: Notification message templates:
  - Win: `"🎯 Your APE call was right — {question}? YES. +reputation."`
  - Loss: `"💀 Tough one — {question}? NO. {receipt_url}"`
- [ ] D2.3: Include the Prophecy receipt URL so users can verify the resolution
- [ ] D2.4: Handle unresolved cards gracefully (skip if Prophecy resolution receipt not yet available)

### Task D3 — Backend endpoint: list Prophecy cards (30 min)

**File:** `signal/backend/app/main.py` (+50 LOC)

- [ ] D3.1: New endpoint: `GET /api/cards/prophecy?category={category}&status={open|all}&limit={limit}`
- [ ] D3.2: Query Postgres `cards` table filtered by `card_source = 'prophecy'`
- [ ] D3.3: Optional: `category` filter, `status` filter (open / all)
- [ ] D3.4: Response includes:
  ```json
  {
    "cards": [{
      "id": 123,
      "card_source": "prophecy",
      "prophecy_market_id": 42,
      "question": "Will BTC close above $100K by Friday?",
      "category": "crypto",
      "prophecy_yes_odds": 0.68,
      "prophecy_no_odds": 0.32,
      "prophecy_deadline": "2026-06-13T23:59:00Z",
      "kinetic_verdict": "APE",
      "kinetic_confidence": 78,
      "hook": "Whales loaded $200M, sentiment turning bullish",
      "tokenURI": "data:image/svg+xml;base64,...",
      "resolved": false,
      "resolution_receipt_uri": null
    }],
    "total": 50
  }
  ```

### Task D4 — Backend endpoint: per-card detail with receipt (15 min)

- [ ] D4.1: Extend `GET /api/cards/{card_id}` to include `prophecy_market_id`, `prophecy_yes_odds`, `resolution_receipt` if resolved
- [ ] D4.2: When resolved, eagerly populate full receipt details (sources, agent votes, findings)

### Task D5 — Frontend: Prophecy deck page (60 min)

**File:** `signal/frontend/src/pages/ProphecyDeckPage.tsx`

- [ ] D5.1: New route `/somnia/prophecy` registered in App.tsx
- [ ] D5.2: Use `useProphecyCards` hook (D6) to fetch
- [ ] D5.3: Category filter pills at top: All / Sports / Crypto / Politics / Culture
- [ ] D5.4: Stack of `ProphecyCard` components (D7), full-screen swipe interaction
- [ ] D5.5: APE/FADE swipe buttons + drag gestures (reuse v2 swipe interaction pattern)
- [ ] D5.6: On swipe, call existing v2 swipe endpoint with `prophecy_card: true` flag → routes to `KineticSwipeRegistry.sol`
- [ ] D5.7: Empty state: "No Prophecy markets in this category right now. Pull more from prophecy.social ↗"

### Task D6 — Frontend hook (15 min)

**File:** `signal/frontend/src/hooks/useProphecyCards.ts`

- [ ] D6.1: React Query hook: `useProphecyCards(category, options)`
- [ ] D6.2: 30s stale time, 60s refetch interval
- [ ] D6.3: Returns `{ cards, isLoading, error, refetch }`
- [ ] D6.4: Optimistic update on swipe (remove from deck immediately)

### Task D7 — Frontend component: ProphecyCard (45 min)

**File:** `signal/frontend/src/components/ProphecyCard.tsx`

- [ ] D7.1: Top: category badge (color: sports=blue, crypto=orange, politics=red, culture=purple)
- [ ] D7.2: Title: market question (large, readable)
- [ ] D7.3: `ProphecyOddsBar` (D8) showing YES%/NO% from `prophecy_yes_odds`
- [ ] D7.4: Deadline countdown: "Resolves in 3d 4h 12m"
- [ ] D7.5: Kinetic verdict overlay: APE/FADE badge + confidence score
- [ ] D7.6: Hook text from Kinetic synthesizer (1-2 sentences)
- [ ] D7.7: Footer: "Backed by {N} on prophecy.social" + "View on Prophecy ↗" CTA
- [ ] D7.8: When resolved: receipt modal trigger button

### Task D8 — Frontend component: ProphecyOddsBar (15 min)

**File:** `signal/frontend/src/components/ProphecyOddsBar.tsx`

- [ ] D8.1: Horizontal bar: green-segment for YES%, red-segment for NO%, percentages displayed inline
- [ ] D8.2: Props: `yesOdds: number, noOdds: number`
- [ ] D8.3: Tooltip on hover: "Crowd consensus: 68% YES — Kinetic agrees" (or "disagrees")

### Task D9 — Frontend component: ResolutionReceiptModal (30 min)

**File:** `signal/frontend/src/components/ResolutionReceiptModal.tsx`

- [ ] D9.1: Modal triggered when user clicks "Why this outcome?" on a resolved card
- [ ] D9.2: Sections:
  - Final outcome: YES / NO with timestamp
  - Sources consulted (links)
  - Agent vote breakdown (table: agent_id | vote | reasoning)
  - Receipt URI (linked)
  - "Verify on Somnia explorer" link
- [ ] D9.3: Reuses Prophecy's transparency story for Kinetic's UX trust narrative

### Task D10 — Frontend: leaderboard split by source (30 min)

**File:** `signal/frontend/src/pages/LeaderboardPage.tsx` (modify v2 file)

- [ ] D10.1: Add tabs: "All" | "Native cards" | "Prophecy cards"
- [ ] D10.2: Per-user accuracy split:
  - Native: cards from CoinGecko-sourced stack
  - Prophecy: cards from prophecy.social markets
- [ ] D10.3: Backend `/api/leaderboard?source={native|prophecy|all}` extends existing endpoint

### Task D11 — Update SomniaPage.tsx with Prophecy link (10 min)

**File:** `signal/frontend/src/pages/SomniaPage.tsx` (modify v2 file)

- [ ] D11.1: Add card / banner: "🔮 Prophecy markets — sports, politics, culture, crypto. Browse the deck."
- [ ] D11.2: Link to `/somnia/prophecy`
- [ ] D11.3: Reuse existing styling

---

## 5 — Acceptance criteria

- [ ] Visit `kinetic.somnia.run/somnia/prophecy` — see swipe deck of ≥5 Prophecy cards
- [ ] Swipe APE on a card — registered on-chain via `KineticSwipeRegistry.sol`
- [ ] Trigger a Prophecy resolution on testnet — within 60s, the card on the deck shows resolved status
- [ ] Open a resolved card — receipt modal shows agent votes + sources
- [ ] Open the leaderboard — tabs switchable between Native / Prophecy / All; numbers add up
- [ ] Swiper notifications appear in `notifications` table within 60s of resolution

---

## 6 — Risks + Mitigations

| Risk | Mitigation |
|---|---|
| Resolution receipt URI is IPFS and unreachable | 3-gateway fallback (already in PRD-A); show "Receipt loading…" placeholder |
| Frontend deck stalls if `/api/cards/prophecy` slow | Pagination + skeleton states + 60s SWR cache |
| Kinetic and Prophecy disagree on resolution (Kinetic verdict was wrong) | UX framing: "Crowd disagreed; Kinetic predicted X but the answer was Y" — embraces transparency |
| User clicks "View on Prophecy" but Kinetic hasn't bound stake on Prophecy | CTA opens new tab to prophecy.social/markets/{id}; user manually stakes if interested (v3 candidate: programmatic stake) |

---

## 7 — Cross-references

- Master PRD: [`./02-PRD-master.md`](./02-PRD-master.md)
- Reader: [`./03-PRD-A-prophecy-reader.md`](./03-PRD-A-prophecy-reader.md)
- Bridge: [`./04-PRD-B-reactive-bridge.md`](./04-PRD-B-reactive-bridge.md)
- Card pipeline: [`./05-PRD-C-card-pipeline.md`](./05-PRD-C-card-pipeline.md)
- Implementation tasklist: [`./07-implementation-tasklist.md`](./07-implementation-tasklist.md)
- Existing ibc listener pattern: `signal/backend/app/ibc_listener.py`
- v2 swipe registry: `signal/contracts/src/KineticSwipeRegistry.sol`

---

## 8 — Marginal effort summary

| Task | Effort |
|---|---|
| D1 — Resolution listener | 45 min |
| D2 — Swiper notifications | 30 min |
| D3 — Backend endpoint (list) | 30 min |
| D4 — Backend endpoint (detail) | 15 min |
| D5 — Frontend deck page | 60 min |
| D6 — Frontend hook | 15 min |
| D7 — ProphecyCard component | 45 min |
| D8 — OddsBar component | 15 min |
| D9 — Receipt modal | 30 min |
| D10 — Leaderboard split | 30 min |
| D11 — Somnia page link | 10 min |
| **Total** | **~5h** (rounds to 2h marginal because D5/D6/D7 reuse v2 frontend patterns; D2/D10 land in slack time) |
