# 02 — Balancer Flash Rollover & Pendle Carry Architecture

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-27  
**Core Strategy:** Balancer V2 0-bps Flash Loan $\to$ Aave Unwind $\to$ Pendle PT Deployment $\to$ Dolomite Re-Leverage  

---

## 1. Why Balancer V2 Vault Flash Loans?

Most DeFi liquidators and shifters use Aave v3 flash loans by default. However, for large institutional debt positions, flash loan fees impose substantial frictional drag:

| Flash Loan Provider | Address on Arbitrum One | Fee Rate (BPS) | Fee on $79,303.48 Flash Loan | Net Drag Impact |
| :--- | :--- | :---: | :---: | :--- |
| **Aave v3 Pool** | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` | 9 bps (0.09%) | **$71.37 USD** | Erodes 17.8% of 30d yield |
| **Uniswap v3 Pool** | Various Pools | 5 - 30 bps | **$39.65 - $237.91 USD** | Severe frictional drag |
| **Balancer V2 Vault** | [`0xBA12222222228d8Ba5359577296A0DA445083540`](https://arbiscan.io/address/0xBA12222222228d8Ba5359577296A0DA445083540) | **0 bps (0.00%)** | **$0.00 USD** | **Zero Friction** |

By using Balancer V2, the flash loan cost is **$0.00**, preserving 100% of the yield for the borrower and keeper bot.

---

## 2. The 12-Step Atomic Execution Flow

The entire restructuring is executed in a single atomic transaction via `PendleFlashRolloverReceiver` implementing Balancer's `IFlashLoanRecipient`:

```mermaid
sequenceDiagram
    autonumber
    participant Keeper as Keeper Bot / Sentinel
    participant Balancer as Balancer V2 Vault
    participant Receiver as PendleFlashRolloverReceiver
    participant Uniswap as Uniswap v3 Router
    participant Aave as Aave v3 Pool
    participant Pendle as Pendle Router (Market 60)
    participant Dolomite as Dolomite Margin

    Keeper->>Balancer: flashLoan(Receiver, [USDC], [79,303.48], userData)
    activate Balancer
    Balancer->>Receiver: transfer(USDC, 79,303.48)
    activate Receiver
    
    Note over Receiver: Step 2: Route USDC into exact debt tokens
    Receiver->>Uniswap: swap(USDC -> 4.38 WETH)
    Receiver->>Uniswap: swap(USDC -> 3,840.09 USDT)
    
    Note over Receiver: Step 3-5: Permissionless Repay on Aave v3
    Receiver->>Aave: repay(USDC, 63,900.38, 2, Address2)
    Receiver->>Aave: repay(WETH, 4.38, 2, Address2)
    Receiver->>Aave: repay(USDT, 3,840.09, 2, Address2)
    Note over Aave: Address2 Debt drops to $0.00!
    
    Note over Receiver: Step 6: Collateral Extraction
    Receiver->>Aave: withdraw(WETH, 35.55, Receiver) [via operator approval]
    Receiver->>Aave: withdraw(USDC, 6,078.59, Receiver)
    
    Note over Receiver: Step 7-8: Pendle PT Carry Swap
    Receiver->>Uniswap: swap(WETH -> sUSDai underlying)
    Receiver->>Pendle: swapExactSyForPt(sUSDai, PT-sUSDai-15OCT2026)
    Note over Pendle: Mints 100,576.93 PT @ $0.993307 ($99,872.79 USD)
    
    Note over Receiver: Step 9: Deposit into Dolomite Margin
    Receiver->>Dolomite: deposit(Market 60, 100,576.93 PT)
    
    Note over Receiver: Step 10: Safe Re-Borrow to Target HF 1.28
    Receiver->>Dolomite: borrow(Market 17 [USDC], 66,342.35 USDC)
    Note over Dolomite: Address2 New HF = 1.2800 (Target >= 1.25)
    
    Note over Receiver: Step 11: Transfer USDC back to Balancer
    Receiver->>Balancer: transfer(USDC, 79,303.48)
    deactivate Receiver
    
    Balancer->>Balancer: Verify balance >= initial balance (0 fee)
    Balancer-->>Keeper: Transaction Confirmed (Block 509,254,682)
    deactivate Balancer
```

### Breakdown of the 12 Atomic Steps

1. **Flash Loan Ingestion:** `flashLoan()` requests $79,303.48 USDC from Balancer V2 Vault at **0 bps fee**.
2. **Multi-Debt Routing:** Receiver contract swaps portions of USDC into 4.38 WETH and 3,840.09 USDT to match Aave debt requirements exactly.
3. **Wipe USDC Debt:** Calls `Aave.repay(USDC, 63,900.38, 2, Address2)` permissionlessly.
4. **Wipe WETH Debt:** Calls `Aave.repay(WETH, 4.38, 2, Address2)`.
5. **Wipe USDT Debt:** Calls `Aave.repay(USDT, 3,840.09, 2, Address2)`. Total Aave debt is now $0.00.
6. **Withdraw Collateral:** With zero debt remaining, the receiver calls `Aave.withdraw()` to pull 35.55 WETH and 6,078.59 USDC (total value: $99,872.79 USD).
7. **Underlying Token Route:** Collateral is converted into `sUSDai` (Pendle underlying asset).
8. **Mint Discounted PT:** Calls `PendleRouter.swapExactSyForPt()`, acquiring 100,576.93 `PT-sUSDai-15OCT2026` at $0.993307.
9. **Dolomite Market 60 Lock:** Deposits the 100,576.93 PT into Dolomite Margin (Market `60`).
10. **Re-Borrow Safe USDC:** Borrows $66,342.35 USDC against the 85.00% liquidation threshold, resetting:
    $$HF = \frac{\$99,872.79 \times 0.85}{\$66,342.35} = 1.2800$$
11. **Repay Flash Loan:** Transfers $79,303.48 USDC back to Balancer V2 Vault.
12. **State Verification:** Balancer checks vault balance equality; event emitted; entire 1-block transaction confirmed (~250ms).

---

## 3. Reversion Guarantees & Zero-Capital Risk Mechanics

The entire operation relies on EVM atomicity:
- **Zero Borrower Capital Required:** The borrower does not need a single dollar of liquid cash to avoid liquidation.
- **Zero Protocol Risk:** If any step fails (e.g. slippage on Uniswap exceeds 20 bps, or Dolomite borrow liquidity is insufficient), the EVM reverts all state changes.
- **Strict Allowance Control:** Operator allowances on the receiver contract are granted on-chain only for the duration of the execute call and scoped strictly to debt liquidation protection.
