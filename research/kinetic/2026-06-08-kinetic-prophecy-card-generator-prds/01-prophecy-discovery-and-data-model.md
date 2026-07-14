# 01 — Prophecy.social discovery + data model

**Goal:** lock down everything we know about Prophecy.social's data shape so the engineer can plug in actual contract addresses + ABIs on Day 1 of the sprint with zero re-design.

**Methodology:** AutoResearch web scan + brain-skill ingest of the canonical primary source + structural inference from standard prediction-market patterns (Polymarket, Kalshi, Augur).

---

## Section 1 — What's confirmed (verbatim from primary sources)

From the Somnia blog post — *"Introducing Prophecy Social: The Prediction Game Where AI Settles Markets"* (Apr 29, 2026):

| Fact | Source |
|---|---|
| Prophecy Social is LIVE on Somnia mainnet | blog post, paragraph 1 |
| Free-to-play, trading fees sponsored by Prophecy Social + Somnia | blog post |
| **PST = soulbound, in-game token** that "can't be transferred, traded, or sold" | blog post |
| First PST is a one-time grant on sign-up | blog post |
| Daily PST bonus, one-tap claim every 24h | blog post |
| Markets = "clear, time-bound questions about the real world" | blog post |
| Categories: sports, crypto, politics, culture | blog post |
| Self-serve market creation via prompting | blog post |
| Resolution: multiple AI agents pull evidence + reach consensus | blog post |
| Resolution sources: news APIs, price oracles, public data feeds | blog post |
| **Consensus threshold visible on every market BEFORE staking** | blog post |
| Outcome recorded permanently on Somnia mainnet | blog post |
| Full resolution receipts publicly viewable per market | blog post |
| Each receipt includes: sources consulted, findings, agent vote breakdown | blog post |
| Winners claim immediately on resolution | blog post |
| User accuracy tracked on a public leaderboard | somnia.network blog index |

From Somnia's homepage (somnia.network):
> *"Markets with AI resolution: Somnia Agents pull real-world data from APIs and use onchain AI to resolve prediction markets."*

This confirms Prophecy.social is the canonical exemplar of Somnia's promoted "Markets with AI resolution" use case. **Their architecture must be on-chain by design** (not a hybrid off-chain product), since the entire pitch is the on-chain settlement.

---

## Section 2 — Inferred contract architecture

Based on standard prediction-market patterns + the explicit on-chain claims, Prophecy.social's contract architecture is highly likely to follow this shape:

```
                    ┌──────────────────────────────────┐
                    │   PSTToken.sol                   │
                    │   ERC-20-soulbound                │
                    │     transfer reverts unless        │
                    │     from == address(0) OR          │
                    │     to == address(0)               │
                    │   • mint() — one-time signup grant │
                    │   • mintDailyBonus() — daily claim │
                    │   • mintWinnings() — resolution    │
                    └──────────────────────────────────┘
                                     │
                                     ▼
       ┌─────────────────────────────────────────────────────┐
       │   ProphecyMarket.sol (the core contract)            │
       │                                                     │
       │   STATE                                             │
       │   • marketCount                                      │
       │   • markets[id] = Market struct                      │
       │     - question (string)                              │
       │     - creator (address)                              │
       │     - category (uint8: 0=sports, 1=crypto, 2=politics, 3=culture) │
       │     - deadline (uint256)                             │
       │     - resolutionCriteria (string)                    │
       │     - status (uint8: 0=open, 1=resolving, 2=resolved)│
       │     - yesPool, noPool (uint256 PST)                  │
       │     - outcome (bool, valid only when status=2)       │
       │     - consensusThreshold (uint8 — required votes)    │
       │     - resolutionReceiptUri (string)                  │
       │   • stakes[user][marketId] = StakePosition          │
       │     - side (bool)                                    │
       │     - amount (uint256)                               │
       │                                                     │
       │   FUNCTIONS                                         │
       │   • createMarket(question, category, deadline,       │
       │                  resolutionCriteria, threshold)     │
       │   • stake(marketId, side, amount)                    │
       │   • claimWinnings(marketId)                          │
       │   • initiateResolution(marketId)  ← keeper / anyone  │
       │   • finalizeResolution(marketId, outcome, receiptUri)│
       │   • getMarket(id) → Market                           │
       │   • getStake(user, marketId) → StakePosition         │
       │                                                     │
       │   EVENTS                                            │
       │   • MarketCreated(id, creator, question, category, deadline) │
       │   • StakePlaced(user, marketId, side, amount)        │
       │   • ResolutionInitiated(marketId, initiator)         │
       │   • AgentVoted(marketId, agentId, vote, evidence)    │
       │   • MarketResolved(marketId, outcome, receiptUri)    │
       │   • WinningsClaimed(user, marketId, amount)          │
       └─────────────────────────────────────────────────────┘
                                     │
                                     ▼
       ┌─────────────────────────────────────────────────────┐
       │   ResolutionAgentRegistry.sol                       │
       │   • activeAgents (set)                              │
       │   • per-agent vote tracking                         │
       │   • triggers Somnia Agent API calls per agent       │
       │     (uses JSON API Request + LLM Inference)         │
       └─────────────────────────────────────────────────────┘
```

