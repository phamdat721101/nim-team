# 04 — Step-by-Step Mechanics: How to Allocate Borrow Funding to Generate Profit

> **Topic:** Flash Loan Capital Allocation Engine | **Focus:** Algorithmic Sizing, Multi-Venue Splitting, and Calldata Execution  
> **Status:** Production Mathematical & Engineering Specification  

---

## 1. What Does "Allocating Borrow Funding" Actually Mean?

In flash loans, **"allocating borrow funding"** refers to the exact mathematical and operational process of dividing and routing the uncollateralized capital ($X$) across target contracts, liquidity pools, or lending protocols so that the aggregate return returned to your receiver contract exceeds the repayment obligation ($X + \text{fee}$):

$$\text{Total Output} = \sum_{k=1}^N f_k(x_k) > X + \text{FlashFee}(X) + \text{GasCost}$$

where:
- $X$ is the total flash borrowed capital: $X = \sum_{k=1}^N x_k$.
- $x_k$ is the specific slice of funding allocated to Venue / Pool $k$.
- $f_k(x_k)$ is the non-linear execution output function of Venue $k$ (accounting for pool fees and price impact).

If you allocate capital naively (e.g., throwing all $100,000$ into a single pool or guessing split percentages), **price slippage will destroy the spread**, and the transaction will either revert or fail to cover the flash loan fee.

---

## 2. The 5-Step Mathematical Allocation Algorithm

Before a single wei is borrowed, the off-chain solver runs the following five-step optimization pipeline to determine the exact allocations:

