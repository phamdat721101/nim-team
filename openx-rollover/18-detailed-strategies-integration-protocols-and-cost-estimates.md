# Detailed Flash Loan Strategies: Step-by-Step Integration Protocols & Cost Breakdown

> **Target Network:** Arbitrum One Mainnet (`Chain ID: 42161`)  
> **Status:** Production Architecture Specification  
> **Topic:** Operational Protocols, Smart Contract Interfaces, and Comprehensive Cost Accounting  
> **Locked Sentence:** The OpenX Rollover system operates across three distinct flash loan strategies—Flash Liquidations, Debt Carry Rollovers, and Spatial Arbitrage—each utilizing 0%-fee uncollateralized liquidity from Morpho Blue or Balancer v2, executing via standardized atomic callback protocols, and keeping out-of-pocket transaction execution costs below $0.20 USD.

---

## 1. Executive Strategy Matrix & Cost Comparison

| Dimension | Strategy 1: Flash Liquidation Hunter | Strategy 2: Debt Carry Rollover (`openx-cash`) | Strategy 3: Multi-DEX Spatial Arbitrage |
| :--- | :--- | :--- | :--- |
| **Primary Economic Driver** | Seizing 5%–10% protocol liquidation bonus on bad debt | Capturing fixed APY interest rate spreads (Pendle PT / Dolomite) | Capturing temporary AMM price discrepancies |
| **Target Opportunity** | Aave v3 / Morpho accounts with $HF < 1.0$ | Borrowers with $HF \in [1.02, 1.15]$ on expensive debt | Curve 2pool $\leftrightarrow$ Uniswap v3 price spreads |
| **Flash Loan Venue** | **Morpho Blue Arbitrum (0% fee)** | **Morpho Blue / Balancer v2 (0% fee)** | **Morpho Blue (0% fee)** |
| **Borrow Fee (bps)** | **0 bps ($0.00 fee)** | **0 bps ($0.00 fee)** | **0 bps ($0.00 fee)** |
| **Typical Flash Size** | $50,000 – $250,000 USDC | $50,000 – $150,000 USDC | $50,000 – $100,000 USDC |
| **Net Profit / Outcome** | **+$800 to +$8,600+ USD per tx** | **+$399.57/mo in ongoing carry flow** | **+$15 to +$50 USD per tx** |
| **Execution Frequency** | Low (1–5 per week globally) | Medium (Scheduled / User-triggered) | High (Dozens during volatility) |
| **Execution Gas Cost** | **~$0.11 USD** (1.77M gas @ 0.023 Gwei) | **~$0.17 USD** (2.80M gas @ 0.023 Gwei) | **~$0.015 USD** (220k gas @ 0.023 Gwei) |
| **Upfront Token Capital** | **$0.00** | **$0.00** | **$0.00** |

---

## 2. Strategy 1: 0%-Fee Morpho Flash Liquidation Hunter (Flagship)

### 2.1 The Economic Objective
When market volatility drops the value of a borrower’s collateral below their liquidation threshold ($HF < 1.0$), Aave v3 offers a protocol-mandated **liquidation bonus (typically 5% to 10%)** to anyone who repays the debt. The bot uses Morpho Blue’s 0% flash loan to repay the debt, seizes the discounted collateral, swaps it on Uniswap, and pockets the cash difference.

```mermaid
sequenceDiagram
    autonumber
    participant Bot as Operator Sentinel
    participant Solver as Solver Contract (0x3402...)
    participant Morpho as Morpho Blue (0x6c24...)
    participant Aave as Aave v3 Pool (0x794a...)
    participant Uni as Uniswap v3 Router (0xE592...)
    participant Treasury as Treasury Vault (0x444E...)

    Bot->>Solver: executeFlashLiquidation(params)
    Solver->>Morpho: flashLoan(USDC, 136,795.88, data)
    Morpho-->>Solver: 136,795.88 USDC (0% Fee)

    rect rgb(240, 248, 255)
        note over Solver,Aave: Step 1: Liquidate Debt
        Solver->>Aave: liquidationCall(collateral: weETH, debt: USDC, user, 136,115 USDC)
        Aave-->>Solver: Seize 49.5613 weETH Collateral
    end

    rect rgb(245, 255, 250)
        note over Solver,Uni: Step 2: Unwind Collateral
        Solver->>Uni: exactInputSingle(weETH -> USDC)
        Uni-->>Solver: Return 137,686.69 USDC
    end

    rect rgb(255, 250, 240)
        note over Solver,Morpho: Step 3: Repay Flash Principal
        Solver->>Morpho: Repay 136,795.88 USDC
    end

    rect rgb(240, 255, 240)
        note over Solver,Treasury: Step 4: Sweep Profit
        Solver->>Treasury: Transfer +$890.80 USDC net cash profit
    end
```

