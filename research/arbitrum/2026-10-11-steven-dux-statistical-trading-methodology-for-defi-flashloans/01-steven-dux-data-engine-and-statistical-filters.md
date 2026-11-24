# 01 — Steven Dux's Data Engine & Statistical Filtering Methodology

> **Quantitative Breakdown of the $10,000 to $3,000,000 Journey**  
> *The Engineering Architecture of Systematic Retail Trading: Data Tracking, Pattern Statistical Funnels, and Expectancy Mathematics.*

---

## 1. The Steven Dux Case Study: From Discretionary Guesswork to Data Science

Steven Dux (Zilun Chen) arrived in the United States from China as an environmental engineering student. Starting with approximately $27,000 (after early drawdowns, effectively working from a $10,000 baseline), he transformed his trading account into over $3,000,000 within two years, eventually surpassing $10,000,000.

### The Paradigm Shift:
- **Phase 1 (The Failure Mode)**: Like most retail traders, Dux initially traded based on news headlines, chat room alerts, and emotional intuition. This resulted in rapid drawdowns and erratic performance.
- **Phase 2 (The Engineering Realization)**: Dux realized that micro-cap stocks are not driven by fundamental valuation, but by **structural liquidity imbalances and human behavioral psychology**. He ceased attempting to predict the future and began treating the market as a deterministic data-logging system.
- **Phase 3 (The Statistical Database)**: He created massive, multi-tabbed Excel databases tracking thousands of historical tickers. He isolated recurring price-action formations, logged over 20 distinct independent variables per ticker, and calculated empirical win rates for every pattern before risking real capital.

---

## 2. The Multi-Variable Data Logging Architecture

Dux's spreadsheet architecture logged five primary categories of variables for every market event:

```
[ Market Event / Ticker ]
         |
         +---> 1. PRICE & STRUCTURE METRICS (Gap %, Premarket High, Float, MCap)
         |
         +---> 2. VOLUME & LIQUIDITY METRICS (RVOL, Share Turnover, Dollar Volume)
         |
         +---> 3. CATALYST CLASSIFICATION (PR, Earnings, Offering, Newsletter Hype)
         |
         +---> 4. TEMPORAL / INTRADAY METRICS (9:45 AM Spike, 10:30 AM Fade, VWAP Cross)
         |
         +---> 5. RISK / REWARD ASYMMETRY (Entry, Invalidation Level, Profit Target)
```

### The Exact Variables Tracked:

| Variable Category | Specific Metric Tracked | Statistical Purpose / Filter Threshold |
| :--- | :--- | :--- |
| **Price / Gap** | **Gap Up %** | Must be $> 20\%$ to ensure sufficient volatility; $> 100\%$ triggers parabolic exhaustion models. |
| **Price / Gap** | **Premarket Resistance** | Defines the exact invalidation price where the thesis is proven false. |
| **Float / Supply** | **Free Trading Float** | Low Float ($< 10\text{M}$ shares): High squeeze risk. High Float ($> 20\text{M}$ shares): High resistance. |
| **Float / Supply** | **Dilution / S-3 Filings** | Presence of active warrant overhang guarantees supply dumps into strength. |
| **Volume** | **Relative Volume (RVOL)** | RVOL must be $\ge 3.0\times$ the 30-day average; low volume spikes are ignored as noise. |
| **Volume** | **Rotation Ratio** | Total shares traded divided by float. Rotations $> 2.0\times$ indicate extreme retail participation. |
| **Time of Day** | **Execution Window** | Morning Peak: 9:45 AM – 10:15 AM (highest volatility). Mid-day: 11:30 AM – 2:00 PM (no-trade chop). |
| **Catalyst** | **Catalyst Quality Score** | Graded 1 to 5: Paid promotions/empty PRs fade 85% of the time; genuine contracts hold support. |
| **Technical** | **Distance from VWAP** | Price extended $> 25\%$ above VWAP represents mean-reverting statistical edge. |

---

## 3. The 5 Core Setups and Their Statistical Win Rates

