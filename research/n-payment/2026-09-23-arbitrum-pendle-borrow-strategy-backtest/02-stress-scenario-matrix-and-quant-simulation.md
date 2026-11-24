# 02 — Stress Scenario Matrix & Quantitative Simulation

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-23-arbitrum-pendle-borrow-strategy-backtest`  
**Pipeline Stage:** Stage 3 (`stress_scenario_matrix`)  

---

## 1. Scenario Matrix Overview

The strategy backtester constructs three orthogonal simulation vectors to evaluate position stability, trigger sensitivity, and yield dynamics:

```
                               ┌────────────────────────────────────────────────┐
                               │             Live Pinned Position               │
                               │  Collateral: $99,330.70  |  Debt: $75,000.00   │
                               │        Initial Health Factor: 1.1257           │
                               └──────────────────────┬─────────────────────────┘
                                                      │
              ┌───────────────────────────────────────┼────────────────────────────────────────┐
              ▼                                       ▼                                        ▼
    ┌────────────────────┐                  ┌────────────────────┐                   ┌────────────────────┐
    │ Scenario 1: Replay │                  │ Scenario 2: Shock  │                   │  Scenario 3: Warp  │
    │  -50,000 Blocks    │                  │  Price -5% to -25% │                   │  +7d, +14d, +30d   │
    │  Interest Accrual  │                  │  Liquidation Risk  │                   │  Pull-to-Par Yield │
    └────────────────────┘                  └────────────────────┘                   └────────────────────┘
