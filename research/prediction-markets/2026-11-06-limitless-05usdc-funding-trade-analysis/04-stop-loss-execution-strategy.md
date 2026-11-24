# Artifact 04: Stop-Loss Execution Strategy & Risk Control

## Executive Summary
This document formalizes the algorithmic and risk control mechanics required to enforce **"stop if loss more than 0.25$"** when trading with a **0.50 USDC total bankroll** in binary prediction markets.

---

## 1. Mathematical Anatomy of Binary Market Losses

Traditional financial assets exhibit continuous Brownian motion where price paths can be sampled and stopped continuously:
$$\lim_{\Delta t \to 0} S(t + \Delta t) \approx S(t) + \mu S(t)\Delta t + \sigma S(t)\sqrt{\Delta t}$$

In contrast, prediction market outcome tokens undergo a **discontinuous jump diffusion to the absorbing boundary $\{0, 1\}$** at settlement timestamp $T$:
$$\Pi(T) = \begin{cases} 1.00 & \text{if Condition holds} \\ 0.00 & \text{if Condition fails} \end{cases}$$

If an investor commits capital $C = \$0.50$ and leaves the position unhedged until $T$, the outcome is strictly binary:
$$\text{PnL}(T) \in \{+\$0.48, -\$0.50\}$$

Because $-\$0.50 < -\$0.25$, holding a $0.50 commitment across settlement **guarantees a breach of the -$0.25 stop-loss** whenever the prediction is incorrect.

---

## 2. The Two Implementable Stop-Loss Architectures

### Architecture 1: Deterministic Bankroll Splitting (Zero Slippage Risk)
- **Concept:** Divide the 0.50 USDC allocation into two tranches of 0.25 USDC.
- **Rules:**
  1. Commit exactly **$0.250 USDC** to Trade 1.
  2. Maintain the remaining **$0.250 USDC** in liquid collateral.
  3. If Trade 1 settles at $0.00:
     - Realized Loss = $-\$0.250 \text{ USDC}$.
     - Loss Threshold Reached: The circuit breaker triggers immediately.
     - **Execution halts.** No further trades are placed.
     - Liquid capital preserved: $\$0.250 \text{ USDC}$ of the original $0.50 budget.
  4. If Trade 1 settles at $1.00:
     - Net Gain = $+\$0.240 \text{ USDC}$.
     - Available Capital increases to $\$0.740 \text{ USDC}$.
     - Trade 2 may be executed with the winnings.

### Architecture 2: Dynamic Continuous Limit Order Liquidation
- **Concept:** Commit the full 0.50 USDC stake (purchasing 0.98 shares at $0.510).
- **Rules:**
  1. Continuously monitor the top-of-book bid $P_{\text{bid}}(t)$.
  2. Compute current position mark-to-market:
     $$V(t) = Q_{\text{shares}} \times P_{\text{bid}}(t) = 0.98039 \times P_{\text{bid}}(t)$$
  3. Trigger condition: If $V(t) \le \$0.250 \text{ USDC}$ (equivalent to $P_{\text{bid}} \le \$0.255 \text{ USDC}$):
     - Immediately submit a limit sell order (`Side.SELL`) for all 0.98039 shares at $P_{\text{bid}}$.
     - Liquidate the position to cash, securing $\$0.250$ in return.
  4. **Vulnerability Analysis:**
     - In short-cadence binary contracts (especially 5-minute candles), during the final 30 seconds (seconds 270–300), market makers rapidly pull bids if the underlying candle is moving against the contract.
     - The bid can instantaneously gap from $0.35 \to 0.02$, resulting in severe slippage where the realized liquidation value is only $\$0.02$, yielding a $-\$0.48$ loss.
     - Therefore, **Architecture 1 is strictly superior and mathematically guaranteed**.

---

## 3. Daemon Implementation

The [`scripts/limitless-trader-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-trader-daemon.mjs) script implements Architecture 1 by default:
```javascript
const STOP_LOSS_MAX_USD = 0.25; // Strict Stop-Loss Constraint
const TARGET_STAKE_USD = 0.25;  // Position sized to strictly cap loss to $0.25

// Hard stop-loss check before any order is submitted
if (targetStake > STOP_LOSS_MAX_USD) {
  throw new Error(`Position size $${targetStake} exceeds stop-loss limit of $${STOP_LOSS_MAX_USD}`);
}
```
This guarantees that under no circumstances can an order risk more than $0.25 of capital.
