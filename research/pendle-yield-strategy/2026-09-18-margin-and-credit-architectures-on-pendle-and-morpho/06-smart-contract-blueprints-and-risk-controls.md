# 06 — Smart Contract Blueprints, Risk Controls & Liquidation Math

> *Technical implementation reference containing Solidity contract interfaces, state machines, oracle valuation mathematics, and comprehensive risk mitigation frameworks for margin and credit on Pendle and Morpho Blue.*

---

## 1. Solidity Architecture & Core Interfaces

To implement the four margin and credit architectures, builders can deploy modular vault contracts using the Diamond Pattern (ERC-2535) or standalone proxy vaults. Below are the canonical interfaces.

### A. `ILeveragedYTFacet.sol` (Architecture 1)
Handles margin-leveraged Yield Token purchases, automated yield self-amortization, and health factor tracking.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { MarketParams, Id } from "@morpho-blue/interfaces/IMorpho.sol";

interface ILeveragedYTFacet {
    struct Position {
        address trader;
        address market;          // Pendle Market address
        uint256 equityMargin;    // Deposited equity (e.g. USDC)
        uint256 borrowedDebt;    // Morpho Blue borrow amount
        uint256 ytLocked;        // Number of YT tokens held
        uint256 entryTimestamp;  // Timestamp of position opening
        uint256 lastHarvestTime; // Last yield amortization timestamp
    }

    event PositionOpened(bytes32 indexed positionId, address indexed trader, uint256 leverage, uint256 ytAmount);
    event YieldAmortized(bytes32 indexed positionId, uint256 yieldHarvested, uint256 debtRepaid);
    event PositionLiquidated(bytes32 indexed positionId, address indexed keeper, uint256 debtRepaid);

    /// @notice Opens a leveraged YT position using Morpho flash-borrowing
    function openLeveragedYT(
        Id morphoMarketId,
        address pendleMarket,
        uint256 equityAmount,
        uint256 leverageMultiplier, // e.g. 5e18 = 5x
        uint256 minYtOut
    ) external returns (bytes32 positionId);

    /// @notice Harvests accumulated YT yield and amortizes Morpho Blue borrow debt
    function harvestAndAmortizeDebt(bytes32 positionId) external returns (uint256 remainingDebt);

    /// @notice Checks current Present Value Health Factor of a position
    function getHealthFactor(bytes32 positionId) external view returns (uint256 healthFactorWad);

    /// @notice Liquidates an underwater position by unwinding YT on Pendle AMM
    function liquidatePosition(bytes32 positionId, uint256 minRepayAmount) external;
}
```

---

### B. `IPTRevolvingCredit.sol` (Architecture 2)
Manages PT collateral pledging, Morpho Blue isolated borrowing, and recursive looping.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { MarketParams, Id } from "@morpho-blue/interfaces/IMorpho.sol";

interface IPTRevolvingCredit {
    struct CreditLine {
        address borrower;
        address ptToken;
        uint256 ptCollateralAmount;
        uint256 activeBorrowedDebt;
        uint256 lltv;              // e.g. 9450 = 94.5%
        uint256 maturity;          // PT maturity timestamp
    }

    /// @notice Deposits PT collateral and draws liquid cash credit from Morpho Blue
    function depositAndDrawCredit(
        Id morphoMarketId,
        uint256 ptAmount,
        uint256 drawCashAmount
    ) external returns (uint256 actualDrawn);

    /// @notice Repays active credit line and unencumbers PT collateral
    function repayCredit(
        Id morphoMarketId,
        uint256 repayAmount,
        uint256 withdrawPtAmount
    ) external;

    /// @notice Automatically loops PT collateral up to target leverage (e.g. 15x carry)
    function executePTBasisLoop(
        Id morphoMarketId,
        uint256 initialCash,
        uint256 targetLeverageWad,
        uint256 minPtReceived
    ) external returns (uint256 totalPtAccumulated);

    /// @notice Redeems PT at maturity (1:1 with underlying), settles Morpho loan in full
    function settleAtMaturity(Id morphoMarketId) external returns (uint256 netProfit);
}
```

---

