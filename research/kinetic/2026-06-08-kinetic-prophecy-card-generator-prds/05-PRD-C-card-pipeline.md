# 05 — PRD-C: Prophecy-aware card generator pipeline (`prophecy_card_pipeline.py`)

**Component:** Kinetic backend — extension of v2's `somnia_card_pipeline.py`
**Owner:** Pham
**Dependencies:** PRD-A (reader) + PRD-B (bridge) + v2's `SomniaCardGenerator.sol` + `KineticCardNFT.sol`
**Sprint slot:** Day 8 (3h marginal effort, parallel with v2 KineticReactiveResolver)

---

## 1 — Problem

v2's `somnia_card_pipeline.py` generates Kinetic cards from CoinGecko + DeFiLlama data only. Prophecy.social adds three new data dimensions:
- Real-world questions (sports/politics/culture, not just crypto)
- Pre-existing market odds (yes_pool / no_pool ratio = crowd consensus)
- Pre-determined resolution mechanism (no need to design our own)

We need a **Prophecy-aware variant of the pipeline** that consumes Prophecy market data instead of CoinGecko, layers Kinetic's multi-agent debate on top of Prophecy's existing odds, and binds the resulting card to its source market via `KineticProphecyBridge`.

---

## 2 — Objectives

1. Generate exactly one Kinetic card per Prophecy market on demand.
2. Run Kinetic's multi-agent debate **against the market question** rather than against a token chart.
3. Output a card whose `verdict` = APE/FADE recommendation (Kinetic POV) and whose `metadata` includes the Prophecy market ID + Prophecy's current odds + receipt URI placeholder.
4. Mint the card via existing `SomniaCardGenerator.sol` + `KineticCardNFT.sol` (no new NFT contract needed).
5. Bind the new Kinetic card to the source Prophecy market via `KineticProphecyBridge.bindMarketToCard`.

---

## 3 — Solution: file structure + flow

```
signal/backend/app/
├── prophecy_card_pipeline.py        ← NEW (~250 LOC)
├── somnia_card_pipeline.py          ← MODIFIED (v2 file; +50 LOC for prophecy mode dispatch)
├── agent_engine_somnia.py           ← MODIFIED (v2 file; +1 prompt template for prophecy markets)
└── prophecy_social_reader.py        ← READ (PRD-A)
```

### Pipeline flow (5 stages, mirrors v2 native pipeline)

```
INPUT: prophecy_market_id

Stage 1 — Harvest (replaces CoinGecko)
  • prophecy_social_reader.fetch_market(market_id) → ProphecyMarket
  • If status != OPEN: skip card generation (don't make cards from resolved/resolving markets)
  • Optional: fetch_resolution_receipt for context if RESOLVING

Stage 2 — Signal analysis (pure logic)
  • Compute pool_imbalance = abs(yes_odds - 0.5)  
    (high imbalance = consensus already strong; low = uncertain)
  • Compute time_remaining_ratio (higher = more reaction time)
  • Compute creator_reputation if creator field accessible
  • Output: SignalAnalysis dict with bias, urgency, certainty hints

Stage 3 — Multi-agent debate via Somnia LLM Inference
  • Reuse 5-agent shape from v2 agent_engine_somnia.py:
    - "Domain expert" (sports/crypto/politics/culture-specific)
    - "Sentiment analyst" (news + social context for the question)
    - "Market dynamics analyst" (Kelly criterion against odds)
    - "Debate moderator" (bull case vs bear case for APE)
    - "Synthesizer" (final APE/FADE verdict)
  • All run via SomniaSignalAgent.requestVerdictAndExecuteBatch()

Stage 4 — Visual (on-chain SVG)
  • Generate SVG with: question text (truncated), category badge, current odds bar, deadline countdown, Kinetic verdict overlay
  • Match style of v2 native cards but with Prophecy-source attribution

Stage 5 — Assemble + mint + bind
  • SomniaCardGenerator.sol mints Card struct on-chain
  • KineticCardNFT.sol mints ERC-721 with on-chain SVG
  • KineticProphecyBridge.bindMarketToCard(prophecyMarketId, kineticCardId)
  • Postgres entry for indexer cache (so frontend doesn't need to read all on-chain)
```

