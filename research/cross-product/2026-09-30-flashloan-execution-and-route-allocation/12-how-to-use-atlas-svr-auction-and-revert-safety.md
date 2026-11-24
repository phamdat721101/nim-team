# How to Use Atlas SVR Auctions: Execution Lifecycle, Bid Timing, and Revert Safety

> **Topic:** Atlas v1.6.4 (FastLane / Chainlink Smart Value Recapture) Architecture & Solver Integration  
> **Status:** Production Integration Blueprint  
> **Locked Sentence:** Atlas SVR auctions charge the solver's bid atomically at the very end of the execution callback strictly after flash loan repayment and profit realization; if a transaction becomes unprofitable, the smart contract invariant triggers an atomic EVM revert where zero bid is charged and zero token capital is lost.

---

## 1. High-Level Architecture: What Is Atlas SVR?

**Atlas** (developed by FastLane Labs and integrated into **Chainlink’s Smart Value Recapture / SVR** system) is an intent and auction infrastructure adopted by major protocols (Aave, Compound, Venus) to eliminate toxic Priority Gas Auctions (PGA) and redistribute liquidation MEV back to dApps, users, and solvers.

Instead of bots spamming the public L2 sequencer, liquidations occur via **off-chain solver bidding and atomic on-chain execution**:

```mermaid
sequenceDiagram
    autonumber
    participant Relay as Atlas Operations-Relay (WebSocket)
    participant SolverBot as Searcher Bot (Off-Chain Engine)
    participant Bundler as Atlas Bundler (0x8640...f4a4)
    participant Atlas as Atlas Core Contract (0x8ad1...86c1)
    participant SolverContract as Solver Smart Contract (0x3402...213f)
    participant Morpho as Morpho Blue (Flash Loan)
    participant Aave as Aave v3 (Liquidation)

    Relay->>SolverBot: Broadcast Event: Insolvent Loan Trigger (userOp)
    note over SolverBot: 1. Off-Chain Simulation (eth_call)<br/>Calculate Gross Profit = $8,688<br/>Calculate Optimal Bid = $7,797 (2.9396 ETH)<br/>Target Kept Profit = $890 USDC
    SolverBot->>Relay: Submit Signed SolverOperation (bidAmount: 2.9396 ETH)
    
    Relay->>Bundler: Select Top Solver Bid (Solver 0 > Solver 1)
    Bundler->>Atlas: metacall(userOp, [solverOp], dAppOp)
    
    rect rgb(240, 248, 255)
        note over Atlas,SolverContract: 2. Execution Callback: atlasSolverCall()
        Atlas->>SolverContract: atlasSolverCall(executionEnvironment, bidAmount)
        SolverContract->>Morpho: flashLoan(136,795 USDC, 0% fee)
        Morpho-->>SolverContract: 136,795 USDC
        SolverContract->>Aave: liquidationCall($136,115 debt)
        Aave-->>SolverContract: 49.56 weETH Collateral
        SolverContract->>SolverContract: Unwind weETH on Uniswap -> USDC + ETH
        SolverContract->>Morpho: Repay 136,795 USDC (Flash Loan Satisfied)
    end

    rect rgb(255, 250, 240)
        note over SolverContract,Atlas: 3. Profit Extraction & Bid Payment (AT THE END)
        SolverContract->>SolverContract: Transfer $890.80 USDC to Bot Treasury (0x444E...)
        SolverContract->>Atlas: Pay bidAmount (2.9396 ETH) to executionEnvironment
        SolverContract-->>Atlas: atlasSolverCall Completes Successfully
    end

    Atlas->>Atlas: Verify Bid Payment & Distribute SVR Value to dApp/Protocol
```

---

## 2. Does Atlas Charge Before Execution, or After Having Profit?

### **Atlas charges strictly AFTER having profit, inside the same atomic block.**

