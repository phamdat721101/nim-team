# 03 — PRD-A: Prophecy.social on-chain reader (`prophecy_social_reader.py`)

**Component:** Kinetic backend module
**Owner:** Pham
**Dependencies:** Day-1 contract verification ([`01-prophecy-discovery-and-data-model.md`](./01-prophecy-discovery-and-data-model.md))
**Sprint slot:** Day 3 evening (3h marginal effort, parallel with v2 PRD-A scaffolding)

---

## 1 — Problem

Kinetic backend cannot generate Prophecy-sourced cards without a reliable way to fetch prophecy.social market data. Three constraints:

- Must run reliably from `signal/backend/` Python environment.
- Must work via Somnia mainnet RPC reads (preferred) and via HTTP API fallback.
- Must produce typed Python objects matching the `ProphecyMarket` dataclass defined in [`01-prophecy-discovery-and-data-model.md`](./01-prophecy-discovery-and-data-model.md) Section 7.

---

## 2 — Objectives

1. Fetch all open markets, optionally filtered by category, in <2 seconds for the typical batch size (50 markets).
2. Fetch a single market by ID with full state including resolution receipt URI.
3. Parse the resolution receipt JSON (from IPFS or direct URI) into a `ResolutionReceipt` dataclass.
4. Provide a fallback path via Somnia's JSON API Request agent for cases where direct RPC reads fail.
5. Cache results aggressively (15-minute TTL for open markets list, indefinite for resolved markets).

---

## 3 — Solution: file structure

```
signal/backend/app/
├── prophecy_social_reader.py        ← NEW (~200 LOC)
├── prophecy_types.py                ← NEW (~80 LOC) — dataclasses from §01
└── abis/
    ├── prophecy_market.json         ← NEW — populated Day 1
    └── pst_token.json               ← NEW — populated Day 1

signal/backend/app/config.py         ← MODIFIED
  + prophecy_market_address: str
  + prophecy_pst_token_address: str
  + somnia_mainnet_rpc: str (already exists in v2)
  + prophecy_api_base_url: str (fallback HTTP path)
  + prophecy_cache_ttl_seconds: int (default 900)
```

---

## 4 — Public API

```python
# signal/backend/app/prophecy_social_reader.py

from typing import Optional
from app.prophecy_types import ProphecyMarket, ProphecyCategory, ResolutionReceipt

def fetch_open_markets(
    category: Optional[ProphecyCategory] = None,
    limit: int = 50,
) -> list[ProphecyMarket]:
    """
    Pull open markets from prophecy.social via direct RPC reads.
    Cached 15 min. Falls back to HTTP API on RPC failure.
    
    Returns: list of ProphecyMarket, sorted by deadline ascending.
    """

def fetch_market(market_id: int) -> Optional[ProphecyMarket]:
    """
    Single market by ID. Cached 60s for open markets, infinite for resolved.
    """

def fetch_resolution_receipt(market_id: int) -> Optional[ResolutionReceipt]:
    """
    Pulls and parses the resolution receipt for a resolved market.
    Receipt URI may be IPFS — resolves via app.config.ipfs_gateway_url.
    """

def fetch_recent_resolutions(since_block: int, limit: int = 20) -> list[ProphecyMarket]:
    """
    Pulls all MarketResolved events since `since_block`, returns the resolved markets.
    Used for backfilling Kinetic's swipe registry settlements.
    """

def health_check() -> dict:
    """Returns {"contract_reachable": bool, "api_reachable": bool, "last_checked_at": int}."""
```

---

## 5 — Implementation: tasks

### Task A1 — Day-1 contract discovery (60 min, blocking)

**Owner:** Pham (manual, single-session)

- [ ] A1.1: Open `https://browser.somnia.network` in the browser
- [ ] A1.2: Search "PST" and "prophecy" in contract search
- [ ] A1.3: For each candidate result, verify (a) deployment date matches Apr 29 2026 launch, (b) source is verified, (c) bytecode size is reasonable (>5KB for ProphecyMarket)
- [ ] A1.4: Save addresses into `signal/backend/.env`:
  ```
  PROPHECY_MARKET_ADDRESS=0x...
  PROPHECY_PST_TOKEN_ADDRESS=0x...
  PROPHECY_RESOLUTION_REGISTRY_ADDRESS=0x...
  ```
