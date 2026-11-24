# 03 — The Four Concrete Flash Loan Profit Route Archetypes

> **Topic:** Production Routing Blueprints | **Networks:** Arbitrum One, Ethereum Mainnet, Linea, Base  
> **Status:** Production Architecture & Financial Case Studies  

---

## 1. Overview of Profitable Route Categories

Flash loans do not create value on their own. They are uncollateralized leverage instruments that allow an operator to exploit an existing economic spread in a single atomic transaction. 

In production DeFi, profitable routes fall into four distinct archetypes:

```
+----------------------------------------------------------------------------------------------------+
|                                 THE 4 FLASH LOAN ROUTE ARCHETYPES                                  |
+------------------------------------+---------------------------------------------------------------+
| Route Archetype                    | Core Economic Engine                                          |
+------------------------------------+---------------------------------------------------------------+
| 1. Multi-Hop Spatial Arbitrage     | AMM price misalignments across isolated liquidity pools       |
| 2. Flash Liquidation               | Seizing 3% to 10% liquidation bonuses from undercollateralized|
|                                    | borrower positions                                            |
| 3. Zero-Capital Carry Rollover     | Upfront yield capture (Pendle PT discount bonds) + isolated   |
|    (OpenX Cash Engine)             | high-LTV debt refinancing (Dolomite / Morpho)                 |
| 4. CDP Self-Deleveraging           | Avoiding 5% to 10% liquidation penalties by paying down debt  |
|                                    | with flash capital and unwinding collateral safely             |
+------------------------------------+---------------------------------------------------------------+
```

---

## 2. Route Archetype 1: Multi-Hop Spatial Arbitrage (Cyclic AMM Routing)

This is the classic flash loan strategy: exploiting temporary exchange rate discrepancies between two or more Automated Market Makers (AMMs).

### Execution Route Blueprint
```
[Balancer V2 Vault]
        |
        | (1) Flash Borrow: 100,000 USDC @ 0 bps fee
        v
[Your Flash Router Contract]
        |
        | (2) Swap Leg 1: 100,000 USDC on Curve 2pool (Deep stableswap liquidity)
        v
    100,028 USDT (Curve rate: 1.00028)
        |
        | (3) Swap Leg 2: 100,028 USDT on Uniswap v3 0.01% pool (Tick imbalance)
        v
    100,072 USDC (Uniswap v3 output)
        |
        | (4) Settle Flash Loan: Return 100,000 USDC to Balancer Vault
        v
[Balancer V2 Vault] (Settled: $0.00 fee)
        |
        | (5) Net Surplus Remaining in Contract: +$72.00 USDC
        | (6) Deduct L2 Gas Cost: -$0.85 USD
        v
[Keeper Wallet]: +$71.15 USDC Clean Net Profit
```

### Pre-Allocation Requirements
- **Pool Scanning:** Bot monitors Curve 2pool and Uniswap v3 ticks via WebSocket feeds.
- **Slippage Calculation:** The spread between Curve and Uniswap must be greater than:
  $$\text{Spread} > \text{CurveFee (0.04%)} + \text{UniFee (0.01%)} + \text{BalancerFlashFee (0.00%)} + \text{GasCost}$$
- **Capital Sizing:** The allocator limits borrow size to the depth of the Uniswap tick to avoid walking into higher-fee ticks.

---

## 3. Route Archetype 2: Flash Liquidation & Bonus Seizure

When a borrower on a lending protocol (e.g. Aave v3, Morpho Blue, Compound v3) sees their collateral value drop below the protocol's Liquidation Threshold ($HF < 1.000$), the position becomes eligible for liquidation. 

Liquidators are rewarded with a **3% to 10% Liquidation Bonus** on the seized collateral. By using a flash loan, the liquidator does not need any capital to buy the debt.

### Execution Route Blueprint
```
[Balancer V2 / Aave Flash]
        |
        | (1) Flash Borrow: $50,000 USDC (The borrower's outstanding debt)
        v
[Your Flash Router Contract]
        |
        | (2) Call aavePool.liquidationCall(
        |         collateralAsset: WETH,
        |         debtAsset: USDC,
        |         user: 0xDistressedBorrower,
        |         debtToCover: $50,000 USDC,
        |         receiveAToken: false
        |     )
        v
[Aave v3 Pool] (Repays $50k debt, transfers $52,500 worth of WETH to Router [5% bonus])
        |
        | (3) Router receives: 19.81 WETH ($52,500 USD value)
        | (4) Router calls 1inch / CoW Swap / Uniswap:
        |     Swap 19.81 WETH -> $52,410 USDC (after 0.15% swap fee & slippage)
        v
[DEX Aggregator]
        |
        | (5) Settle Flash Loan: Transfer $50,000 USDC back to Balancer
        v
[Balancer V2 Vault] (Settled)
        |
        | (6) Gross Surplus: +$2,410 USDC
        | (7) Gas Cost (Arbitrum L2): -$1.20 USD
        v
[Keeper Wallet]: +$2,408.80 USDC Clean Net Profit
```

