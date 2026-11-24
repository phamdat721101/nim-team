# Candlestick Patterns and Microstructure Mathematics

To extract statistical edge from a 5-minute crypto chart, algorithmic traders discard subjective visual chartism and formalize candlesticks as continuous **microstructural vectors**. 

This document defines the exact mathematical formulations of candlestick geometry, Cumulative Volume Delta (CVD) absorption mechanics, multi-level Order Book Imbalance (OBI), and the Cont-Kukanov-Stoikov Order Flow Imbalance (OFI).

---

## 1. Mathematical Anatomy of a 5-Minute Candlestick

Let a 5-minute candle be represented by the vector:
$$\vec{C}_t = \left[ O_t, H_t, L_t, C_t, V_t \right]$$
Where $O_t$ is Open, $H_t$ is High, $L_t$ is Low, $C_t$ is Close, and $V_t$ is Total Traded Volume.

```
+-----------------------------------------------------------------------------------+
|                           CANDLESTICK GEOMETRY METRICS                            |
|                                                                                   |
|  Total Range:              R = H - L                                              |
|  Real Body:                B = |C - O|                                            |
|  Upper Shadow (Wick):      U = H - max(O, C)                                      |
|  Lower Shadow (Wick):      D = min(O, C) - L                                      |
|                                                                                   |
|  Body-to-Range Ratio:      R_body  = B / R = |C - O| / (H - L)                    |
|  Upper Shadow Ratio:       R_upper = U / R                                        |
|  Lower Shadow Ratio:       R_lower = D / R                                        |
+-----------------------------------------------------------------------------------+
```

### 1.1 Formalizing Classical Patterns
Rather than inspecting visual shapes, algorithms classify patterns via continuous thresholds:
1. **Marubozu (Directional Momentum Continuation):**
   $$\text{IsMarubozu}_{\text{bullish}} \iff R_{\text{body}} \ge 0.80 \land C > O \land R_{\text{upper}} \le 0.10 \land R_{\text{lower}} \le 0.10$$
   *Microstructural Meaning:* Buyers maintained continuous aggressive dominance throughout the 300 seconds; zero structural pullbacks.
2. **Pin Bar / Hammer (Aggressive Price Rejection):**
   $$\text{IsHammer}_{\text{bullish}} \iff R_{\text{lower}} \ge 0.65 \land R_{\text{body}} \le 0.25 \land C \ge O$$
   *Microstructural Meaning:* Sellers pushed price down to $L$, where massive passive limit buy liquidity absorbed all market orders, forcing price back up to close near the high.
3. **Doji (Equilibrium / Stagnation):**
   $$\text{IsDoji} \iff R_{\text{body}} \le 0.10$$
   *Microstructural Meaning:* Market orders on both sides neutralized each other; high probability of trend continuation or chop unless broken by volume expansion.

---

## 2. Cumulative Volume Delta (CVD) & Absorption Mathematics

Price reflects the last traded tick; **Volume Delta** reveals who was aggressive and who was passive.

```mermaid
flowchart TD
    TICK["Trade Tick Stream (WebSocket)"] --> LR["Lee-Ready Classification<br/>Identify Buyer vs. Seller Initiated"]
    LR --> DELTA["Calculate Volume Delta: ΔV = V_buy - V_sell"]
    DELTA --> CVD["Cumulative Volume Delta: CVD_t = Σ ΔV_i"]
    CVD --> COMP{"Compare Price vs. CVD Slope"}
    COMP -- "Price Up + CVD Flat/Down" --> BEAR_ABS["Bearish Absorption Detected<br/>Passive Sell Wall capping price -> PREDICT DOWN"]
    COMP -- "Price Down + CVD Flat/Up" --> BULL_ABS["Bullish Absorption Detected<br/>Passive Buy Wall absorbing sells -> PREDICT UP"]
    COMP -- "Price Up + CVD Spiking Up" --> MOM["Aggressive Buy Expansion<br/>Momentum continuation -> PREDICT UP"]
```

### 2.1 The Lee-Ready Trade Tick Classifier
Every transaction $k$ with price $P_k$ and volume $v_k$ is categorized by its direction $D_k \in \{+1, -1\}$:
$$D_k = \begin{cases} +1 & \text{if } P_k > P_{k-1} \quad (\text{Buyer Initiated / Market Buy}) \\ -1 & \text{if } P_k < P_{k-1} \quad (\text{Seller Initiated / Market Sell}) \\ D_{k-1} & \text{if } P_k = P_{k-1} \quad (\text{Tick Rule Fallback}) \end{cases}$$

