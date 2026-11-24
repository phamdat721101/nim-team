# 02 — Technical Specification: 1-Click Allocation (1inch + Morpho Blue) on Arbitrum Sepolia

**Session:** [`2026-09-12-1click-allocation-morpho-1inch-graph-creditcoin`](./README.md)  
**Topic:** [`research/openx`](../README.md)  
**Chain:** Arbitrum Sepolia Testnet (`chainId: 421614`, `0x66EEE`)  
**Core Protocols:** 1inch Aggregation Router V6, Morpho Blue, MetaMorpho  

---

## 1. Problem Statement: The Multi-Step Friction of DeFi Lending

Allocating capital into a specific DeFi lending market normally requires $4$ sequential, error-prone on-chain transactions:
1. `TokenA.approve(DEX_Router, amount)`
2. `DEX_Router.swap(TokenA -> CollateralAsset)`
3. `CollateralAsset.approve(LendingPool, swappedAmount)`
4. `LendingPool.supplyCollateral(CollateralAsset, onBehalf)`

For autonomous AI agent workflows and user-centric portal experiences, this introduces severe friction:
- Multiple wallet signing popups.
- Execution risk from market price drift between the swap and deposit steps.
- Capital left sitting idle in intermediate tokens if any step in the sequence fails.
- Need for native gas tokens on the target network for each step.

---

## 2. Architectural Approaches for 1-Click Allocation

We evaluate and specify two complementary 1-Click execution paths for Arbitrum Sepolia:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 1-CLICK ALLOCATION STRATEGIES                               │
├──────────────────────────────────────────────┬──────────────────────────────────────────────┤
│  APPROACH A: ATOMIC SMART CONTRACT ZAP       │  APPROACH B: ERC-4337 SMART ACCOUNT BATCH    │
├──────────────────────────────────────────────┼──────────────────────────────────────────────┤
│ • Works with any EOA (MetaMask, Privy EOA)   │ • Works with Smart Accounts (Kernel, Safe)   │
│ • Single on-chain atomic contract call       │ • Bundled UserOperation via Paymaster        │
│ • All-or-nothing execution guarantees        │ • Native gasless (sponsored execution)       │
│ • Custom Zap contract deployed on Arbitrum   │ • Native standard multicall protocol         │
└──────────────────────────────────────────────┴──────────────────────────────────────────────┘
```

---

## 3. Approach A: Atomic Allocation Zap Contract (`OpenXAllocationZap.sol`)

### Architecture & Trust Boundaries
The Zap contract acts as an atomic execution router. The user approves the input asset to the Zap contract once (or via EIP-2612 Permit) and calls `allocateToMorpho(...)`.
- **Crucial Rule:** The Zap contract **never retains custody of funds**. It immediately supplies collateral into Morpho Blue specifying `onBehalf = msg.sender`.
- **Outcome:** The user's wallet address directly owns the Morpho Blue collateral shares and borrowing capacity.

```
[User Browser / Privy Wallet]
             │
             │ 1. allocateToMorpho(ZapParams)
             ▼
   [OpenXAllocationZap]
             │
             │ 2. transferFrom(User, Zap, inputAmount)
             ▼
    [Input Token (USDC)]
             │
             │ 3. approve(1inchRouter, inputAmount)
             ▼
  [1inch Aggregation Router V6]
             │
             │ 4. swap(InputToken -> wstETH)
             ▼
   [Collateral Token (wstETH)]
             │
             │ 5. approve(MorphoBlue, swappedAmount)
             ▼
        [Morpho Blue]
             │
             │ 6. supplyCollateral(marketParams, swappedAmount, onBehalf: User, "0x")
             ▼
[User Position Created on Morpho Blue]
```

### Complete Solidity Implementation: `OpenXAllocationZap.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/// @notice Standard ERC-20 interface
interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
}

/// @notice Morpho Blue Market Parameters struct
struct MarketParams {
    address loanToken;
    address collateralToken;
    address oracle;
    address irm;
    uint256 lltv;
}

/// @notice Morpho Blue Core Interface
interface IMorpho {
    function supplyCollateral(
        MarketParams memory marketParams,
        uint256 assets,
        address onBehalf,
        bytes calldata data
    ) external;

