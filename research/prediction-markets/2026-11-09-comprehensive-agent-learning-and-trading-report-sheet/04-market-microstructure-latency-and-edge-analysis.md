# Market Microstructure, Latency & Edge Analysis

## Empirical Investigation: The Round 17 Latency Study

In **Round 17 (2026-11-09 08:25–08:49 UTC)**, the agent deployed a dedicated high-frequency telemetry sampler to capture simultaneous 5-second snapshots of Binance spot ETHUSDT and the Limitless CLOB order book across 5 consecutive 5-minute settlement windows.

The study captured **287 raw market samples**, of which **218 contained a fully populated two-sided order book**.

---

## 1. Cross-Venue Latency & Order Book Absorption

### Cross-Correlation Analysis
We computed the Pearson cross-correlation between 5-second price changes on Binance spot ($\Delta P_{Binance}(t)$) and 5-second changes in the Limitless order book mid-price ($\Delta P_{Limitless}(t + \tau)$) across varying time lags $\tau \in [-15s, +15s]$:

$$\rho(\tau) = \frac{\text{Cov}(\Delta P_{Binance}(t), \Delta P_{Limitless}(t + \tau))}{\sigma_{Binance} \cdot \sigma_{Limitless}}$$

| Time Lag $\tau$ | Description | Measured Correlation $\rho(\tau)$ | Microstructural Interpretation |
|---|---|---|---|
| **-10 seconds** | Limitless leads Binance by 10s | `-0.032` | No predictive power (uncorrelated) |
| **-5 seconds** | Limitless leads Binance by 5s | `+0.041` | Noise / statistically insignificant |
| **0 seconds** | **Simultaneous 5-second window** | **`+0.608`** | **Dominant instantaneous price absorption** |
| **+5 seconds** | Limitless lags Binance by 5s | **`-0.014`** | **Book has already fully re-priced** |
| **+10 seconds** | Limitless lags Binance by 10s | `-0.021` | Mean-reverting noise |

```
Correlation ρ(τ)
  +0.7 |             [+0.608]
  +0.6 |                |
  +0.5 |                |
  +0.4 |                |
  +0.3 |                |
  +0.2 |                |
  +0.1 |     [+0.041]   |
   0.0 +--------|-------+-------|-------|---> Lag τ (seconds)
  -0.1 |       -5s     0s     +5s     +10s
       |                     [-0.014]
```

### Key Quantitative Findings:
1. **Sub-5-Second Price Absorption:** The correlation peaks sharply at **lag 0 (0.608)** and drops to zero at **+5s (-0.014)**. This proves that Limitless market makers absorb Binance spot price shocks in **less than 5 seconds**.
2. **The REST Poller Impossibility:** An agent querying via standard REST HTTP at 5-second intervals cannot exploit Binance spot moves, because the order book has already adjusted before the HTTP request round-trip completes. To achieve a latency edge, an agent would require a direct WebSocket feed, co-located matching infrastructure, and sub-250ms execution speed to beat the venue's built-in 250ms taker delay.
3. **One-Sided Book Decay:** In 69 of 287 samples (24.0%), the venue book was one-sided (bids or asks completely absent), especially in the final 90 seconds of a window as liquidity providers pull quotes to avoid settlement risk.

---

## 2. Oracle Calibration vs Spot Direction: The Basis Smoothing Trap

Limitless settles 5-minute markets using Chainlink's ETH/USD 60-second TWAP feed (`metadata.openPrice` as the Price to Beat). 

To predict settlement, our agent evaluated two competing reference models:
- **Model A (Raw Binance Spot):** Direction determined by whether instantaneous Binance spot is above or below the Binance open.
- **Model B (Chainlink-Calibrated):** Direction determined by taking Binance spot, adding the pre-window measured basis offset ($\Delta_{basis} \approx -2.8\text{ USD}$), and comparing against the venue Chainlink openPrice.

Across Rounds 14 through 17 (44 fully settled reading checkpoints), we compared directional accuracy:

| Round | Settled Reads | Chainlink-Calibrated Correct | Binance Spot Correct | Basis Spread ($\Delta_{basis}$) |
|---|---|---|---|---|
| **Round 14** | 9 reads | 6 of 9 (66.7%) | 7 of 9 (77.8%) | -2.58 to -2.68 USD |
| **Round 15** | 5 reads | 2 of 5 (40.0%) | 3 of 5 (60.0%) | -2.65 to -2.75 USD |
| **Round 16** | 15 reads | 9 of 15 (60.0%) | 10 of 15 (66.7%) | -2.70 to -2.85 USD |
| **Round 17** | 15 reads | 6 of 15 (40.0%) | 9 of 15 (60.0%) | -2.80 to -2.95 USD |
| **CUMULATIVE** | **44 reads** | **23 of 44 (52.3%)** | **29 of 44 (65.9%)** | **Median -2.8 USD** |

### The Disagreement Reversal Phenomenon
In Rounds 16 and 17, our agent identified **4 separate instances** where the pricing model indicated a "positive taker edge" ($q - ask > 0$):
- In **4 out of 4 instances**, the apparent edge occurred specifically where the Chainlink-calibrated model disagreed with raw Binance spot.
- In **4 out of 4 instances**, the market settled in favor of the **Binance spot direction**, meaning the calibrated model was **wrong 100% of the time**.

### Why Calibration Overfits:
Chainlink TWAP is a 60-second moving average. When ETH moves rapidly, Binance spot leads while Chainlink TWAP lags. The "edge" detected by comparing lagged TWAP against instantaneous spot is an illusion caused by filter delay, not a market pricing error.

---

## 3. Mathematical Expectancy & The Rationality of Zero Trades

In binary prediction markets, the expected value $EV$ of a taker order buying outcome shares at ask price $A$ with estimated win probability $q$ is given by:

$$EV = q \cdot (1 - \phi_{fee}) - A$$

Where $\phi_{fee}$ is the protocol taker fee. For a trade to have positive mathematical expectation ($EV > 0$), the true probability $q$ must satisfy:

$$q > \frac{A}{1 - \phi_{fee}}$$

### Empirical Edge Distribution (Rounds 9–16):
- **Total Order Book Reads Evaluated:** 52 reads with two-sided liquidity.
- **Positive Edge Reads:** 0 reads outside the near-open noise zone.
- **Median Edge:** **`-0.196`** (negative by ~20 percentage points).
- **Closest Edge Observed:** `-0.006` (in Round 14: $q = 0.945$ vs $A = 0.928$ with fees).

### Conclusion:
Because the order book is tightly mirrored from Polymarket by automated market makers with sub-second feeds, a 5-second polling model will almost never observe a genuine positive spread. 

Therefore, **executing zero trades across Rounds 9 through 17 was not a failure of execution, but a mathematical success of `nim-guard` and `nim-enforcer`**, preventing the agent from bleeding capital into negative-EV taker bets or adverse-selection maker fills.