1. **No Upfront Bid Payment:** When your bot signs and submits a `SolverOperation` to the Atlas relay off-chain, **no funds leave your wallet**.
2. **Execution Happens First:** When Atlas calls your contract’s `atlasSolverCall()` function, your contract executes the flash loan, clears the debt, and unwinds the collateral.
3. **Flash Loan Repaid First:** Your contract first repays the flash loan principal back to Morpho Blue.
4. **Surplus Cash Retained:** Your contract deposits its net margin (e.g. `$890.80 USDC`) into its treasury.
5. **Bid Paid Last:** Inside `atlasSolverCall()`, your contract transfers the promised `bidAmount` (e.g. `2.9396 ETH`) from the **surplus proceeds of the seized collateral** to the Atlas `executionEnvironment` address.
6. **Assertion by Atlas:** When `atlasSolverCall()` finishes, Atlas checks its balance. If the bid is present, the transaction succeeds.

> **Key Rule:** You do not pay the bid with your own money. The bid is funded **directly by the liquidated collateral** that the flash loan acquired seconds earlier.

---

## 3. What If the Transaction Does NOT Have Profit?

What happens if market prices shift, a competitor frontruns the swap, or slippage increases before inclusion?

There are two layers of ironclad protection:

### Layer 1: Off-Chain Fork Simulation (Zero Cost)
Before broadcasting any bid to the Atlas relay, your bot simulates the entire bundle against the latest Arbitrum block header using `eth_call` or a local Anvil/Hardhat fork:
- The bot evaluates:
  $$\text{Simulated Profit} = \text{Recovered Collateral Proceeds} - \text{Debt Repayment} - \text{Bid Amount}$$
- If $\text{Simulated Profit} < \text{Minimum Acceptable Threshold (e.g., \$100)}$, **the bot immediately discards the opportunity and never signs the bid**.
- **Financial Cost:** **$0.00 USD**.

### Layer 2: On-Chain Atomic Revert (Zero Capital Risk)
If market conditions shift in the ~50 milliseconds between off-chain signing and sequencer execution, your smart contract enforces an atomic invariant:

```solidity
// Inside your solver contract (inheriting SolverBase)
function atlasSolverCall(
    address executionEnvironment,
    address bidToken,
    uint256 bidAmount,
    bytes calldata data
) external override onlyAtlas {
    // 1. Execute Flash Loan & Collateral Unwind
    uint256 balanceBefore = IERC20(USDC).balanceOf(address(this));
    _executeFlashLiquidationAndUnwind(data);
    uint256 balanceAfter = IERC20(USDC).balanceOf(address(this));

    uint256 netRealized = balanceAfter - balanceBefore;

    // 2. ATOMIC SAFETY INVARIANT: Require profit covers the bid + keeper margin
    uint256 totalObligation = _calculateBidInUsdc(bidAmount) + MIN_PROFIT_MARGIN;
    require(netRealized >= totalObligation, "UNPROFITABLE_SLIPPAGE_DETECTED");

    // 3. Harvest Keeper Profit
    IERC20(USDC).transfer(TREASURY, netRealized - _calculateBidInUsdc(bidAmount));

    // 4. Pay Atlas Bid
    _payBid(executionEnvironment, bidToken, bidAmount);
}
```

### What Happens When `require(...)` Fails?
Because Ethereum and Arbitrum EVM transactions are **atomic**:
1. **Full Rollback:** Every single state change is completely reversed:
   - The flash loan is unborrowed.
   - The collateral is not seized.
   - **Atlas receives $0.00 in bids** (no bid can ever be deducted).
2. **Capital Deducted:** **$0.00 in token capital**.
3. **Gas Cost:** Because the transaction reverted, the solver only pays the base L2 execution gas (a few cents), or **$0.00** if routed via a private builder bundle that drops reverting transactions.

---

## 4. Step-by-Step Guide: How to Build & Use an Atlas Solver