    function supply(
        MarketParams memory marketParams,
        uint256 assets,
        uint256 shares,
        address onBehalf,
        bytes calldata data
    ) external returns (uint256, uint256);

    function position(bytes32 id, address user) external view returns (
        uint256 supplyShares,
        uint128 borrowShares,
        uint128 collateral
    );
}

/// @notice 1inch Aggregation Router V6 Interface
interface IAggregationRouterV6 {
    struct SwapDescription {
        address srcToken;
        address dstToken;
        address payable srcReceiver;
        address payable dstReceiver;
        uint256 amount;
        uint256 minReturnAmount;
        uint256 flags;
    }

    function swap(
        address executor,
        SwapDescription calldata desc,
        bytes calldata permit,
        bytes calldata data
    ) external payable returns (uint256 returnAmount, uint256 spentAmount);
}

/// @title OpenXAllocationZap
/// @notice Atomic 1-Click Allocation Zap connecting 1inch Swap Aggregator and Morpho Blue
contract OpenXAllocationZap {
    address public immutable morphoBlue;
    address public immutable oneInchRouter;
    address public immutable owner;

    event AllocatedToMorpho(
        address indexed user,
        address indexed srcToken,
        address indexed collateralToken,
        uint256 srcAmount,
        uint256 collateralSupplied,
        bytes32 marketId
    );

    error SlippageExceeded(uint256 expected, uint256 received);
    error InvalidReceiver();
    error SwapFailed();

    constructor(address _morphoBlue, address _oneInchRouter) {
        require(_morphoBlue != address(0), "zero morpho");
        require(_oneInchRouter != address(0), "zero 1inch");
        morphoBlue = _morphoBlue;
        oneInchRouter = _oneInchRouter;
        owner = msg.sender;
    }

    struct ZapAllocationParams {
        address srcToken;
        uint256 srcAmount;
        uint256 minCollateralAmount;
        MarketParams marketParams;
        bytes oneInchCalldata;
    }

    /// @notice Execute 1-click swap and collateral supply to Morpho Blue
    function allocateToMorpho(ZapAllocationParams calldata params) external returns (uint256 collateralSupplied) {
        // 1. Pull source tokens from caller
        IERC20(params.srcToken).transferFrom(msg.sender, address(this), params.srcAmount);

        // 2. Approve 1inch Router
        IERC20(params.srcToken).approve(oneInchRouter, params.srcAmount);

        // 3. Execute 1inch swap
        uint256 balanceBefore = IERC20(params.marketParams.collateralToken).balanceOf(address(this));
        
        (bool success, ) = oneInchRouter.call(params.oneInchCalldata);
        if (!success) revert SwapFailed();

        uint256 balanceAfter = IERC20(params.marketParams.collateralToken).balanceOf(address(this));
        collateralSupplied = balanceAfter - balanceBefore;

        if (collateralSupplied < params.minCollateralAmount) {
            revert SlippageExceeded(params.minCollateralAmount, collateralSupplied);
        }

        // 4. Approve Morpho Blue to pull collateral asset
        IERC20(params.marketParams.collateralToken).approve(morphoBlue, collateralSupplied);

        // 5. Supply collateral directly to Morpho Blue on behalf of msg.sender
        IMorpho(morphoBlue).supplyCollateral(
            params.marketParams,
            collateralSupplied,
            msg.sender, // onBehalf: user directly owns the collateral position
            "0x"
        );

        // 6. Compute market ID for event tracking
        bytes32 marketId = keccak256(abi.encode(params.marketParams));

        emit AllocatedToMorpho(
            msg.sender,
            params.srcToken,
            params.marketParams.collateralToken,
            params.srcAmount,
            collateralSupplied,
            marketId
        );

        // 7. Refund any residual source tokens if not 100% spent
        uint256 remainingSrc = IERC20(params.srcToken).balanceOf(address(this));
        if (remainingSrc > 0) {
            IERC20(params.srcToken).transfer(msg.sender, remainingSrc);
        }
    }
}
```

---

## 4. Approach B: ERC-4337 Smart Account Batching (Privy Smart Wallets)

For browser operators connected via Privy Smart Wallets (using Biconomy or Kernel v3 on Arbitrum Sepolia), the allocation can execute without a custom intermediary contract by batching standard calls into a single atomic `UserOperation`:

```typescript
import { encodeFunctionData, parseUnits } from 'viem';