Dux did not trade every stock that moved. He codified five primary high-expectancy setups:

### Setup 1: Supernova / Parabolic Short
- **Condition**: Multi-day gapping stock up $100\%+$ without fundamental backing, with RVOL $> 5\times$, extended significantly above upper Bollinger Bands and VWAP.
- **Trigger**: Intraday exhaustion volume spike failing to break the morning high, followed by a breakdown below VWAP.
- **Historical Win Rate**: **72% – 78%**.
- **Risk/Reward**: $1:3$ to $1:5$ (Risk to premarket high; target multi-day support).

### Setup 2: First Red Day (FRD)
- **Condition**: A multi-day runner has its first daily close in the red, signaling that buyers can no longer sustain higher highs.
- **Trigger**: Next morning open pushes into morning resistance but fails to make a higher high, followed by an aggressive fade.
- **Historical Win Rate**: **75% – 82%** (Dux's highest-conviction setup).
- **Risk/Reward**: $1:4$ (Risk to high of day; target previous day low or panic dump).

### Setup 3: Morning Spike & Panic Dip Buy
- **Condition**: A former runner experiences an early morning panic sell-off of $30\%–50\%$ in the first 15 minutes of trading.
- **Trigger**: Panic volume reaches a climax at key multi-day support, with immediate level 2 bids stacking.
- **Historical Win Rate**: **62% – 66%**.
- **Risk/Reward**: $1:3$ (Risk to the panic low; target VWAP retest).

### Setup 4: Bounce Short into Resistance / VWAP
- **Condition**: A stock that broke down earlier in the day experiences a weak mid-day relief rally.
- **Trigger**: Relief rally loses momentum at VWAP or prior support-turned-resistance.
- **Historical Win Rate**: **68% – 74%**.
- **Risk/Reward**: $1:3$.

### Setup 5: Multi-Day Breakout
- **Condition**: High-volume consolidation below a major multi-month resistance line with strong fundamental catalyst.
- **Trigger**: Clean volume break above key resistance with heavy buyers absorbing ask orders.
- **Historical Win Rate**: **55% – 60%**.
- **Risk/Reward**: $1:4$ to $1:6$.

---

## 4. The Statistical Filter Funnel

The essence of Dux's success was **filtering out 95% of available trades**:

```
[ Market Universe: ~3,000 Small-Cap Stocks ]
                     |
           (Filter 1: Gap % > 20% & Price > $1.00)
                     v
             [ ~150 Daily Candidates ]
                     |
           (Filter 2: Relative Volume RVOL > 3.0x)
                     v
             [ ~30 Active Runners ]
                     |
           (Filter 3: Clean Setup Classification)
                     v
             [ ~5 Setup Candidates ]
                     |
           (Filter 4: Risk/Reward >= 1:3 & Win Rate >= 65%)
                     v
             [ 1 - 2 Executable High-Expectancy Trades ]
```

### The Mathematical Invariant: Expectancy & Profit Factor
Dux never entered a trade unless the setup fulfilled the Expectancy formula:

$$\text{Expectancy } E = (P_{\text{win}} \times \overline{W}) - (P_{\text{loss}} \times \overline{L})$$

$$\text{Profit Factor} = \frac{\sum \text{Gross Profits}}{\sum \text{Gross Losses}} = \frac{P_{\text{win}} \times \overline{W}}{P_{\text{loss}} \times \overline{L}} \ge 2.5$$

Where:
- Even with a moderate win rate of $60\%$, if $\overline{W} = \$3,000$ and $\overline{L} = \$1,000$:
  $$E = (0.60 \times 3,000) - (0.40 \times 1,000) = \$1,800 - \$400 = +\$1,400 \text{ per trade}$$
  $$\text{Profit Factor} = \frac{1,800}{400} = 4.5$$

**The Core Rule**: If a trade did not meet the statistical filter criteria (e.g. RVOL was only 1.5x, or R/R was only 1:1), Dux **aborted execution**, regardless of excitement. Capital was preserved for the high-probability setups.