```

---

## 2. Scenario 1: Historical Replay (`SCENARIO_HISTORICAL_REPLAY`)

### 2.1 Methodology
Arbitrum One produces blocks at approximately 0.25 seconds per block. A lookback window of 50,000 blocks spans:

$$\Delta t = 50,000 \times 0.25\text{ s} = 12,500\text{ s} \approx 3.47\text{ hours}$$

During this window, interest accrual on Dolomite Margin expands debt shares at the borrow index rate ($I_{borrow}$). We sample 6 checkpoints to observe health factor degradation over time.

### 2.2 Simulation Output

| Block Offset | Simulated Block | Debt Value (USD) | Health Factor | Trigger Fired | Action |
|:---:|:---:|:---:|:---:|:---:|:---|
| **-50,000** | 508,108,603 | $74,940.00 | **1.1266** | `NONE` | Monitor position |
| **-40,000** | 508,118,603 | $74,952.00 | **1.1265** | `NONE` | Monitor position |
| **-30,000** | 508,128,603 | $74,964.00 | **1.1263** | `NONE` | Monitor position |
| **-20,000** | 508,138,603 | $74,976.00 | **1.1261** | `NONE` | Monitor position |
| **-10,000** | 508,148,603 | $74,988.00 | **1.1259** | `NONE` | Monitor position |
| **0 (Current)** | 508,158,603 | $75,000.00 | **1.1257** | `NONE` | Approaching trigger window |

**Takeaway:** Over 3.5 hours, standard interest accrual accounted for only 0.08% debt expansion, drifting HF by -0.0009. Short-term block drift is dominated by oracle price movements rather than borrowing interest.

---

## 3. Scenario 2: Oracle Price Shock (`SCENARIO_ORACLE_SHOCK`)

### 3.1 Mathematical Derivation
The health factor on Dolomite Margin is given by:

$$HF = \frac{\text{Collateral Units} \times P_{PT} \times \text{LTV}_{liq}}{\text{Total Debt USD}}$$

Given:
- $\text{Collateral Units} = 100,000$
- $P_{PT,0} = \$0.993307$
- $\text{LTV}_{liq} = 0.85$
- $\text{Total Debt USD} = \$75,000.00$

We simulate price shocks in steps of $-5\%$, $-10\%$, $-15\%$, $-20\%$, and $-25\%$:

$$P_{PT,\text{shock}} = P_{PT,0} \times (1 + \Delta_{\%})$$

### 3.2 Simulation Output

| Price Shock % | Shocked PT Price | Collateral Value | Resulting HF | Trigger ($HF \le 1.12$) | Action Taken |
|:---:|:---:|:---:|:---:|:---:|:---|
| **0% (Base)** | $0.9933 | $99,330.70 | **1.1257** | No | Safe carry buffer |
| **-5%** | $0.9436 | $94,364.16 | **1.0695** | **YES** | **`EXECUTE_DEFENSIVE_FLASH_ROLLOVER`** |
| **-10%** | $0.8940 | $89,397.63 | **1.0132** | **YES** | **`EXECUTE_DEFENSIVE_FLASH_ROLLOVER`** |
| **-15%** | $0.8443 | $84,431.10 | **0.9569** | **YES (Liquidation danger)** | **`EXECUTE_DEFENSIVE_FLASH_ROLLOVER`** |
| **-20%** | $0.7946 | $79,464.56 | **0.9006** | **YES (Insolvent without bot)** | **`EXECUTE_DEFENSIVE_FLASH_ROLLOVER`** |
| **-25%** | $0.7450 | $74,498.02 | **0.8443** | **YES (Insolvent without bot)** | **`EXECUTE_DEFENSIVE_FLASH_ROLLOVER`** |

### 3.3 Critical Trigger Boundary
The trigger threshold $HF = 1.12$ occurs at:

$$\Delta_{\%,\text{crit}} = \frac{1.12 \times 75,000}{100,000 \times 0.993307 \times 0.85} - 1 = \frac{84,000}{84,431.10} - 1 = -0.51\%$$

Because the initial HF was $1.1257$ (tightly leveraged at ~75.5% LTV against an 85% liquidation cap), a mere **-0.51%** drop in PT price triggers the defensive flash rollover, providing an early defense line well before liquidation at $HF \le 1.00$.

---

## 4. Scenario 3: Pull-to-Par Time Warp (`SCENARIO_PULL_TO_PAR_WARP`)

### 4.1 Mechanics of Pendle PT Yield
Pendle Principal Tokens (PT) trade at a discount to the underlying asset. As the contract approaches maturity, the discount shrinks toward zero, converging to par value ($1.00$ relative to underlying).

The linear convergence model expresses PT price as:

$$P_{PT}(t) = P_{PT,0} + (1.00 - P_{PT,0}) \times \frac{t_{\text{elapsed}}}{TTM_0}$$

Simultaneously, debt accrues interest at an annualized borrow rate $r_{\text{borrow}} = 5.0\%$:

$$\text{Debt}(t) = \text{Debt}_0 \times \left(1 + r_{\text{borrow}} \times \frac{t_{\text{elapsed}}}{365 \times 86400}\right)$$

### 4.2 Simulation Output

| Warp Period | Seconds Elapsed | Remaining TTM | Convergence Factor | Equity (USD) | Resulting HF | Epoch Roll ($TTM \le 24\text{h}$) | Action |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **0 Days** | 0s | 21.37 days | $0.9933 | $24,330.70 | **1.1257** | No | Initial Position |
| **+7 Days** | 604,800s | 14.37 days | $0.9955 | $24,478.02 | **1.1272** | No | +$147.32 Carry Yield |
| **+14 Days** | 1,209,600s | 7.37 days | $0.9977 | $24,625.34 | **1.1286** | No | +$294.64 Carry Yield |
| **+30 Days** | 2,592,000s | 0 days (Expired) | $1.0000 | $24,691.78 | **1.1287** | **YES** | **`TRIGGER_EPOCH_ROLL`** |

**Takeaway:**
1. During the 21.4 days leading to maturity, pull-to-par yield generated **+$361.08 USD** gross yield on the $100k PT notional ($24,330.70 equity).
2. As maturity was reached ($TTM \le 86,400\text{s}$), Rule 2 fired seamlessly, rolling the expired PT position into the next epoch (`PT-sUSDai-25FEB2027`) to sustain the carry loop.
