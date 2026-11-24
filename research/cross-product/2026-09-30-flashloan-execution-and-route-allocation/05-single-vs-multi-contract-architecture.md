# 05 — Architectural Decision: Single Universal Flash Router vs. Multi-Contract Topology

> **Topic:** Smart Contract Systems Architecture | **Decision Record:** ADR-001  
> **Status:** Production Architecture Blueprint  
> **Verdict:** **Use ONLY ONE (1) Universal Dynamic Flash Loan Router**, not multiple specialized contracts.

---

## 1. The Core Architectural Question

When building a DeFi system that executes multiple profit models (Spatial Arbitrage, Flash Liquidations, Zero-Capital Debt Rollovers, and CDP Self-Deleveraging), developers face a critical design decision:

> *Do we deploy 4 separate specialized smart contracts (one for each model), or do we deploy a single unified flash loan router?*

### The Verdict: **Deploy a Single Universal Flash Router**
In modern production DeFi and institutional keeper systems, **a single smart contract handles all 4 models (and future models)** via a **Data-Driven Dynamic Dispatch (MultiCall / Command Pattern)** architecture.

```
+----------------------------------------------------------------------------------------------------+
|                               THE UNIVERSAL FLASH ROUTER PARADIGM                                  |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|                                    [AUTONOMOUS KEEPER / BOT]                                       |
|                                                |                                                   |
|                         Off-chain solver encodes Model 1, 2, 3, or 4 actions                       |
|                                                |                                                   |
|                                                v                                                   |
|                                +-------------------------------+                                   |
|                                |   UNIVERSAL FLASH ROUTER      |                                   |
|                                |   (Single Deployed Contract)  |                                   |
|                                +---------------+---------------+                                   |
|                                                |                                                   |
|        +---------------------+-----------------+---------------------+--------------------+        |
|        |                     |                                       |                    |        |
|        v                     v                                       v                    v        |
|  [LENDER ADAPTERS]    [DYNAMIC DISPATCH LOOP]                 [PROFIT INVARIANT]   [TREASURY SWEEP]|
|  - Balancer (0 bps)   - for action in actions:                - require(netProfit  - Send profit   |
|  - Aave v3 (5 bps)        target.call{value}(callData)             >= minProfit)     to keeper/DAO |
|  - Morpho (0 bps)     - Executes:                                - Reverts if                      |
|  - ERC-3156 (Maker)       • Curve / Uni / Camelot Swaps            slippage exceeds                |
|                           • Aave LiquidationCalls                  tolerance                       |
|                           • Dolomite / Pendle Rollovers                                            |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Comparison: Single Universal Router vs. Multi-Contract Topology

| Dimension | Single Universal Flash Router (Recommended) | 4 Separate Specialized Contracts (Anti-Pattern) |
|---|---|---|
| **Contract Deployments** | **1 Contract** deployed once | **4+ Contracts** (1 per strategy) |
| **New Strategy / Protocol Support** | **Instant (0 new deployments):** Bot simply changes target addresses in calldata | **Requires New Contract:** Must write, test, audit, and deploy a new contract for every protocol |
| **Flash Lender Flexibility** | **Universal:** Can borrow from Balancer, Aave, Morpho, or Maker using the same contract | **Fragmented:** Each contract hardcodes its own lending pool |
| **User Approvals / Delegations** | **1 Approval:** User/keeper grants token approval or EIP-7702 session delegation to a single address | **4 Approvals:** Users must approve 4 separate addresses (approval fatigue & security sprawl) |
| **Audit & Security Surface** | **Single, isolated attack surface:** Easy to formally verify permission guards and callbacks | **4x Audit Cost:** 4 codebases to maintain, test, and audit |
| **Gas Cost on L2s (Arbitrum, Base)** | Negligible difference (<$0.0001 in calldata decoding) | Negligible gas difference |
| **Operational Simplicity** | Keepers interact with a single constant RPC address | Bot must maintain a registry of multiple contract addresses |

---

## 3. How a Single Contract Handles All 4 Execution Models

Instead of hardcoding business logic inside Solidity `if (model == 1)` statements, the universal router uses a **Dynamic Action Pipeline**.

### The Universal Data Structure
```solidity
struct Action {
    address target;     // Protocol contract to call (e.g. Uniswap Router, Aave Pool, 1inch)
    uint256 value;      // ETH value (0 for ERC-20 operations)
    bytes callData;     // Low-level ABI-encoded function call
}
```

Inside the universal callback, the router simply executes:
```solidity
for (uint256 i = 0; i < actions.length; i++) {
    (bool success, bytes memory returnData) = actions[i].target.call{value: actions[i].value}(actions[i].callData);
    if (!success) {
        revert ActionExecutionFailed(i, returnData);
    }
}
```

### How the 4 Models are Formatted for the Same Contract:

#### Model 1: Spatial Arbitrage Payload
- `actions[0]`: `target = CurvePool`, `callData = exchange(USDC -> USDT)`
- `actions[1]`: `target = UniswapV3Router`, `callData = exactInputSingle(USDT -> USDC)`

#### Model 2: Flash Liquidation Payload
- `actions[0]`: `target = AavePool`, `callData = liquidationCall(borrower, debtToCover, collateralAsset)`
- `actions[1]`: `target = OneInchRouter`, `callData = unoswap(seizedCollateral -> USDC)`

#### Model 3: Zero-Capital Carry Debt Rollover (`OpenX Cash`)
- `actions[0]`: `target = AavePool`, `callData = repay(USDC, amount, onBehalfOf: borrower)`
- `actions[1]`: `target = AavePool`, `callData = withdraw(sUSDai, amount, to: router)`
- `actions[2]`: `target = PendleRouter`, `callData = swapExactTokensForPt(sUSDai -> PT-sUSDai)`
- `actions[3]`: `target = DolomiteMargin`, `callData = deposit(PT-sUSDai)`
- `actions[4]`: `target = DolomiteMargin`, `callData = borrow(USDC, safeDebtAmount)`

#### Model 4: CDP Self-Deleveraging
- `actions[0]`: `target = MakerVaultManager`, `callData = wipe(debtAmount)`
- `actions[1]`: `target = MakerVaultManager`, `callData = withdrawCollateral(unlockedWETH)`
- `actions[2]`: `target = UniswapV3Router`, `callData = exactInputSingle(fractionOfWETH -> USDC)`

---

## 4. Multi-Lender Multiplexing in a Single Contract

A single universal router can also borrow from **any flash loan provider** by implementing their respective callback signatures:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract UniversalFlashRouter {
    using SafeERC20 for IERC20;

    address public immutable owner;
    
    // Supported Flash Providers
    address public immutable balancerVault;
    address public immutable aavePool;
    address public immutable morpho;

    struct Action {
        address target;
        uint256 value;
        bytes callData;
    }

    struct ExecutionPayload {
        Action[] actions;
        uint256 minNetProfit;
        address profitReceiver;
    }

    constructor(address _balancer, address _aave, address _morpho) {
        owner = msg.sender;
        balancerVault = _balancer;
        aavePool = _aave;
        morpho = _morpho;
    }

    // -------------------------------------------------------------
    // CALLBACK 1: BALANCER V2 (0 bps)
    // -------------------------------------------------------------
    function receiveFlashLoan(
        IERC20[] memory tokens,
        uint256[] memory amounts,
        uint256[] memory feeAmounts,
        bytes memory userData
    ) external {
        require(msg.sender == balancerVault, "UNAUTHORIZED_LENDER");
        
        ExecutionPayload memory payload = abi.decode(userData, (ExecutionPayload));
        _dispatch(tokens[0], amounts[0], feeAmounts[0], payload, true);
    }

    // -------------------------------------------------------------
    // CALLBACK 2: AAVE V3 (5 bps)
    // -------------------------------------------------------------
    function executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    ) external returns (bool) {
        require(msg.sender == aavePool, "UNAUTHORIZED_LENDER");
        require(initiator == address(this), "UNAUTHORIZED_INITIATOR");

        ExecutionPayload memory payload = abi.decode(params, (ExecutionPayload));
        _dispatch(IERC20(asset), amount, premium, payload, false);
        return true;
    }

    // -------------------------------------------------------------
    // UNIFIED INTERNAL DISPATCH ENGINE
    // -------------------------------------------------------------
    function _dispatch(
        IERC20 token,
        uint256 borrowedAmount,
        uint256 fee,
        ExecutionPayload memory payload,
        bool isDirectTransferRepay
    ) internal {
        // 1. Execute all actions dynamically
        for (uint256 i = 0; i < payload.actions.length; i++) {
            Action memory act = payload.actions[i];
            (bool success, bytes memory ret) = act.target.call{value: act.value}(act.callData);
            require(success, "ACTION_FAILED");
        }

        // 2. Settle repayment
        uint256 totalOwed = borrowedAmount + fee;
        if (isDirectTransferRepay) {
            token.safeTransfer(msg.sender, totalOwed); // Balancer V2 direct transfer
        } else {
            token.forceApprove(msg.sender, totalOwed);  // Aave v3 pull approval
        }

        // 3. Assert profit invariant
        uint256 netProfit = token.balanceOf(address(this));
        require(netProfit >= payload.minNetProfit, "INSUFFICIENT_PROFIT");

        // 4. Sweep profit to keeper
        if (netProfit > 0) {
            token.safeTransfer(payload.profitReceiver, netProfit);
        }
    }
}
```