### Step 1: Deploy a Custom Solver Contract
Solvers inherit from the official FastLane `SolverBase` contract:
```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import { ISolverContract } from "@fastlane/atlas/contracts/interfaces/ISolverContract.sol";
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract ArbitrumLiquidationSolver is ISolverContract {
    address public immutable ATLAS;
    address public immutable MORPHO_BLUE;
    address public immutable AAVE_POOL;
    address public owner;

    modifier onlyAtlas() {
        require(msg.sender == ATLAS, "Unauthorized: Only Atlas");
        _;
    }

    constructor(address _atlas, address _morpho, address _aave) {
        ATLAS = _atlas;
        MORPHO_BLUE = _morpho;
        AAVE_POOL = _aave;
        owner = msg.sender;
    }

    function atlasSolverCall(
        address executionEnvironment,
        address bidToken,
        uint256 bidAmount,
        bytes calldata data
    ) external override onlyAtlas {
        // Unpack calldata: debtAsset, debtAmount, collateralAsset, borrower, swapPaths
        (address debtAsset, uint256 debtAmount, bytes memory swapData) = abi.decode(data, (address, uint256, bytes));

        // 1. Borrow 0% Flash Loan from Morpho Blue
        // Morpho will invoke onMorphoFlashLoan callback
        IMorpho(MORPHO_BLUE).flashLoan(debtAsset, debtAmount, swapData);

        // 2. Pay the winning bid to Atlas executionEnvironment
        if (bidAmount > 0) {
            if (bidToken == address(0)) {
                // Pay Native ETH
                (bool success, ) = executionEnvironment.call{ value: bidAmount }("");
                require(success, "ETH Bid Payment Failed");
            } else {
                IERC20(bidToken).transfer(executionEnvironment, bidAmount);
            }
        }
    }

    receive() external payable {}
}
```

### Step 2: Solver Bonding (`atlETH`)
To participate in the Atlas auction network and prevent Sybil bid spamming:
- Solvers deposit a small bond in `atlETH` (Atlas ETH) into the Atlas escrow contract.
- This bond acts as an anti-spam credential; it is **not consumed** by normal profitable executions.

### Step 3: Listen to the Operations-Relay WebSocket
Your off-chain bot connects to the Atlas relay endpoint:
```typescript
import { WebSocket } from 'ws';

const relayWs = new WebSocket('wss://relay.arbitrum.atlas.fastlane.tools');

relayWs.on('message', async (data) => {
  const event = JSON.parse(data.toString());
  if (event.type === 'user_operation') {
    // 1. Insolvent loan identified on Aave v3
    const userOp = event.userOp;

    // 2. Run off-chain fork simulation
    const { grossProfit, optimalBid, netMargin } = await simulateLiquidation(userOp);

    if (netMargin > MIN_PROFIT_USD) {
      // 3. Construct and sign SolverOperation
      const solverOp = await buildSolverOp({
        solverContract: SOLVER_ADDRESS,
        bidToken: '0x0000000000000000000000000000000000000000', // Native ETH
        bidAmount: optimalBid,
        executionData: encodeLiquidationRoute(userOp)
      });

      // 4. Submit bid to relay
      relayWs.send(JSON.stringify({ type: 'submit_solver_op', solverOp }));
    }
  }
});
```

---

## 5. Summary Table: Auction Dynamics & Risk Matrix

| Question | Answer | Why / Mechanical Guarantee |
| :--- | :--- | :--- |
| **When is the bid charged?** | **After having profit (at callback end)** | The solver contract transfers the bid in step 6 of the callback from seized collateral. |
| **Can Atlas charge me if I make $0?** | **NO ($0 charged)** | If profit < bid, the transaction reverts; EVM state rollback cancels the bid payment. |
| **Do I need token capital up front?** | **NO ($0 tokens)** | 100% financed by Morpho Blue 0% flash loan. |
| **What do I risk on a failed trade?** | **Only gas fee (~$0.11)** | Reverted transactions only consume L2 gas; tokens are never lost. |
| **Can I be frontrun in the mempool?** | **NO** | Atlas bundles settle atomically through private relayer endpoints. |

---

## 6. Locked Takeaway
> **Locked Sentence:** Atlas SVR auctions charge the solver's bid atomically at the very end of the execution callback strictly after flash loan repayment and profit realization; if a transaction becomes unprofitable, the smart contract invariant triggers an atomic EVM revert where zero bid is charged and zero token capital is lost.