- [ ] A1.5: Export ABI JSON from explorer → save to `signal/backend/app/abis/prophecy_market.json` and `pst_token.json`
- [ ] A1.6: Verify event topic hash for `MarketResolved` (needed for PRD-B reactive subscription)
- [ ] A1.7: If contracts not found, switch to fallback: open prophecy.social in browser DevTools, capture XHR requests, document API endpoints in `signal/backend/docs/prophecy_api_notes.md`

### Task A2 — Type definitions (30 min)

**File:** `signal/backend/app/prophecy_types.py`

- [ ] A2.1: Define `ProphecyCategory` IntEnum (sports=0, crypto=1, politics=2, culture=3) — verify mapping during A1
- [ ] A2.2: Define `MarketStatus` IntEnum (open=0, resolving=1, resolved=2)
- [ ] A2.3: Define `@dataclass ProphecyMarket` with all fields per [`01`](./01-prophecy-discovery-and-data-model.md) §7
- [ ] A2.4: Add `@property` helpers: `total_pool`, `yes_odds`, `no_odds`, `is_resolved`, `time_remaining_seconds`
- [ ] A2.5: Define `@dataclass ResolutionReceipt` (market_id, sources, findings, agent_votes, final_outcome)
- [ ] A2.6: Add JSON serialize/deserialize helpers (`to_dict()`, `from_dict()`)

### Task A3 — Direct contract reader (90 min)

**File:** `signal/backend/app/prophecy_social_reader.py`

- [ ] A3.1: Initialize web3 client lazily, reuse `app.chain` patterns where possible
  ```python
  def _get_w3():
      from app.config import get_settings
      from web3 import Web3
      s = get_settings()
      return Web3(Web3.HTTPProvider(s.somnia_mainnet_rpc))
  ```
- [ ] A3.2: Load ABI from `app/abis/prophecy_market.json` once, cache the contract handle
- [ ] A3.3: Implement `_fetch_market_struct(market_id: int)` — single RPC read, returns raw tuple
- [ ] A3.4: Implement `_decode_market(raw, market_id)` → `ProphecyMarket` (handles category enum mapping, deadline timestamp, status enum)
- [ ] A3.5: Implement `fetch_market(market_id)` with 60s cache
- [ ] A3.6: Implement `fetch_open_markets()` — batch read using multicall pattern (read `marketCount`, then last N markets, filter by `status == OPEN`)
- [ ] A3.7: Add `category` filter argument
- [ ] A3.8: Sort by deadline ascending
- [ ] A3.9: Handle pagination via `limit` parameter (max 200)

### Task A4 — Resolution receipt parser (45 min)

- [ ] A4.1: Implement `fetch_resolution_receipt(market_id)` — reads `getMarket`, extracts `receipt_uri`
- [ ] A4.2: If URI is `ipfs://...`, resolve via gateway (`https://ipfs.io/ipfs/...` or configurable)
- [ ] A4.3: If URI is `https://...`, fetch directly
- [ ] A4.4: Parse JSON response into `ResolutionReceipt` dataclass
- [ ] A4.5: Cache resolved receipts indefinitely (resolved markets are immutable)
- [ ] A4.6: Handle errors gracefully — return `None` rather than raise

### Task A5 — Event-based recent resolutions (30 min)

- [ ] A5.1: Implement `fetch_recent_resolutions(since_block, limit)` using `getLogs` filtered by `MarketResolved` event topic
- [ ] A5.2: For each event, decode `marketId`, `outcome`, `receiptUri`
- [ ] A5.3: Look up full market state via `fetch_market(marketId)` (cached)
- [ ] A5.4: Return list, sorted by block number descending

### Task A6 — JSON API agent fallback (30 min)