---

## 4 — Public API

```python
# signal/backend/app/prophecy_card_pipeline.py

from typing import Optional
from app.prophecy_types import ProphecyMarket
from app.somnia_card_pipeline import KineticCard

def generate_card_from_prophecy_market(
    market_id: int,
    *,
    force: bool = False,
) -> Optional[KineticCard]:
    """
    Generate a Kinetic card from a Prophecy market.
    
    Returns None if:
    - market is RESOLVED or RESOLVING
    - market deadline is < 1 hour away (insufficient time for swipers)
    - a Kinetic card already exists for this market_id (idempotency)
    
    Raises:
    - ProphecyMarketNotFoundError if market_id doesn't exist
    - SomniaAgentDepositInsufficientError if msg.value insufficient for LLM Inference
    """

def generate_cards_for_open_markets(
    category: Optional[str] = None,
    limit: int = 10,
) -> list[KineticCard]:
    """
    Batch-generate cards for the next N most-attractive open Prophecy markets.
    
    "Most attractive" = sorted by:
    - longest time_remaining (more swipers can engage)
    - largest total_pool (active markets)
    - lowest pool_imbalance (genuine uncertainty = more interesting cards)
    """

def is_card_generated_for_market(market_id: int) -> Optional[int]:
    """Returns Kinetic card ID if exists, else None."""
```

---

## 5 — Implementation: tasks

### Task C1 — Pipeline scaffolding (30 min)

**File:** `signal/backend/app/prophecy_card_pipeline.py`

- [ ] C1.1: Module docstring with problem statement + cross-references
- [ ] C1.2: Import all required modules (prophecy_social_reader, agent_engine_somnia, chain, db)
- [ ] C1.3: Define `ProphecyMarketNotFoundError`, `MarketTooSoonError`, `MarketAlreadyResolvedError` exceptions
- [ ] C1.4: Define module-level constants: `MIN_DEADLINE_HOURS = 1`, `MAX_QUESTION_LENGTH = 280`, `BATCH_SIZE_DEFAULT = 10`

### Task C2 — Stage 1 implementation (Harvest) (30 min)

- [ ] C2.1: `_harvest_market(market_id)` calls `prophecy_social_reader.fetch_market(market_id)`
- [ ] C2.2: Validate: `status == OPEN` else raise
- [ ] C2.3: Validate: `deadline > now() + MIN_DEADLINE_HOURS` else raise `MarketTooSoonError`
- [ ] C2.4: Validate: not already bound — query `KineticProphecyBridge.prophecyToKineticCard(market_id)` — if non-zero, return existing (idempotency)
- [ ] C2.5: Truncate question to MAX_QUESTION_LENGTH for downstream prompt safety

### Task C3 — Stage 2 implementation (Signal analysis) (15 min)

- [ ] C3.1: `_analyze_signals(market: ProphecyMarket) -> dict`
- [ ] C3.2: Compute `pool_imbalance = abs(market.yes_odds - 0.5)`
- [ ] C3.3: Compute `time_remaining_ratio = (deadline - now) / total_market_duration_estimate`
- [ ] C3.4: Compute `urgency_score` (deadline soon + low imbalance = high urgency)
- [ ] C3.5: Compute `certainty_hint` (high imbalance + many sources = high certainty)
- [ ] C3.6: Return dict with all computed fields

### Task C4 — Stage 3 implementation (Multi-agent debate) (45 min)

- [ ] C4.1: Define 5 prompt templates in `agent_engine_somnia.py`:
  - `PROPHECY_DOMAIN_EXPERT_PROMPT_TEMPLATE` (per-category variant: sports/crypto/politics/culture)
  - `PROPHECY_SENTIMENT_PROMPT_TEMPLATE`
  - `PROPHECY_MARKET_DYNAMICS_PROMPT_TEMPLATE` (Kelly criterion-style)
  - `PROPHECY_DEBATE_MODERATOR_PROMPT_TEMPLATE`
  - `PROPHECY_SYNTHESIZER_PROMPT_TEMPLATE` (final APE/FADE)
