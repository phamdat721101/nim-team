# 01 — Deep Solution & Technical Architecture Specification

> *Comprehensive technical, mathematical, and algorithmic architecture for the `n-payment` v0.33.0 On-Chain Position Analysis & Strategy Backtesting Engine.*

---

## 1. Problem Statement: The Triple Dilemma of Leveraged DeFi Credit

Modern institutional and agentic DeFi credit strategies rely heavily on leveraged carry loops. A prime archetype is borrowing a low-yielding stablecoin (e.g., USDC at 4.5%–6.0% borrow APR) to hold a high-yielding fixed-rate discount bond (e.g., Pendle Principal Token at 14.0%–18.0% fixed APY). By looping this position up to 5x leverage, capital allocators achieve 35%–45% net equity APY.

However, running this strategy on isolated lending protocols (Dolomite Margin, Morpho Blue, Silo v2) presents three structural vulnerabilities:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   THE TRIPLE DILEMMA OF ISOLATED LEVERAGED YIELD STRATEGIES                      │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   [ 1. THE DEBT-LOCK PARADOX ]                                                                   │
│   • Collateral C is encumbered by Debt D in isolated 2-asset silo.                               │
│   • Cannot withdraw C without extinguishing D; cannot borrow elsewhere without posting C.       │
│   • Without 100% idle liquid cash, the position is completely frozen.                            │
│                                                                                                  │
│   [ 2. FIXED-MATURITY EXPIRATION CLIFF ]                                                         │
│   • As maturity T approaches, PT trades at par ($1.00) and yield accrual flatlines to 0%.        │
│   • Borrow debt D continues compounding interest at high rates.                                  │
│   • Failure to roll over converts a profitable carry trade into a bleeding negative-carry position│
│                                                                                                  │
│   [ 3. UNMONITORED LTV COMPRESSION & PREDATORY LIQUIDATION ]                                     │
│   • Market volatility or oracle deviation compresses the buffer between LTV and LLTV.            │
│   • Liquidators seize collateral at a 9.5%–15.0% liquidation incentive factor (LIF).             │
│   • The borrower suffers permanent capital loss that could be 100% avoided via atomic rollover.  │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Configurable Multi-Protocol & Multi-Network Abstraction

The v0.33.0 architecture replaces hardcoded market addresses with a **Protocol Adapter Interface** that decouples lending logic from chain and token specifics.

### Supported Protocol Adapters

1. **Dolomite Margin Core (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072` on Arbitrum One):**
   - **Architecture:** dYdX-style multi-market isolated ledger with sub-accounts.
   - **Market Indices:** Global cumulative borrow and supply indices tracked per market via `getMarketCurrentIndex(uint256)`.
   - **Balance Reconstruction:** `getAccountWei((address owner, uint256 number), uint256 marketId)` returns signed balances (positive = collateral, negative = debt).
   - **Wrappers:** Pendle PTs wrapped as `dPT` isolation tokens (`dPT-wstETH`, `dPT-sUSDai`, `dPT-weETH`).

2. **Morpho Blue (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF66C77999499` on Ethereum & Base):**
   - **Architecture:** Minimalist immutable 2-asset isolated lending silos identified by `bytes32 marketId`.
   - **Balance Reconstruction:** `position(bytes32 id, address user)` returns `(supplyShares, borrowShares, collateral)`.
   - **Market State:** `market(bytes32 id)` returns `(totalSupplyAssets, totalSupplyShares, totalBorrowAssets, totalBorrowShares, lastUpdate, fee)`.

3. **Aave v3 Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD` on Arbitrum One):**
   - **Architecture:** Monolithic shared-pool multi-collateral lending.
   - **Balance Reconstruction:** `getUserAccountData(address user)` returns aggregate collateral, debt, borrow capacity, and Health Factor.

4. **Silo v2 (Modular Isolated Lending):**
   - **Architecture:** Dual-asset isolated debt facilities with custom interest rate models.

### Multi-Network Matrix

| Network | Chain ID | Primary RPC | Dolomite Margin | Balancer V2 Vault (0% Flash Fee) | Pendle PT Oracle |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Arbitrum One** | `42161` | `https://arb1.arbitrum.io/rpc` | `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072` | `0xBA12222222228d8Ba445958a75a0704d566BF2C8` | `0xc7F72F3ce10dCD0562799598021eAC43FCa4FB8A` |
| **Ethereum Mainnet** | `1` | `https://eth.llamarpc.com` | — | `0xBA12222222228d8Ba445958a75a0704d566BF2C8` | `0x66a1096C6366b2529274dF4f5D8f56DA60a2CacD` |
| **Base Mainnet** | `8453` | `https://mainnet.base.org` | — | `0xBA12222222228d8Ba445958a75a0704d566BF2C8` | Morpho Custom |