- [ ] A6.1: Implement `_fallback_fetch_via_api(endpoint: str)` using `httpx.get(prophecy_api_base_url + endpoint)`
- [ ] A6.2: Wire `fetch_open_markets` to try RPC first, fall back to HTTP if RPC errors
- [ ] A6.3: Add `_use_api_fallback: bool` config flag for forced fallback (debugging)

### Task A7 — Caching layer (15 min)

- [ ] A7.1: Use functools.lru_cache for `fetch_market` (60s TTL via wrapper)
- [ ] A7.2: Use a custom dict-based cache for `fetch_open_markets` (15-minute TTL)
- [ ] A7.3: Resolved markets cache forever (no eviction)
- [ ] A7.4: Cache invalidation hook for Day-1 testing

### Task A8 — Health check + observability (15 min)

- [ ] A8.1: Implement `health_check()` — returns dict with RPC reachability + API reachability + last successful fetch timestamp
- [ ] A8.2: Wire into existing `/api/health` endpoint at `signal/backend/app/main.py`
- [ ] A8.3: Add structured log lines (`prophecy_social_reader:fetch:start`, `:success`, `:fallback_to_api`, `:error`)

### Task A9 — Tests (45 min)

**File:** `signal/backend/tests/test_prophecy_reader.py`

- [ ] A9.1: Mock contract calls; test `_decode_market` correctly handles all 4 categories
- [ ] A9.2: Test cache TTL behavior (mock time, verify hit/miss)
- [ ] A9.3: Test fallback path (mock RPC failure, verify HTTP path triggers)
- [ ] A9.4: Test resolution receipt IPFS resolution (mock IPFS gateway)
- [ ] A9.5: One end-to-end integration test against testnet (skip in CI; run manually)

---

## 6 — Acceptance criteria

- [ ] `python -c "from app.prophecy_social_reader import fetch_open_markets; print(len(fetch_open_markets(limit=50)))"` returns ≥10 on mainnet
- [ ] `fetch_market(market_id=1)` returns a complete `ProphecyMarket` object including resolved-status check
- [ ] Cache hit ratio ≥80% over a 30-minute load test (80% of repeated reads hit cache)
- [ ] `health_check()` reports both RPC and API reachability
- [ ] Tests pass: `pytest signal/backend/tests/test_prophecy_reader.py -v`
- [ ] Module is importable cleanly with no startup-time RPC calls (lazy init verified)

---

## 7 — Risks + Mitigations

| Risk | Mitigation |
|---|---|
| ABI shape differs from inferred | All function calls go through ABI JSON file — 1-line fix per function name change |
| RPC rate limits on Somnia mainnet | Cache layer + multicall batching + fallback to HTTP API |
| IPFS gateway unavailable | 3-gateway round-robin (`ipfs.io`, `cloudflare-ipfs.com`, `gateway.pinata.cloud`) |
| Prophecy.social changes contract addresses (upgrade) | Address loaded from `.env`, easy to swap; add health check to detect deployment swap |

---

## 8 — Cross-references

- Discovery + data model: [`./01-prophecy-discovery-and-data-model.md`](./01-prophecy-discovery-and-data-model.md)
- Master PRD: [`./02-PRD-master.md`](./02-PRD-master.md)
- Reactive bridge (consumes A's reader): [`./04-PRD-B-reactive-bridge.md`](./04-PRD-B-reactive-bridge.md)
- Card pipeline (consumes A's reader): [`./05-PRD-C-card-pipeline.md`](./05-PRD-C-card-pipeline.md)
- Existing patterns in Kinetic backend: `signal/backend/app/chain.py` (web3 patterns), `signal/backend/app/somnia_payment.py` (Somnia chain config)

---

## 9 — Marginal effort summary

| Task | Effort |
|---|---|
| A1 — Discovery | 60 min |
| A2 — Type definitions | 30 min |
| A3 — Direct contract reader | 90 min |
| A4 — Receipt parser | 45 min |
| A5 — Recent resolutions | 30 min |
| A6 — API fallback | 30 min |
| A7 — Caching | 15 min |
| A8 — Health check | 15 min |
| A9 — Tests | 45 min |
| **Total** | **~5h** (rounds to 3h marginal effort because A1 + A2 happen during v2 PRD-A's slack time) |