- [ ] C4.2: Each prompt takes: question, category, current_yes_odds, current_no_odds, deadline, signal_analysis
- [ ] C4.3: Sequence the 5 LLM Inference agent calls via `SomniaSignalAgent.inferToolsChat`
- [ ] C4.4: Parse final synthesizer output into `KineticVerdict` dataclass: `(verdict: str, confidence: int, hook: str, reasoning: str, trade_plan: dict)`
- [ ] C4.5: Trade plan for Prophecy cards = action recommendation: "stake N PST on YES" / "stake N PST on NO" / "skip"

### Task C5 — Stage 4 implementation (On-chain SVG) (30 min)

**File:** `signal/contracts/src/SomniaCardGenerator.sol` (modification)

- [ ] C5.1: Add `_generateProphecySvg(question, category, yesOddsBps, deadline, verdict, confidence)` internal function
- [ ] C5.2: SVG layout: 
  - Top: Prophecy.social logo + category badge (color-coded)
  - Middle: question text (with overflow handling)
  - Lower-middle: odds bar (YES% green / NO% red)
  - Lower: Kinetic verdict + confidence%
  - Footer: "Prophecy ID: #{market_id}" + deadline countdown
- [ ] C5.3: Limit SVG size to <8KB (typical Somnia gas limit for inline storage)
- [ ] C5.4: Backend `_render_card_svg_metadata` helper that builds the equivalent off-chain for Postgres cache

### Task C6 — Stage 5 implementation (Assemble + mint + bind) (45 min)

- [ ] C6.1: `_assemble_and_mint(market, signals, verdict, svg_metadata)`:
  - Compute card_hash = keccak256(market_id, question, deadline)
  - Build `Card` struct fields per v2 schema
  - Call `SomniaCardGenerator.generateCard(...)` with `payable` deposit for 5 Agent calls
  - On success, extract `cardId` from emitted event
- [ ] C6.2: Mint NFT via `KineticCardNFT.mint(...)` (chained inside SomniaCardGenerator)
- [ ] C6.3: Bind via `KineticProphecyBridge.bindMarketToCard(prophecy_market_id, kinetic_card_id)`:
  - Use `chain_ops.submit` for crash-safe idempotency
- [ ] C6.4: Insert Postgres row in `cards` table with new fields:
  - `prophecy_market_id` (uint256, indexed)
  - `prophecy_yes_odds_at_gen` (numeric)
  - `prophecy_deadline` (timestamp)
  - `card_source` (string: "native" | "prophecy")
- [ ] C6.5: Emit structured log: `prophecy_card_pipeline:generated:prophecy={id}:kinetic={id}`

### Task C7 — Batch generator (15 min)

- [ ] C7.1: `generate_cards_for_open_markets(category, limit)`:
  - Call `prophecy_social_reader.fetch_open_markets(category, limit=limit*3)` (over-fetch for filtering)
  - Sort by attractiveness score: `(time_remaining_ratio * 0.4) + (total_pool_normalized * 0.3) + ((1 - pool_imbalance) * 0.3)`
  - Generate cards for top N markets
  - Return list of generated cards (skip markets that fail validation)

### Task C8 — Pipeline mode dispatch in v2 (15 min)

**File:** `signal/backend/app/somnia_card_pipeline.py` (v2 file modification)

- [ ] C8.1: Add `card_source: Literal["native", "prophecy"]` parameter to top-level pipeline entry point
- [ ] C8.2: When `card_source == "prophecy"`, dispatch to `prophecy_card_pipeline.generate_card_from_prophecy_market`
- [ ] C8.3: Update scheduler to alternate between native and Prophecy generation (50/50 split by default, configurable)

### Task C9 — Configuration (10 min)

