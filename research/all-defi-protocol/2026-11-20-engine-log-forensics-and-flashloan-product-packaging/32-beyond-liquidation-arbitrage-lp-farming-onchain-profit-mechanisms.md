# Beyond Liquidation, Arbitrage, and LP Farming: The Full Census of Smart Contract Money-Making Transactions

**Date:** 2026-11-24  
**Author:** AI-Native DeFi Workspace / Research Division  
**Classification:** EVM Execution Architecture & Protocol Incentive Mechanics  
**Status:** Canonical Reference Document  

---

## 1. Executive Summary & The Core EVM Paradigm

Why does a smart contract pay an external user or searcher to interact with it?

In the Ethereum Virtual Machine (EVM) and all derivative Layer 2 chains (Arbitrum, Base, Optimism, Polygon), smart contracts are **passive state machines**. 
- A smart contract cannot execute itself.
- A smart contract has no internal clock, no cron job, and no background execution thread.
- A smart contract only transitions state when an External Owned Account (EOA) or smart contract pays gas to send an on-chain transaction calling one of its functions.

Because decentralized protocols require constant maintenance—updating interest rates, collecting protocol fees, clearing bad debts, executing conditional orders, harvesting yields, and syncing prices—protocol designers **must embed economic incentives directly into the bytecode**. 

Beyond the traditional triad of **Liquidations**, **Spatial Arbitrage**, and **Passive LP Farming**, there exists an entire ecosystem of on-chain smart contract transactions that generate consistent, high-margin, and often **zero-capital** profits for users and searchers.

---

## 2. Structural Taxonomy: 8 Profitable Smart Contract Transaction Types

```
+----------------------------------------------------------------------------------------------------+
|                         ON-CHAIN SMART CONTRACT PROFIT TAXONOMY                                    |
|                               (Beyond Liquidation, Arb, LP)                                        |
+------------------------------------+---------------------------------------------------------------+
| Transaction Class                  | Core Smart Contract Mechanism                                 |
+------------------------------------+---------------------------------------------------------------+
| 1. Protocol Maintenance Bounties   | `harvest()`, `drip()`, `poke()`, `settleOrder()`              |
| 2. Vault NAV Discount Redemptions  | ERC-4626 `redeem()`, `unwrap()` at 100% NAV vs AMM discount   |
| 3. Protocol Surplus/Debt Auctions  | Compound Comet `buyCollateral()`, MakerDAO Flap/Flop auctions |
| 4. Protocol Fee Conversion Calls   | `convert()`, `distributeFees()` for treasury buybacks         |
| 5. Intent Bridge Gas Harvesting    | Across SpokePool `fillRelay()` gas refund margin bundling     |
| 6. Borrower Liquidation Shielding  | Guardian flash-deleverage as a service (1% fee vs 10% penalty)|
| 7. Unstake Queue Peg Arbitrage     | Lido/EtherFi `requestWithdrawals()` vs discounted DEX spot    |
| 8. Elastic Token Sync Arbitrage    | `rebase()` + `sync()` / `skim()` supply mismatch harvesting   |
+------------------------------------+---------------------------------------------------------------+
```

---

## 3. Deep Architectural Breakdown of Each Category

### Category 1: Keeper Automation & Protocol Maintenance Bounties
- **Core Concept:** Protocols pay gas tips plus a fixed bounty percentage to any caller who triggers periodic maintenance functions.
- **Smart Contract Mechanism:**
  ```solidity
  // Typical Yearn/Beefy/Convex Vault harvest snippet
  function harvest() external returns (uint256 callerBounty) {
      uint256 yieldEarned = _collectStakingRewards();
      uint256 callFee = (yieldEarned * callFeeBps) / 10000; // e.g. 100 bps = 1.0%
      _reinvestYield(yieldEarned - callFee);
      rewardToken.transfer(msg.sender, callFee); // Direct cash payment to caller
      return callFee;
  }
  ```
- **Real-World Implementations:**
  1. **Yearn & Beefy Vaults (`harvest()`):** Aggregates compound interest across Curve, Convex, and Aave. Searchers call `harvest()` when accumulated yield exceeds the threshold where `callFee > txGasCost`. On L2s where gas is $0.002, a $10.00 fee bounty is 99.9% net margin.
  2. **Synthetix v3 & Kwenta Perps (`settleOrder()` / `executeOrder()`):** Traders submit off-chain commitments. The protocol cannot read off-chain oracles directly. Keepers submit Pyth/Chainlink oracle proofs and execute the order. The contract pays an execution fee ($0.50 - $2.50 per order) taken directly from the trader's collateral.
  3. **MakerDAO / Sky (`poke()` & `drip()`):** Accumulates stability fee debt across collateral vaults and updates rate accumulators. The contract rewards the caller with small MKR bounties or native gas credits.
