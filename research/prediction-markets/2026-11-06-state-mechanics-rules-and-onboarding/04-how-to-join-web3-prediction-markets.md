# How to Join Web3 Prediction Markets: Retail, Bot Developers, and AI Agents

Joining Web3 prediction markets varies significantly depending on participant type: retail users seeking an intuitive consumer experience, algorithmic developers building automated trading bots, or autonomous AI agents executing programmatic strategies.

This document provides complete, actionable step-by-step onboarding guides for all three categories, complete with code examples, contract interfaces, and API workflows.

---

## 1. Onboarding Path for Retail Users

```mermaid
flowchart LR
    A["1. Setup Web3 Wallet<br/>MetaMask, Rabby, Coinbase"] --> B["2. Fund with USDC<br/>Polygon (Polymarket) or Base (Limitless)"]
    B --> C["3. Connect & Sign Terms<br/>Non-custodial EIP-712 Auth"]
    C --> D["4. Execute Trade<br/>Buy YES or NO (Zero Gas)"]
    D --> E["5. Redeem Payouts<br/>$1.00 USDC per winning share"]
```

### Step 1: Wallet Setup and Network Configuration
1. Install a Web3 wallet (such as **Rabby** or **MetaMask**).
2. Connect to the relevant network:
   - **Polymarket:** Polygon PoS (Chain ID `137`, RPC: `https://polygon-rpc.com`).
   - **Limitless / Kinetic:** Base L2 (Chain ID `8453`, RPC: `https://mainnet.base.org`).

### Step 2: Funding Collateral
1. Purchase USDC on a centralized exchange (Coinbase, Kraken, Binance) or bridge from Ethereum L1.
2. Ensure you have **USDC.e** or native **USDC** on Polygon. (Polymarket uses bridged `USDC.e` at `0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174`).
3. Keep a nominal amount of MATIC/POL (~$0.50) in your wallet for the initial one-time token approval transaction.

### Step 3: Token Approval and EIP-712 Session Authorization
1. Navigate to the prediction dApp (e.g. `polymarket.com` or [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md)).
2. Connect your wallet.
3. Execute the one-time on-chain transaction calling `approve()` on the USDC contract to authorize `CTFExchange.sol`.
4. Sign the off-chain EIP-712 message granting the platform's proxy contract authority to route your matched trades.

### Step 4: Placing and Managing Positions
1. Select a market (e.g., *"Will the Fed cut rates in December 2026?"*).
2. Choose your outcome: **YES** or **NO**.
3. Choose your order type:
   - **Market Order:** Instant execution against existing resting limit orders.
   - **Limit Order:** Specify your target price (e.g., Buy YES at $\$0.58$).
4. Confirm trade: Sign the zero-gas EIP-712 order payload. The order is matched by the relayer and settled atomically.

### Step 5: Payout Redemption
When the market resolves:
1. Navigate to your Portfolio tab.
2. If your outcome won, click **Redeem Winnings**.
3. An on-chain transaction executes `redeemPositions()` on the Gnosis CTF contract, burning your winning tokens and depositing $1.00 USDC per share directly into your wallet.

---

## 2. Onboarding Path for Algorithmic Traders and AI Agents

Algorithmic traders and autonomous AI agents interact with prediction markets via programmatic REST APIs, WebSocket streams, and EIP-712 cryptographic signing.

```mermaid
sequenceDiagram
    autonumber
    participant Agent as Autonomous AI Agent
    participant CLOB as Polymarket CLOB API
    participant WS as WebSocket Stream
    participant CTF as CTFExchange.sol

    Agent->>CLOB: 1. Generate L1 ClobAuth (EIP-712)
    CLOB-->>Agent: 2. Return API Credentials (Key, Secret, Passphrase)
    Agent->>WS: 3. Subscribe to Orderbook & Trades (wss://)
    WS-->>Agent: 4. Real-time Bids/Asks Stream
    Note over Agent: 5. Bayesian Model updates implied probability
    Agent->>CLOB: 6. Submit Signed EIP-712 Limit Order
    CLOB->>CTF: 7. Batch match & execute fill on-chain
```