```
+----------------------------------------------------------------------------------------------------+
|                                THE 5-STEP ALLOCATION PIPELINE                                      |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [Step 1: Spread Detection] --------> Identify gross price discrepancy (e.g. P_buy < P_sell)       |
|                                                                                                    |
|  [Step 2: Liquidity Profiling] -----> Query pool reserves, tick depths & AMM invariant curves      |
|                                                                                                    |
|  [Step 3: Marginal Return Balancing]-> Solve Lagrange Multiplier: d(Output_1)/dx_1 = d(Output_2)/dx_2|
|                                                                                                    |
|  [Step 4: Optimal Sizing (x*)] -----> Stop allocating when Marginal Return <= 1 + FlashFee        |
|                                                                                                    |
|  [Step 5: Calldata Dispatch] -------> Encode [x_1, x_2, ..., x_n] and routes into bytes payload    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

### Step 1: Identify the Gross Discrepancy Vector
First, quantify the initial pricing inefficiency before any capital is deployed.
For example, in a stablecoin or token pair (e.g. USDC $\to$ USDT):
- **Venue 1 (Buy Venue):** Price $P_1 = 0.9985\text{ USDC per USDT}$ (USDT is cheap).
- **Venue 2 (Sell Venue):** Price $P_2 = 1.0018\text{ USDC per USDT}$ (USDT is expensive).
- **Gross Theoretical Spread:**
  $$\Delta P = P_2 - P_1 = 1.0018 - 0.9985 = +0.0033 \quad (+33\text{ bps})$$

If the gross spread is less than the protocol fee drag (e.g., Aave flash fee of 5 bps + pool swap fees of 10 bps), **stop immediately**. No allocation is profitable.

---

### Step 2: Extract Liquidity Depth & Slippage Curves
Every liquidity pool has a mathematical curve that causes prices to slip as trade size increases:

1. **Constant Product AMM (Uniswap v2, Camelot v2):**
   $$f(x) = \frac{\gamma y x}{x_0 + \gamma x}$$
   Marginal output drops continuously as $x$ increases:
   $$f'(x) = \frac{\gamma y x_0}{(x_0 + \gamma x)^2}$$

2. **Concentrated Liquidity (Uniswap v3, Uniswap v4):**
   Liquidity $L$ is bounded within discrete price ticks $[\sqrt{P_{\text{lower}}}, \sqrt{P_{\text{upper}}}]$. The pool offers deep liquidity with low slippage until the tick is exhausted, after which price impact jumps discontinuously into the next tick.

3. **Stableswap (Curve, Balancer Stable):**
   Very flat slippage near 1:1, but exponentially steep slippage once pool balances become skewed ($D$-invariant).

The allocation engine reads the on-chain state to model $f_1(x), f_2(x), \dots, f_N(x)$ for all candidate pools.

---

### Step 3: Equalize Marginal Returns (The Water-Filling Algorithm)
How should a $\$100,000$ flash loan be divided between Venue A (deep pool) and Venue B (shallow pool)?

In convex optimization, the total output is maximized when the **marginal output of the last dollar allocated to Venue 1 equals the marginal output of the last dollar allocated to Venue 2**:

$$\frac{d f_1(x_1)}{dx_1} = \frac{d f_2(x_2)}{dx_2} = \dots = \frac{d f_N(x_N)}{dx_N} = \lambda$$

$$\text{subject to: } \sum_{k=1}^N x_k = X$$

**The Intuition:**
- If you allocate $1 to Pool 1 and it returns $\$1.0020$, while Pool 2 returns $\$1.0005$, you should keep routing capital to Pool 1.
- However, as you pour more capital into Pool 1, slippage lowers its marginal return.
- The instant Pool 1's marginal return drops to $\$1.0005$, any additional dollar must be split between Pool 1 and Pool 2 so that their marginal rates decline in lockstep.
- This is the exact algorithm executed off-chain by 1inch Pathfinder and high-frequency MEV searchers.

---

### Step 4: Sizing Termination — Determining Global Optimal Borrow $x^*$
How do you know when to stop borrowing? 

You increase total flash borrow $X = \sum x_k$ until the marginal return across all pools drops down to the **Marginal Cost of Capital**:

$$\lambda(X^*) = 1 + \text{FlashFeeRate} + \frac{d(\text{GasCost})}{dX}$$

- On **Balancer V2** ($\text{FlashFee} = 0\text{ bps}$): You can allocate capital deeper down the curve until marginal output hits $1.0000 + \text{marginal gas}$.
- On **Aave v3** ($\text{FlashFee} = 5\text{ bps}$): You must stop borrowing the moment marginal output drops to $1.0005$. Borrowing any further dollar costs 5 bps to borrow but returns less than 5 bps, turning net profit negative!

This gives the exact optimal borrow amount:
$$X^* = \sum_{k=1}^N x_k^*$$

---

### Step 5: Encode Calldata Payload
The calculated allocation vector $[x_1^*, x_2^*, \dots, x_N^*]$ and target paths are ABI-encoded into the flash loan calldata:
```solidity
bytes memory userData = abi.encode(
    pools,          // [0xCurvePool, 0xUniV3Pool, 0xCamelotPool]
    allocations,    // [25000 * 1e6, 60000 * 1e6, 15000 * 1e6]
    minOutputs,     // Expected minimum output per leg to prevent sandwiching
    profitRecipient // Address to receive net cash surplus
);
```

---

## 3. Four Concrete Allocation Blueprints

Depending on your strategy, the borrowed funding is allocated into one of four distinct functional architectures:

```
+----------------------------------------------------------------------------------------------------+
|                               FOUR FUNCTIONAL ALLOCATION MODELS                                    |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [MODEL A: MULTI-POOL SPLIT ARBITRAGE]                                                             |
|   Flash Borrow $100k USDC                                                                          |
|     ├── Allocate $60k (60%) ──> Uniswap v3 0.01% pool (Deep concentrated liquidity)               |
|     ├── Allocate $25k (25%) ──> Curve 2pool (Stableswap low-slippage anchor)                       |
|     └── Allocate $15k (15%) ──> Camelot v3 Algebra pool (Absorb local tick surplus)                |
|     --> Aggregate outputs: 100,380 USDT -> Swap on Destination DEX -> 100,520 USDC                |
|                                                                                                    |
|  [MODEL B: FLASH LIQUIDATION ALLOCATION]                                                           |
|   Flash Borrow $82,000 USDC                                                                        |
|     ├── Allocate $82k (100%) ──> aavePool.liquidationCall(user, debtToCover = $82k)                |
|     │     └── Seizes $86,100 worth of Collateral Asset (5% liquidation penalty bonus)              |
|     └── Allocate Collateral: 70% to CoW Swap + 30% to 1inch -> Converts to $85,920 USDC            |
|     --> Settle $82k flash loan -> Sweep +$3,920 USDC net profit                                    |
|                                                                                                    |
|  [MODEL C: ZERO-CAPITAL DEBT ROLLOVER (OPENX CASH)]                                                |
|   Flash Borrow $82,000 USDC @ 0 bps (Balancer V2)                                                  |
|     ├── Allocate $82k ──> aavePool.repay(..., onBehalfOf: borrower) [Debt cleared to $0]          |
|     ├── Allocate Unlocked Collateral ──> Mint Pendle PT-sUSDai [Captures 4.2% upfront discount]    |
|     ├── Allocate PT Bonds ──> Deposit into Dolomite Margin (Market 60 @ 85% LTV)                   |
|     └── Allocate Dolomite Borrow ──> Draw $66,350 USDC fresh debt (Safe HF = 1.28)                 |
|     --> Combined Cash: $66,350 + $16,050 (discount surplus) = $82,400 USDC                         |
|     --> Settle $82k Balancer loan -> Sweep +$400 USDC keeper profit                                |
|                                                                                                    |
|  [MODEL D: TRIANGULAR MULTI-ASSET CYCLE]                                                           |
|   Flash Borrow 50 WETH                                                                             |
|     ├── Leg 1 Allocation: Swap 50 WETH ──> 132,500 USDC on Uniswap v3                             |
|     ├── Leg 2 Allocation: Swap 132,500 USDC ──> 132,620 ARB on Camelot                            |
|     └── Leg 3 Allocation: Swap 132,620 ARB ──> 50.18 WETH on Balancer Weighted Pool                |
|     --> Settle 50 WETH flash loan -> Sweep +0.18 WETH (~$475 USD) profit                           |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 4. End-to-End Code Walkthrough