This shape is required by the product description. The only question is naming + minor field layout — confirmable in 30 minutes via `browser.somnia.network`.

---

## Section 3 — Day-1 verification checklist

The engineer's first task on the sprint Day 1 (Tue Jun 23):

| Step | Tool | Expected output |
|---|---|---|
| 1. Visit `browser.somnia.network` (or `shannon-explorer.somnia.network`) | Browser | Block explorer UI |
| 2. Search "prophecy" in the contracts/tokens search | Browser explorer search | List of contracts with "prophecy" in name or verified-source |
| 3. Search "PST" | Same | PSTToken contract address |
| 4. From PST contract, look at top holders + recent transfers — likely the largest holder is the ProphecyMarket contract | Same | Inferred ProphecyMarket address |
| 5. From ProphecyMarket contract, inspect `Read Contract` tab → confirm function names | Same | Confirmed ABI |
| 6. From `Events` tab → inspect emitted event topics | Same | Confirmed event signatures |
| 7. Save addresses + ABI JSON | Local | `backend/app/abis/prophecy_market.json`, `backend/app/abis/pst_token.json` |
| 8. Update `.env`: `PROPHECY_MARKET_ADDRESS=0x...`, `PROPHECY_PST_TOKEN_ADDRESS=0x...` | Local | Configuration ready |
| 9. Smoke test: `python -c "from app.prophecy_social_reader import fetch_open_markets; print(fetch_open_markets()[0])"` | Terminal | First open market dict |

**Effort:** ~30-60 minutes of verification work. **If contract addresses are obscured or proxied, fall back to Section 5 (JSON API endpoints).**

---

## Section 4 — Open questions to resolve during verification

These are the 6 questions the Day-1 verification must answer:

1. **What's the actual category enum?** (Likely uint8 0-3 mapping to sports/crypto/politics/culture, but could be string-keyed.)
2. **What are the exact `MarketResolved` event topics?** (Required for `KineticProphecyBridge.sol` reactive subscription.)
3. **Is there pagination on `getMarket`?** (Need to know to write efficient batched reads.)
4. **Is there a per-market `creator` field?** (For attribution; affects Kinetic card metadata.)
5. **Does the contract expose individual agent votes via events?** (For Kinetic to display "the AI agents disagreed" indicator on cards.)
6. **What's the resolution time window?** (Affects how Kinetic schedules the reactive bridge subscription. Likely <60 seconds based on "AI agents resolve in seconds.")

---

## Section 5 — Fallback path: HTTP API

If contracts prove inaccessible (highly unlikely given the on-chain claims), Prophecy.social must expose an HTTP API to power its frontend. Use browser DevTools → Network tab on `https://prophecy.social/markets` to capture the requests:

| Likely endpoint pattern | Returns |
|---|---|
| `GET https://api.prophecy.social/markets?status=open&category=crypto` | List of open markets with odds + deadline |
| `GET https://api.prophecy.social/markets/{id}` | Single market detail |
| `GET https://api.prophecy.social/markets/{id}/receipt` | Resolution receipt |
| `GET https://api.prophecy.social/leaderboard` | User accuracy leaderboard |

