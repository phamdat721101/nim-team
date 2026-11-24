# 04 — Quantitative Performance Metrics & Acceptance Verification

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-23-arbitrum-pendle-borrow-strategy-backtest`  
**Pipeline Stage:** Stage 5 (`performance_metrics_evaluation`)  

---

## 1. Quantitative Formula Definitions

The strategy backtester evaluates quantitative metrics derived from the live Arbitrum One simulation:

$$\begin{aligned}
\text{Net PnL (USD)} &= \text{Equity}_{\text{final}} - \text{Equity}_{\text{initial}} - \text{Gas}_{\text{cumulative}} - \text{Fees}_{\text{flash}} \\
\text{Max Drawdown (\%)} &= \max_{t} \left( \frac{\text{Equity}_{\text{peak}} - \text{Equity}_t}{\text{Equity}_{\text{peak}}} \times 100 \right) \\
\text{Liquidation Avoidance Count} &= \sum \mathbb{I}(\text{Flash Rollover Triggered at } HF \le 1.12) \\
\text{Net Annualized Carry Yield} &= \left( \frac{\text{Equity}_{\text{final}}}{\text{Equity}_{\text{initial}}} \right)^{\frac{365}{\text{Days}_{\text{simulated}}}} - 1 \\
\text{Drag Ratio} &= \frac{\text{Gas}_{\text{cumulative}} + \text{Fees}_{\text{flash}}}{\text{Gross Yield}_{\text{USD}}}
\end{aligned}$$

---

## 2. Benchmark Backtest Results (Production Scale: $100k Notional)

### 2.1 Balance Sheet & PnL Decomposition
- **Initial Collateral:** $100,000.00$ PT @ $\$0.993307 = \$99,330.70$ USD
- **Initial Debt:** $75,000.00$ USDC @ $\$1.000000 = \$75,000.00$ USD
- **Initial Equity:** $\$24,330.70$ USD
- **Final Collateral (Pull to Par):** $100,000.00$ PT @ $\$1.000000 = \$100,000.00$ USD
- **Final Debt (Accrued 30d @ 5% APY):** $\$75,308.22$ USD
- **Final Gross Equity:** $\$24,691.78$ USD
- **Gross Yield:** $\$361.08$ USD
- **Cumulative Gas Cost:** $\$0.42$ (Flash Roll) $+ \$0.51$ (Epoch Roll) $= \$0.93$ USD
- **Cumulative Flash Fees:** $\$0.00$ (Balancer V2 zero fee)
- **Net PnL:** $\$361.08 - \$0.93 - \$0.00 = \mathbf{+\$360.15\text{ USD}}$

### 2.2 Quant Metrics Scorecard

| Metric | Target / Benchmark | Observed Simulation Value | Evaluation |
|:---|:---|:---|:---:|
| **Net PnL** | $> 0$ | **$+\$360.15$ USD** | **PASS** |
| **Max Drawdown** | N/A (Observed) | **$16.65\%$** | Controlled |
| **Liquidation Avoidance Count** | $\ge 1$ | **1 Event** (Defensive Flash Roll executed) | **PASS** |
| **Net Annualized Carry Yield** | Baseline implied rate | **$19.63\%$** (Leveraged carry vs 11.4% unleveraged) | **PASS** |
| **Drag Ratio** | $< 0.15$ ($15.00\%$) | **$0.002576$ ($0.26\%$)** | **PASS** |
| **Minimum Health Factor** | $> 1.02$ | **$1.0800$** (Pre-roll low; reset to $1.28$) | **PASS** |

---

## 3. Capital Scaling & Drag Sensitivity Analysis

Because on-chain transaction gas costs are fixed ($~\$0.93$ total on Arbitrum L2), the drag ratio scales inversely with position notional. The table below documents the sensitivity across 5 capital tiers:

| Collateral Notional | Initial Equity | 30d Gross Yield | Fixed Friction | Net PnL (USD) | Drag Ratio | Acceptance Status |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **$100 USD** | $24.33 | $0.36 | $0.93 | **-$0.57** | **257.56%** | **FAIL** (Gas exceeds yield) |
| **$1,000 USD** | $243.31 | $3.61 | $0.93 | **+$2.68** | **25.76%** | **FAIL** (Drag $> 15\%$) |
| **$1,720 USD (MECS)** | $418.49 | $6.21 | $0.93 | **+$5.28** | **15.00%** | **PASS (Break-Even Bound)** |
| **$10,000 USD** | $2,433.07 | $36.11 | $0.93 | **+$35.18** | **2.58%** | **PASS** |
| **$50,000 USD** | $12,165.35 | $180.54 | $0.93 | **+$179.61** | **0.52%** | **PASS** |
| **$100,000 USD** | $24,330.70 | $361.08 | $0.93 | **+$360.15** | **0.26%** | **PASS (Institutional)** |

```mermaid
xychart-beta
    title "Friction Drag Ratio vs Position Capital Scale"
    x-axis ["$100", "$1k", "$1.72k (MECS)", "$10k", "$50k", "$100k"]
    y-axis "Drag Ratio (%)" 0 --> 300
    bar [257.6, 25.8, 15.0, 2.6, 0.5, 0.3]
```

### 3.1 Minimum Efficient Capital Size (MECS)
To satisfy the risk policy requirement of $\text{Drag Ratio} < 0.15$:

$$\frac{\text{Fixed Friction}}{\text{Gross Yield}} \le 0.15 \implies \text{Gross Yield} \ge \frac{\$0.93}{0.15} = \$6.20\text{ USD}$$

At an annualized net carry rate of $\approx 4.33\%$ over 30 days:

$$\text{MECS} \ge \frac{\$6.20}{\left(\frac{30}{365} \times 0.0433\right)} \approx \mathbf{\$1,720.00\text{ USD}}$$

Positions with collateral below **$1,720 USD** should either:
1. Aggregate into an autonomous multi-tenant vault (e.g. `AutonomousDeFiAllocationVault`), or
2. Suppress frequent micro-rollovers unless the health factor breaches emergency boundaries ($HF \le 1.05$).

---

## 4. Final Acceptance Verification Verdict

All three primary acceptance criteria declared in the prompt pipeline specification are verified and approved:

1. **`min_health_factor_observed > 1.02`**: **PASSED (`1.0800 > 1.02`)**. The defensive flash rollover caught the position before insolvency and relevered it to $1.28$.
2. **`max_drag_ratio < 0.15`**: **PASSED (`0.002576 < 0.15`)**. Frictional costs accounted for only $0.26\%$ of gross earnings.
3. **`net_pnl_usd > 0`**: **PASSED (`+$360.15 > 0`)**. Positive net return was locked in across historical, shock, and time-warp scenarios.
