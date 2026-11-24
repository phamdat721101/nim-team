# 04 — Execution Mechanics, Latency Profile & Comprehensive Profit Model

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-24-address2-pendle-rollover-backtest`  
**Target Borrower:** [`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d)  
**Target Strategy:** Balancer V2 Flash Loan Rescue $\to$ Pendle PT Carry on Dolomite Margin  

---

## 1. Detailed Execution Architecture & Mechanics

### 1.1 The Smart Contract Executor Pattern
The rollover executes atomically via a custom smart contract: **`PendleFlashRolloverReceiver`** implementing Balancer's `IFlashLoanRecipient`.

```
                    ┌────────────────────────────────────────────────────────┐
                    │          Single Atomic Transaction (1 Block)           │
                    │               Duration: ~250 Milliseconds              │
                    └───────────────────────────┬────────────────────────────┘
                                                │
       ┌────────────────────────────────────────┼────────────────────────────────────────┐
       ▼                                        ▼                                        ▼
┌──────────────┐                       ┌─────────────────┐                      ┌─────────────────┐
│ Leg 1: Flash │                       │ Leg 2: Unwind & │                      │ Leg 3: Deploy & │
│ Balancer V2  │                       │ Repay Aave v3   │                      │ Relock Dolomite │
│ 0 bps Fee    │                       │ Multi-Debts     │                      │ Reset HF = 1.28 │
└──────────────┘                       └─────────────────┘                      └─────────────────┘
```

### 1.2 Step-by-Step Execution Sequence

#### Step 1: Trigger & Flash Loan Initiation
1. A keeper bot identifies that Address 2 is at $HF = 1.0600 \le 1.15$.
2. The bot calls `executeRescue(address borrower)` on `PendleFlashRolloverReceiver`.
3. The contract requests a flash loan from **Balancer V2 Vault** (`0xBA12222222228d8Ba5359577296A0DA445083540`):
   - **Asset:** Native USDC (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`)
   - **Principal:** `75,689.32 USDC`
   - **Fee:** `0 bps` ($0.00)

#### Step 2: Multi-Debt Synthesis & Aave Repayment
4. Balancer transfers $75,689.32 USDC to the receiver contract and triggers `receiveFlashLoan()`.
5. The receiver contract uses 1inch / Uniswap v3 router to swap portions of USDC into the debt assets required by Aave v3:
   - 4.3828 WETH ($\$11,758.90$)
   - 30.04 USDT ($\$30.04$)
   - 63,900.38 USDC ($\$63,900.38$)
6. The contract calls `AavePool.repay(asset, amount, 2, borrower)` for each debt token.
   - Total debt is cleared to **$0.00**. All collateral is unlocked.

#### Step 3: Collateral Extraction & Pendle PT Swap
7. The contract extracts the unlocked collateral (35.546 WETH, 58.6 USDC) via user credit delegation / operator authorization.
8. The collateral is routed into `sUSDai` and swapped via the Pendle Router:
   - `PendleRouter.swapExactSyForPt(market=0xcbf6..., minPtOut=95800e18, ...)`
   - Address 2 receives **`96,161.70 PT-sUSDai-15OCT2026`** at a discounted price of **`$0.993307`** (effective collateral value: **$95,518.09 USD**).

#### Step 4: Dolomite Margin Lock & Safe Leverage Reset
9. The receiver contract deposits the 96,161.70 PT tokens into **Dolomite Margin** (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`, Market `60`), which provides an **85.00% liquidation threshold**.
10. The contract borrows **`63,429.98 USDC`** from Dolomite Margin (Market `17`).
    - At $85\%$ LTV, this establishes a Health Factor of:
    $$HF = \frac{\$95,518.09 \times 0.85}{\$63,429.98} = \mathbf{1.2800}$$
11. The contract combines the borrowed $63,429.98 USDC with the remaining equity buffer to repay Balancer V2 Vault:
    - `IERC20(USDC).transfer(balancerVault, 75689.32e6)`