export async function build1ClickAllocationUserOp({
  smartAccountClient,
  userAddress,
  srcTokenAddress,
  srcAmount,
  collateralTokenAddress,
  oneInchRouterAddress,
  oneInchSwapCalldata,
  morphoBlueAddress,
  marketParams,
  minCollateralAmount
}) {
  // Batch 4 calls in 1 UserOp
  const calls = [
    // 1. Approve 1inch to spend srcToken
    {
      to: srcTokenAddress,
      data: encodeFunctionData({
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [oneInchRouterAddress, srcAmount],
      }),
      value: 0n,
    },
    // 2. Execute 1inch Swap
    {
      to: oneInchRouterAddress,
      data: oneInchSwapCalldata,
      value: 0n,
    },
    // 3. Approve Morpho Blue to spend Collateral Token
    {
      to: collateralTokenAddress,
      data: encodeFunctionData({
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [morphoBlueAddress, minCollateralAmount],
      }),
      value: 0n,
    },
    // 4. Supply Collateral into Morpho Blue on behalf of user
    {
      to: morphoBlueAddress,
      data: encodeFunctionData({
        abi: MORPHO_BLUE_ABI,
        functionName: 'supplyCollateral',
        args: [marketParams, minCollateralAmount, userAddress, '0x'],
      }),
      value: 0n,
    },
  ];

  // Send sponsored UserOperation
  const userOpHash = await smartAccountClient.sendUserOperation({ calls });
  return userOpHash;
}
```

---

## 5. Morpho Blue Market Parameters on Arbitrum Sepolia

On Arbitrum Sepolia (`421614`), Morpho Blue markets are identified by the 32-byte hash `keccak256(abi.encode(MarketParams))`:

```solidity
struct MarketParams {
    address loanToken;        // e.g. Testnet USDC
    address collateralToken;  // e.g. wstETH or WETH
    address oracle;           // Morpho Chainlink/Redstone Adapter
    address irm;              // AdaptiveCurveIRM
    uint256 lltv;             // 91.5% = 915000000000000000 (18 decimals)
}
```

### Allowlisted Arbitrum Sepolia Contract Bindings

| Contract / Entity | Address (Arbitrum Sepolia `421614`) | Purpose |
|---|---|---|
| **Morpho Blue Core** | `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` | Singleton lending engine |
| **AdaptiveCurveIRM** | `0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC` | Dynamic interest rate curve |
| **Mock USDC (Loan)** | `0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d` | Debt asset (6 decimals) |
| **Mock wstETH (Collateral)** | `0x2416092f143378750bb29b79eD961ab195CcEea5` | Collateral asset (18 decimals) |
| **Morpho Oracle Adapter** | `0x3201476f414436531478BFF6B55E57cDE9181a95` | Price feed adapter ($1\text{ wstETH} = X\text{ USDC}$) |
| **1inch Aggregation Router V6** | `0x111111125421cA6dc452d289314280a0f8842A65` | Multi-DEX routing engine |
| **StatementCommitmentRegistry** | `0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3` | Statement commitment proof anchor |

---

## 6. Gasless Deleveraging via 1inch Fusion (Rebalancing)

When the position LTV approaches the policy threshold ($>32\%$ recommended ceiling, $\le 40\%$ hard cap), the operator or agent triggers a **1-Click Gasless Rebalance**:

1. **Calculate Repayment Requirement:**
   $$\Delta \text{Debt} = \text{Debt} - (\text{Collateral} \times \text{TargetLTV})$$
2. **Withdraw & Swap Collateral:**
   The user signs an off-chain EIP-712 Permit2 & 1inch Fusion Order.
3. **Dutch Auction Execution:**
   Resolvers compete to fill the order at the best available on-chain market rate.
4. **Loan Repayment:**
   The received USDC is passed to Morpho Blue `repay(marketParams, assets, 0, user, "0x")`, lowering LTV back into the conservative safe band ($28\%$).
