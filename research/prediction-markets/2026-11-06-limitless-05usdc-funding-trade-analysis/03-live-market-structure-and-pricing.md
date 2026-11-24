# Artifact 03: Live Market Structure, Order Book Depth & Pricing Analysis

## Executive Summary
This document captures live order book telemetry and pricing data on Limitless Exchange (Base L2) across short-cadence crypto prediction markets, evaluating execution paths for a 0.50 USDC total stake.

---

## 1. Live Market Discovery (Base L2)
Live queries executed at timestamp `2026-11-06T16:30:18Z` identified 25 active markets on Base, with 9 short-term/crypto contracts:

| Market Title | Slug | Expiration Window | Implied Probabilities | Venue Contract |
| :--- | :--- | :--- | :--- | :--- |
| **BTC Up or Down Hourly** | `btc-up-or-down-hourly-p-1793970309784` | 29.7 minutes | UP: $0.487 / DOWN: $0.513 | `0x05c748E2...` |
| **ETH Up or Down Hourly** | `eth-up-or-down-hourly-p-1793970311371` | 29.7 minutes | UP: $0.405 / DOWN: $0.595 | `0x05c748E2...` |
| **SOL Up or Down Hourly** | `solana-up-or-down-hourly-p-1793970312770`| 29.7 minutes | UP: $0.520 / DOWN: $0.480 | `0x05c748E2...` |
| **BTC Up or Down - 5 Min**| `btc-up-or-down-5-min-*` | Rolling 5 min epochs | UP: ~$0.50 / DOWN: ~$0.50 | `0x05c748E2...` |

---

## 2. Order Book Depth: BTC Up or Down Hourly

The order book for `btc-up-or-down-hourly-p-1793970309784` demonstrated substantial liquidity relative to a 0.50 USDC position:

### Asks (Buying Opportunities)
- **Total Asks in Book:** 13 price levels
- **Best Ask Price:** `$0.510 USDC`
- **Best Ask Available Size:** `500.0 shares` ($255.00 USDC available at best ask)
- **Price Impact for 0.50 USDC Stake:** **`0.00%`** (0.50 USDC consumes only 0.20% of the top-of-book depth)

### Bids (Liquidation Depth)
- **Total Bids in Book:** 13 price levels
- **Best Bid Price:** `$0.449 USDC`
- **Best Bid Available Size:** `8.0 shares` ($3.59 USDC available at best bid)
- **Spread:** $0.061 USDC (~12.7% bid-ask spread)

---

## 3. Position Sizing Calculations for 0.50 USDC Capital

### Scenario 1: Taking the Full 0.50 USDC Stake
- **Order:** BUY UP (YES) at $0.510 USDC
- **Shares Purchased:** $\frac{0.50 \text{ USDC}}{0.510} \approx 0.98039 \text{ shares}$
- **Outcome A (BTC Closes UP):**
  - Settlement Payout: $0.98039 \times \$1.00 = \$0.98039 \text{ USDC}$
  - Net Profit: $\mathbf{+\$0.48039 \text{ USDC}}$ (+96.1% ROI)
- **Outcome B (BTC Closes DOWN):**
  - Settlement Payout: $\$0.00000 \text{ USDC}$
  - Net Loss: $\mathbf{-\$0.50000 \text{ USDC}}$ (**Violates -$0.25 Stop-Loss Constraint**)

### Scenario 2: Two-Tranche Allocation (0.25 USDC Initial Trade)
- **Order:** BUY UP (YES) at $0.510 USDC with $0.250 USDC stake
- **Shares Purchased:** $\frac{0.25 \text{ USDC}}{0.510} \approx 0.49019 \text{ shares}$
- **Outcome A (BTC Closes UP):**
  - Settlement Payout: $0.49019 \times \$1.00 = \$0.49019 \text{ USDC}$
  - Net Profit: $\mathbf{+\$0.24019 \text{ USDC}}$ (+96.1% ROI)
  - Remaining Capital: $0.25 \text{ (reserve)} + 0.49019 = \$0.74019 \text{ USDC}$
- **Outcome B (BTC Closes DOWN):**
  - Settlement Payout: $\$0.00000 \text{ USDC}$
  - Realized Loss: $\mathbf{-\$0.25000 \text{ USDC}}$ (**Exactly Hits the -$0.25 Stop-Loss Cap**)
  - Remaining Capital: Exactly **$0.25000 USDC** preserved in wallet.
