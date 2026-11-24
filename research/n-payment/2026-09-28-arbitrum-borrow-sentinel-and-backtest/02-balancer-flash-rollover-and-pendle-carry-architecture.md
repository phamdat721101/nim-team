# 02 — Balancer V2 Flash Rollover & Pendle Carry Architecture

> **Session:** 2026-09-28-arbitrum-borrow-sentinel-and-backtest  
> **Topic:** 0-bps Balancer Flash Loan, Aave Settle, Pendle Discount Bond, Dolomite Restructure  

---

## 1. Zero-Fee Flash Capital Sourcing: Balancer vs. Aave

Flash loans are the capital backbone of uncollateralized debt rollovers. Choosing the right liquidity provider dictates friction drag:

| Protocol | Pool / Vault Address | Flash Loan Fee | Fee on $78,993.27 Debt | Impact on Strategy |
| :--- | :--- | :---: | :---: | :--- |
| **Aave v3** | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` | 0.09% (9 bps) | **$71.09 USD** | Exceeds total monthly carry yield on small positions; high drag. |
| **Balancer V2** | `0xBA12222222228d8Ba5359577296A0DA445083540` | **0.00% (0 bps)** | **$0.00 USD** | **Zero friction.** 100% of yield flows to borrower equity and keeper profit. |

By routing the flash borrow through the Balancer V2 Vault, the pipeline saves **$71.09** per execution.

---

## 2. The 12-Step Atomic Execution Flow

The entire refinance loop executes atomically inside a single Arbitrum block (~250ms latency) via `PendleFlashRolloverReceiver`:

```mermaid
sequenceDiagram
    autonumber
    participant K as Keeper / Sentinel
    participant B as Balancer V2 Vault
    participant R as FlashRolloverReceiver
    participant A as Aave v3 Pool
    participant P as Pendle Router
    participant D as Dolomite Margin

    K->>B: 1. flashLoan(R, tokens=[USDC], amounts=[$78,993.27])
    B->>R: Transfer $78,993.27 USDC + invoke receiveFlashLoan()
    R->>R: 2. Route USDC into required debt mix (USDC, WETH, USDT)
    R->>A: 3. repay(USDC, 63,900.38, onBehalfOf: Borrower)
    R->>A: 4. repay(WETH, 4.38, onBehalfOf: Borrower)
    R->>A: 5. repay(USDT, 3,840.09, onBehalfOf: Borrower) [Total Debt = $0]
    R->>A: 6. withdraw(Collateral, to: R) -> Extracts $98,225.59 WETH/USDC
    R->>P: 7. Convert collateral into sUSDai underlying
    R->>P: 8. swapExactSyForPt(market=0xcbf6...87d8) -> Mints 100,576.93 PT @ $0.993307
    R->>D: 9. deposit(PT, Market 60, onBehalfOf: Borrower) -> Locks 100,576.93 PT
    R->>D: 10. borrow(USDC, Market 17, $66,342.35) -> Restructures HF = 1.2800
    R->>B: 11. transfer(USDC, $78,993.27) -> Repays flash loan in full
    B->>B: 12. Assert vault invariant (0 fee paid). Block confirmed (~250ms).
```

### Detailed Step Breakdown

1. **Flash Loan Ingestion:** Balancer V2 Vault (`0xBA12...3540`) initiates flash loan of $78,993.27 USDC at 0 bps fee ($0.00 fee).
2. **Multi-Debt Routing:** Receiver contract routes USDC via Uniswap v3 / 1inch into exact target debts (USDC, WETH, USDT).
3. **Aave Debt Wipe (USDC):** `repay(USDC, 63,900.38, 2, Address2)` permissionlessly clears primary debt.
4. **Aave Debt Wipe (WETH):** `repay(WETH, 4.38, 2, Address2)` clears ETH debt.
5. **Aave Debt Wipe (USDT):** `repay(USDT, 3,840.09, 2, Address2)` clears residual USDT debt (Total Aave debt = $0.00).
6. **Collateral Extraction:** `withdraw(WETH, USDC)` extracts 100% of unlocked collateral ($98,225.59 USD) via pre-authorized operator role.
7. **Underlying Route:** Extracted collateral converts into sUSDai (underlying asset for Pendle PT).
8. **Mint Discounted PT:** Calls `PendleRouter.swapExactSyForPt(market=0xcbF629C8d396b1261F81F55175Afa010E94787d8)`, acquiring 100,576.93 `PT-sUSDai-15OCT2026` @ $0.993307.
9. **Dolomite Lock:** Deposits 100,576.93 PT tokens into Dolomite Margin (Market 60, 85.00% liquidation threshold).
10. **Safe Re-Borrow:** Borrows $66,342.35 USDC from Dolomite Margin Market 17, locking restructured HF = 1.2800 (Target $\ge 1.25$).
11. **Flash Loan Repayment:** Transfers $78,993.27 USDC back to Balancer V2 Vault within the same atomic block.
12. **State Verification:** Balancer checks vault balance equality; event emitted; entire 1-block transaction confirmed (~250ms).
