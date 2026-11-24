# Simulation Methodology & Monte Carlo Engine

## 1. Engine Architecture & Mathematical Foundations

To establish empirical ground truth on whether a trader can generate profit from **$4.00 USDC in 8 hours** on Limitless Exchange, we developed a 20,000-path Monte Carlo simulation engine implemented in [`scripts/simulate-limitless-4usdc-8h.py`](file:///Users/phamdat/biz-team/bd-team/scripts/simulate-limitless-4usdc-8h.py).

```mermaid
flowchart TD
    A["Initial Capital: C_0 = $4.00 USDC"] --> B["Select Strategy Matrix"]
    B --> C["Generate 20,000 Independent 8-Hour Sessions"]
    C --> D["Sample Discrete Candle Intervals (t = 1 ... N)"]
    D --> E["Deduct Base L2 Blob Gas ($0.0008)"]
    E --> F["Deduct Limitless Taker Fee (1.0% - 1.5%)"]
    F --> G["Evaluate Binomial Outcome: Bern(p)"]
    G -->|Win: Outcome = 1.00| H["Credit Net Profit: Bet / EntryPrice - Bet"]
    G -->|Loss: Outcome = 0.00| I["Debit Lost Stake: -Bet"]
    H --> J{"Check Capital Threshold"}
    I --> J
    J -->|C_t < Min Bet| K["Trigger Absorption State (Ruin)"]
    J -->|C_t >= Min Bet| L["Iterate to Next Interval"]
    K --> M["Aggregate Statistical Distributions (P10, P50, P90, Ruin %)"]
    L --> M
```

---

## 2. Discrete Capital State Transitions

At each trading interval $t$, given current bankroll $C_t$:

1. **Position Sizing ($\text{Bet}_t$):**
   $$\text{Bet}_t = f(\text{Strategy}, C_t)$$
   Constrained by the platform minimum trade unit $\text{Bet}_{\min} \in [\$0.50, \$1.00]$ and maximum available capital $C_t$.

2. **Network Gas Deduction:**
   $$C_t' = C_t - \text{Gas}_{\text{Base}}, \quad \text{where } \text{Gas}_{\text{Base}} = \$0.0008 \text{ USDC}$$

3. **Limitless Taker Fee Deduction:**
   $$\text{Fee}_t = \text{Bet}_t \times \lambda_{\text{taker}}, \quad \lambda_{\text{taker}} \in [0.010, 0.015]$$
   $$C_t'' = C_t' - \text{Fee}_t$$

4. **Stochastic Resolution (Bernoulli Trial):**
   $$X_t \sim \text{Bernoulli}(p)$$
   Where $p$ represents the empirical probability of winning based on the strategy's microstructural edge.

5. **Capital Update Rule:**
   $$C_{t+1} = \begin{cases}
   C_t'' + \left( \frac{\text{Bet}_t}{P_{\text{entry}}} \times 1.00 - \text{Bet}_t \right), & \text{if } X_t = 1 \text{ (Win)} \\
   C_t'' - \text{Bet}_t, & \text{if } X_t = 0 \text{ (Loss)}
   \end{cases}$$

6. **The Ruin Barrier (Absorption State):**
   If $C_{t+1} < C_{\text{ruin}}$ (where $C_{\text{ruin}} = \$0.25$ USDC), trading halts; the account is deemed bankrupt, and $C_{T} = 0.00$.

---

## 3. Four Strategy Configurations

```
+----------------------------------------------------------------------------------------------------+
|                                    STRATEGY CONFIGURATION TABLE                                    |
+-------------------+-------------+---------------+-------------+------------+-----------------------+
| Strategy Name     | Win Rate p  | Entry Price   | Trades / 8h | Sizing f   | Rationale             |
+-------------------+-------------+---------------+-------------+------------+-----------------------+
| 1. Retail Naive   | 50.8%       | $0.53 (Spread)| 96 (every 5m| 25% Fixed  | Overtrading visual TA |
| 2. Micro-Quant    | 61.4%       | $0.52 (Mid)   | 18 (2.25/hr)| 20% (1/4 K)| CVD / OFI selective   |
| 3. Latency Sniper | 74.2%       | $0.65 (Lag)   | 12 (1.5/hr) | 35% (1/2 K)| 4-Min Rule book lag   |
| 4. 2-Bullet Ratch | 74.2%       | $0.65 (Lag)   | 14 (Dynamic)| 2x $2.00   | Asymmetric streak run |
+-------------------+-------------+---------------+-------------+------------+-----------------------+
```

### Detailed Parameter Rationales:
- **Strategy 1 (Retail):** Trades all 96 five-minute candles in 8 hours. Entry price of $\$0.53$ reflects crossing a 6-cent wide spread.
- **Strategy 2 (Micro-Quant):** Filters for high-conviction order flow divergences (CVD absorption at support/resistance). Trades $\approx 2.25$ times per hour across BTC and ETH.
- **Strategy 3 (Latency Sniper):** Exploits "The 4-Minute Rule". At minute 3.8, spot directional momentum confirms. The trader buys the lagging $\$0.65$ ask on Limitless before the automated market maker or order book crosses to $\$0.85$.
- **Strategy 4 (2-Bullet Ratchet):** Micro-capital specific. A $\$4.00$ account cannot be divided indefinitely. Splitting into two $\$2.00$ bullets allows compounding 3 consecutive wins to build house money, then permanently banking the original $\$4.00$ principal.

---

## 4. Execution Engine Verification

The simulation was executed in terminal with random seed 42:
- **Total Paths Evaluated:** $4 \text{ strategies} \times 20,000 \text{ paths} = 80,000 \text{ total 8-hour sessions}$.
- **Computational Duration:** 2.82 seconds via vectorized NumPy arrays.
- **Deterministic Data Sink:** Stored in [`scripts/limitless-simulation-results.json`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-simulation-results.json).
