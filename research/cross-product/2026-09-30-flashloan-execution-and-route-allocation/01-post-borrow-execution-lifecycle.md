# 01 — Post-Borrow Execution Lifecycle: What Happens Inside the Callback

> **Topic:** Flash Loan Execution Anatomy | **EVM Standard:** ERC-3156 / Balancer V2 / Aave v3 / Morpho Blue  
> **Status:** Deep-Dive Engineering Specification  

---

## 1. The EVM Execution Mechanics of a Flash Loan

To understand what happens *after* borrowing, one must understand how the EVM processes a flash loan call.

When a contract calls a flash loan provider (e.g. `vault.flashLoan(receiver, tokens, amounts, userData)`):
1. **The Provider Records State:** The lending contract records its own token balances immediately prior to the transfer (`balanceBefore`).
2. **The Principal is Transferred:** The lending contract transfers the requested assets to the `receiver` address.
3. **The Execution Flow Transfers to Receiver:** The lending contract does **not** terminate. Instead, it calls an external function on the `receiver` contract.
4. **The Callback Executes:** The receiver contract's code executes synchronously inside the same stack frame.
5. **The Control Returns to Provider:** Once the callback finishes, control returns to the lender.
6. **The Invariant Assertion:** The lender inspects its current token balance (`balanceAfter`). It checks:
   $$\text{balanceAfter} \ge \text{balanceBefore} + \text{fee}$$
   If this assertion evaluates to `false`, the lender executes `revert()`, which rewinds all state modifications made during the entire transaction.

```
+----------------------------------------------------------------------------------------------------+
|                                    FLASH LOAN EVM EXECUTION FLOW                                   |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [Lender Pool / Vault]                                        [Your FlashReceiver Contract]        |
|           |                                                                 |                      |
|           |-- 1. flashLoan(receiver, amount, params) ---------------------->|                      |
|           |   (Records balanceBefore)                                       |                      |
|           |                                                                 |                      |
|           |-- 2. transfer(receiver, amount) -------------------------------->|                      |
|           |                                                                 |                      |
|           |-- 3. executeOperation() / receiveFlashLoan() ------------------>|                      |
|           |                                                                 |                      |
|           |                                  +------------------------------+                      |
|           |                                  | INSIDE CALLBACK:                                    |
|           |                                  |  Step 1: Authenticate caller & initiator            |
|           |                                  |  Step 2: Decode route & parameter payload           |
|           |                                  |  Step 3: Execute trade/liquidation/refinance        |
|           |                                  |  Step 4: Provision repayment (amount + fee)         |
|           |                                  |  Step 5: Enforce require(netProfit >= minProfit)    |
|           |                                  |  Step 6: Transfer net profit to keeper/treasury     |
|           |                                  +------------------------------+                      |
|           |                                                                 |                      |
|           |<-- 4. transfer(vault, amount + fee) OR token.approve() ---------|                      |
|           |<-- 5. return true / return MAGIC_VALUE -------------------------|                      |
|           |                                                                                        |
|           |-- 6. Check Invariant: balanceAfter >= balanceBefore + fee                              |
|           |      - If TRUE  --> Transaction commits successfully.                                   |
|           |      - If FALSE --> REVERT entire transaction (Atomic rollback).                       |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Standard Callback Interfaces Across Protocols

Different protocols require different function signatures to accept the loaned funds:

| Protocol | Function Signature | Fee Model | Repayment Mechanism |
|---|---|---|---|
| **ERC-3156 (Standard)** | `onFlashLoan(address initiator, address token, uint256 amount, uint256 fee, bytes calldata data)` | Varies (0 - 9 bps) | Contract must approve lender to pull `amount + fee`, returns `keccak256("ERC3156FlashBorrower.onFlashLoan")` |
| **Balancer V2** | `receiveFlashLoan(IERC20[] memory tokens, uint256[] memory amounts, uint256[] memory feeAmounts, bytes memory userData)` | **0 bps (100% Free)** | Contract must `transfer` exact `amount + fee` directly back to Vault |
| **Aave v3 (Pool)** | `executeOperation(address asset, uint256 amount, uint256 premium, address initiator, bytes calldata params)` | 5 bps (0.05%) | Contract must `approve` Pool contract to pull `amount + premium`, returns `true` |
| **Morpho Blue** | `onMorphoFlashLoan(uint256 assets, bytes calldata data)` | **0 bps (100% Free)** | Contract must `approve` Morpho or transfer tokens back |
| **Uniswap v3** | `uniswapV3FlashCallback(uint256 fee0, uint256 fee1, bytes calldata data)` | Pool swap fee (e.g. 1, 5, 30 bps) | Contract must transfer `amount + fee` back to pool contract |

---

## 3. The 7 Sequential Steps After Borrowing (Inside the Callback)

When execution lands inside the callback function, the contract must execute seven distinct steps:

### Step 1: Strict Sender & Initiator Authentication
A critical security vulnerability in naive flash loan receivers is failing to check who called the function. Without checks, an attacker can directly call `receiveFlashLoan` on your contract with arbitrary calldata and drain funds.
```solidity
// 1. Verify caller is the authentic flash loan pool
if (msg.sender != address(BALANCER_VAULT)) revert UnauthorizedLender();

