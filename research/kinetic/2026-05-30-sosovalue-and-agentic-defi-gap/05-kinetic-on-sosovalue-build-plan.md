# Kinetic on SoSoValue — implementation-grade build plan

The 5–7 day plan to ship Wave 1 of the AKINDO Buildathon submission. Concrete files, contracts, env vars, pitch tags. Ready for two builders to pick up tomorrow.

> Session: [`README.md`](./README.md)
> Companion: [`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md) for *why* each piece matters; [`06-buildathon-action-list.md`](./06-buildathon-action-list.md) for the day-by-day sprint.

## TL;DR

- **8 deliverables** across backend, contracts, frontend, content, narrative.
- **5–7 person-days** total. Splittable across 2 owners (A: narrative + frontend + content; B: backend SoDEX integration + Solidity + tests).
- **Net new code: ~600 LOC.** Most of the integration piggybacks on the 337-line `sosovalue_client.py` and the 24KB `SOSOVALUE-INTEGRATION.md` PRD.
- **Output:** AKINDO Wave 1 submission, `/sosovalue` page on `ai.overguild.com`, `KineticSosoIndexAgent.sol` deployed on ValueChain EVM syschain, `SODEX_ENABLED=true` end-to-end working APE→trade flow on testnet.

## Deliverable matrix

| # | Deliverable | Owner | Effort | Files | Status |
|---|---|---|---|---|---|
| 1 | `sodex_client.py` + `sodex_signer.py` | B | 1.5 days | `backend/app/sodex_client.py`, `backend/app/sodex_signer.py` | new |
| 2 | `/api/cards/{id}/ape` real execution branch | B | 0.5 day | `backend/app/main.py` (modify) | extend existing |
| 3 | `KineticSosoIndexAgent.sol` (B2B verdict marketplace for SSI rebalances) | B | 1.5 days | `contracts/src/KineticSosoIndexAgent.sol`, `contracts/test/KineticSosoIndexAgent.t.sol`, `contracts/script/06_DeployValueChain.s.sol` | new |
| 4 | `frontend/src/pages/SoSoValue.tsx` (route `/sosovalue`) | A | 0.5 day | `frontend/src/pages/SoSoValue.tsx`, `App.tsx` (route) | new |
| 5 | New card type: SSI-Rebalance | A | 1 day | `frontend/src/components/SsiCard.tsx`, `backend/app/content_engine.py` (extend), `backend/app/signal_engine.py` (extend) | extend existing |
| 6 | New card type: Crypto-stocks perp ($TSLA, $NVDA, $MSTR) | A | 1 day | `frontend/src/components/CryptoStockCard.tsx`, `backend/app/db.py` (tracked_assets) | extend existing |
| 7 | x402 rail mirror `/sodex-api/*` (or `/sosovalue-api/*`) | B | 0.5 day | `backend/app/sosovalue_payment.py` | mirror somnia_payment.py |
| 8 | Skill manifest `/.well-known/sosovalue-skill.json` + README + 200-word AKINDO submission + 2-min demo video | A | 1 day | `frontend/public/.well-known/sosovalue-skill.json`, `README.md` (rewrite), AKINDO portal | new |

**Total:** 7.5 person-days nominal; 5 calendar days with parallelism.

## Detailed deliverables

### Deliverable 1 — `sodex_client.py` + `sodex_signer.py` (Backend)

**Owner:** B
**Effort:** 1.5 days
**Why:** PRD-SosoValue-FullIntegration §3 specifies the architecture. Need Python implementation translating the Go SDK signing pattern.

**File: `backend/app/sodex_signer.py`** (~80 LOC)

```python
"""EIP-712 typed-data signer for SoDEX REST API."""
import json, hashlib
from eth_account import Account
from eth_account.messages import encode_typed_data
from typing import Any

class SoDexSigner:
    """SoDEX EIP-712 signature with 0x01 prefix byte (per whitepaper)."""

    def __init__(self, private_key: str, chain_id: int):
        self.account = Account.from_key(private_key)
        self.chain_id = chain_id

    def _domain(self, action: str = "trade") -> dict:
        if action == "addApiKey":
            return {"name": "SoDEX", "version": "1", "chainId": self.chain_id}
        return {"name": "SoDEX", "version": "1", "chainId": self.chain_id, "verifyingContract": "0x..."}  # TODO from docs

    def sign(self, payload: dict, action: str = "trade") -> str:
        # 1. Canonical JSON marshal (Go struct field order)
        payload_bytes = json.dumps(payload, separators=(",", ":"), sort_keys=False).encode()
        # 2. EIP-712 typed data
        domain = self._domain(action)
        types = {"Order": [...]}  # TODO from docs/api/rest-v1/schema
        message = encode_typed_data(domain_data=domain, message_types=types, message_data=payload)
        # 3. Sign
        signed = self.account.sign_message(message)
        # 4. 0x01 prefix byte
        return "0x01" + signed.signature.hex()

    @property
    def address(self) -> str:
        return self.account.address
```

**File: `backend/app/sodex_client.py`** (~250 LOC)

```python
"""SoDEX REST + WS client. Spot + Perps. EIP-712 signed."""
import logging
from app import http_client
from app.sodex_signer import SoDexSigner
from app.config import get_settings

log = logging.getLogger(__name__)

class SoDexClient:
    SPOT_URL = "https://mainnet-gw.sodex.dev/api/v1/spot"
    PERPS_URL = "https://mainnet-gw.sodex.dev/api/v1/perps"

    def __init__(self, private_key: str, chain_id: int = ...):  # ValueChain mainnet chain_id
        self.signer = SoDexSigner(private_key, chain_id)

    async def get_orderbook(self, symbol: str, limit: int = 20) -> dict | None:
        return await http_client.aget(
            f"{self.SPOT_URL}/orderbook",
            service="sodex",
            params={"symbol": symbol, "limit": limit},
        )

    async def place_market_order(self, symbol: str, side: str, quantity: float, market: str = "spot") -> dict | None:
        url = f"{self.SPOT_URL if market == 'spot' else self.PERPS_URL}/orders"
        payload = {
            "symbol": symbol, "side": side.upper(), "type": "MARKET",
            "quantity": str(quantity), "timestamp": int(time.time() * 1000),
        }
        signature = self.signer.sign(payload, action="placeOrder")
        return await http_client.apost(url, service="sodex", json=payload, headers={
            "X-SoDEX-Signature": signature,
            "X-SoDEX-Address": self.signer.address,
        })

    async def place_order_with_tp_sl(self, symbol: str, side: str, quantity: float,
                                       tp_price: float | None, sl_price: float | None,
                                       market: str = "spot") -> dict | None:
        # Use SoDEX's "OCO" or "Bracket" type per whitepaper §"Take Profit and Stop Loss Orders (TP/SL)"
        ...

    async def get_open_orders(self, symbol: str | None = None) -> list:
        ...

    async def cancel_order(self, order_id: str) -> dict | None:
        ...

    async def get_positions(self) -> list:
        ...

    async def get_trade_history(self, symbol: str | None = None) -> list:
        ...
```

**Smoke test:**

```python
# backend/tests/test_sodex_client.py
import pytest
from app.sodex_client import SoDexClient

@pytest.mark.skipif(not getenv("SODEX_PRIVATE_KEY"), reason="needs testnet key")
async def test_orderbook_smoke():
    client = SoDexClient(getenv("SODEX_PRIVATE_KEY"), chain_id=...)
    ob = await client.get_orderbook("BTC_USDC")
    assert "bids" in ob and "asks" in ob
```

### Deliverable 2 — Real APE execution (Backend)

**Owner:** B
**Effort:** 0.5 day
**Files modified:** `backend/app/main.py`, `backend/app/db.py` (schema), `backend/app/config.py`

```python
# backend/app/config.py — add:
SODEX_ENABLED = os.getenv("SODEX_ENABLED", "false").lower() == "true"
SODEX_PRIVATE_KEY = os.getenv("SODEX_PRIVATE_KEY", "")
SODEX_CHAIN_ID = int(os.getenv("SODEX_CHAIN_ID", "...")) # ValueChain mainnet
SODEX_DEFAULT_LEVERAGE = int(os.getenv("SODEX_DEFAULT_LEVERAGE", "1"))
SODEX_MAX_ORDER_USD = int(os.getenv("SODEX_MAX_ORDER_USD", "100"))  # safety cap

# backend/app/db.py — schema migration:
"""ALTER TABLE trades ADD COLUMN sodex_order_id TEXT;"""
"""ALTER TABLE trades ADD COLUMN execution_type TEXT DEFAULT 'simulated';"""

# backend/app/main.py — modify @app.post("/api/cards/{id}/ape"):
@app.post("/api/cards/{id}/ape")
async def ape_card(id: int, body: ApeRequest):
    card = await get_card(id)
    await commit_conviction_onchain(card, body.address)

    if SODEX_ENABLED and body.execute_trade:
        symbol = map_to_sodex_symbol(card["token_symbol"])
        side = "BUY" if card["verdict"] == "APE" else "SELL"
        amount_usd = min(body.amount_usd, SODEX_MAX_ORDER_USD)
        order = await sodex.place_order_with_tp_sl(
            symbol=symbol, side=side,
            quantity=amount_usd / card["price"],
            tp_price=card.get("target_price"),
            sl_price=card.get("stop_loss"),
        )
        trade = await insert_trade(card_id=id, user_address=body.address,
                                    sodex_order_id=order["order_id"],
                                    execution_type="sodex_spot")
        return {"trade": trade, "execution": "sodex_spot"}

    # fallback: existing simulated flow
    trade = await insert_simulated_trade(card, body)
    return {"trade": trade, "execution": "simulated"}
```

### Deliverable 3 — `KineticSosoIndexAgent.sol` (Contracts)

**Owner:** B
**Effort:** 1.5 days
**Why:** The unique-on-SoSoValue contract. Mirror `SomniaAgentMarket.sol` pattern.

**File: `contracts/src/KineticSosoIndexAgent.sol`** (~140 LOC)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

interface IKineticSsiBuyer {
    function onSsiVerdict(uint256 verdictId, string calldata indexTicker, string calldata direction, bytes calldata data) external;
}

/// @title KineticSosoIndexAgent
/// @notice B2B contract-pays-contract verdict commerce for SSI index rebalances.
/// @dev Mirrors SomniaAgentMarket.sol pattern. Buyers register and pay $SOSO (or USDC mirror)
///      to consume Kinetic's verdict on the next rebalance direction of an SSI index.
contract KineticSosoIndexAgent is Ownable, ReentrancyGuard {
    struct Buyer {
        bool registered;
        address callbackTarget;       // contract that implements IKineticSsiBuyer
        bytes4 callbackSelector;       // typically IKineticSsiBuyer.onSsiVerdict.selector
        uint256 deposit;               // platform deposit
    }
    
    struct Verdict {
        string indexTicker;            // "MAG7.ssi", "DEFI.ssi", "MEME.ssi", "USSI"
        string direction;              // "ROTATE_INTO_X" or "ROTATE_OUT_OF_Y" or "HOLD"
        uint256 confidence;            // 0–100
        bytes32 dataHash;              // hash of SoSoValue research backing the verdict
        uint256 timestamp;
        bool delivered;
    }
    
    mapping(address => Buyer) public buyers;
    mapping(uint256 => Verdict) public verdicts;
    uint256 public verdictCount;
    
    uint256 public verdictPriceUSD = 5e18; // $5 per verdict, payable in USDC mirror or $SOSO
    address public verdictAgent;          // off-chain Kinetic backend wallet
    
    event BuyerRegistered(address indexed buyer, address callbackTarget);
    event VerdictRequested(uint256 indexed verdictId, address indexed buyer, string indexTicker);
    event VerdictDelivered(uint256 indexed verdictId, address indexed buyer, string direction, uint256 confidence);
    event PriceUpdated(uint256 newPriceUSD);
    
    error NotRegistered();
    error InsufficientPayment();
    error AlreadyDelivered();
    error NotAgent();
    
    constructor(address _verdictAgent) Ownable(msg.sender) {
        verdictAgent = _verdictAgent;
    }
    
    function registerBuyer(address callbackTarget, bytes4 callbackSelector) external payable nonReentrant {
        // require deposit ≥ verdictPriceUSD * 5 (5 verdicts worth of margin)
        require(msg.value >= verdictPriceUSD * 5, "Insufficient deposit");
        buyers[msg.sender] = Buyer({
            registered: true, callbackTarget: callbackTarget,
            callbackSelector: callbackSelector, deposit: msg.value
        });
        emit BuyerRegistered(msg.sender, callbackTarget);
    }
    
    function requestVerdict(string calldata indexTicker) external nonReentrant returns (uint256) {
        Buyer storage b = buyers[msg.sender];
        if (!b.registered) revert NotRegistered();
        if (b.deposit < verdictPriceUSD) revert InsufficientPayment();
        b.deposit -= verdictPriceUSD;
        uint256 id = ++verdictCount;
        verdicts[id] = Verdict({
            indexTicker: indexTicker, direction: "", confidence: 0,
            dataHash: bytes32(0), timestamp: block.timestamp, delivered: false
        });
        emit VerdictRequested(id, msg.sender, indexTicker);
        return id;
    }
    
    function deliverVerdict(uint256 id, address buyerAddr, string calldata direction,
                              uint256 confidence, bytes32 dataHash, bytes calldata data) external nonReentrant {
        if (msg.sender != verdictAgent) revert NotAgent();
        Verdict storage v = verdicts[id];
        if (v.delivered) revert AlreadyDelivered();
        v.direction = direction;
        v.confidence = confidence;
        v.dataHash = dataHash;
        v.delivered = true;
        Buyer storage b = buyers[buyerAddr];
        // forward to buyer's callback
        (bool ok, ) = b.callbackTarget.call(
            abi.encodeWithSelector(b.callbackSelector, id, v.indexTicker, direction, data)
        );
        require(ok, "Buyer callback failed");
        emit VerdictDelivered(id, buyerAddr, direction, confidence);
    }
    
    function setVerdictPrice(uint256 newPrice) external onlyOwner {
        verdictPriceUSD = newPrice;
        emit PriceUpdated(newPrice);
    }
    
    function withdrawTreasury() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}
```

**Tests** (`contracts/test/KineticSosoIndexAgent.t.sol`):

- `test_registerBuyer_requiresDeposit`
- `test_requestVerdict_chargesPrice`
- `test_requestVerdict_revertsForUnregisteredCaller`
- `test_deliverVerdict_callsCallback`
- `test_deliverVerdict_onlyByVerdictAgent`
- `test_setVerdictPrice_onlyOwner`

**Deploy script** (`contracts/script/06_DeployValueChain.s.sol`):

```solidity
contract DeployValueChain is Script {
    function run() external {
        vm.startBroadcast();
        KineticSosoIndexAgent agent = new KineticSosoIndexAgent(VERDICT_AGENT_WALLET);
        // ProofOfAlpha.sol mirror deploy (already exists; just deploy new instance for ValueChain)
        ProofOfAlpha poa = new ProofOfAlpha();
        // Write deployments/<chainid>.json
        vm.stopBroadcast();
    }
}
```

### Deliverable 4 — `/sosovalue` landing page (Frontend)

**Owner:** A
**Effort:** 0.5 day
**File: `frontend/src/pages/SoSoValue.tsx`** (~150 LOC)

Mirror the `Morph.tsx` shape (Pham authored last week):

- Hero: *"Kinetic on SoSoValue — research-to-execution in one card swipe."*
- Live stats: 5,816 predictions @ 60.8% accuracy. Live $MAG7.ssi/$DEFI.ssi/$MEME.ssi card examples.
- "Try it now" CTA → `/feed` with `?surface=sosovalue` query param.
- "Trade on SoDEX" CTA → opens SoDEX with referral link if available.
- Stack diagram: SoSoValue Terminal → Kinetic Card → SoDEX Trade → ConvictionEngine → ProofOfAlpha.
- Buildathon submission badge: "Built for the SoSoValue Buildathon ($10K AKINDO grant)."

Add route in `App.tsx`:

```tsx
<Route path="/sosovalue" element={<SoSoValue />} />
```

### Deliverable 5 — SSI-Rebalance card type

**Owner:** A
**Effort:** 1 day
**Files:** `frontend/src/components/SsiCard.tsx`, `backend/app/content_engine.py` (extend), `backend/app/signal_engine.py` (extend)

**Backend** — new signal generator:

```python
# backend/app/signal_engine.py — add:
async def generate_ssi_rebalance_signals():
    """Watch SSI index constituents for changes; emit rebalance prediction signals."""
    if not SOSOVALUE_ENABLED:
        return []
    indices = sosovalue.get_index_list()
    signals = []
    for idx in indices:
        ticker = idx.get("ticker")
        if not ticker:
            continue
        constituents = sosovalue.get_index_constituents(ticker)
        # Detect: which constituent has the highest momentum drift?
        # If MAG7.ssi tracks SOL going up while LDO going down,
        #  signal "next rebalance likely rotates INTO SOL out of LDO"
        ...
        signals.append({
            "asset": ticker,
            "isBull": True,  # rebalance creates buy pressure on rotated-IN tokens
            "confidence": 70,
            "pattern": "SSI_REBALANCE",
            "analysis": f"{ticker}: top-momentum constituent {strongest} likely to gain weight",
            "provider": "sosovalue-ssi",
        })
    return signals
```

**Frontend** — `SsiCard.tsx`:

- Visual: SSI ticker + composition donut + momentum bar.
- APE = "trade INTO this rotation pre-rebalance"; FADE = "skip."
- On APE: backend places SoDEX market buy on the strongest-momentum constituent.

### Deliverable 6 — Crypto-stocks perp card

**Owner:** A
**Effort:** 1 day
**Files:** `frontend/src/components/CryptoStockCard.tsx`, `backend/app/db.py` (extend tracked_assets)

Add to tracked_assets:

```python
# placeholder addresses for routing on existing chain backend
TRACKED_ASSETS = {
    "BTC": "0x...0001",
    "ETH": "0x...0002",
    "INIT": "0x...0003",
    "TSLA": "0x...0010",   # NEW
    "NVDA": "0x...0011",   # NEW
    "MSTR": "0x...0012",   # NEW
}
```

Frontend renders specially: "stock ticker + candle chart + earnings calendar context (from SoSoValue Macro)."

### Deliverable 7 — `/sosovalue-api/*` x402 rail

**Owner:** B
**Effort:** 0.5 day
**File:** `backend/app/sosovalue_payment.py` (mirror `somnia_payment.py`)

Pin to ValueChain mainnet `chainId`. Routes mirror existing `/agent-api/*`. Route descriptions:

- `/decisions` — *"AI verdicts on SSI rebalances + crypto-stocks perps + DeFAI sector contrarian thesis"*
- `/context` — *"SoSoValue ETF flows + sector spotlights + macro events as agent-grounding context"*
- `/track-record` — *"60.8% accuracy across 5,816+ on-chain resolved predictions, queryable per-symbol"*
- `/sodex/quote` — *"SoDEX spot/perp quote at current depth, sub-100ms latency"*
- `/sodex/execute` — *"signed order to be relayed via SoDEX EIP-712 trading API"*

### Deliverable 8 — Skill manifest + README + AKINDO submission + demo video

**Owner:** A
**Effort:** 1 day
**Files:**

- `frontend/public/.well-known/sosovalue-skill.json`
- `README.md` (rewrite to lead with research-to-execution narrative)
- `docs/PRD-SosoValue-Buildathon-Wave1.md` (new — submission-ready)

**Skill manifest sample:**

```json
{
  "name": "Kinetic — Research-to-Execution Agent",
  "version": "1.0.0",
  "description": "Tinder-style swipe on SoSoValue research; execute on SoDEX in one tap.",
  "chains": ["valuechain", "base", "morph", "xlayer", "somnia"],
  "x402_rails": {
    "base": "https://ai.overguild.com/agent-api/api/v2/agent",
    "morph": "https://ai.overguild.com/morph-api/api/v2/agent",
    "somnia": "https://ai.overguild.com/somnia-api/api/v2/agent",
    "valuechain": "https://ai.overguild.com/sosovalue-api/api/v2/agent"
  },
  "track_record_url": "https://ai.overguild.com/api/v2/agent/track-record",
  "track_record": "5,816+ resolved predictions @ 60.8% accuracy",
  "buildathon": "AKINDO Wave 1 — SoSoValue $10K Grant Pool"
}
```

**AKINDO submission paragraph (200 words):**

```
Kinetic — Research-to-Execution in One Card Swipe

Kinetic is the first product to turn SoSoValue's institutional-grade research
into an on-chain card swipe and a SoDEX trade in one flow. Card-swipe APE/FADE
on $MAG7.ssi rebalance signals, $DEFI.ssi sector rotations, $TSLA / $NVDA / $MSTR
perp predictions, and ETF-flow-driven BTC/ETH conviction. Every swipe writes a
prediction to ConvictionEngine on Initia EVM, resolves against Slinky/SoSoValue
prices 24h later, and mints ProofOfAlpha tier NFTs (Bronze→Sage) on accuracy.

Live at https://ai.overguild.com/sosovalue. Public track record: 5,816 resolved
predictions at 60.8% accuracy. Already integrated with SoSoValue's full data
surface (sosovalue_client.py, 337 LOC, 8 endpoints incl. ETF flows, SSI indices,
sector spotlights, BTC treasuries, macro events, research conviction scoring).

Wave 1 ships: (1) SoDEX execution rail with EIP-712 signing for spot/perps,
(2) KineticSosoIndexAgent.sol — first B2B verdict marketplace on ValueChain
(other contracts pay USDC mirror to consume Kinetic's verdict on the next SSI
rebalance), (3) /sosovalue landing surface with live demo.

Stack: Python 3.11 FastAPI · Solidity 0.8.24 · React 19 · ValueChain EVM syschain
· SoDEX REST/WS · SoSoValue Market Data API · Mirror Protocol bridge from Base.
```

**Demo video script (2 minutes):**

1. (0:00) Open `https://ai.overguild.com/sosovalue` — landing surface in 6 seconds.
2. (0:10) Click into `/feed?surface=sosovalue` — show $MAG7.ssi, $DEFI.ssi, $TSLA cards.
3. (0:30) Swipe APE on a $MAG7.ssi card. Show the on-chain ConvictionEngine commit. Backend logs SoDEX market buy of the strongest-momentum constituent.
4. (0:50) Show resolved prediction history — pick one from yesterday, show the SoDEX order_id, show the price at entry vs. current, show the soulbound tier NFT minted.
5. (1:10) Show the multi-rail x402 — `curl https://ai.overguild.com/sosovalue-api/api/v2/agent/decisions` returns `402 Payment Required` with USDC payment instructions for ValueChain.
6. (1:30) Demo `KineticSosoIndexAgent.sol` — call `requestVerdict("MAG7.ssi")` from a buyer contract, show the on-chain verdict event delivered to the buyer's callback.
7. (1:50) Tagline: *"Kinetic — research becomes execution becomes verifiable conviction. SoSoValue Buildathon Wave 1."*

## Critical-path dependencies

```
                    [Day 0: kickoff]
                          │
                ┌─────────┴─────────┐
                │                   │
            [Owner A]            [Owner B]
                │                   │
        Day 1: /sosovalue   Day 1: sodex_signer.py
            page (D4)              + sodex_client.py
                │                   │
        Day 2: SsiCard +    Day 2: place_order_with_tp_sl
            CryptoStockCard     end-to-end smoke test
            (D5, D6)              (D1 done)
                │                   │
        Day 3: skill        Day 3: KineticSosoIndexAgent
            manifest + README       contract write + tests
            rewrite (D8)            (D3)
                │                   │
        Day 4: Wave 1       Day 4: deploy contract
            AKINDO submission     to ValueChain testnet
            paragraph (D8)        + sosovalue_payment.py
                │                   (D7)
                │                   │
        Day 5: demo video   Day 5: end-to-end APE→trade
            recording (D8)      smoke test on testnet
                │                   (D2)
                │                   │
                └─────────┬─────────┘
                          │
                  [Day 6: integration sweep]
                          │
                  [Day 7: AKINDO submit]
```

## Risk and mitigation

| Risk | Severity | Mitigation |
|---|---|---|
| SoDEX API Closed Alpha eligibility blocks access | High | Buildathon is itself a path to whitelisting; submit Wave 1 partial first, request access via Discord `#api-traders` referencing submission. |
| EIP-712 signing pattern incompatibility (Go SDK is reference) | Medium | Use Go SDK as ground truth; test with `eth_account` Python lib first, fall back to subprocess shelling out to Go binary if needed. |
| ValueChain RPC stability for testnet | Medium | Use testnet first; if mainnet needed, request RPC access via Buildathon. |
| KineticSosoIndexAgent.sol verdict-callback failure | Low | Use existing `SomniaAgentMarket.sol` test pattern; reentrancy guard + bytes4 selector validation. |
| Crypto-stocks perp data unavailable for backtesting | Low | Skip crypto-stocks for Wave 1 if data gating; ship in Wave 2. |
| Levi/Jazon don't notice the submission | Medium | Personal DM via Buildathon Discord; tweet at @LeviSoSoValue + @SoSoValueCrypto with the submission link. |

## Take-aways

- **The work splits cleanly between two owners.** A handles narrative + frontend + content; B handles backend SoDEX integration + Solidity + tests.
- **Critical path is 5 calendar days end-to-end** with parallelism, with a 1-day integration sweep + 1-day submission buffer = 7 days total.
- **The integration is 50% pre-built.** The 24KB integration PRD + 337-line `sosovalue_client.py` mean Pham doesn't start from zero on the SoSoValue side.
- **The unique-on-stack contract is `KineticSosoIndexAgent.sol`.** Mirror the Somnia work; sell SSI rebalance verdicts to other on-chain agents. First-of-kind.
- **The submission narrative writes itself.** SoSoValue's own Buildathon copy maps verbatim to Kinetic's product.

Read [`06-buildathon-action-list.md`](./06-buildathon-action-list.md) next for the day-by-day GTM and ship checklist.