---

## 5. When Would Anyone Use Multiple Contracts?

The only historical exception where builders used separate contracts was on **Ethereum Mainnet L1 in high-frequency Priority Gas Auctions (PGA)**:
- On Ethereum L1, gas costs $50 to $100 per transaction.
- Ultra-specialized searchers wrote hand-crafted Huff or Yul assembly contracts stripped of all ABI decoders to shave ~1,500 gas ($0.15) to out-bid competitors in block builder auctions.

**Why that doesn't apply here:**
- On modern L2 networks (**Arbitrum One**, **Base**, **Linea**, **Flare**), gas is fractions of a cent ($0.001 - $0.05).
- Shaving 1,500 gas saves less than $\$0.0001$.
- In contrast, having a single dynamic contract allows you to execute across hundreds of pools, switch between 4 different strategies in milliseconds, and never incur maintenance or redeployment costs.

---

## 6. Summary Recommendation

- **DO NOT** deploy 4 separate contracts.
- **DO DEPLOY** 1 **Universal Dynamic Flash Router** that:
  1. Implements callbacks for 0-bps lenders (Balancer V2, Morpho Blue) and fallback lenders (Aave v3).
  2. Executes an arbitrary array of `Action[]` calls.
  3. Enforces a single global profit guard: `require(netProfit >= minNetProfit)`.
  4. Sweeps net profit directly to the keeper or treasury wallet.