// 2. Verify that this contract initiated the flash loan (prevent third-party front-running)
if (initiator != address(this)) revert UnauthorizedInitiator();
```

### Step 2: Unpacking & Decoding the Calldata Payload
The `userData` or `params` parameter contains the entire route pre-allocated off-chain. The contract unpacks the parameters:
```solidity
(
    address[] memory routePools,
    bytes[] memory swapData,
    uint256 minExpectedOutput,
    address profitRecipient
) = abi.decode(userData, (address[], bytes[], uint256, address));
```

### Step 3: Approving Target Protocols
The contract has received the raw tokens (e.g. 100,000 USDC). Before it can pass them to DEX routers, lending pools, or margin protocols, it must grant allowance:
```solidity
// In production, use SafeERC20.forceApprove to avoid non-standard ERC-20 zero-allowance reverts
IERC20(tokens[0]).forceApprove(address(TARGET_DEX_ROUTER), amounts[0]);
```

### Step 4: Executing the Economic Payload (The Core Operation)
This is where the borrowed funds perform their intended economic function. Depending on the route:
- **In Arbitrage:** Call `swapExactTokensForTokens` across DEX A, then DEX B.
- **In Liquidation:** Call `aavePool.liquidationCall(collateralAsset, debtAsset, userToLiquidate, debtToCover, false)` $\rightarrow$ receive discounted collateral $\rightarrow$ swap seized collateral for debt asset on 1inch/Uniswap.
- **In Rollover / Refinancing:** Call `aavePool.repay(..., onBehalfOf: borrower)` $\rightarrow$ call `aavePool.withdraw(...)` $\rightarrow$ deposit into Dolomite/Pendle $\rightarrow$ borrow new debt.

### Step 5: Provisioning Repayment
The flash loan provider demands the principal plus the fee.
- **For Balancer V2 / Direct Transfer:**
  ```solidity
  uint256 amountToRepay = amounts[0] + feeAmounts[0];
  IERC20(tokens[0]).safeTransfer(address(BALANCER_VAULT), amountToRepay);
  ```
- **For Aave v3 / Pull Approval:**
  ```solidity
  uint256 amountToRepay = amount + premium;
  IERC20(asset).forceApprove(address(AAVE_POOL), amountToRepay);
  ```

### Step 6: Atomic Profit Assertion (`require(netProfit >= minProfit)`)
This is the ultimate protection mechanism. The contract calculates the remaining balance of the asset:
```solidity
uint256 remainingBalance = IERC20(tokens[0]).balanceOf(address(this));
if (remainingBalance < minExpectedOutput) {
    revert SlippageExceededOrUnprofitable(remainingBalance, minExpectedOutput);
}
```
If anything went wrong during execution (unexpected price slippage, front-running, or sandwiching), this `revert` cancels the entire transaction. **The user or agent loses only the gas fee, never the principal.**

### Step 7: Sweeping Profit & Returning Success
The contract transfers the net profit to the keeper or DAO treasury and returns the expected protocol status:
```solidity
uint256 netProfit = remainingBalance;
IERC20(tokens[0]).safeTransfer(profitRecipient, netProfit);

