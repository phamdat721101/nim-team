# 02 — DeepBook v3 & Cetus PTB Zero-Capital Mechanics

## 1. Hot-Potato Flashloan Pattern on Sui Move
In Solidity / EVM, flashloans require re-entrant callback interfaces (e.g. `IFlashLoanSimpleReceiver` or `IFlashLoanRecipient`) which introduce state re-entrancy risks.

In Sui Move, flashloans are implemented using **Hot-Potato Structs**:
- A hot potato is a Move struct that has **no abilities** (`key`, `store`, `copy`, `drop`).
- Because it lacks the `drop` ability, it **must be consumed** before the end of the transaction.
- The only function that can consume the hot potato is the corresponding repayment function (`return_flashloan_base` or `return_flashloan_quote`).
- If repayment is not executed, the Move type system causes an automatic compilation or runtime abort.

```
+--------------------------------------------------------------------------+
|                      Atomic Sui Move PTB Lifecycle                       |
|                                                                          |
|  [1. Borrow]                                                             |
|   DeepBook v3::pool::borrow_flashloan_base(pool, 50 SUI)                 |
|   Returns: (Coin<SUI>, FlashLoan<SUI, USDC> [Hot Potato])                |
|                                                                          |
|  [2. Multi-Venue Dynamic Swap]                                           |
|   Route SUI -> USDC -> SUI via Cetus / Turbos / DeepBook                 |
|   Returns: ReturnCoin<SUI> (Must be >= 50 SUI + Target Profit)           |
|                                                                          |
|  [3. Principal Separation]                                               |
|   splitCoins(ReturnCoin, [50 SUI])                                       |
|   Yields: RepayCoin (exact 50 SUI) + SurplusCoin (Net Profit)            |
|                                                                          |
|  [4. Hot-Potato Repayment]                                               |
|   DeepBook v3::pool::return_flashloan_base(pool, RepayCoin, FlashLoan)   |
|   Hot Potato consumed -> Invariant satisfied!                            |
|                                                                          |
|  [5. Terminal Guard Assertion & Payout]                                  |
|   terminal_profit_guard::assert_min_profit_and_transfer(SurplusCoin)     |
|   Transfers net profit to Operator Wallet                                |
+--------------------------------------------------------------------------+
```

## 2. DeepBook v3 vs EVM Flash Fee Comparison
| Feature | EVM (Aave v3) | EVM (Morpho Blue) | Sui (DeepBook v3) |
| :--- | :--- | :--- | :--- |
| **Flashloan Fee** | 0.05% (5 bps) | 0.00% (0 bps) | **0.00% (0 bps)** |
| **Fee on $100k Loan** | $50.00 USD | $0.00 USD | **$0.00 USD** |
| **Available Assets** | WETH, USDC, WBTC | WETH, USDC, wstETH | **SUI, Native USDC** |
| **Execution Medium** | Solidity Executor Contract | Solidity Executor Contract | **Native PTB (No deploy needed)** |
| **Revert Cost** | Taker pays gas (~$0.02 - $0.20) | Taker pays gas (~$0.02 - $0.20) | **$0.00 (Off-Chain Simulation)** |

## 3. Dynamic Tranche Formulation
Due to concentrated liquidity math in CLMM pools ($D \approx L \frac{\sqrt{P}}{2}$), passing $100k+ USD through thin altcoin pools creates severe quadratic slippage:
$$\text{Slippage Loss}(\Delta x) \approx \frac{\Delta x^2}{2 D}$$

To eliminate slippage drag while meeting institutional loan sizing:
1. Borrow 50,000 SUI (~$41,325 USD) or 100,000 USDC from DeepBook v3 at 0% fee.
2. Evaluate marginal depth $D$ on the target altcoin pair (e.g. DEEP or NAVX).
3. Use PTB `splitCoins` to decouple an optimal dynamic tranche $y^* \le \sqrt{2 D \cdot \text{Spread}}$ from the borrowed pool coin.
4. Execute the dynamic tranche across dislocated pools (e.g. Cetus -> Bluefin).
5. Merge the output back into the borrowed coin.
6. Repay the loan in full.
7. Retain the net arbitrage surplus without touching operator capital.