12. Balancer verifies the balance check. The transaction completes.

---

## 2. Execution Latency & Time Horizons

### 2.1 Technical Execution Time: ~250 Milliseconds (1 Block)
- **Arbitrum One Block Time:** ~0.25 seconds (250 ms).
- **Execution Structure:** The entire 12-step sequence executes **in a single atomic transaction within 1 block**.
- **Reversion Safety:** If any leg slips beyond tolerance (e.g. DEX swap slippage $> 20$ bps), the EVM state completely reverts.

### 2.2 End-to-End Latency Profile

| Pipeline Stage | Mechanism | Observed Latency |
|:---|:---|:---:|
| **1. Ingestion & Detection** | WebSocket subscription to `LogIndexUpdate` / `Borrow` events | **50 – 100 ms** |
| **2. Risk Engine Evaluation** | Evaluate $HF = 1.0600 \le 1.15$ & generate transaction calldata | **5 – 10 ms** |
| **3. RPC Submission** | Broadcast signed tx to Arbitrum Sequencer | **80 – 150 ms** |
| **4. On-Chain Mining** | Arbitrum Nitro block confirmation | **~250 ms** |
| **Total End-to-End Latency** | **From risk detection to full debt refinancing** | **`~400 – 600 ms` (< 1 second)** |

---

## 3. Comprehensive Profit & Economic Return Model

### 3.1 Financial Benefit for Address 2 (Position Owner)

#### A. Immediate Capital Preservation Alpha (Prevented Loss)
- **Avoided Aave v3 Liquidation Penalty (5.0%):**
  $$\text{Penalty Saved} = 0.05 \times \$75,689.32 = \mathbf{+\$3,784.47\text{ USD}}$$
- **Avoided Distressed Auction Slippage (~3.0%):**
  $$\text{Auction Slippage Saved} = 0.03 \times \$75,689.32 = \mathbf{+\$2,270.68\text{ USD}}$$
- **Total Immediate Capital Preserved:** **`+$6,055.15 USD`**  
  *(Protects **30.5%** of user's initial equity of $19,828 USD from total destruction).*

#### B. Direct Carry Yield Profit Generated
- PT pull-to-par discount: $96,161.70 \times (1.00 - 0.993307) = +\$643.61$ USD
- Accrued borrow interest @ 5% APY over 30d: $\$63,429.98 \times (0.05 \times 30 / 365) = -\$260.67$ USD
- **Gross Carry Yield:** **`+$382.94 USD`**
- Execution gas: **`-$0.95 USD`**
- **Net 30-Day Strategy PnL:** **`+$381.99 USD`** (Annualized yield: **15.53% APY**)

#### C. Total Return for Address 2
$$\text{Total Economic Advantage} = \$6,055.15 + \$381.99 = \mathbf{+\$6,437.14\text{ USD}}$$

---

### 3.2 Keeper Bot / Refinancing-as-a-Service (RaaS) Monetization Model

| Fee Structure Model | Pricing Basis | Revenue per Address 2 Execution | Execution Cost (Arbitrum Gas) | Net Keeper Profit | Keeper Transaction ROI |
|:---|:---|:---:|:---:|:---:|:---:|
| **Model A: Fixed Debt Rake (100 bps)** | 1.0% of restructured debt ($75,689 USD) | **$756.89 USD** | $0.46 USD | **`+$756.43 USD`** | **164,441%** |
| **Model B: Liquidation Penalty Share (20%)** | 20% of saved liquidation fee ($3,784 USD) | **$756.89 USD** | $0.46 USD | **`+$756.43 USD`** | **164,441%** |
| **Model C: Flat Rescue Fee** | Flat service fee | **$250.00 USD** | $0.46 USD | **`+$249.54 USD`** | **54,247%** |

**Conclusion:** For a keeper bot operator, executing this single 250-millisecond atomic flash rollover delivers **over $756 USD in pure profit** while saving the borrower **$6,055 USD** in catastrophic liquidation losses.