- **Capital Required:** **0 USD**. The caller only pays transaction gas.

---

### Category 2: Smart Contract Vault NAV Discount Unwrapping & Canonical Redemptions
- **Core Concept:** Liquid vault tokens and wrapped assets trade on secondary DEXes at a discount due to panic selling or low liquidity. The underlying smart contract, however, guarantees 100% mathematical redemption at Net Asset Value (NAV).
- **Smart Contract Mechanism (ERC-4626 Standard):**
  ```solidity
  // Standard ERC-4626 Vault
  function redeem(uint256 shares, address receiver, address owner) external returns (uint256 assets) {
      assets = previewRedeem(shares); // assets = shares * totalAssets / totalSupply
      _burn(owner, shares);
      asset.transfer(receiver, assets); // Guaranteed 100% NAV delivery
  }
  ```
- **The Zero-Capital Flashloan Execution Flow:**
  1. Balancer Vault Flashloan: Borrow 100,000 USDC at 0% fee.
  2. DEX Swap: Swap 100,000 USDC on Uniswap/Aerodrome for 101,200 discounted vault shares (e.g., Peapods pfUSDC or Yearn yvUSDC trading at 98.8% NAV).
  3. Direct Smart Contract Call: Call `vault.redeem(101200, address(this), address(this))` directly on the vault contract. The contract burns 101,200 shares and releases 101,200 USDC underlying.
  4. Flashloan Repayment: Repay 100,000 USDC to Balancer.
  5. Net Profit: **+$1,200 USDC** captured in 1 atomic block.
- **Capital Required:** **0 USD**. Completely executable via flashloans.

---

### Category 3: Protocol Surplus, Bad Debt & Collateral Absorption Auctions
- **Core Concept:** Protocols often avoid liquidating borrowers into thin DEX pools. Instead, the smart contract absorbs the seized collateral into its internal balance and opens a continuous public purchase window at a protocol-mandated discount.
- **Real-World Implementation: Compound v3 (Comet) `buyCollateral()`:**
  - When an account's borrow exceeds capacity, liquidators call `absorb()`. 
  - Comet seizes the collateral and credits the bad debt to protocol reserves.
  - Comet then exposes a public function:
    ```solidity
    function buyCollateral(
        address asset,
        uint256 minAmount,
        uint256 baseAmount,
        address recipient
    ) external;
    ```
  - Comet calculates collateral price via Chainlink oracle with a built-in discount (e.g., **5.0% to 8.0% below spot price**).
- **Execution Flow (Zero Capital):**
  1. Flashloan 50,000 USDC from Aave v3.
  2. Call Comet `buyCollateral(WETH, minWeth, 50000 USDC, address(this))`. Comet sells $50,000 USDC worth of WETH discounted at 93% of spot price (receiving $53,763 worth of WETH).
  3. Sell the acquired WETH on Uniswap v3 for $53,700 USDC at full spot price.
  4. Repay the 50,000 USDC flashloan + $2.50 flash fee.
  5. Net Profit: **+$3,697.50 USDC**.
- **Capital Required:** **0 USD**. 100% flashloanable.

---

### Category 4: Protocol Fee Conversion & Multi-Token Buyback Routines
- **Core Concept:** Decentralized exchanges collect trading fees in hundreds of micro-cap and volatile tokens. To distribute dividends to stakers or buy back governance tokens, the protocol contract must liquidate these tokens for a single asset (USDC or ETH).
- **Smart Contract Mechanism:**
  - SushiSwap `SushiMaker.sol` & Aerodrome `FeeDistributor.sol`:
    ```solidity
    function convert(address token0, address token1) external returns (uint256 converted) {
        // Collects LP fees, unrolls LP tokens, and converts to governance asset
        // Grants caller a fixed discount or callers capture slippage surplus
    }
    ```
  - The contract exposes permissionless conversions. Because the contract cannot predict off-chain routes, it relies on external callers to route swaps through AMM pools with pre-set maximum slippage parameters.
  - Searchers bundle the conversion call with custom arbitrage routes to extract the conversion premium.
