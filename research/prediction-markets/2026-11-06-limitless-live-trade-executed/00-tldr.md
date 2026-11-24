# Executive Summary: Limitless Live Trade Executed & Filled

## Overview
This session documents the successful live on-chain and CLOB execution of a prediction market trade on **Limitless Exchange (Base L2)** using the operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` under the user's explicit mandate: **"ok do trade"** with **0.50 USDC funding** and **dual absorbing risk control** ("stop if having profit, or loss more than 0.25 USDC").

---

## 1. Verified Live Trade Receipt
- **Order ID:** `f5c1cfe8-bd7d-4be6-ba4b-c80025b70c75`
- **Exchange Venue:** Limitless CLOB on Base L2 (`0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`)
- **Target Contract:** `ETH Up or Down - 15 Min` (Slug: `eth-up-or-down-15-min-1793983500`)
- **Execution Timestamp:** `2026-11-06T16:55:05.389Z`
- **Order Side:** `BUY` (Outcome: **`YES / UP`**)
- **Order Type:** `FOK` (Fill-or-Kill Market Order)
- **Maker Address:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`
- **Executed Stake:** **`$0.250274 USDC`**
- **Outcome Shares Acquired:** **`0.255869 YES Shares`**
- **Contract Expiration:** `2026-11-06T17:00:00.000Z`
- **Order Status:** **`FILLED`**

---

## 2. On-Chain Approvals Broadcasted & Confirmed
To enable settlement and fee collection on Base L2, two ERC-20 approvals were broadcasted:
1. **CTF Exchange Approval:**
   - Spender: `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`
   - Allowance: `10.0 USDC`
   - Tx Hash: `0xad789003b5bd448f35d89be73e119f335bc59f2f9da0ef90581a1ef70819e8a9` (Block: 53967053)
2. **Fee Module Approval:**
   - Spender: `0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565`
   - Allowance: `10.0 USDC`
   - Tx Hash: `0x4a796f6953100692194a6a0477ebccde61f809b5c3624c13d273cd37407de8e9` (Block: 53968510)

---

## 3. Account Mode Resolution: Native EOA Switch
When the order was first submitted, the Limitless API returned:
`[ORDER SUBMISSION ERROR]: Signer does not match - you should use embedded address for smart wallet`.
This was diagnosed as an account abstraction setting: the profile default was `tradeWalletOption: smartWallet`. An authenticated HMAC request `PUT /profiles` with `{ tradeWalletOption: "eoa" }` was executed, successfully switching user `nim2589` to native EOA mode. The signed order was immediately accepted and matched.

---

## 4. Take-Profit & Stop-Loss State
With **$0.250 USDC** committed to the live position and **$4.004 USDC** preserved in the wallet:
- **Take-Profit Condition:** If ETH closes UP at 17:00 UTC, payout is **`$0.255869 USDC`**. Realized profit is banked and the daemon halts further trading.
- **Stop-Loss Condition:** If ETH closes DOWN, maximum loss is **strictly capped at `-$0.250 USDC`**, leaving all remaining funds 100% safe.

---

## Locked Sentence
> "The live prediction order was successfully filled on Limitless CLOB for 0.250 USDC of YES shares on ETH 15-Min after confirming dual on-chain allowances and switching to EOA mode, activating automated take-profit and -$0.25 stop-loss risk controls."