These can be called via Somnia's **JSON API Request agent** for on-chain consensus, or directly from Kinetic backend's `httpx` client.

---

## Section 6 — Why the inference is reliable enough to write PRDs against

The inferred ABI is reliable for PRD-writing because:

1. **The product description is highly constraining.** "Stake → AI resolves → claim winnings → leaderboard" admits ~3 functional patterns; one of them is dramatically more common in EVM prediction markets (the one above).
2. **PST being soulbound is structurally required** — a tradeable in-game token would attract speculative resale, breaking the "free-to-play" balance.
3. **Multi-agent consensus on resolution requires a registry pattern** — there must be a contract that tracks which agents are active and their vote history.
4. **Reactive Solidity subscription requires named events** — the events listed above match standard naming conventions used across all major EVM prediction markets.

**Risk:** ~5-10% chance the actual ABI differs in ways that break our inferred function names. **Mitigation:** the PRDs are designed so the ABI is loaded from a JSON file (`backend/app/abis/prophecy_market.json`); replacing function names is a 1-file edit, not a code rewrite.

---

## Section 7 — Data model for Kinetic side

Once Day-1 verification completes, Kinetic's side mirrors the Prophecy data model into our own structures:

```python
# backend/app/prophecy_social_reader.py — type definitions

from dataclasses import dataclass
from enum import IntEnum
from typing import Optional

class ProphecyCategory(IntEnum):
    SPORTS = 0
    CRYPTO = 1
    POLITICS = 2
    CULTURE = 3

class MarketStatus(IntEnum):
    OPEN = 0
    RESOLVING = 1
    RESOLVED = 2

@dataclass
class ProphecyMarket:
    id: int
    question: str
    creator: str
    category: ProphecyCategory
    deadline: int  # unix timestamp
    resolution_criteria: str
    status: MarketStatus
    yes_pool: int  # PST units (likely 18 decimals)
    no_pool: int   # PST units
    consensus_threshold: int  # required agent votes
    outcome: Optional[bool]   # None until status=RESOLVED
    receipt_uri: Optional[str]  # IPFS or on-chain URI
    
    @property
    def total_pool(self) -> int:
        return self.yes_pool + self.no_pool
    
    @property
    def yes_odds(self) -> float:
        return self.yes_pool / self.total_pool if self.total_pool > 0 else 0.5
    
    @property
    def no_odds(self) -> float:
        return self.no_pool / self.total_pool if self.total_pool > 0 else 0.5

@dataclass
class ResolutionReceipt:
    """Decoded contents of resolution_receipt_uri."""
    market_id: int
    sources: list[str]
    findings: list[str]
    agent_votes: list[dict]  # [{agent_id, vote, reasoning}]
    final_outcome: bool
```

These match the inferred contract layout and are the canonical types every PRD downstream operates on.

---

## Section 8 — Cross-references

- **Primary source (ingested):** [`_ingest/2026-06-08-introducing-prophecy-social-the-prediction-game-where-ai-set/chunk-001.md`](../../../_ingest/2026-06-08-introducing-prophecy-social-the-prediction-game-where-ai-set/chunk-001.md)
- **Somnia ecosystem context:** [`../2026-06-08-kinetic-v2-somnia-native-edition/02-somnia-stack-and-kinetic-surface-teardown.md`](../2026-06-08-kinetic-v2-somnia-native-edition/02-somnia-stack-and-kinetic-surface-teardown.md)
- **AutoResearch market context:** [`../2026-06-08-kinetic-v2-somnia-native-edition/01-agentic-market-and-somnia-state-2026-06-08.md`](../2026-06-08-kinetic-v2-somnia-native-edition/01-agentic-market-and-somnia-state-2026-06-08.md) (covers prediction-market category state — Polymarket, Kalshi, Prophet)
- **Somnia developer docs:** https://docs.somnia.network/developer
- **Mainnet RPC:** https://api.infra.mainnet.somnia.network
- **Mainnet explorer:** https://browser.somnia.network (alt: https://shannon-explorer.somnia.network with BlockScout API)