- **Capital Required:** **0 USD**. Executed atomically.

---

### Category 5: Cross-Chain Intent Bridge Gas Reimbursement Harvesting
- **Core Concept:** Intent-based bridges (Across v3, Stargate v2, Connext) quote user transfers with a fixed gas reimbursement buffer included in the fill relay.
- **Smart Contract Mechanism:**
  ```solidity
  // Across v3 SpokePool.sol
  function fillRelay(
      RelayData memory relay,
      uint256 repaymentChainId
  ) external {
      // Filler provides destination tokens to the user
      // Contract credits filler with principal + bridge fee + fixed gas reimbursement
  }
  ```
- **How Fillers Extract Pure Profit:**
  - On L1 Ethereum, filling a bridge transfer costs $5.00 - $15.00 in gas.
  - On L2s (Base, Arbitrum), the protocol still quotes a conservative gas buffer ($0.25 - $0.50 per fill).
  - The actual L2 transaction fee is **$0.001 - $0.003**.
  - Searchers batch 20 to 50 fills in a single `multicall()`.
  - Gas reimbursement received: 50 fills * $0.40 = $20.00.
  - Actual gas paid to L2 sequencer: $0.05.
  - Net Profit: **+$19.95** pure gas surplus per batch.
- **Capital Required:** Requires float on destination chain OR integration with an atomic flash-fill lending pool.

---

### Category 6: Borrower Opt-In Liquidation Shielding ("Flash-Deleverage as a Service")
- **Core Concept:** In standard DeFi, liquidators penalize borrowers 5% - 10% when Health Factor (HF) < 1.0. Rather than racing bots in the public mempool, a borrower signs an EIP-712 permit or delegates an agent smart contract to protect their vault.
- **Smart Contract Mechanism:**
  ```solidity
  // Deleverage Shield Contract
  function autoDeleverage(address borrower, uint256 repayAmount) external {
      require(lendingPool.getHealthFactor(borrower) < 1.03e18, "Safe");
      
      // 1. Flashloan repayAmount (USDC)
      // 2. Repay borrower's debt on Aave/Morpho
      // 3. Withdraw borrower's freed collateral (WETH) via delegated credit/allowance
      // 4. Swap WETH to USDC on DEX
      // 5. Deduct 0.75% preservation fee: user saves 9.25% penalty; caller earns 0.75% fee
      // 6. Repay flashloan
  }
  ```
- **Why This Outperforms Standard Liquidation:**
  - The operator does not compete in the zero-sum public mempool gas war.
  - The transaction is cooperative: the borrower explicitly authorises the shield contract.
  - The borrower saves 80-90% of their liquidation penalty; the bot operator earns a risk-free 0.5% - 1.0% fee on every deleveraged position.
- **Capital Required:** **0 USD**. Executed atomically via flashloans.

---

### Category 7: Staking & Restaking Canonical Withdrawal Queue Arbitrage
- **Core Concept:** Panic selling of Liquid Staking Tokens (stETH, wstETH, cbETH) or Liquid Restaking Tokens (ezETH, eETH) causes them to trade at a 1% - 3% discount to ETH on AMMs.
- **Smart Contract Mechanism:**
  - Canonical protocol contracts (e.g. Lido `WithdrawalQueueERC721.sol`) guarantee 1:1 redemption of underlying ETH, but require waiting in a withdrawal queue (1-5 days).
  - Searchers who don't want to wait 5 days can still profit with **zero duration risk** by using recursive lending smart contracts:
    1. Buy discounted stETH at 0.985 ETH on DEX.
    2. Deposit stETH into Aave/Morpho as collateral.
    3. Borrow ETH at 90% LTV.
    4. Repeat loop to achieve 5x - 8x leverage on the 1.5% discount spread.
    5. Submit stETH to withdrawal queue contract.
    6. When redemption matures, repay the ETH loan and pocket the multiplied spread (7.5% - 12.0% annualized risk-free return).
- **Capital Required:** Low to medium capital, amplified via on-chain lending protocols.

---