// ERC-3156 returns magic value; Balancer returns void; Aave returns true
return true;
```

---

## 4. Complete Annotated Production Implementation

Here is an end-to-end production implementation of an atomic flash loan receiver using Balancer V2 (0 bps) with an arbitrary multi-leg DEX executor:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface IBalancerVault {
    function flashLoan(
        address recipient,
        IERC20[] memory tokens,
        uint256[] memory amounts,
        bytes memory userData
    ) external;
}

interface IFlashLoanRecipient {
    function receiveFlashLoan(
        IERC20[] memory tokens,
        uint256[] memory amounts,
        uint256[] memory feeAmounts,
        bytes memory userData
    ) external;
}

contract ProductionFlashLoanReceiver is IFlashLoanRecipient {
    using SafeERC20 for IERC20;

    IBalancerVault public immutable vault;
    address public immutable owner;

    error UnauthorizedCaller();
    error UnprofitableExecution(uint256 actualProfit, uint256 minRequiredProfit);
    error SubCallFailed(uint256 stepIndex, bytes errorData);

    struct ExecutionPayload {
        address[] targets;      // Protocols to call (e.g. DEX Router, Aave)
        bytes[] callDataList;   // Encoded transaction calldata for each step
        uint256 minNetProfit;   // Minimum acceptable profit in borrowed token
        address profitReceiver; // Where to send net cash profit
    }

    constructor(address _vault) {
        vault = IBalancerVault(_vault);
        owner = msg.sender;
    }

    /// @notice External trigger to initiate the flash loan
    function executeStrategy(
        IERC20 token,
        uint256 amount,
        ExecutionPayload calldata payload
    ) external {
        if (msg.sender != owner) revert UnauthorizedCaller();

        IERC20[] memory tokens = new IERC20[](1);
        tokens[0] = token;

        uint256[] memory amounts = new uint256[](1);
        amounts[0] = amount;

        bytes memory userData = abi.encode(payload);

        // Initiate Flash Loan on Balancer (0 bps fee)
        vault.flashLoan(address(this), tokens, amounts, userData);
    }

    /// @notice The callback function executed by Balancer Vault after transferring funds
    function receiveFlashLoan(
        IERC20[] memory tokens,
        uint256[] memory amounts,
        uint256[] memory feeAmounts,
        bytes memory userData
    ) external override {
        // STEP 1: AUTHENTICATION
        if (msg.sender != address(vault)) revert UnauthorizedCaller();

        // STEP 2: DECODE PRE-ALLOCATED PAYLOAD
        ExecutionPayload memory payload = abi.decode(userData, (ExecutionPayload));

        IERC20 borrowedToken = tokens[0];
        uint256 borrowedAmount = amounts[0];
        uint256 fee = feeAmounts[0];
        uint256 totalOwed = borrowedAmount + fee;

        // STEP 3 & 4: EXECUTE THE PRE-ALLOCATED STRATEGY LEGS
        for (uint256 i = 0; i < payload.targets.length; i++) {
            (bool success, bytes memory ret) = payload.targets[i].call(payload.callDataList[i]);
            if (!success) {
                revert SubCallFailed(i, ret);
            }
        }

        // STEP 5: REPAY FLASH LOAN PROVIDER
        // Balancer expects the tokens to be transferred directly back to the vault
        borrowedToken.safeTransfer(address(vault), totalOwed);

        // STEP 6: VERIFY NET SURPLUS (PROFIT GUARD)
        uint256 netProfit = borrowedToken.balanceOf(address(this));
        if (netProfit < payload.minNetProfit) {
            revert UnprofitableExecution(netProfit, payload.minNetProfit);
        }

        // STEP 7: EXTRACT PROFIT TO WALLET / TREASURY
        if (netProfit > 0) {
            borrowedToken.safeTransfer(payload.profitReceiver, netProfit);
        }
    }
}
```
