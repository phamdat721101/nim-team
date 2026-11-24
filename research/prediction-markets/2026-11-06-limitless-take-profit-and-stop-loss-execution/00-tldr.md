# Executive Summary: Take-Profit & Stop-Loss Prediction Execution

## Overview
This session formalizes the complete operational, cryptographic, and algorithmic architecture for executing a prediction market trade on **Limitless Exchange (Base L2)** using **0.50 USDC funding** under a dual risk-boundary mandate: **"stop if having profit, or loss more than 0.25 USDC"**.

---

## 1. Cryptographic Authentication Verification
Live cryptographic testing of the newly configured credentials (`LMTS_TOKEN_ID` and `LMTS_TOKEN_SECRET`) via `@limitless-exchange/sdk` achieved full verification:
- **HMAC-SHA256 Status:** `VERIFIED_ACTIVE`
- **Active Token ID:** `iiZX0AdlpkXpbHml` (Created: `2026-11-06T16:23:41Z`)
- **Authorized Scope:** `['trading']`
- **Limitless Account ID:** `1446392` (Username: `nim25`, Rank: Bronze, Fee: 300 bps)
- **Account Owner (EOA):** `0x8600eFb7156B8c034F69c759467c79a712e5BA03`
- **Smart Wallet Contract:** `0x2f6Ac4FdF3fEEdbFf80C247f7AfcA67850B6A9d4`

---

## 2. The Account Linkage Discovery
A crucial architectural finding emerged from the live verification:
- The API Token is cryptographically tied to Limitless account `0x8600eFb7156B8c034F69c759467c79a712e5BA03` (the browser/MetaMask wallet used to log into `limitless.exchange`).
- The capital (**5.255059 USDC** and **0.002295 ETH**) resides in the local operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` from `.env`.
- Limitless CLOB requires the EIP-712 order maker signature to match the authenticated API token owner.
- To resolve this:
  - **Option 1 (Recommended):** Transfer 0.50 USDC from `0xc75aAeBD...` to `0x8600eFb7...` and set `OPERATOR_PRIVATE_KEY` to `0x8600eFb7...`'s private key.
  - **Option 2:** Connect `0xc75aAeBD...` directly to `limitless.exchange` and generate an API key tied to `0xc75aAeBD...`.

---

## 3. Finite State Machine: Take-Profit + Stop-Loss Logic
The user's trading rule defines a deterministic 3-state absorption Markov process:
$$\text{Exit Condition} = \begin{cases} \text{HALT (TAKE_PROFIT)} & \text{if } \text{PnL} > 0 \\ \text{HALT (STOP_LOSS)} & \text{if } \text{PnL} \le -\$0.25 \\ \text{ACTIVE} & \text{otherwise} \end{cases}$$

### Two-Tranche Bankroll Allocation
Because binary options settle discontinuously to $1.00 (Win) or $0.00 (Loss):
1. **Trade 1 Stake:** Commit **`0.250 USDC`** (50% of the 0.50 USDC bankroll) at current ask ~$0.510 (~0.49 shares).
2. **If Trade 1 Wins:**
   - Settlement value = **$0.490 USDC** (+96.1% profit, net gain = **+$0.240 USDC**).
   - **Take-Profit Trigger:** $\text{PnL} > 0 \implies$ **STOP IMMEDIATELY**.
   - Result: Trade is banked, capital increases to **$0.740 USDC**, no further risk taken.
3. **If Trade 1 Loses:**
   - Settlement value = **$0.000 USDC**.
   - Realized loss = **exactly -$0.250 USDC**.
   - **Stop-Loss Trigger:** Loss hits the -$0.25 threshold $\implies$ **STOP IMMEDIATELY**.
   - Result: Trading halts, preserving the remaining **$0.250 USDC** in collateral (and all remaining wallet funds).

---

## Locked Sentence
> "Trading 0.50 USDC with simultaneous take-profit on win and a -$0.25 stop-loss on loss forms a deterministic single-trade absorbing barrier that banks a +96% gain on success or halts with exactly 50% capital preserved on failure."