### 2.2 Intra-Candle Delta & CVD
$$\Delta V_t = \sum_{k \in \text{Candle } t, D_k = +1} v_k - \sum_{k \in \text{Candle } t, D_k = -1} v_k$$
$$\text{CVD}_t = \sum_{i=1}^t \Delta V_i$$

### 2.3 The Absorption Divergence Alpha
1. **Bullish Absorption (Reversal UP):**
   $$\frac{\partial P}{\partial t} \le 0 \quad \text{while} \quad \frac{\partial \text{CVD}}{\partial t} \gg 0$$
   Aggressive sellers are slamming the market, yet price refuses to drop. A large institutional iceberg limit order is absorbing the sell volume. When sellers exhaust their capital, price snaps violently **UP**.
2. **Bearish Absorption (Reversal DOWN):**
   $$\frac{\partial P}{\partial t} \ge 0 \quad \text{while} \quad \frac{\partial \text{CVD}}{\partial t} \ll 0$$
   Retail market buyers are FOMO-buying, but price cannot make progress. A passive limit sell wall is absorbing all demand. Price will resolve **DOWN**.

---

## 3. Order Book Imbalance (OBI) and Order Flow Imbalance (OFI)

While CVD measures executed trades, **Order Book Imbalance** measures resting limit order intent across the Level 2 (L2) book.

### 3.1 Multi-Level Order Book Imbalance (OBI)
Across the top $K$ order book levels (typically $K = 5$ or $10$ ticks):
$$\text{OBI}_t^{(K)} = \frac{\sum_{i=1}^K v_{i, t}^{\text{bid}} - \sum_{i=1}^K v_{i, t}^{\text{ask}}}{\sum_{i=1}^K v_{i, t}^{\text{bid}} + \sum_{i=1}^K v_{i, t}^{\text{ask}}} \in [-1.00, +1.00]$$
- $\text{OBI} \approx +1.00$: Enormous bid support; minimal asks. Strong upward pressure.
- $\text{OBI} \approx -1.00$: Enormous ask resistance; minimal bids. Downward gravitational pull.

### 3.2 Cont-Kukanov-Stoikov Order Flow Imbalance (OFI)
Raw OBI can be distorted by spoofing. The **Cont-Kukanov-Stoikov OFI** tracks the dynamic net change in queue sizes between time $t-1$ and $t$:
$$\text{OFI}_t = \Delta q_t^{\text{bid}} - \Delta q_t^{\text{ask}}$$
Where bid-queue changes $\Delta q_t^{\text{bid}}$ are defined as:
$$\Delta q_t^{\text{bid}} = \begin{cases} v_t^{\text{bid}} & \text{if } P_t^{\text{bid}} > P_{t-1}^{\text{bid}} \\ v_t^{\text{bid}} - v_{t-1}^{\text{bid}} & \text{if } P_t^{\text{bid}} = P_{t-1}^{\text{bid}} \\ -v_{t-1}^{\text{bid}} & \text{if } P_t^{\text{bid}} < P_{t-1}^{\text{bid}} \end{cases}$$
And ask-queue changes $\Delta q_t^{\text{ask}}$ are defined symmetrically.

Empirical studies show OFI has a **Pearson correlation $>0.68$** with the next 30-to-60 second price change, making it an indispensable leading indicator for the final minute of a 5-minute prediction contract.

---

## 4. Micro-Price Formulation (Volume-Weighted Midprice)

The simple midprice $P_{\text{mid}} = \frac{P_{\text{ask}} + P_{\text{bid}}}{2}$ ignores order book depth. The **Micro-Price** weights prices by opposing depth:
$$P_{\text{micro}} = \frac{v^{\text{ask}} \cdot P^{\text{bid}} + v^{\text{bid}} \cdot P^{\text{ask}}}{v^{\text{bid}} + v^{\text{ask}}}$$
When $v^{\text{bid}} \gg v^{\text{ask}}$ (heavy buy queue), $P_{\text{micro}} \rightarrow P^{\text{ask}}$, indicating that the ask is vulnerable and about to be swept, pulling market fair value upward.