### 2.1 Developer Stack & Dependencies
- **Language:** Python 3.10+ or Node.js 20+ / TypeScript.
- **Official SDKs:** `py-clob-client` (Python) or `@polymarket/clob-client` (TypeScript).
- **Web3 Libraries:** `viem`, `ethers.js`, or `web3.py`.
- **Security Rule (CRITICAL):** Never expose raw private keys in plain code. Always route signing requests through secure local key managers (such as the workspace [`ows`](file:///Users/phamdat/biz-team/bd-team/research/ows/README.md) multichain key store) using the Prepare-Don't-Sign envelope pattern.

### 2.2 Python Algorithmic Trader Implementation (`py-clob-client`)

```python
"""
polymarket_agent_trader.py
Algorithmic trading script for placing and canceling EIP-712 prediction market orders.
"""

import os
from py_clob_client.client import ClobClient
from py_clob_client.clob_types import ApiCreds, OrderArgs, OrderType
from py_clob_client.constants import POLYGON

# 1. Environment Configuration
PRIVATE_KEY = os.getenv("AGENT_POLYGON_PRIVATE_KEY")
CHAIN_ID = 137
HOST = "https://clob.polymarket.com"

# 2. Initialize Client
client = ClobClient(
    host=HOST,
    key=PRIVATE_KEY,
    chain_id=CHAIN_ID,
    signature_type=0,  # 0 = EOA (Standard Ethereum Key)
    funder=os.getenv("AGENT_WALLET_ADDRESS")
)

# 3. Create or Derive API Credentials
try:
    # Derives deterministic API creds from EIP-712 wallet signature
    creds = client.create_or_derive_api_creds()
    client.set_api_creds(creds)
    print(f"[OK] API Credentials Derived. Key: {creds.api_key[:8]}...")
except Exception as e:
    print(f"[ERROR] Credential derivation failed: {e}")

# 4. Fetch Market Orderbook
token_id = "21742633143463906290569050155826241533067272736897614950488156847949938836455"
order_book = client.get_order_book(token_id)
best_bid = float(order_book.bids[0].price) if order_book.bids else 0.0
best_ask = float(order_book.asks[0].price) if order_book.asks else 1.0
print(f"[INFO] Token {token_id[:10]}... | Best Bid: ${best_bid:.2f} | Best Ask: ${best_ask:.2f}")

# 5. Build and Sign EIP-712 Limit Order
order_args = OrderArgs(
    price=0.55,           # Implied probability: 55%
    size=100.0,          # 100 outcome shares ($55.00 total collateral)
    side="BUY",          # BUY outcome token
    token_id=token_id
)

signed_order = client.create_order(order_args)

# 6. Post Order to Central Matching Engine
response = client.post_order(signed_order, OrderType.GTC)
print(f"[SUCCESS] Order Posted. Order ID: {response.get('orderID')}")
```

### 2.3 Real-Time WebSocket Streaming (Node.js / TypeScript)

```typescript
import WebSocket from "ws";

const WS_URL = "wss://ws-subscriptions-clob.polymarket.com/ws/market";
const ws = new WebSocket(WS_URL);

ws.on("open", () => {
  console.log("[WS] Connected to Polymarket CLOB Stream");
  
  // Subscribe to orderbook and trade updates for target token
  const subscribeMsg = {
    type: "market",
    assets_ids: [
      "21742633143463906290569050155826241533067272736897614950488156847949938836455"
    ]
  };
  ws.send(JSON.stringify(subscribeMsg));
});

ws.on("message", (data: WebSocket.Data) => {
  const event = JSON.parse(data.toString());
  if (event.event_type === "book") {
    const { bids, asks } = event;
    console.log(`[BOOK UPDATE] Bids Depth: ${bids.length} | Asks Depth: ${asks.length}`);
  } else if (event.event_type === "last_trade_price") {
    console.log(`[TRADE] Executed at: $${event.price} (Size: ${event.size})`);
  }
});
```

---

## 3. Onboarding Path for Market Creators and Developers

Developers can launch custom binary or multi-outcome prediction markets permissionlessly on Gnosis Conditional Tokens contracts.

### Step 1: Prepare the Condition on `ConditionalTokens.sol`
```solidity
// Call prepareCondition on 0x4D97DCd97eC945f40cF65F87097ACe5EA0476045
bytes32 questionId = keccak256(abi.encodePacked("Will XYZ happen before Dec 31, 2026?"));
address oracle = 0x2280dE408d6d63C6D4a16b9Bf4E281352A9D19E2; // UMA OOv3 Address
uint outcomeSlotCount = 2; // Binary: YES (0) and NO (1)

conditionalTokens.prepareCondition(oracle, questionId, outcomeSlotCount);
```

### Step 2: Seed Collateral & Mint Initial Outcome Shares
```solidity
// Approve and split $5,000 USDC into 5,000 YES and 5,000 NO tokens
usdc.approve(address(conditionalTokens), 5000 * 1e6);

uint[] memory partition = new uint[](2);
partition[0] = 1; // IndexSet for YES (binary 01)
partition[1] = 2; // IndexSet for NO  (binary 10)

conditionalTokens.splitPosition(
    address(usdc),
    bytes32(0), // parentCollectionId (null for top-level condition)
    conditionId,
    partition,
    5000 * 1e6
);
```

### Step 3: List Outcome Tokens on Exchange & Register Oracle Request
1. Deploy initial liquidity onto `CTFExchange.sol` by signing resting maker orders on both YES and NO sides.
2. Initialize the assertion tracking contract with UMA OOv3, specifying the minimum bond ($750 USDC) and resolution timestamp.
3. Once the event occurs, the oracle callback automatically triggers `reportPayouts()` on `ConditionalTokens.sol`, enabling winning holders to call `redeemPositions()`.
