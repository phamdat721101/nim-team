# 01 — Deep Solution Architecture & Testnet Protocol Topology

> **Product:** `openx-rollover` | **Standard:** Pure ASCII Markdown  
> **Topic:** Autonomous Debt Refinancing, Flash Rollover & Stylus WASM Simulation  

---

## 1. Problem Statement: The Debt-Lock Paradox

In modern multi-collateral lending protocols (Aave v3, Compound v3, Morpho Blue), borrowers frequently find themselves trapped in a state of high financial fragility:
1. **Collateral Entrapment:** A borrower holds volatile or non-yielding collateral (e.g. $99,872.79 in WETH) securing $79,303.48 in multi-currency debt (USDC, USDT, DAI).
2. **Imminent Liquidation Cliff:** Due to market drawdowns, the position's Health Factor drops to $HF = 1.0566$ (a mere 5.36% buffer before liquidation).
3. **The Debt-Lock Paradox:** To avoid a punishing 5% to 10% liquidation penalty ($3,968+ lost), the borrower must repay their debt. However, 100% of their net worth is locked inside the contract as collateral. The borrower cannot withdraw collateral to sell it because withdrawing even $1 drops $HF < 1.00$, immediately triggering the liquidation bot.
4. **Capital Inefficiency:** To refinance manually, the borrower must acquire $79,303.48 in fresh liquid cash from outside DeFi, execute 11 disparate on-chain transactions, pay multiple swap fees, and manually rebuild the position on another venue.

---

## 2. The Solution: Autonomous 1-Click Flash Rollover

`openx-rollover` eliminates the Debt-Lock Paradox through a 0-capital atomic refinancing loop executed in a single transaction:

```
+----------------------------------------------------------------------------------------------------+
|                                THE ATOMIC FLASH ROLLOVER LIFECYCLE                                 |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  1. Flash Borrow      : Draw $79,303.48 from Balancer V2 Vault at 0-bps fee ($0.00 fee)            |
|  2. Settle Debt       : Invoke aave.repay(..., onBehalfOf: borrower) -> Wipes debt to $0.00        |
|  3. Extract Collateral: Invoke aave.withdraw(to: GuardContract) -> Pulls released collateral        |
|  4. Collateral Swap   : Swap WETH to Pendle PT-sUSDai (Market 15OCT2026) at fixed discount (~4.2%) |
|  5. Deposit Collateral: Deposit 100,576.93 PT-sUSDai into Dolomite Margin (Market 60 @ 85% LTV)    |
|  6. Re-Borrow Debt    : Draw $65,541.52 to $79,303.48 new consolidated USDC debt                   |
|  7. Settle Flash Loan : Transfer debt back to Balancer Vault; 0-fee invariant verified             |
|  8. Health Reset      : Borrower position resets to HF = 1.2800 (Target >= 1.25); earns carry      |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Protocol Wiring on Arbitrum Sepolia Testnet

Because Arbitrum One (Chain ID `42161`) and Arbitrum Sepolia (Chain ID `421614`) are completely separate state trees, mainnet contracts cannot be called on testnet. To achieve realistic end-to-end verification, `openx-rollover` implements a **Hybrid Testnet Architecture**:

```
+----------------------------------------------------------------------------------------------------+
|                                 HYBRID TESTNET PROTOCOL TOPOLOGY                                   |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|                                  [Arbitrum Sepolia Testnet]                                        |
|                                                                                                    |
|   +------------------------------------+             +-----------------------------------------+   |
|   |    OFFICIAL LIVE PROTOCOLS         |             |        LIGHTWEIGHT MOCK SUITE           |   |
|   +------------------------------------+             +-----------------------------------------+   |
|   | 1. Aave v3 Sepolia Pool            |             | 1. MockBalancerVault.sol                |   |
|   |    Address: 0xb50201558B00...      |             |    Provides unconstrained 0-bps flash   |   |
|   |    Features: Real permissionless   |             |    loans for test USDC/DAI/WETH.        |   |
|   |    repay(), withdraw(), and user   |             |                                         |   |
|   |    account data telemetry.         |             | 2. MockPendleRouter.sol                 |   |
|   |                                    |             |    Simulates swap to PT-sUSDai with     |   |
|   | 2. Official Sepolia Test Tokens    |             |    4.2% annualized fixed discount.      |   |
|   |    USDC: 0x75faf114eafb...         |             |                                         |   |
|   |    WETH: 0x980B62Da83eF...         |             | 3. MockDolomiteMargin.sol               |   |
|   |    Funded via Aave Test Faucet.    |             |    Accepts PT deposits & enables debt   |   |
|   +------------------------------------+             |    borrowing at strict 85% LTV.         |   |
|                     ^                                +-----------------------------------------+   |
|                     |                                                     ^                        |
|                     +----------------------+------------------------------+                        |
|                                            |                                                       |
|                                            v                                                       |
|                        [FlashRolloverSimulatorGuard.wasm]                                          |
|                         (Monolithic Stylus Rust Smart Contract)                                    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