### C. `ISandboxedCreditDelegator.sol` (Architecture 4)
Undercollateralized execution sandbox with strict calldata whitelisting and atomic solvency verification.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISandboxedCreditDelegator {
    struct TargetRule {
        bool isAllowedTarget;
        mapping(bytes4 => bool) isAllowedSelector;
    }

    /// @notice Executes a high-volume trade using borrowed credit within the atomic sandbox
    /// @dev Reverts if target/selector is not whitelisted or post-execution NAV < Debt + Buffer
    function executeSandboxedTrade(
        address targetContract,
        bytes calldata callData,
        uint256 borrowedCreditAmount
    ) external payable returns (bytes memory executionResult);

    /// @notice Calculates the real-time net asset value of the sandbox vault
    function getSandboxNetAssetValue() external view returns (uint256 navUsd);

    /// @notice Lenders inspect unencumbered credit capacity
    function getAvailableDelegatedCredit(address lender) external view returns (uint256 availableCredit);
}
```

---

## 2. Vault Lifecycle State Machine

Each margin or credit position moves through deterministic states:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   POSITION LIFECYCLE STATE MACHINE                     │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│                      [ 1. Inactive / Closed ]                          │
│                                  │                                     │
│                     deposit() + flashBorrow()                          │
│                                  ▼                                     │
│                      [ 2. Active Health Safe ] ◄───────────────────┐   │
│                      - HF >= 1.15                                  │   │
│                      - Yield continuously amortizes debt           │   │
│                                  │                                 │   │
│                     floating yield drops / LTV rises               │   │
│                                  ▼                                 │   │
│                      [ 3. Warning Threshold ]                      │   │
│                      - 1.05 <= HF < 1.15                           │   │
│                      - Top-up margin / keeper alert                │   │
│                                  │                        top-up margin│
│                     further drop below 1.05                        │   │
│                                  ▼                                 │   │
│                      [ 4. Liquidation Trigger ] ───────────────────┘   │
│                      - HF < 1.05                                       │
│                      - Keeper calls liquidatePosition()                │
│                      - Sells collateral to repay Morpho loan 100%      │
│                                  │                                     │
│                                  ▼                                     │
│                      [ 5. Settled at Maturity ]                        │
│                      - PT converts 1:1 to underlying                   │
│                      - Morpho debt cleared; profits unlocked           │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Valuation & Oracle Integration Mathematics

Accurate pricing without flash-loan manipulation vulnerability is vital for high-LTV lending.

### A. Morpho Blue Oracle Specification
Morpho Blue reads asset prices from an immutable `IOracle` contract, which must return:
$$\text{Price} = \frac{\text{Collateral Price in WAD}}{\text{Loan Asset Price in WAD}} \times 10^{36 + \text{Loan Decimals} - \text{Collateral Decimals}}$$

### B. Pendle PT Oracle Pricing (TWAP + Analytical Discount)
To price Principal Tokens reliably without spot manipulation risk, the Oracle uses the Pendle PyTwapOracle:
$$P_{\text{PT}}(t) = P_{\text{underlying}} \times \left(1 + r_{\text{implied, TWAP}}\right)^{-(T - t)}$$

Where:
- $r_{\text{implied, TWAP}}$ is the geometric time-weighted average implied yield derived from the Pendle AMM log-normal curve over a 30-minute window.
- $T - t$ is the remaining duration to maturity.
- As $t \to T$, the exponent approaches zero, guaranteeing that $P_{\text{PT}} \to P_{\text{underlying}}$.

### C. YT Present Value Pricing
Yield Tokens are valued according to expected future cashflows plus the market discount curve:
$$P_{\text{YT}}(t) = P_{\text{underlying}} - P_{\text{PT}}(t)$$

---

## 4. Comprehensive Risk Matrix & Mitigation

| Risk Vector | Failure Mechanism | Architectural Mitigation in Blueprint |
|---|---|---|
| **Underlying Yield Inversion** | Floating staking/points yield drops to zero; YT price plunges. | **Dynamic Health Factor Floor:** Automated yield harvesting continuously repays Morpho principal, lowering debt in tandem with YT decay. |
| **Secondary PT Liquidity Run** | Whales dump PT on Pendle AMM, temporarily widening discount before maturity. | **Hold-to-Maturity Grace Period:** Morpho oracle uses TWAP smoothing; liquidation models recognize par redemption guarantee at $T$. |
| **Borrow Rate Spike on Morpho** | Utilization on Morpho USDC hits $95\%+$, causing borrow APY to jump to $25\%$. | **Adaptive Deleveraging Keepers:** Smart contract monitors borrow rate; if borrow APY exceeds collateral yield for $>48\text{ hrs}$, triggers gradual orderly unwind. |
| **Borrower Flight / Theft** | Trader attempts to siphon uncollateralized loan funds to tornado/external wallet. | **Strict Target Whitelisting:** Execution contract has no transfer out mechanism; calldata verified against allowed router methods only. |
| **Flash Loan Front-Running** | Sandwich attacks on large leveraged entry swaps on Pendle AMM. | **Direct AMM Integration:** Enforces tight `minOut` slippage checks calculated directly against TWAP curve. |

---

## 5. Summary: The New Era of Capital Velocity

By synthesizing Pendle Finance and Morpho Blue:
1. **Traders** gain Wall Street-level margin efficiency without trusted intermediaries.
2. **Liquidity Providers** on Morpho earn higher, steady borrow APYs funded by productive trading demand.
3. **Pendle AMMs** capture unprecedented transactional volume, deepening liquidity and solidifying its position as the foundational yield backbone of Web3.
