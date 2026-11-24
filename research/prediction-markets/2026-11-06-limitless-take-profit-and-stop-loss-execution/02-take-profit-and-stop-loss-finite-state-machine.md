# Artifact 02: Take-Profit & Stop-Loss Finite State Machine

## Executive Summary
This document specifies the algorithmic state machine and execution logic implementing the dual condition: **"stop if having profit, or loss more than 0.25 USDC"** with a starting allocation of **0.50 USDC**.

---

## 1. Algorithmic State Specification

The trading controller operates as an absorbing discrete-time Markov decision process:

```
        +-----------------------------------+
        |       START: Bankroll = $0.50     |
        +-----------------------------------+
                          |
                          v
        +-----------------------------------+
        |    Allocate Tranche 1: $0.25      |
        |    Buy UP/DOWN at ask price       |
        +-----------------------------------+
                          |
             +------------+------------+
             |                         |
             v                         v
     [WIN: PnL > 0]             [LOSS: PnL <= -$0.25]
             |                         |
             v                         v
  +--------------------+    +--------------------+
  | TAKE_PROFIT HALT   |    | STOP_LOSS HALT     |
  | PnL = +$0.240 USDC |    | PnL = -$0.250 USDC |
  | New Bal = $0.740   |    | New Bal = $0.250   |
  | Status: COMPLETE   |    | Status: COMPLETE   |
  +--------------------+    +--------------------+
```

---

## 2. Transition Rules

### State 0: Initialized
- Total funding budget: $C_0 = \$0.500 \text{ USDC}$.
- Tranche stake: $S_1 = \$0.250 \text{ USDC}$ (50% of budget).
- Reserve buffer: $R_1 = \$0.250 \text{ USDC}$ (Held uncommitted in liquid USDC).

### State 1: Active Execution
- Order Type: `FOK` or `IOC` Limit Buy at top-of-book ask $P_{\text{ask}} \approx \$0.510$.
- Outcome tokens received: $Q = \frac{S_1}{P_{\text{ask}}} = \frac{0.250}{0.510} \approx 0.49019 \text{ shares}$.

### State 2A: Absorb into `TAKE_PROFIT`
- **Trigger:** Contract settles at $\$1.00$ or mark-to-market bid $P_{\text{bid}} > P_{\text{ask}}$.
- **Settlement Value:** $0.49019 \times \$1.00 = \$0.49019 \text{ USDC}$.
- **Net Profit:** $+\$0.24019 \text{ USDC}$ (+96.1% ROI on stake).
- **Total Realized Capital:** $\$0.250 \text{ (reserve)} + \$0.49019 = \mathbf{\$0.74019 \text{ USDC}}$.
- **Action:** **HALT**. The user's condition ("stop if having profit") is completely satisfied. No subsequent trades are entered.

### State 2B: Absorb into `STOP_LOSS`
- **Trigger:** Contract settles at $\$0.00$ or mark-to-market bid drops by 50%.
- **Settlement Value:** $\$0.00000 \text{ USDC}$.
- **Realized Loss:** $-\$0.25000 \text{ USDC}$ (Exactly hits the $-\$0.25$ user constraint).
- **Total Realized Capital:** $\mathbf{\$0.25000 \text{ USDC}}$ preserved in liquid reserve.
- **Action:** **HALT**. The user's condition ("stop if loss more than 0.25 USDC") triggers a permanent circuit break. No further capital is committed.

---

## 3. Mathematical Proof of Stop-Loss Invariant

**Theorem:** Under Tranche 1 sizing $S_1 = \$0.25$, the maximum possible portfolio drawdown $D_{\max}$ satisfies:
$$D_{\max} \le \$0.25000 \text{ USDC}$$
with probability $1.0$.

*Proof:*
Because the trade commitment is bounded by $S_1 = \$0.25$, and the outcome token payoff function $f(x) \in [0, 1]$ is strictly bounded from below by $0$:
$$\min(\text{Payout}) = 0$$
$$\max(\text{Loss}) = S_1 - \min(\text{Payout}) = \$0.25 - \$0.00 = \$0.25$$
Because liquid reserve $R_1 = \$0.25$ was never exposed to the exchange contract, $R_1$ cannot be slashed or depreciated.
Therefore, the portfolio loss cannot exceed $\$0.25$ under any market condition. $\blacksquare$
