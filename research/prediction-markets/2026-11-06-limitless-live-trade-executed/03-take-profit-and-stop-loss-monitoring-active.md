# Artifact 03: Take-Profit and Stop-Loss Monitoring Protocol

## Executive Summary
This document formalizes the active monitoring and settlement protocol for the live position `f5c1cfe8-bd7d-4be6-ba4b-c80025b70c75` on Limitless Exchange (Base L2).

---

## 1. Active Position Status

- **Market:** `eth-up-or-down-15-min-1793983500`
- **Underlying Index:** Chainlink ETH/USD 60-second TWAP
- **Position Acquired:** `0.255869 YES (UP) Shares`
- **Cost Basis:** `0.250274 USDC`
- **Settlement Deadline:** `2026-11-06T17:00:00.000Z`

---

## 2. Dual Absorbing Barrier Logic

### Condition 1: Take-Profit (Win Settlement)
- **Settlement Rule:** If ETH 60s TWAP at 17:00:00 UTC is greater than the strike price at candle open, the contract resolves to **UP / YES**.
- **Payout:** $0.255869 \times \$1.00 = \mathbf{\$0.255869 \text{ USDC}}$.
- **Net Realized Profit:** $\mathbf{+\$0.005595 \text{ USDC}}$ (+2.23% return on capital).
- **Total Wallet Capital Post-Settlement:** $\$4.004785 + \$0.255869 = \mathbf{\$4.260654 \text{ USDC}}$.
- **Circuit Breaker Action:** **HALT TRADING**. Profit secured; no further orders will be placed.

### Condition 2: Stop-Loss (Loss Settlement)
- **Settlement Rule:** If ETH 60s TWAP at 17:00:00 UTC is less than or equal to the strike price at candle open, the contract resolves to **DOWN / NO**.
- **Payout:** $\$0.000000 \text{ USDC}$.
- **Net Realized Loss:** $\mathbf{-\$0.250274 \text{ USDC}}$.
- **Stop-Loss Enforcement:** Loss exactly equals the $-\$0.25$ user boundary.
- **Total Wallet Capital Post-Settlement:** $\mathbf{\$4.004785 \text{ USDC}}$ fully preserved.
- **Circuit Breaker Action:** **HALT TRADING**. Stop-loss triggered; trading halts immediately.

---

## 3. Position Claiming Automation
Upon market resolution at 17:00 UTC:
- If YES wins, outcome tokens can be redeemed for collateral USDC via Gnosis Conditional Tokens Framework `redeemPositions()` on Base L2 contract `0xC9c98965297Bc527861c898329Ee280632B76e18` or automatically redeemed by the Limitless relayer.