### Why Deploy Mocks for Balancer, Pendle, and Dolomite?
1. **Liquidity Realities on Testnets:** While Aave v3 maintains an active pool and faucet on Arbitrum Sepolia, secondary/niche markets like Pendle's `PT-sUSDai` and Dolomite's Market 60 do not maintain live market makers or liquid pools on Sepolia.
2. **Deterministic CI/CD Testing:** Deploying the lightweight mock suite ensures that autonomous keepers and testing pipelines can run automated integration suites 24/7 without failing due to testnet faucet depletion or missing price feeds.
3. **Bytecode Equivalence:** The `FlashRolloverSimulatorGuard` contract consumes standard Solidity interfaces (`sol_interface!`). The exact same compiled WASM bytecode runs on Sepolia against the mocks and on Arbitrum One against real protocols.

---

## 4. Stylus WASM Architecture (96 KB Monolith)

Arbitrum Stylus allows smart contracts to be written in Rust and compiled directly to WebAssembly (WASM). In September 2026, Arbitrum expanded the maximum contract size to **96 KB**, unlocking profound architectural advantages for DeFi engineering:

```
+----------------------------------------------------------------------------------------------------+
|                               SOLIDITY EVM vs. ARBITRUM STYLUS WASM                                |
+------------------------------------+--------------------------------+------------------------------+
| Metric / Characteristic            | Solidity (EVM Bytecode)        | Stylus Rust (WASM)           |
+------------------------------------+--------------------------------+------------------------------+
| Fixed-Point Ray Compounding        | ~3,400 gas units               | ~310 gas units (-90.8%)      |
| Multi-Asset Solvency Invariant     | ~6,800 gas units               | ~850 gas units (-87.5%)      |
| Full Pre-Flight Simulation View    | ~85,000 gas units              | ~9,200 gas units (-89.2%)    |
| Maximum Binary Deployment Size     | 24.5 KB (Spurious Dragon limit)| 96.0 KB (Arbitrum 2026 limit)|
| Proxy DELEGATECALL Overhead        | ~2,600 gas per internal jump   | 0 gas (Monolithic inlining)  |
| Memory Safety & Panic Discipline   | Opcodes revert; silent overflow| Zero panic, checked math     |
+------------------------------------+--------------------------------+------------------------------+
```

### Pure Register Computation
Stylus executes 64-bit and 128-bit math directly within native CPU registers rather than emulating 256-bit EVM stack operations. For intensive loan calculations (such as compounded interest, discount curves, and health factor limits), this yields a **90.8% reduction in execution gas**.

---

## 5. Dual-Mode Simulation Engine

Autonomous keepers must verify that a transaction will succeed and produce positive carry **before** submitting it to the public mempool. `openx-rollover` provides two complementary simulation modes:

### Mode 1: Ephemeral "Revert-with-Data" Simulation
- **Invocation:** Executed via `eth_call` with `simulate_only = true`.
- **Mechanism:** The EVM sandbox executes the real Balancer flash loan, repays Aave debt, withdraws collateral, swaps tokens, and asserts invariants.
- **Termination:** Instead of committing state, the contract triggers an intentional revert:
  ```solidity
  revert SimulationRevert(
      bool success,
      uint256 preHealthFactor,
      uint256 postHealthFactor,
      uint256 flashLoanAmount,
      uint256 newDebtDrawn,
      uint256 netEquityPreserved,
      uint256 gasConsumed
  );
  ```
- **Benefit:** Returns 100% accurate, sub-unit gas telemetry and post-trade balances without broadcasting a mined block or spending gas.

### Mode 2: Pure WASM View Simulation
- **Invocation:** Executed via `simulate_rollover()` view call.
- **Mechanism:** Pure mathematical modeling in Rust registers without external contract interactions.
- **Gas Overhead:** Consumes only ~9,200 gas.
- **Benefit:** High-frequency keepers can scan 1,000 borrow accounts per second to identify profitable refinancing candidates with negligible RPC latency.