**File:** `signal/backend/app/config.py`

- [ ] C9.1: Add `prophecy_card_generation_enabled: bool = True`
- [ ] C9.2: Add `prophecy_card_min_deadline_hours: int = 1`
- [ ] C9.3: Add `prophecy_card_native_split_ratio: float = 0.5`
- [ ] C9.4: Add `prophecy_card_per_batch_default: int = 10`

### Task C10 — Tests (45 min)

**File:** `signal/backend/tests/test_prophecy_card_pipeline.py`

- [ ] C10.1: Test: `_harvest_market` raises on resolved markets
- [ ] C10.2: Test: `_harvest_market` raises on too-soon deadline
- [ ] C10.3: Test: `_harvest_market` returns existing card_id on already-bound market
- [ ] C10.4: Test: `_analyze_signals` produces correct urgency + certainty for known inputs
- [ ] C10.5: Test (mocked): full pipeline end-to-end produces a `KineticCard` with correct metadata
- [ ] C10.6: Test: batch generator sorts correctly by attractiveness
- [ ] C10.7: Integration test (skip in CI, run manually): generate one card from a real testnet Prophecy market

---

## 6 — Acceptance criteria

- [ ] `python -c "from app.prophecy_card_pipeline import generate_card_from_prophecy_market; print(generate_card_from_prophecy_market(1))"` returns a `KineticCard` object
- [ ] `generate_cards_for_open_markets(category=ProphecyCategory.CRYPTO, limit=5)` returns 5 cards in <60s
- [ ] On-chain `KineticProphecyBridge.prophecyToKineticCard(market_id)` returns the correct kineticCardId
- [ ] Card NFT viewable on-chain at `kineticCardNFT.tokenURI(kineticCardId)` includes Prophecy attribution
- [ ] All tests pass
- [ ] Postgres `cards` table has the 4 new fields populated for Prophecy-sourced cards

---

## 7 — Risks + Mitigations

| Risk | Mitigation |
|---|---|
| Multi-agent debate runs >30s for Prophecy markets (questions are open-ended vs token charts) | Cap each LLM call at 15s timeout; fall back to single-agent verdict on timeout |
| SVG render exceeds 8KB gas limit for long questions | Truncate question at 280 chars; add "..." indicator |
| Markets pulled in batch but expire mid-generation (between fetch and mint) | Re-validate deadline at Stage 5; abort generation if deadline now <30 min |
| 50/50 split causes scheduler imbalance | Make split configurable; monitor card-source-distribution metric |

---

## 8 — Cross-references

- Master PRD: [`./02-PRD-master.md`](./02-PRD-master.md)
- Reader (Stage 1 source): [`./03-PRD-A-prophecy-reader.md`](./03-PRD-A-prophecy-reader.md)
- Bridge (Stage 5 binding): [`./04-PRD-B-reactive-bridge.md`](./04-PRD-B-reactive-bridge.md)
- Resolution sync (downstream consumer): [`./06-PRD-D-resolution-sync-and-frontend.md`](./06-PRD-D-resolution-sync-and-frontend.md)
- v2 native pipeline: `signal/backend/app/somnia_card_pipeline.py` (created in v2 sprint Day 1-3)
- v2 agent engine: `signal/backend/app/agent_engine_somnia.py` (created in v2 sprint Day 1-3)

---

## 9 — Marginal effort summary

| Task | Effort |
|---|---|
| C1 — Scaffolding | 30 min |
| C2 — Stage 1 (Harvest) | 30 min |
| C3 — Stage 2 (Signal) | 15 min |
| C4 — Stage 3 (Debate) | 45 min |
| C5 — Stage 4 (SVG) | 30 min |
| C6 — Stage 5 (Mint+Bind) | 45 min |
| C7 — Batch generator | 15 min |
| C8 — v2 dispatch | 15 min |
| C9 — Config | 10 min |
| C10 — Tests | 45 min |
| **Total** | **~4.5h** (rounds to 3h marginal because C8/C9 happen during v2's slack time) |
