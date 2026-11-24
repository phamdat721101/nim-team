# Actionable Blueprints & Automated Bot Architecture

## 1. Automated Execution Bot Architecture on Base L2

To capture the **+85.5% to +196.6% ROI** demonstrated in our simulation, execution cannot rely on manual clicks. A sub-second algorithmic daemon is required.

```mermaid
flowchart TD
    subgraph Data_Ingestion["Real-Time Feed Feeder (<50ms Latency)"]
        W1["Binance Spot WebSocket<br/>(Raw Trades + L2 Depth)"]
        W2["Bybit Perps WebSocket<br/>(CVD + Liquidation Stream)"]
        W3["Limitless CLOB Feed<br/>(api.limitless.exchange)"]
    end

    subgraph Analytical_Core["Microstructure Engine"]
        M1["Lee-Ready CVD Calculator"]
        M2["Cont-Kukanov-Stoikov OFI"]
        M3["Price to Beat Tracker<br/>(Chainlink 60s TWAP)"]
    end

    subgraph Decision_Logic["The 4-Minute Strike Window Evaluator"]
        D1{"Elapsed Time t in [210s, 250s]?"}
        D2{"|P_spot - P_beat| > 0.25%?"}
        D3{"Limitless Ask <= $0.65?"}
    end

    subgraph Execution_Layer["Base L2 Transaction Dispatcher"]
        E1["Prepare Unsigned EIP-1559 Envelope"]
        E2["Dispatch via Alchemy / QuickNode Base RPC"]
        E3["Base L2 EIP-4844 Blob Settlement ($0.0008)"]
    end

    W1 --> M1
    W2 --> M1
    W1 --> M2
    W3 --> M3
    M1 --> D1
    M2 --> D2
    M3 --> D3
    D1 -->|Yes| D2
    D2 -->|Yes| D3
    D3 -->|Yes| E1
    E1 --> E2
    E2 --> E3
```

---

## 2. Core Operational Workflow

1. **At Candle Open ($t = 0\text{s}$):**
   - Poll `https://api.limitless.exchange/markets/active` for the active 5-minute slug (e.g. `btc-up-or-down-5-min-...`).
   - Extract `priceToBeat` from the market description or metadata.
   - Initialize tick delta counters: $\text{CVD} = 0$, $\text{OFI} = 0$.

2. **During Minutes 0.0 to 3.5 ($t = 0\text{s}$ to $210\text{s}$):**
   - Accumulate tick data; monitor passive limit order absorption.
   - **MANDATE: STRICTLY ZERO TRADES.** Allow Brownian noise to clear.

3. **During The Strike Window ($t = 210\text{s}$ to $250\text{s}$):**
   - Compute spot displacement:
     $$\Delta P_{\text{spot}} = \frac{P_{\text{spot}}(t) - P_{\text{beat}}}{P_{\text{beat}}}$$
   - If $\Delta P_{\text{spot}} > +0.25\%$ and $\text{CVD} > 0$: Strong Bullish Momentum.
   - Fetch Limitless best ask on `UP` outcome. If $\text{Ask} \le \$0.65$, trigger immediate buy order.
   - If $\Delta P_{\text{spot}} < -0.25\%$ and $\text{CVD} < 0$: Strong Bearish Momentum.
   - Fetch Limitless best ask on `DOWN` outcome. If $\text{Ask} \le \$0.65$, trigger immediate buy order.

4. **Post-Trade Resolution ($t = 300\text{s}$):**
   - Market settles via Chainlink 60-second TWAP stream.
   - Bot calls `claimWinnings()` or waits for conditional token automated payout.
   - Update capital state and recalculate Kelly fraction for next candle.

---

## 3. Integration Across Workspace Products

### A. [`Kinetic`](file:///Users/phamdat/initia/signal) (Lighthouse Prediction Consumer)
- **5-Minute Lightning Cards:** Integrate Limitless Base L2 5-minute markets directly into Kinetic's consumer UI.
- **Micro-Compounding Assistant:** Provide a gamified "$4 to $50 Challenge" mode utilizing the 2-Bullet Ratchet strategy with automatic principal protection banking.
- **AI Debate Engine Specialist:** Deploy an autonomous "Microstructure Agent" that alerts users when visual candlestick patterns are false breakouts lacking CVD support.

### B. `n-payment SDK`
- **x402 Micro-Allowances:** Utilize `n-payment` x402 payment headers to sponsor automated gas and conditional USDC allowances on Base L2, enabling completely gasless 1-click execution for users.

### C. `HyperMove`
- **Session Keys & Passkey Signing:** Enable users to approve an 8-hour trading session key with a strict $\$4.00$ capital cap, allowing the bot to execute sub-second snipes without requiring repeated wallet signature popups.

### D. `OpenX Portal`
- **Strategy Performance Syndication:** Publish verified Monte Carlo logs and real-time Base on-chain prediction statements to the OpenX reporting pipeline.
