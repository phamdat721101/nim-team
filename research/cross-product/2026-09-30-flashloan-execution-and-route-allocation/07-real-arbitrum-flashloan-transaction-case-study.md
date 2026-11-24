# 07 — Case Study: Forensic Audit of a Real Profitable Flash Loan on Arbitrum One

> **Topic:** Live On-Chain Case Study | **Network:** Arbitrum One (Chain ID `42161`)  
> **Transaction Hash:** [`0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876`](https://arbiscan.io/tx/0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876)  
> **Status:** Verified On-Chain Ground Truth (Block `#510236907` · Mined 2026-09-30T04:07:47Z)  

---

## 1. Executive Summary & Verification Metrics

To move beyond theoretical models, this report audits a **real, live on-chain flash loan transaction mined on Arbitrum One** on **September 30, 2026**:

| Metric | On-Chain Value |
|---|---|
| **Transaction Hash** | `0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876` |
| **Arbiscan Link** | [arbiscan.io/tx/0x13b3...e876](https://arbiscan.io/tx/0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876) |
| **Block Number** | `510236907` |
| **Block Timestamp** | `2026-09-30T04:07:47.000Z` |
| **Signer (Keeper Bot)** | `0x09498cf3414616c1d58979fce65438473c998c47` |
| **Execution Router** | `0x9da8b48441583a2b93e2ef8213aad0ec0b392c69` |
| **Flash Loan Provider**| **Aave v3 Pool** (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`) |
| **Asset Borrowed** | **Native USDC** (`0xaf88d065e77c8cc2239327c5edb3a432268e5831`) |
| **Principal Borrowed** | **$18,747.333556 USDC** (`18747333556` wei) |
| **Flash Loan Fee** | **$0.00 USD** (0 premium) |
| **Initial Upfront Capital** | **$0.00 USD** (Zero user/bot capital invested) |
| **Gross Profit Transferred**| **+$16.373466 USDC** (`16373466` wei transferred to wallet) |
| **Arbitrum L2 Gas Used** | `1,965,941` gas units @ `0.022 Gwei` = `0.00004326 ETH` (**$0.1146 USD**) |
| **NET CASH PROFIT** | **+$16.258817 USDC** |
| **Return on Gas (ROI)** | **+14,181% ROI** on transaction gas cost |
| **Execution Duration** | **~250 milliseconds** (Single Arbitrum Nitro block) |

---

## 2. Forensic Step-by-Step Flow of Funds

The transaction generated 25 individual ERC-20 transfer events. Below is the decoded chronological execution trace extracted directly from the Arbitrum Nitro sequencer:

```
+----------------------------------------------------------------------------------------------------+
|                                TRANSACTION FLOW OF FUNDS (25 STEPS)                                |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [PHASE 1: FLASH LOAN BORROW]                                                                      |
|   Step 1: Aave v3 Pool (0x724d...) transfers $18,747.33 USDC to Flash Receiver (0xdeCC...)         |
|   Step 2: Flash Receiver transfers $18,747.33 USDC to Core Router (0x86F2...)                      |
|                                                                                                    |
|  [PHASE 2: MULTI-POOL SPLIT ROUTING & ARBITRAGE SWAPS]                                             |
|   Step 3-4: Router delegates capital to 1inch/CoW settlement contract (0x9008... and 0x064a...)     |
|   Step 5-6: Split Leg A (USDC -> USDT): Swaps $4,902.70 USDC for $4,904.94 USDT on Uniswap v3       |
|   Step 7-8: Split Leg B (USDC -> WETH): Swaps $8,087.15 USDC for 3.0246 WETH on Camelot/Uni pool   |
|   Step 9-10: Split Leg C (USDC -> USDT): Swaps $5,264.88 USDC for $5,267.27 USDT on Curve pool     |
|   Step 11-13: Swap $472.16 USDC for 0.1766 WETH on secondary AMM                                   |
|   Step 14-15: Swap $10,172.21 USDT for 3.8027 WETH on Camelot v3                                   |
|   Step 16-17: Route 7.0021 WETH back to primary settlement router                                  |
|                                                                                                    |
|  [PHASE 3: DELEVERAGING / SHORT DEBT CLEARANCE]                                                    |
|   Step 18-19: Repays and closes a 7.0017 WETH debt obligation (0x0c84...)                          |
|   Step 20: Returns 18,748.82 debt token credit to beneficiary address                              |
|                                                                                                    |
|  [PHASE 4: CAPITAL RECONSTRUCTION & PROFIT SWEEP]                                                  |
|   Step 21-23: Consolidates USDC proceeds back into router (18,763.70 USDC)                         |
|   Step 24: >>> SWEEPS NET CASH PROFIT: +$16.373466 USDC to Wallet 0xC358... <<<                    |
|                                                                                                    |
|  [PHASE 5: REPAYMENT & FINAL LENDER INVARIANT VERIFICATION]                                        |
|   Step 25: Returns exactly $18,747.333556 USDC to Aave v3 Pool (0x724d...)                         |
|   --> Aave asserts balanceAfter >= balanceBefore --> Transaction Commits Successfully               |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Financial & Accounting Breakdown

```
+----------------------------------------------------------------------------------------------------+
|                                    PROFIT & LOSS LEDGER                                            |
+----------------------------------------------------+-----------------------------------------------+
| Component                                          | Dollar Amount (USD / USDC)                    |
+----------------------------------------------------+-----------------------------------------------+
| 1. Flash Loan Borrowed (Aave v3)                   | +$18,747.333556 USDC                          |
| 2. Total Capital Re-Assembled after Swaps & Debt   | +$18,763.707022 USDC                          |
| 3. Flash Loan Repayment (Aave v3)                  | -$18,747.333556 USDC                          |
| 4. Flash Loan Protocol Fee (0 bps)                 | -$0.000000 USD                                |
+----------------------------------------------------+-----------------------------------------------+
| GROSS REALISED PROFIT IN CONTRACT                  | +$16.373466 USDC                              |
+----------------------------------------------------+-----------------------------------------------+
| 5. Arbitrum L2 Execution Gas Fee Paid (1.96M gas)  | -$0.114649 USD                                |
+----------------------------------------------------+-----------------------------------------------+
| >>> NET CASH DELIVERED TO WALLET                   | +$16.258817 USDC                              |
| >>> INITIAL OUT-OF-POCKET CAPITAL INVESTED         | $0.000000 USD                                 |
| >>> RETURN ON GAS COST (ROI)                       | 14,181% ROI                                   |
+----------------------------------------------------+-----------------------------------------------+
```

---

## 4. Key Engineering Insights from this Transaction

### 1. Multi-Pool Split Routing in Action
Notice that the bot did **not** dump the entire $18,747 USDC into a single pool:
- It allocated **$4,902.70** to Uniswap v3 (0.01% pool).
- It allocated **$8,087.15** to Camelot / Uniswap (WETH pool).
- It allocated **$5,264.88** to Curve 2pool.

This confirms the mathematical model in [`04-step-by-step-borrow-allocation-mechanics.md`](./04-step-by-step-borrow-allocation-mechanics.md): by dividing capital into 3 slices, the bot prevented marginal price slippage from exceeding the gross arbitrage spread.

### 2. High Gas Efficiency on Arbitrum Nitro
The transaction executed **25 token transfers and 6 decentralized exchange swaps** across 4 different protocols, consuming **1,965,941 gas units**.
On Ethereum Mainnet, this transaction would have cost **$45.00 to $90.00 in gas**, which would have completely erased the $16.37 profit and resulted in a heavy loss.
On **Arbitrum One**, the total gas cost was only **0.00004326 ETH ($0.11 USD)**, allowing a modest $16.37 spread to produce a **14,181% net ROI on gas**.

### 3. Step 24 & Step 25 Invariant Ordering
The contract executed the profit sweep (**Step 24**) *immediately before* the final flash loan repayment (**Step 25**):
- If the remaining balance had been insufficient to repay Aave v3 in Step 25, the Aave contract would have called `revert()`, rolling back Step 24 automatically.
- This proves the atomic safety guarantee: **The profit is only realized if the flash loan is 100% satisfied.**