### Part A: Off-Chain Solver (TypeScript / Node.js)
This code demonstrates the off-chain allocation calculation before dispatching the flash loan:

```typescript
import { createPublicClient, http, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

interface PoolQuote {
  venue: string;
  address: string;
  expectedOut: bigint;
  marginalRate: number;
}

// Function to calculate the optimal split of borrow funding across 2 venues
export function allocateBorrowFunding(
  totalBorrowAmount: bigint,
  poolA_Reserve: bigint,
  poolB_Reserve: bigint
): { allocA: bigint; allocB: bigint } {
  // Equalizing marginal returns for constant product: dy/dx = (gamma * y * x0) / (x0 + gamma * x)^2
  // For balanced allocation across depths:
  const ratioA = Number(poolA_Reserve) / (Number(poolA_Reserve) + Number(poolB_Reserve));
  
  const allocA = BigInt(Math.floor(Number(totalBorrowAmount) * ratioA));
  const allocB = totalBorrowAmount - allocA;

  return { allocA, allocB };
}
```

---

### Part B: On-Chain Allocation Receiver (Solidity)
This contract receives the flash loan and deploys the funding strictly according to the pre-calculated allocation array:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface IFlashProvider {
    function flashLoan(address recipient, address token, uint256 amount, bytes calldata data) external;
}

interface IDexRouter {
    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        address to
    ) external returns (uint256 amountOut);
}

contract MultiRouteFlashAllocator {
    using SafeERC20 for IERC20;

    address public immutable owner;

    struct AllocationSegment {
        address router;       // Venue to deploy capital
        uint256 amountToFund; // Exact slice of borrowed funds allocated here
        uint256 minOutput;    // Minimum acceptable return from this venue
        address[] path;       // Swap path
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice The callback executed after receiving the flash loan
    function onFlashLoan(
        address initiator,
        address token,
        uint256 amount,
        uint256 fee,
        bytes calldata data
    ) external returns (bytes32) {
        require(initiator == address(this), "INVALID_INITIATOR");

        // 1. Decode the pre-allocated funding slices
        (
            AllocationSegment[] memory segments,
            uint256 minNetProfit,
            address profitReceiver
        ) = abi.decode(data, (AllocationSegment[], uint256, address));

        // 2. Deploy funding according to the pre-calculated allocation
        for (uint256 i = 0; i < segments.length; i++) {
            AllocationSegment memory seg = segments[i];

            // Grant approval for the exact allocated slice
            IERC20(token).forceApprove(seg.router, seg.amountToFund);

            // Execute the trade on the allocated venue
            IDexRouter(seg.router).swapExactTokensForTokens(
                seg.amountToFund,
                seg.minOutput,
                seg.path,
                address(this)
            );
        }

        // 3. Settle Flash Loan Repayment (Principal + Fee)
        uint256 totalOwed = amount + fee;
        IERC20(token).safeTransfer(msg.sender, totalOwed);

        // 4. Assert Profit Invariant
        uint256 remainingProfit = IERC20(token).balanceOf(address(this));
        require(remainingProfit >= minNetProfit, "INSUFFICIENT_PROFIT");

        // 5. Sweep Cash Profit
        if (remainingProfit > 0) {
            IERC20(token).safeTransfer(profitReceiver, remainingProfit);
        }

        return keccak256("ERC3156FlashBorrower.onFlashLoan");
    }
}
```

---

## 5. Critical Pitfalls in Borrow Allocation

| Pitfall | Consequence | Engineering Remediation |
|---|---|---|
| **Over-Allocating into a Single Pool** | Exponential slippage drives output below flash loan repayment, causing an immediate revert and wasted gas. | Implement marginal return balancing ($\frac{df_1}{dx_1} = \frac{df_2}{dx_2}$) to cap single-pool allocation. |
| **Ignoring Flash Loan Fee Floor** | Allocating capital to capture a 3 bps spread while borrowing on Aave (which charges 5 bps) guarantees an immediate 2 bps loss. | Always use 0-bps flash loan venues (**Balancer V2** or **Morpho Blue**) for tight-spread strategies. |
| **Sequential Pool Coupling** | If Pool 1 and Pool 2 share the same underlying token reserves, executing on Pool 1 changes Pool 2's price before Leg 2 executes. | Model cross-pool correlation in the off-chain solver graph before setting allocation splits. |
| **Front-Running & Sandwich Vulnerability** | Mempool bots see your uncollateralized swap allocation, front-run the trade, and widen slippage. | Submit the transaction bundle via private builder endpoints (**Flashbots Protect**, **Arbitrum Nitro direct sequencer**). |
