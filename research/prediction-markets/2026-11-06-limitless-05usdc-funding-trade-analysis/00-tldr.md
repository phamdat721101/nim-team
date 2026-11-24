# Executive Summary: 0.50 USDC Prediction Market Trade Analysis & Execution

## Overview
This session delivers an exhaustive operational, mathematical, and real-time on-chain analysis for executing a prediction market trade on **Limitless Exchange (Base L2)** using strictly **0.50 USDC funding** under a hard stop-loss constraint of **maximum loss <= $0.25 USDC**.

---

## 1. Key Metrics & Account State
- **Base L2 Address:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`
- **Native Gas:** `0.002295 ETH` (~$6.00 USD; >2,500 Base transactions)
- **Base Native Circle USDC:** `5.255059 USDC`
- **Allocated Trade Funding:** `0.50 USDC` (9.51% of wallet bankroll)
- **Stop-Loss Cap:** `-$0.25 USDC` (50% drawdown of allocated 0.50 USDC funding)
- **USDC Allowance to CTF Exchange (`0x05c748E2...`):** `0.00 USDC` (Requires on-chain approval)

---

## 2. Real-Time Market Discovery & Pricing
Live query of Limitless Exchange API revealed active short-duration crypto markets on Base:
1. **Target Market:** `BTC Up or Down Hourly` (Slug: `btc-up-or-down-hourly-p-1793970309784`)
   - **Time to Expiry:** ~29 minutes
   - **Current Odds:** UP $0.487 / DOWN $0.513
   - **Best Ask:** $0.510 USDC (Depth: 500 shares available)
   - **Best Bid:** $0.449 USDC (Depth: 8 shares available)
2. **Dynamic 5-Minute Spawns:** 5-minute rolling candles (`btc-up-or-down-5-min-*`) spawn dynamically every 5-minute epoch.

---

## 3. Stop-Loss Resolution: The Discontinuous Option Paradox
In binary prediction markets, outcome tokens resolve strictly to **$1.00 (Win)** or **$0.00 (Loss)**.
- If an agent stakes the full 0.50 USDC and holds to expiration on an incorrect prediction, the position value settles to $0.00, resulting in a **-$0.50 loss (100% loss)**, violating the -$0.25 stop-loss limit.
- **Two-Trade Bankroll Solution (Optimal):**
  Divide the 0.50 USDC funding into two tranches of **$0.25 USDC**. 
  - Trade 1: Stake **0.25 USDC** (~0.49 shares at $0.51).
  - If Trade 1 loses: Settlement is $0.00. Total realized loss is **exactly $0.25 USDC**. The stop-loss is triggered, trading halts immediately, and the remaining $0.25 USDC (plus the $4.755 USDC base reserve) is 100% preserved.
  - If Trade 1 wins: Payout is 0.49 USDC (+$0.24 USDC net profit, new balance = $0.74 USDC). Trade 2 can proceed.

---

## 4. Operational Prerequisites & Diagnostic
1. **API Key Authentication Diagnostic:**
   - The configured `LIMITLESS_API_KEY` (16 characters, prefix `iiZX0...`) was tested against `https://api.limitless.exchange/profiles/me` and returned `401 Unauthorized: Invalid or revoked API key`.
   - **Root Cause:** Limitless Exchange recently migrated to HMAC-SHA256 authenticated API tokens (`LMTS_TOKEN_ID` and `LMTS_TOKEN_SECRET`). A 16-character string is the **Token ID**; the cryptographic **Secret Key** (base64 string) is required to generate the HMAC request signature (`lmts-signature`).
2. **On-Chain Allowance:**
   - CTF Exchange allowance is currently `0.00 USDC`.
   - Execute `node scripts/limitless-trader-daemon.mjs --approve` to authorize 10 USDC on Base L2 ($0.0008 gas).

---

## Locked Sentence
> "Executing a 0.50 USDC trade on Limitless with a -$0.25 stop-loss requires splitting capital into two $0.25 tranches to guarantee risk boundaries on binary settlement, coupled with on-chain USDC approval and valid HMAC token authentication."
