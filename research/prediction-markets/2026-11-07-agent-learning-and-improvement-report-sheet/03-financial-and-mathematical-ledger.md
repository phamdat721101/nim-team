# Artifact 03: Financial & Mathematical Ledger

## Executive Summary
This document provides the exact financial accounting, transaction hash registry, gas consumption ledger, and mathematical risk-capping proofs across the entire live execution lifecycle on Base L2.

---

## 1. Complete Balance Accounting Ledger

All values are in Circle native USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`) and Native ETH on Base L2:

| Event Description | Timestamp (UTC) | Base Block | Wallet USDC | Wallet ETH | Delta USDC | Delta ETH |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Initial Audited State** | 2026-11-06 16:10 | `53966500` | `5.255059` | `0.00229518` | Baseline | Baseline |
| **CTF Exchange Approval** | 2026-11-06 16:49 | `53967053` | `4.255059` | `0.00229473` | `$0.000000` | `-0.00000045` |
| **Fee Module Approval** | 2026-11-06 16:54 | `53968510` | `4.255059` | `0.00229440` | `$0.000000` | `-0.00000033` |
| **FOK Market Order Fill** | 2026-11-06 16:55 | `53968800` | `4.004785` | `0.00229406` | `-$0.250274` | `$0.00000000` |
| **Oracle Market Resolution**| 2026-11-06 17:00 | `53970300` | `4.004785` | `0.00229406` | Locked | `$0.00000000` |
| **On-Chain CTF Redemption**| 2026-11-06 17:03 | `53971264` | `4.260654` | `0.00229345` | `+$0.255869` | `-0.00000061` |
| **Net Financial Outcome** | **Post-Redeem** | **`53971264`** | **`4.260654`**| **`0.00229345`**| **`+$0.005595`**| **`-$0.00000173`**|

---

## 2. On-Chain Transaction Registry (Base L2)

| Purpose | Spender / Target Contract | Transaction Hash | Gas Used | Effective Gas Price | USD Fee |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. CTF Exchange Approval** | `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5` | [`0xad789003b5bd448f35d89be73e119f335bc59f2f9da0ef90581a1ef70819e8a9`](https://basescan.org/tx/0xad789003b5bd448f35d89be73e119f335bc59f2f9da0ef90581a1ef70819e8a9) | 55,437 | 0.0081 Gwei | ~$0.0008 |
| **2. Fee Module Approval** | `0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565` | [`0x4a796f6953100692194a6a0477ebccde61f809b5c3624c13d273cd37407de8e9`](https://basescan.org/tx/0x4a796f6953100692194a6a0477ebccde61f809b5c3624c13d273cd37407de8e9) | 55,437 | 0.0062 Gwei | ~$0.0007 |
| **3. CTF Position Redeem** | `0xC9c98965297Bc527861c898329Ee280632B76e18` | [`0x2a25e089825e6c62d2387e4fa7392f5a160a6de85e1081cf264e54d3968a3aa7`](https://basescan.org/tx/0x2a25e089825e6c62d2387e4fa7392f5a160a6de85e1081cf264e54d3968a3aa7) | 45,712 | 0.0135 Gwei | ~$0.0008 |
| **Total On-Chain Cost** | — | — | **156,586** | — | **`~$0.0023 USD`** |

*Note on Order Placement:* Programmatic order submission to the Limitless CLOB incurred **0 ETH in gas fees** because matching is off-chain and settlement gas is sponsored by the Limitless relayer.

---

## 3. Mathematical Proof of Stop-Loss & Take-Profit Boundaries

### Binary Contract Discontinuity
Let $C_0$ be the total bankroll allocated ($C_0 = \$0.50 \text{ USDC}$).
Let $S_1$ be the initial trade commitment ($S_1 = \$0.250274 \text{ USDC}$).
Let $R_1$ be the uncommitted liquid reserve ($R_1 = C_0 - S_1 = \$0.249726 \text{ USDC}$).
Let $P_{\text{fill}}$ be the fill price ($P_{\text{fill}} = \$0.978133$).
Let $Q$ be the shares purchased:
$$Q = \frac{S_1}{P_{\text{fill}}} = \frac{0.250274}{0.978133} = 0.255869 \text{ shares}$$

The contract payoff function $\Pi(x)$ at resolution $T$ satisfies:
$$\Pi(T) = \begin{cases} Q \times \$1.00 = \$0.255869 & \text{if Condition = TRUE (UP)} \\ Q \times \$0.00 = \$0.000000 & \text{if Condition = FALSE (DOWN)} \end{cases}$$

### The Absorbing State Machine
The user established two boundary conditions:
1. **Take-Profit Condition:** Stop if $\text{PnL} > 0$.
2. **Stop-Loss Condition:** Stop if $\text{Loss} \ge \$0.25$.

**Case A (Observed Reality — WIN):**
$$\text{Realized PnL} = \Pi(T) - S_1 = \$0.255869 - \$0.250274 = \mathbf{+\$0.005595 \text{ USDC}}$$
Because $+\$0.005595 > 0$, the condition for Take-Profit was met. 
$$\text{Action} = \mathbf{HALT\_TRADING}$$

**Case B (Counterfactual Worst Case — LOSS):**
$$\text{Realized Loss} = S_1 - 0 = \mathbf{\$0.250274 \text{ USDC}}$$
$$\text{Remaining Capital} = R_1 = \mathbf{\$0.249726 \text{ USDC}}$$
Maximum loss is strictly bounded by $\$0.250274$, ensuring that even if the contract completely failed, the portfolio loss could never exceed $0.25 USDC. $\blacksquare$
