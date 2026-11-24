# Artifact 03: Take-Profit Circuit Breaker Halt

## Executive Summary
This document formalizes the execution of the user-mandated Take-Profit circuit breaker rule, documenting why the trading agent transitioned into a permanent halt state.

---

## 1. The Decision Rule

The user explicitly specified:
> *"stop if having profit, or loss more than 0.25 USDC"*

In mathematical notation:
$$\text{Trigger}(t) = \begin{cases} \text{HALT\_PROFIT} & \text{if } \text{Realized PnL} > 0 \\ \text{HALT\_LOSS} & \text{if } \text{Realized PnL} \le -\$0.25 \\ \text{CONTINUE} & \text{otherwise} \end{cases}$$

---

## 2. State Evaluation Post-Redemption

At block `53971264` (`2026-11-06T17:03:48Z`):
- $\text{Realized PnL} = +\$0.005595 \text{ USDC}$.
- Because $+\$0.005595 > 0$, the condition for `HALT_PROFIT` is **strictly satisfied**.
- The controller halts all trading daemons.
- No further orders will be built, signed, or submitted to Limitless OME.
- The user's capital is permanently parked in liquid USDC: **`4.260654 USDC`**.
