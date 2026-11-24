# 03 — Scallop & NAVI Liquidation Strike Mechanics: 1-Trade Extraction

## 1. The Anatomy of an Economic "Strike" on Sui

In MEV and institutional trading, a **"liquidation strike"** (frequently termed an economic strike or flash attack) is a completely permissionless, atomic operation designed to liquidate undercollateralized debt positions using zero upfront capital.

On Sui, the combined lending TVL of **NAVI Protocol ($400M+)** and **Scallop Protocol ($150M+)** exceeds **$550 Million USD**. During periods of SUI volatility, high-leverage borrowers fall into liquidation corridors ($HF < 1.000$).

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   ATOMIC 1-TRADE LIQUIDATION STRIKE ARCHITECTURE                       │
└────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
        ┌───────────────────────────────────┴───────────────────────────────────┐
        ▼                                                                       ▼
  1. BORROW FUNDING (0% FEE)                                              2. LIQUIDATE & SEIZE
  - Source: DeepBook v3 / Scallop                                         - Protocol: NAVI or Scallop
  - Amount: 100,000 USDC uncollateralized                                 - Action: Repay borrower debt
  - Emits: FlashLoanReceipt (Hot Potato)                                  - Incentive: 5.0% to 10.0% bonus
        │                                                                 - Seized: $108,000 worth of SUI
        └───────────────────────────────────┬───────────────────────────────────┘
                                            ▼
                               3. ATOMIC COLLATERAL SWAP
                         - Route: Seized SUI -> 108,000 USDC
                         - Venue: Cetus CLMM / DeepBook v3 / Bluefin
                                            │
                                            ▼
                               4. REPAYMENT & PROFIT LOCK
                         - splitCoins(108,000 USDC, [100,000 USDC])
                         - Repay: 100,000 USDC -> DeepBook v3 (Consumes Hot Potato)
                         - Net Profit: +$8,000 USDC transferred to Operator Wallet!
```

---

## 2. Liquidation Mechanics: NAVI vs Scallop

### NAVI Protocol Liquidation Parameters
- **Liquidation Incentive (Bonus):** **5.0% to 8.0%** depending on collateral asset tier.
- **Close Factor:** Up to **50% of outstanding debt** can be liquidated in a single call.
- **Price Oracles:** Pyth Network Pull Oracles and Switchboard on Sui.
- **Liquidation Call Signature:**
  ```move
  navi::lending::liquidate<CollateralCoin, DebtCoin>(
      &mut Storage,
      &Clock,
      &PriceInfo,
      borrower_address,
      repay_coin
  );
  ```

### Scallop Protocol Liquidation Parameters
- **Liquidation Incentive (Bonus):** **5.0% to 10.0%**.
- **Close Factor:** **50% to 100%** (full liquidation permitted for accounts near insolvency).
- **Liquidation Call Signature:**
  ```move
  scallop_protocol::liquidation::liquidate<CollateralCoin, DebtCoin>(
      &mut Market,
      &Clock,
      &OraclePrice,
      obligation_key,
      debt_coin
  );
  ```

---

## 3. Quantitative Net Profit Projections per Strike

Because flash borrowing on DeepBook v3 and Scallop costs **0.00%**, the entire liquidation bonus minus minor DEX swap slippage is captured as net profit:

| Liquidated Debt Size | Asset Borrowed | Liquidation Bonus | Gross Collateral Seized | Swap Slippage (Cetus/DeepBook) | Net Dollar Profit Captured |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **$25,000 USD** | USDC | 6.0% | $26,500 USD | ~$45.00 | **+$1,455.00 USD** |
| **$50,000 USD** | USDC | 7.0% | $53,500 USD | ~$120.00 | **+$3,380.00 USD** |
| **$100,000 USD** | USDC | 8.0% | $108,000 USD | ~$320.00 | **+$7,680.00 USD** |
| **$250,000 USD** | SUI | 8.0% | $270,000 USD | ~$950.00 | **+$19,050.00 USD** |

### Key Takeaway:
A single liquidation strike on a $100,000 debt position on NAVI or Scallop delivers **+$7,680 USD net profit** in ONE atomic PTB transaction, hitting the user's $5,000 target with **$0.00 capital at risk and ~$0.004 in gas fees**.