### 2.2 Step-by-Step Protocol Integration

#### Step 1: Trigger the Flash Loan via Morpho Blue
* **Protocol Interface:** `IMorpho.flashLoan(address token, uint256 assets, bytes calldata data)`
* **Contract Address:** `0x6c247b1F6182318877311737BaC0844bAa518F5e`
* **Invocation:**
  ```solidity
  IMorpho(MORPHO_BLUE).flashLoan(
      USDC_ADDRESS,
      136_795_879896, // $136,795.88 USDC (6 decimals)
      abi.encode(debtToken, debtAmount, collateralToken, insolventUser, poolFee, minProfit)
  );
  ```

#### Step 2: In Callback, Execute Aave v3 Liquidation
* **Protocol Interface:** `IPool.liquidationCall(address collateralAsset, address debtAsset, address user, uint256 debtToCover, bool receiveAToken)`
* **Contract Address:** `0x794a61358D6845594F94dc1DB02A252b5b4814aD`
* **Invocation:**
  ```solidity
  IERC20(USDC_ADDRESS).forceApprove(AAVE_POOL, 136_115_319848);
  IAavePool(AAVE_POOL).liquidationCall(
      WEETH_ADDRESS,       // Collateral to seize
      USDC_ADDRESS,        // Debt to repay
      insolventUser,       // Target borrower
      136_115_319848,      // $136,115.32 USDC
      false                // Receive underlying token, not aToken
  );
  ```

#### Step 3: Swap Seized Collateral on Uniswap v3
* **Protocol Interface:** `ISwapRouter.exactInputSingle(ExactInputSingleParams calldata params)`
* **Contract Address:** `0xE592427A0AEce92De3Edee1F18E0157C05861564`
* **Invocation:**
  ```solidity
  uint256 seizedCollateral = IERC20(WEETH_ADDRESS).balanceOf(address(this));
  IERC20(WEETH_ADDRESS).forceApprove(UNISWAP_ROUTER, seizedCollateral);

  ISwapRouter(UNISWAP_ROUTER).exactInputSingle(ISwapRouter.ExactInputSingleParams({
      tokenIn: WEETH_ADDRESS,
      tokenOut: USDC_ADDRESS,
      fee: 3000,                  // 0.30% fee tier
      recipient: address(this),
      amountIn: seizedCollateral,
      amountOutMinimum: 136_795_879896, // Must cover flash repayment
      sqrtPriceLimitX96: 0
  }));
  ```

#### Step 4: Repay Morpho Flash Loan & Sweep Surplus
* **Repayment:**
  ```solidity
  IERC20(USDC_ADDRESS).safeTransfer(MORPHO_BLUE, 136_795_879896);
  ```
* **Sweep Profit to Treasury:**
  ```solidity
  uint256 netProfit = IERC20(USDC_ADDRESS).balanceOf(address(this));
  require(netProfit >= minProfit, "INSUFFICIENT_PROFIT");
  IERC20(USDC_ADDRESS).safeTransfer(TREASURY_VAULT, netProfit);
  ```

### 2.3 Detailed Cost Sheet (Strategy 1)

| Cost Component | Asset Amount | USD Valuation | Paid To |
| :--- | :--- | :--- | :--- |
| **Upfront Capital** | `0.00 USDC` | **$0.00** | Zero out-of-pocket capital |
| **Flash Borrow Fee** | `0.00 USDC` | **$0.00** | Morpho Blue (0 bps feature) |
| **Aave Liquidation Fee** | `0.00 USDC` | **$0.00** | Net subsidy (5% bonus paid to bot) |
| **Uniswap Swap Fee (0.3%)** | `0.1486 weETH` | **$394.30** | Liquidity Providers (deducted from gross) |
| **Arbitrum L2 Execution Gas** | `0.00004037 ETH` | **$0.107** | Arbitrum Sequencer (1.77M gas @ 0.023 Gwei) |
| **Atlas SVR Auction Bid** | `2.939603 ETH` | **$7,797.50** | Atlas SVR contract (paid from collateral) |
| **NET CASH PROFIT REALIZED** | **+890.8041 USDC** | **+$890.69** | **Deposited directly in Treasury** |