### Category 8: Elastic Token Rebase & AMM Reserve Desynchronization
- **Core Concept:** Algorithmic and rebasing tokens (Ampleforth AMPL, uAD, stETH rebasing shares) modify balances across all holders by changing an internal multiplier variable in the ERC-20 contract (`rebase()`).
- **Smart Contract Mechanism:**
  - Uniswap v2 and classic AMM pools store local variables `reserve0` and `reserve1`.
  - When a rebase occurs, the token contract balance of the pair changes, but the pair's cached `reserve` variables remain unchanged.
  - Anyone can call:
    ```solidity
    // UniswapV2Pair.sol
    function skim(address to) external; // Sends (balance - reserve) directly to `to`
    function sync() external;           // Forces reserves to match balance
    ```
  - When supply expands, calling `skim(searcherAddress)` instantly transfers the newly minted surplus tokens to the caller for free!
  - When supply contracts, calling `sync()` instantly alters the constant product curve, creating an immediate spatial arbitrage opportunity.
- **Capital Required:** **0 USD** for `skim()`; flashloanable for `sync()`.

---

## 4. Comprehensive Comparison Matrix

| Transaction Class | Trigger Function | Source of Profit | Capital Requirement | Competition / Latency | Net Margin |
|:---|:---|:---|:---|:---|:---|
| **1. Keeper Bounties** | `harvest()`, `poke()`, `settleOrder()` | Protocol Treasury / Trader Collateral | $0 (Gas only) | Low to Medium (Keepers) | 90% - 99% of bounty |
| **2. Vault NAV Redemptions** | ERC-4626 `redeem()`, `unwrap()` | Panic AMM Sellers | $0 (Flashloan) | High (Atomic MEV) | 0.5% - 2.5% of volume |
| **3. Collateral Absorption** | Comet `buyCollateral()` | Seized Bad Debt Discount | $0 (Flashloan) | Medium (Block-level) | 4.0% - 8.0% of volume |
| **4. Fee Conversion** | `convert()`, `distributeFees()` | Protocol Trading Fee Pool | $0 (Atomic Swap) | Low (Long-tail tokens) | 1.0% - 3.0% of volume |
| **5. Intent Gas Harvesting** | SpokePool `fillRelay()` | Bridge Gas Buffer | $0 (Flash-Fill / Float) | Medium (Batch Relayers) | $0.20 - $0.45 per fill |
| **6. Borrower Shield** | `autoDeleverage()` | Grateful Borrowers (Saved Penalty) | $0 (Flashloan) | Zero (Private Delegation) | 0.5% - 1.0% fee |
| **7. LST Queue Arbitrage** | `requestWithdrawals()` | Discounted Spot Sellers | Low / Looped Borrow | Low (Multi-day queue) | 1.0% - 3.0% spread |
| **8. Rebase Desync** | `skim()`, `sync()` | Unsynced AMM Reserve Surplus | $0 | High (Automated Bots) | 100% of skimmed tokens |

---

## 5. Strategic Roadmap for AI-Native DeFi Workspace Integration

Our current architecture runs DEX arbitrage, UniswapX intents, Across relaying, and Aave/Morpho liquidation tracking. To expand into high-conviction, non-congested zero-capital profit streams, the following integrations are prioritized:

1. **Phase 1: Compound Comet Collateral Discount Purchasing (`buyCollateral`)**
   - Add Comet listener on Base (Comet USDC, Comet WETH).
   - When `absorb()` event fires, trigger flashloan calculation: borrow USDC -> call `buyCollateral()` at 5% discount -> sell on Uniswap v3 -> repay flashloan.
   - Zero mempool competition from standard liquidators because the position is already absorbed.
2. **Phase 2: ERC-4626 Vault NAV Mispricing Scanner**
   - Ingest all ERC-4626 vaults on Base and Arbitrum (Peapods, Yearn, Yield-bearing USD).
   - Compute `previewRedeem(1e18)` vs `DEX.getAmountsOut(1e18)`.
   - If spread > 30 bps, execute atomic flashloan redemption cycle.
3. **Phase 3: Across v3 Batch Multicall Gas Harvesting**
   - Bundle 20+ small intent fills on Base/Arbitrum into single `multicall()`, pocketing the protocol's destination gas reimbursement margin.

---

### Locked Sentence
Smart contracts do not only reward liquidators and arbitrageurs; they are engineered with public economic incentives—ranging from automated keeper bounties and Comet collateral absorption to ERC-4626 NAV discount redemptions—that allow zero-capital searchers to extract risk-free on-chain value through atomic execution.