---

## 3. Two-Tier Oracle Resolution Architecture

Spot prices from AMMs are vulnerable to single-block flash loan manipulation. To ensure tamper-proof collateral valuation, `n-payment` implements a **Two-Tier Resilient Oracle Engine**:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                             TWO-TIER RESILIENT ORACLE PIPELINE                                   │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   [ Tier 1: Pendle PT TWAP Oracle ] ─────────► getPtToAssetRate(market, 900 seconds)             │
│   • Filters short-term AMM slippage & flash loan price manipulation.                             │
│   • Measures continuous time-weighted discount: Rate_pt_to_asset = P_pt / P_underlying           │
│                                                                                                  │
│   [ Tier 2: Chainlink Macro Price Feed ] ────► latestRoundData()                                 │
│   • Validates updatedAt against staleness ceiling (heartbeat <= 3600 seconds).                  │
│   • Formats underlying asset price to USD: P_underlying_usd                                      │
│                                                                                                  │
│   [ Synthesis: Collateral Price Calculation ]                                                    │
│   $$P_{\text{PT/USD}} = \text{Rate}_{\text{PT/Underlying}} \times P_{\text{Underlying/USD}}$$     │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Mathematical Definitions

1. **Collateral Valuation:**
   $$\text{Collateral}_{\text{USD}} = \text{CollateralUnits} \times P_{\text{PT/USD}}$$
2. **Dynamic Debt Valuation:**
   $$\text{Debt}_{\text{USD}} = (\text{BorrowShares} \times \text{CumulativeBorrowIndex}) \times P_{\text{DebtToken/USD}}$$
3. **Health Factor ($HF$):**
   $$HF = \frac{\text{Collateral}_{\text{USD}} \times \text{LLTV}}{\text{Debt}_{\text{USD}}}$$
   *where $\text{LLTV}$ is the Liquidation Loan-to-Value (e.g., $0.86$ on Dolomite and Morpho).*

---

## 4. Five-Stage Ephemeral Simulation & Backtesting Engine

The backtesting engine uses Foundry's Anvil to spin up a deterministic, zero-cost, ephemeral fork of the target blockchain at an exact pinned block.

```mermaid
flowchart TD
    A["Stage 1: State Snapshot\nCapture live on-chain balances, indices, and TWAP rates"] --> B["Stage 2: Ephemeral Fork Setup\nSpawn Anvil with --fork-url, impersonate borrower, fund gas"]
    B --> C["Stage 3: Stress Scenario Matrix\nExecute Replay, Oracle Shocks, and Pull-to-Par Warps"]
    C --> D["Stage 4: Strategy Execution Loop\nEvaluate trigger rules (HF <= 1.12, TTM <= 24h)\nExecute Balancer V2 0% flash loan rollover"]
    D --> E["Stage 5: Performance Metrics Evaluation\nCompute Net PnL, Max Drawdown, Drag Ratio, Carry Yield"]
```

### Stage Details

- **Stage 1: State Snapshot (`capture_live_state`):**
  Uses Multicall3 on Arbitrum One (`0xcA11bde05977b3631167028862bE2a173976CA11`) to read:
  - `collateral_amount_wei`
  - `borrow_shares_wei`
  - `current_borrow_index`
  - `pendle_market_total_pt` and `pendle_market_total_sy`
  - `pendle_last_ln_implied_rate`
  - `underlying_oracle_price` and `debt_oracle_price`

- **Stage 2: Ephemeral Fork Setup (`initialize_local_testbed`):**
  Spawns `anvil --fork-url <RPC> --fork-block-number <BLOCK> --port 8545`. Calls `anvil_impersonateAccount` to execute transactions as the borrower, and `anvil_setBalance` to supply 1 ETH for execution gas.

- **Stage 3: Stress Scenario Matrix (`generate_simulation_vectors`):**
  1. `SCENARIO_HISTORICAL_REPLAY`: Replays trailing 50,000 blocks to detect trigger sensitivity against historical rate and price volatility.
  2. `SCENARIO_ORACLE_SHOCK`: Injects progressive price drops `[-5%, -10%, -15%, -20%, -25%]` to verify that defensive rollovers trigger before liquidations occur.
  3. `SCENARIO_PULL_TO_PAR_WARP`: Injects time advances `[+7d, +14d, +30d]` via `evm_increaseTime` to simulate expiration cliffs and trigger forward epoch rollovers.