### Why Pre-Allocation is Essential Here
- The bot must pre-compute whether the DEX aggregator can absorb 19.81 WETH without slipping more than 4.8%.
- If swap slippage exceeds the 5% liquidation bonus, the entire trade will lose money. The pre-allocation engine verifies that $\text{LiquidationBonus} > \text{DEXSlippage} + \text{Gas}$.

---

## 4. Route Archetype 3: Zero-Capital Debt Rollover & Carry Refinancing (`OpenX Cash`)

Pioneered in the `openx-cash` architecture, this strategy solves the retail debt trap while delivering cash profits to micro-keepers with $0 upfront capital.

Borrowers on Aave v3 often pay high borrowing rates while holding stagnant collateral. By leveraging Balancer's 0-bps flash loans, an automated keeper can migrate the borrower to a higher-yielding venue with zero out-of-pocket capital.

### Execution Route Blueprint
```
[Balancer V2 Vault]
        |
        | (1) Flash Borrow: $82,000 USDC @ 0 bps fee
        v
[OpenXCashRouter.sol]
        |
        | (2) Permissionless Repay:
        |     aavePool.repay(USDC, $82,000, 2, borrowerAddress)
        |     --> Borrower Aave Debt becomes $0.00.
        v
[Aave v3 Pool]
        |
        | (3) Unlocked Collateral Withdrawal:
        |     aavePool.withdraw(sUSDai, 100,000, address(this))
        v
[Pendle Finance]
        |
        | (4) Collateral Upgrade: Swap 100,000 sUSDai -> 104,384 PT-sUSDai-15OCT2026
        |     --> Captures 4.2% upfront discount (Fixed APY: +13.33%)
        |     --> Upfront capital surplus: +$4,384 USD face value
        v
[Dolomite Margin Core (Market 60)]
        |
        | (5) Deposit 104,384 PT as high-grade collateral (85% LTV)
        | (6) Draw fresh safe debt: Borrow $66,500 USDC (Target HF = 1.2800)
        v
[OpenXCashRouter.sol]
        |
        | (7) Cash Accounting Before Repaying Flash Loan:
        |     Fresh Borrow ($66,500) + Upfront Discount Surplus ($15,900) = $82,400 USDC
        |
        | (8) Settle Balancer Flash Loan: Return $82,000 USDC
        v
[Balancer V2 Vault] (Settled: $0.00 fee)
        |
        | (9) Financial Distribution:
        |     - Borrower: Collateral preserved (+19.5% equity), HF improved from 1.04 -> 1.28
        |     - Keeper Wallet: Receives +$400.00 USDC in pure cash
        |     - Gas Cost: -$0.95 USD (Arbitrum Nitro)
```

---

## 5. Route Archetype 4: CDP Self-Deleveraging & Equity Preservation

Retail borrowers holding Collateralized Debt Positions (e.g. MakerDAO Sky, Liquity, Aave v3) often face liquidation during sudden market downturns. If they lack liquid stablecoins in their wallet to repay debt, traditional protocols liquidate them, wiping out 5% to 12% of their total collateral.

A flash loan enables **Self-Deleveraging** without the user needing outside cash:

### Execution Route Blueprint
1. **Flash Borrow:** Borrow 100% of the user's outstanding stablecoin debt from Balancer V2.
2. **Close Debt:** Repay the entire debt in the user's CDP.
3. **Withdraw 100% Collateral:** Free the borrower's entire collateral (e.g. 50 ETH).
4. **Fractional Market Sell:** Swap *only* the exact amount of collateral required to settle the flash loan (e.g. 32 ETH $\to$ Stablecoins via Uniswap/CoW Swap).
5. **Repay Flash Loan:** Return the borrowed stablecoins to Balancer V2.
6. **Return Surplus Equity:** Transfer the remaining 18 ETH directly to the user's personal wallet.

### Economic Comparison for the User:
- **Under Protocol Liquidation:** Penalty is 10% ($15,000 lost), liquidator takes surplus.
- **Under Flash Self-Deleveraging:** User pays only the DEX swap fee of 0.05% ($75) + $1.50 gas. **The user saves $14,923.50 in equity.**

---

## 6. Synthesis Matrix: Selecting the Right Route

```
+----------------------------------------------------------------------------------------------------+
|                                 ROUTE SELECTION DECISION MATRIX                                    |
+---------------------+-------------------+---------------------+------------------+-----------------+
| Strategy            | Typical Frequency | Capital Scale       | Net Margin       | Best Network    |
+---------------------+-------------------+---------------------+------------------+-----------------+
| Spatial Arbitrage   | Hundreds/day      | $10,000 - $100,000  | 0.05% - 0.20%    | Arbitrum, Base  |
| Liquidation Seizure | Dozens/day        | $20,000 - $500,000  | 2.00% - 5.00%    | Ethereum, Arbi  |
| Zero-Capital Carry  | Strategic/daily   | $50,000 - $250,000  | 0.50% + carry    | Arbitrum, Flare |
| CDP Deleveraging    | Event-driven      | $10,000 - $1,000,000| 4.00% - 10.00%   | All EVM chains  |
+---------------------+-------------------+---------------------+------------------+-----------------+
```
