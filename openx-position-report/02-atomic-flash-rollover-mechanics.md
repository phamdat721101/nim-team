---
schema_version: "2.1.0"
document_type: "atomic_flash_rollover_mechanics"
target_account: "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d"
pinned_block: 509254682
flash_liquidity:
  provider: "balancer_v2_vault"
  address: "0xBA12222222228d8Ba5359577296A0DA445083540"
  asset: "USDC"
  borrow_amount_usd: 79303.48
  fee_bps: 0
  fee_paid_usd: 0.00
unwind_target:
  protocol: "aave_v3"
  pool_address: "0x794a61358D6845594F94dc1DB02A252b5b4814aD"
  debts_repaid:
    - { token: "USDC", amount: 63900.38 }
    - { token: "WETH", amount: 4.38 }
    - { token: "USDT", amount: 3840.09 }
  extracted_collateral_usd: 99872.79
carry_destination:
  venue: "dolomite_margin"
  address: "0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072"
  pt_token: "PT-sUSDai-15OCT2026"
  market_id: 60
  liquidation_ltv_bps: 8500
  pt_minted: 100576.93
  safe_borrow_usdc: 66342.35
  restructured_health_factor: 1.2800
---

# 02 — Atomic Balancer Flash Rollover Mechanics & Architecture

This document specifies the technical execution flow, sequence diagram, and smart contract architecture of the 1-block atomic refinancing strategy.

---

## 1. Flash Loan Provider Cost Comparison

| Flash Loan Provider | Address on Arbitrum One | Fee Rate (BPS) | Fee on $79,303.48 Flash Loan | Drag on 30d Yield |
| :--- | :--- | :---: | :---: | :--- |
| **Aave v3 Pool** | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` | 9 bps (0.09%) | **$71.37 USD** | -17.82% of net carry |
| **Uniswap v3 Pool** | Various Pools | 5 - 30 bps | **$39.65 - $237.91 USD** | Severe frictional drag |
| **Balancer V2 Vault** | [`0xBA12222222228d8Ba5359577296A0DA445083540`](https://arbiscan.io/address/0xBA12222222228d8Ba5359577296A0DA445083540) | **0 bps (0.00%)** | **$0.00 USD** | **Zero Friction** |

*Takeaway:* Balancer V2 Vault imposes zero fees on native flash loans, eliminating the 9-bps fee penalty imposed by Aave v3.

---

## 2. The 12-Step Atomic Execution Flow

The sequence executes in a single EVM transaction via `PendleFlashRolloverReceiver` implementing Balancer's `IFlashLoanRecipient`:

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

### Detailed Step Breakdown

1. **Flash Loan Ingestion:** `BalancerVault.flashLoan()` transfers $79,303.48 USDC to `PendleFlashRolloverReceiver`.
2. **Multi-Debt Swap:** Contract swaps USDC into 4.38 WETH and 3,840.09 USDT via Uniswap v3 pool to match Aave debt obligations.
3. **Clear USDC Debt:** Calls `Aave.repay(USDC, 63,900.38, 2, Address2)` permissionlessly.
4. **Clear WETH Debt:** Calls `Aave.repay(WETH, 4.38, 2, Address2)`.
5. **Clear USDT Debt:** Calls `Aave.repay(USDT, 3,840.09, 2, Address2)`. All Aave debts are wiped to $0.00.
6. **Extract Collateral:** With zero debt, `Aave.withdraw()` pulls 35.55 WETH and 6,078.59 USDC (total value: $99,872.79 USD) via operator role.
7. **Underlying Token Route:** Collateral is converted into `sUSDai` (underlying asset for Pendle PT).
8. **Mint Discounted PT:** Calls `PendleRouter.swapExactSyForPt()`, acquiring 100,576.93 `PT-sUSDai-15OCT2026` at $0.993307.
9. **Dolomite Market 60 Lock:** Deposits the 100,576.93 PT into Dolomite Margin (Market `60`).
10. **Re-Borrow Safe USDC:** Borrows $66,342.35 USDC against the 85.00% liquidation threshold, locking:
    $$HF = \frac{\$99,872.79 \times 0.85}{\$66,342.35} = 1.2800$$
11. **Repay Flash Loan:** Transfers $79,303.48 USDC back to Balancer V2 Vault.
12. **State Verification:** Balancer confirms vault balance equality; event emitted; execution confirmed in 1 block.

---

## 3. Reversion Guarantees & Non-Custodial Safety

- **Atomic All-or-Nothing:** If any leg encounters slippage $> 20$ bps or Dolomite liquidity is insufficient, the transaction reverts completely.
- **Zero Inventory Risk:** Neither the borrower nor the keeper bot needs external inventory; 100% of capital is supplied by Balancer V2 flash liquidity.
- **Scoped Operator Permissions:** Pre-authorized operator approvals are scoped exclusively to debt relief and cannot drain user funds.