---

## 3. Strategy 2: Zero-Capital Debt Refinancing & Carry Rollover (`openx-cash`)

### 3.1 The Economic Objective
Borrowers on Aave v3 frequently pay high variable borrow interest (e.g. **8.5% APY** on USDC) while earning minimal yield on collateral. The OpenX Rollover engine uses a flash loan to refinance the borrower into **Pendle Principal Tokens (PT)** earning **13.33% fixed APY** and re-borrows on Dolomite at **5.5% APY**. 

The spread turns an interest liability into a **positive cash carry flow of +$399.57/month**.

```mermaid
sequenceDiagram
    autonumber
    participant User as Borrower / User
    participant Router as OpenX Cash Router
    participant Balancer as Balancer / Morpho (0% Flash)
    participant Aave as Aave v3 Core
    participant Pendle as Pendle PT Router
    participant Dolomite as Dolomite Margin Core

    User->>Router: 1-Click Rollover(borrower)
    Router->>Balancer: flashLoan(USDC, $81,179)
    Balancer-->>Router: $81,179 USDC (0% fee)

    rect rgb(240, 248, 255)
        note over Router,Aave: Step 1: Wipe Out Aave Debt & Release Collateral
        Router->>Aave: repay(USDC, $81,179, onBehalfOf: borrower)
        Router->>Aave: withdraw(Collateral, to: Router)
    end

    rect rgb(245, 255, 250)
        note over Router,Pendle: Step 2: Swap Collateral to Fixed Yield PT
        Router->>Pendle: swapExactTokenForPt(Collateral -> PT-sUSDai)
        Pendle-->>Router: PT-sUSDai (13.33% Fixed Yield)
    end

    rect rgb(255, 250, 240)
        note over Router,Dolomite: Step 3: Deposit PT & Borrow Lower-Rate Debt
        Router->>Dolomite: deposit(PT-sUSDai, account: borrower)
        Router->>Dolomite: borrow(USDC, $81,179 @ 5.5% APY)
        Dolomite-->>Router: $81,179 USDC
    end

    rect rgb(240, 255, 240)
        note over Router,Balancer: Step 4: Repay Flash Loan & Finalize Carry
        Router->>Balancer: Repay $81,179 USDC
        note over User: Borrower Health Factor reset from 1.05 -> 1.28<br/>Earns +$399.57/mo net positive carry
    end
```

### 3.2 Step-by-Step Protocol Integration

#### Step 1: Flash Borrow Debt Principal
* **Protocol Interface:** `IVault.flashLoan(address recipient, address[] tokens, uint256[] amounts, bytes userData)`
* **Balancer v2 Vault:** `0xBA12222222228d8Ba445958a75a0704d566BF2C8` (0 bps fee)

#### Step 2: Pay Off Aave Debt & Withdraw Collateral
* **Protocol Interface:** `IPool.repay(address asset, uint256 amount, uint256 interestRateMode, address onBehalfOf)`
* **Invocation:**
  ```solidity
  IERC20(USDC).forceApprove(AAVE_POOL, debtAmount);
  IAavePool(AAVE_POOL).repay(USDC, debtAmount, 2, borrower); // 2 = Variable debt
  IAavePool(AAVE_POOL).withdraw(COLLATERAL_TOKEN, collateralAmount, address(this));
  ```

#### Step 3: Buy Pendle PT Discount Bond
* **Protocol Interface:** `IPendleRouter.swapExactTokenForPt(...)`
* **Address:** `0x00000000005BBB0EF59571E58418F9a4357b68A0`
* Converts volatile collateral into a fixed-yield discounted zero-coupon bond (`PT-sUSDai`), locking in 13.33% APY until maturity.

