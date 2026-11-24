# Timing, Latency, and Execution Infrastructure in Prediction Markets

In high-stakes prediction markets, alpha is inextricably tied to timing and execution speed. A superior probability model will fail if execution latency allows competitor bots to front-run orders or pick off stale quotes.

This document details optimal entry and exit timing dynamics, the trade-off between holding to contract resolution versus selling on the order book, and the hardware/network infrastructure required for high-frequency prediction trading.

---

## 1. Entry Timing Dynamics across the Market Lifecycle

A prediction market passes through four distinct phases between market initialization and oracle resolution:

```mermaid
timeline
    title Prediction Market Lifecycle & Optimal Trading Windows
    Phase 1 : Incubation (3-6 Months Out) : Low liquidity, wide spreads : Macro Whales accumulate cheap tails (e.g., Popular Vote @ $0.22)
    Phase 2 : Information Discovery (1-4 Weeks Out) : Spreads tighten, news accelerates : Momentum traders enter on probability breakouts
    Phase 3 : The Catalyst Window (Event Day / Hours Out) : Extreme volatility, peak volume : Latency scalpers snipe breaking news wires
    Phase 4 : Resolution Compression (Minutes to Settlement) : Price compresses to $0.98 - $0.99 : Yield grinders lock in last 1-2%
```

### 1.1 Phase 1: Incubation (The Cheap Tail Accumulation)
- **Market State:** Daily volume is modest ($10k – $50k), spreads are wide (2–4 cents), and headline media coverage has not yet peaked.
- **Trader Action:** Macro conviction whales (e.g., Théo) enter here. They accumulate under-priced tail risks (such as candidate popular vote shares at $\$0.22$) before public attention compresses the discount.

### 1.2 Phase 2: Information Discovery & Momentum
- **Market State:** Spreads narrow to 1 cent. Institutional liquidity providers enter.
- **Trader Action:** Momentum and trend-following traders enter when probability crosses psychological barriers (such as shifting from $48\%$ to $55\%$). They ride probability momentum toward $70\%+$.

### 1.3 Phase 3: Catalyst Execution (The News Shock)
- **Market State:** The event occurs (polls close, FOMC rate announcement released).
- **Trader Action:** Algorithmic news scalpers execute in $<500\text{ms}$, picking off stale resting limit orders before market makers can cancel.

### 1.4 Phase 4: Resolution Compression & Yield Locking
- **Market State:** The outcome is known in the real world, but the market has not yet formally resolved on-chain. Token prices sit at $\$0.97 – $\$0.99$.
- **Trader Action:** Low-risk yield seekers buy shares at $\$0.985$, earning a virtually guaranteed $1.5\%$ return over 2 to 4 hours (equivalent to $>3,000\%$ annualized yield).

---

## 2. Exit Timing: Holding to Expiry vs. Selling on the Order Book

A critical strategic decision is whether to hold winning shares until UMA oracle resolution or to sell early on the CLOB:

```
+-----------------------------------------------------------------------------------+
|               HOLDING TO RESOLUTION vs. PRE-RESOLUTION CLOB EXIT                  |
+-----------------------------------------------------------------------------------+
| DIMENSION              | HOLD TO $1.00 RESOLUTION      | PRE-EXIT @ $0.98 - $0.99  |
+------------------------+-------------------------------+---------------------------+
| Gross Payout           | Exactly $1.00 per winning sh. | $0.980 - $0.992 per share |
| Execution Slippage     | 0% (On-chain redemption)      | 0.5% - 1.5% discount      |
| Capital Lockup Time    | 2h - 4 days (UMA liveness)    | Instant (0 seconds)       |
| Oracle Dispute Risk    | Subject to UMA DVM challenges | 0% (Cash settled in USDC) |
| Capital Efficiency     | Low (Capital locked)          | High (Instant turnover)   |
+------------------------+-------------------------------+---------------------------+
```

### 2.1 The Professional Trader Consensus
High-volume quantitative traders (such as **Domer**) almost universally exit positions on the order book at **$\$0.980 – \$0.992$**:
- **Capital Velocity:** Waiting 2 hours for UMA OOv3 liveness (or several days if a frivolous dispute is filed) locks up precious capital. By sacrificing 1 to 2 cents of margin, traders immediately recycle capital into the next high-EV opportunity.
- **Eliminating Tail Risk:** Exiting early insulates the trader from potential smart contract bugs, frontend downtime, or contentious oracle disputes.

---

## 3. High-Frequency Execution Infrastructure

Competitive prediction trading requires specialized hosting and networking architectures:

```mermaid
flowchart LR
    subgraph Cloud_Infra["AWS us-east-1 (North Virginia)"]
        BOT["Trading Bot Core Engine"]
        WS_SUB["WebSocket Orderbook Ingest<br/>(Sub-5ms Latency)"]
        REST_EXEC["CLOB REST Order Publisher<br/>(EIP-712 Signed Payloads)"]
    end

    subgraph Polymarket_Engine["Polymarket Infrastructure"]
        CLOB_ENG["Off-Chain Matching Engine<br/>(Hosted in AWS us-east-1)"]
    end

    subgraph Polygon_L2["Polygon PoS Network"]
        NODE["Dedicated Polygon RPC Node<br/>(Reth / Erigon Instance)"]
        CTF["CTFExchange.sol (0x4bFb...)"]
    end

    BOT <--> WS_SUB
    BOT <--> REST_EXEC
    REST_EXEC -->|Ultra-Low Latency| CLOB_ENG
    CLOB_ENG -->|Batch Settlement| CTF
    BOT <--> NODE
```

### 3.1 Server Co-Location in AWS `us-east-1`
- Polymarket’s CLOB matching engine is hosted within Amazon Web Services in the **us-east-1 (N. Virginia)** region.
- Traders running bots from residential connections or European/Asian servers experience network round-trip latencies of **120ms to 300ms**.
- By hosting algorithmic trading instances on AWS EC2 instances in `us-east-1` directly adjacent to Polymarket's API gateways, network latency is slashed to **1ms – 5ms**, providing an overwhelming speed advantage in sweeping order books.

### 3.2 WebSocket Streaming vs. REST Polling
- **Naive Implementation (REST Polling):** Polling the `/book` endpoint every 1 second consumes API rate limits and receives stale snapshots.
- **Institutional Implementation (WebSocket Streaming):** The bot maintains an open, persistent WebSocket connection to `wss://ws-subscriptions-clob.polymarket.com/ws/market`, subscribing to the `book` and `last_trade_price` topics. Local in-memory order books are updated in under 2 milliseconds upon receipt of delta events.

### 3.3 Polygon PoS Node Infrastructure
For on-chain operations (calling `splitPosition`, `mergePositions`, or `redeemPositions` on [`ConditionalTokens.sol`](file:///Users/phamdat/biz-team/bd-team/research/prediction-markets/2026-11-06-state-mechanics-rules-and-onboarding/06-evidence-ledger-and-specifications.md#L11)), institutional arbitrageurs avoid congested public RPCs:
- **Dedicated Private Nodes:** Running local **Reth** or **Erigon** clients with high-throughput NVMe SSD storage.
- **Priority Gas Bumping:** Submitting transactions with dynamic priority tips to ensure instant inclusion in the very next Polygon block (block time ~2.0 seconds).