- **Stage 4: Strategy Execution Loop (`simulate_strategy_rules`):**
  - **Rule 1 (Defensive Flash Rollover):** When $HF \le 1.12$, flash borrow 100% debt from Balancer V2 (0% fee), repay old market debt, withdraw collateral, migrate to the target pool, re-borrow at conservative 70% LTV, and repay the flash loan.
  - **Rule 2 (Epoch Extension Roll):** When $TTM \le 86,400s$ (24 hours), redeem maturing PT at par 1:1, purchase new forward-epoch PT, and roll the loan.

- **Stage 5: Performance Metrics Evaluation (`compute_quant_metrics`):**
  Computes quantitative KPIs against strict institutional acceptance criteria:
  - $\text{Net PnL} = \text{Final Equity} - \text{Initial Equity} - \text{Cumulative Gas} - \text{Flash Fees} > 0$
  - $\text{Drag Ratio} = \frac{\text{Cumulative Gas} + \text{Flash Fees}}{\text{Gross Yield}} < 0.15$
  - $\text{Min Health Factor Observed} > 1.02$

---

## 5. Atomic 8-Hop Execution Architecture & Interest Drift Defense

In isolated lending architectures, executing a loan rollover sequentially across multiple transactions is impossible due to the Debt-Lock Paradox. The engine synthesizes an atomic **8-Hop Execution Sequence** bundled inside a single flash loan callback:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                        ATOMIC 8-HOP FLASH ROLLOVER EXECUTION FLOW                                │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   (1) FLASH_BORROW         ──► Borrow D_flash USDC from Balancer V2 Vault (0% Flash Fee)         │
│            │                                                                                     │
│            ▼                                                                                     │
│   (2) REPAY_OLD_DEBT       ──► Dolomite.repay(Market_USDC, D_flash)                              │
│            │                   [Dynamic on-chain query wipes active debt to $0.00]               │
│            ▼                                                                                     │
│   (3) WITHDRAW_COLLATERAL  ──► Dolomite.withdraw(Market_PT, Collateral_Units)                   │
│            │                   [100% unencumbered PT retrieved]                                  │
│            ▼                                                                                     │
│   (4) REDEEM_PT_AT_PAR     ──► PendleRouter.redeemPyToToken(Matured_PT, 1:1 Par)                 │
│            │                   [Only executed if TTM <= 0]                                       │
│            ▼                                                                                     │
│   (5) SWAP_NEW_PT          ──► PendleAMM.swapExactTokenForPt(Underlying, Next_Epoch_PT)          │
│            │                   [Locks forward fixed discount yield]                              │
│            ▼                                                                                     │
│   (6) SUPPLY_NEW_COLLATERAL──► Dolomite.deposit(Next_Market_PT, New_PT_Units)                    │
│            │                   [Pledges fresh collateral to new market]                          │
│            ▼                                                                                     │
│   (7) BORROW_NEW_DEBT      ──► Dolomite.borrow(Market_USDC, Target_LTV_Debt)                    │
│            │                   [Draws fresh cash at safe 70% target LTV]                         │
│            ▼                                                                                     │
│   (8) SETTLE_FLASH_LOAN    ──► BalancerVault.transfer(D_flash)                                   │
│                                [Flash loan repaid in full; leftover funds refunded to user]      │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### The Dynamic Interest Drift Defense
In traditional scripts, callers pass a pre-computed static repayment amount:
$$\text{StaticRepay} = 103,461.20\text{ USDC}$$
If block mining is delayed by 1 block, compound interest accrues:
$$\text{LiveDebt} = 103,461.24\text{ USDC}$$
The static transfer leaves a **$0.04 micro-dust debt balance**. In isolated vaults, a non-zero debt balance strictly reverts `withdrawCollateral()`.

**The Solution:** The synthesized contract execution always queries live dynamic debt on-chain inside the callback:
```solidity
// Dynamic debt resolution inside Balancer flash loan callback
(bool sign, uint256 liveDebtWei) = dolomiteMargin.getAccountWei(borrowerAccount, debtMarketId);
require(!sign, "Account has no debt");
dolomiteMargin.repay(borrowerAccount, debtMarketId, liveDebtWei);
```
This guarantees zero micro-dust debt lockouts and 100% single-block execution safety.