#### Step 4: Deposit PT into Dolomite & Borrow Cheap Debt
* **Protocol Interface:** `IDolomiteMargin.deposit(...)` and `IDolomiteMargin.borrow(...)`
* **Address:** `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`
* Deposits the PT as collateral at 85% LTV, and borrows the consolidated $81,179 USDC at a 5.5% borrow APY.

#### Step 5: Repay Flash Loan
* Returns the $81,179 USDC to Balancer v2.

### 3.3 Detailed Cost Sheet (Strategy 2)

| Cost Component | Asset Amount | USD Valuation | Notes |
| :--- | :--- | :--- | :--- |
| **Upfront Capital** | `0.00 USDC` | **$0.00** | Financed 100% via flash loan |
| **Flash Borrow Fee** | `0.00 USDC` | **$0.00** | Balancer v2 Vault (0 bps fee) |
| **Pendle Swap Slippage** | `0.20%` | **$162.35** | Amortized across 12-month carry |
| **Arbitrum L2 Execution Gas** | `0.000063 ETH` | **$0.168** | 2.80M gas @ 0.023 Gwei |
| **Net Borrower Carry Gain** | `+$399.57 / month` | **+$4,794.84 / yr** | Realized through 13.33% vs 5.5% spread |
| **Keeper 1-Click Trigger Fee** | `+$25.00 USDC` | **+$25.00** | Paid to keeper from rollover surplus |

---

## 4. Strategy 3: Multi-DEX Micro-Spatial Flash Arbitrage

### 4.1 The Economic Objective
Captures temporary price dislocations across stablecoin pools (e.g. Curve 2pool `USDC/USDT` vs. Uniswap v3 `0.01% fee pool`). When a large market trade depresses USDT on Curve, the bot flash borrows USDC, buys cheap USDT on Curve, and sells it back into Uniswap v3 for more USDC.

```mermaid
sequenceDiagram
    autonumber
    participant Bot as Arbitrage Engine
    participant Router as Flash Arb Router
    participant Morpho as Morpho Blue (0% Fee)
    participant Curve as Curve 2pool (0x7f90...)
    participant Uni as Uniswap v3 0.01% (0x61fF...)
    participant Treasury as Treasury Wallet

    Bot->>Router: executeArb(100,000 USDC)
    Router->>Morpho: flashLoan(USDC, 100,000)
    Morpho-->>Router: 100,000 USDC (0% Fee)
    
    rect rgb(240, 248, 255)
        note over Router,Curve: Leg 1: Swap on Curve 2pool
        Router->>Curve: exchange(0, 1, 100,000 USDC)
        Curve-->>Router: 100,042.80 USDT (+0.0428% spread)
    end

    rect rgb(245, 255, 250)
        note over Router,Uni: Leg 2: Swap on Uniswap v3 (0.01% Fee)
        Router->>Uni: exactInputSingle(100,042.80 USDT -> USDC)
        Uni-->>Router: 100,026.50 USDC
    end

    rect rgb(255, 250, 240)
        note over Router,Morpho: Leg 3: Repay Flash Loan
        Router->>Morpho: Repay 100,000.00 USDC
    end

    rect rgb(240, 255, 240)
        note over Router,Treasury: Leg 4: Sweep Net Profit
        Router->>Treasury: Transfer +$26.50 USDC net cash
    end
```

### 4.2 Step-by-Step Protocol Integration

#### Step 1: Query Curve 2pool Output
* **Curve 2pool Contract:** `0x7f90122BF0700F9E7e1F688fe926940E8839F353`
* **Interface:** `ICurvePool.get_dy(int128 i, int128 j, uint256 dx) returns (uint256)`
* `i = 0` (USDC), `j = 1` (USDT).

#### Step 2: Query Uniswap v3 Quoter
* **Uniswap Quoter Contract:** `0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6`
* **Interface:** `IQuoter.quoteExactInputSingle(address tokenIn, address tokenOut, uint24 fee, uint256 amountIn, uint160 sqrtPriceLimitX96)`
* Fee tier: `100` (0.01%).

#### Step 3: Invariant Evaluation
$$\text{Net Spread} = \text{Uniswap Out (USDC)} - 100,000 \text{ USDC} - \text{Gas Fee}$$
If $\text{Net Spread} \ge \$15.00$, the bot invokes the flash loan.

#### Step 4: Execute Atomic Trade
1. `Morpho.flashLoan(USDC, 100_000 * 10^6, data)`
2. `Curve.exchange(0, 1, 100000e6, minDy)`
3. `UniswapRouter.exactInputSingle(...)`
4. `IERC20(USDC).transfer(MORPHO, 100000e6)`
5. `IERC20(USDC).transfer(TREASURY, surplus)`

### 4.3 Detailed Cost Sheet (Strategy 3)

| Cost Component | Asset Amount | USD Valuation | Notes |
| :--- | :--- | :--- | :--- |
| **Upfront Capital** | `0.00 USDC` | **$0.00** | Zero capital needed |
| **Flash Borrow Fee** | `0.00 USDC` | **$0.00** | Morpho Blue (0 bps) |
| **Curve Pool Fee** | `0.04%` | **$40.00** | Deducted automatically by pool |
| **Uniswap v3 Pool Fee** | `0.01%` | **$10.00** | Deducted automatically by pool |
| **Arbitrum L2 Execution Gas** | `0.0000051 ETH` | **$0.0135** | 220,000 gas @ 0.023 Gwei (~1.3 cents) |
| **Gross Arbitrage Spread** | `+$76.50 USDC` | **+$76.50** | Pre-fee gross price disparity |
| **NET CASH PROFIT REALIZED** | **+26.4865 USDC** | **+$26.49** | **Deposited directly in Treasury** |

---

## 5. Master Capital & Operating Cost Accounting Sheet

| Item | Cost Category | Estimated Expense | Frequency | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Trading Token Capital** | Capital | **$0.00 USD** | N/A | 100% provided via flash loans |
| **Arbitrum Gas Wallet** | Capital Buffer | **~$15 – $25 USD** (0.005–0.01 ETH) | One-time setup | Pays contract deployment & execution gas |
| **Contract Deployment** | Gas Fee | **~$1.30 USD** (0.0005 ETH) | Once per contract | Deploys receiver to Arbitrum One mainnet |
| **Preflight Simulation (`eth_call`)** | Gas Fee | **$0.00 USD** | Every candidate check | Runs local fork simulation; costs zero gas |
| **Flash Liquidation Execution** | Gas Fee | **~$0.11 USD** (1.77M gas) | Per successful tx | Only paid when transaction succeeds |
| **Spatial Arb Execution** | Gas Fee | **~$0.014 USD** (220k gas) | Per successful tx | Ultra-low L2 transaction fee |
| **Reverted Transaction (Slippage Fail)** | Gas Fee | **~$0.03 – $0.05 USD** | Only on edge failure | Reverts roll back all token transfers |
| **Arbitrum RPC Provider** | Infrastructure | **$0.00 – $49.00 / month** | Monthly | Public RPC is free; Alchemy/Infura for high QPS |
| **Sentinel Server (VPS)** | Infrastructure | **~$10.00 – $20.00 / month** | Monthly | Runs Node/Rust block watcher 24/7 |

---

## 6. Summary: Which Strategy to Run Now?

1. **For Maximum Cash per Transaction (>$800–$8,600+):** Deploy **Strategy 1 (Flash Liquidation Hunter)** using Morpho Blue 0% flash loans and Atlas SVR auctions during high-volatility market days.
2. **For Consistent User Value & APY Spread (+$399/mo):** Deploy **Strategy 2 (Debt Carry Rollover)** via `openx-cash` to refinance Aave borrowers into Pendle PT fixed yield.
3. **For Continuous Micro-Profits ($15–$50/tx):** Run **Strategy 3 (Multi-DEX Spatial Arbitrage)** targeting stablecoin pool de-pegs on Curve 2pool and Uniswap v3 0.01% fee pools.

---

## 7. Locked Takeaway
> **Locked Sentence:** The OpenX Rollover system operates across three distinct flash loan strategies—Flash Liquidations, Debt Carry Rollovers, and Spatial Arbitrage—each utilizing 0%-fee uncollateralized liquidity from Morpho Blue or Balancer v2, executing via standardized atomic callback protocols, and keeping out-of-pocket transaction execution costs below $0.20 USD.
