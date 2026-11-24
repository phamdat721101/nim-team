# 04 — PRD: OpenX Autonomous Flashloan Engine

- **Document Version:** 2.0.0
- **Status:** APPROVED (Post Gstack Quality Gate: 43/45)
- **Target Network:** Arbitrum One (`Chain ID: 42161`) / Linea (`59144`) / Status Network (`49986`)
- **Primary Objective:** Deliver an autonomous, zero-hardcode flashloan liquidation and arbitrage engine capable of capturing $\ge \$50.00\text{ USD}$ net profit per transaction.

---

## 1. Problem Statement & Architecture

### The Problem
Past implementations (Continuations 1–16) failed to execute profitable trades because:
1. They monitored a static array of 13 borrowers, missing 99.9% of market liquidations.
2. They relied on circular AMM swaps where pool fees exceeded spatial spreads.
3. They lacked an on-chain Quoter solver to bridge observational records with executable calldata.
4. They used hardcoded prices (`WETH_PRICE_USD = 2720`) and fixed borrow tiers.

### The Solution: OpenX Engine Architecture
The OpenX Engine replaces static scripts with a 6-layer autonomous pipeline:

```mermaid
flowchart TD
    subgraph Discovery ["1. Dynamic Discovery Layer"]
        A1[Aave v3 Borrow Indexer] -->|Multicall3 HF Scan| D1[At-Risk Candidate Store]
        A2[Morpho Blue Market Indexer] -->|Oracle Price Check| D1
    end

    subgraph Valuation ["2. Real-Time Valuation & Sizing"]
        D1 --> B1[Chainlink / Pyth Price Feeds]
        B1 --> B2[Dynamic Close Factor Resolver]
        B2 -->|Exact Debt & Collateral Sizing| B3[Optimal Liquidation Parameters]
    end

    subgraph Solver ["3. Routing & Quoter Solver"]
        B3 --> C1[Uniswap v3 Quoter v2]
        B3 --> C2[Camelot v3 Quoter]
        B3 --> C3[Curve Pool Quoter]
        C1 & C2 & C3 --> C4[Convex Split Routing Optimizer]
    end

    subgraph Bridge ["4. Calldata Transformer Bridge"]
        C4 --> E1[Encode executeFlashLiquidation Calldata]
        E1 --> E2[Pre-Flight Fork Simulator]
    end

    subgraph Execution ["5. Zero-Revert Execution & Routing"]
        E2 -->|Verified Net Profit >= $50| F1[Private Sequencer / Flashbots Protect]
        E2 -->|Failed Simulation / Revert| F2[Discard & Log Telemetry]
        F1 --> G1[Arbitrum Nitro Mined Block]
        G1 --> G2[Profits Swept to Treasury]
    end
```

---

## 2. Core Functional Requirements (FR)

### FR-01: Dynamic Borrower & Market Indexer
- **Requirement:** The system MUST discover all borrowers on Aave v3 and Morpho Blue without hardcoded address lists.
- **Specification:**
  1. **Aave v3 Indexing:**
     - Query Aave v3 `Borrow` event logs over rolling 50,000-block windows.
     - Store unique borrower addresses in a local SQLite/DuckDB index.
     - Execute batched `getUserAccountData(address)` queries via `Multicall3` (`0xcA11bde05977b3631167028862bE2a173976CA11`) in chunks of 200 accounts.
     - Flag all accounts with $HF \le 1.1000$ for high-frequency monitoring (every block).
  2. **Morpho Blue Indexing:**
     - Query `CreateMarket` and `Borrow` events on Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`).
     - Query the market's registered oracle contract via `price()` to compute real-time Loan-to-Value (LTV).
     - Flag positions where $\text{Collateral} \times \text{Price} \times \text{LLTV} < \text{Borrowed Assets}$.

### FR-02: Live Multi-Source Oracle & Pricing Engine
- **Requirement:** Zero hardcoded asset prices (`WETH_PRICE_USD` is prohibited).
- **Specification:**
  1. Retrieve live asset prices via Chainlink Aggregator v3 on Arbitrum One:
     - `ETH/USD`: [`0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612`](https://arbiscan.io/address/0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612)
     - `BTC/USD`: [`0x0c9973e3650226A0fA23e8006dE30A175B463F8B`](https://arbiscan.io/address/0x0c9973e3650226A0fA23e8006dE30A175B463F8B)
     - `ARB/USD`: [`0xb2A824237d1bbE443e2645603c5157b850dcaebF`](https://arbiscan.io/address/0xb2A824237d1bbE443e2645603c5157b850dcaebF)
  2. Enforce staleness check: reject any price feed where `block.timestamp - updatedAt > 3600 seconds`.
  3. Convert all collateral and debt values dynamically using live oracle prices.

### FR-03: Dynamic Close Factor & Debt Sizing
- **Requirement:** Accurately calculate the maximum legal liquidation repayment amount.
- **Specification:**
  1. For Aave v3:
     - If $HF \ge 0.9500$: $\text{Close Factor} = 50\%$. Max repayable debt is $50\%$ of total variable debt.
     - If $HF < 0.9500$: $\text{Close Factor} = 100\%$. Max repayable debt is $100\%$ of total variable debt.
  2. For Morpho Blue:
     - Close factor is governed by market configuration; determine exact repayable amount up to borrower debt shares.
  3. Query `getUserReserveData()` to determine the exact token balances and decimals of the borrower's debt and collateral assets.

### FR-04: Multi-Venue Convex Collateral Unwinder
- **Requirement:** Unwind seized collateral across multiple DEXs to minimize slippage.
- **Specification:**
  1. Query Uniswap v3 Quoter v2 (`0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6`) and Camelot v3 Quoter.
  2. Compute price impact for size $S$:
     $$\text{Slippage}(S) = \frac{|\text{Quote}(S) - S \times P_{\text{Oracle}}|}{S \times P_{\text{Oracle}}}$$
  3. If optimal route requires splitting, divide the swap: e.g., 60% via Uniswap v3 (0.05% fee pool) and 40% via Camelot v3.
  4. Ensure expected net proceeds after swap cover the flashloan principal + fee + $\$50.00$ profit.

### FR-05: Calldata Transformer Bridge
- **Requirement:** Automatically transform declarative `ScanOpportunity` records into executable EVM calldata.
- **Specification:**
  1. Implement `LiquidationCalldataTransformer`:
     ```typescript
     export function buildLiquidationPlan(
       opportunity: ScanOpportunity,
       oraclePrices: Record<Address, bigint>,
       optimalRoute: DexRoute
     ): AllocationPlan {
       const callData = encodeFunctionData({
         abi: FLASH_EXECUTOR_ABI,
         functionName: 'executeFlashLiquidation',
         args: [{
           debtToken: opportunity.debtToken,
           debtAmount: opportunity.repayableDebtWei,
           collateralToken: opportunity.collateralToken,
           insolventUser: opportunity.borrower,
           dexPoolFee: optimalRoute.poolFee,
           minProfit: optimalRoute.minProfitWei
         }]
       });
       return { id: opportunity.id, target: FLASH_EXECUTOR_ADDRESS, callData, borrowAmountWei: opportunity.repayableDebtWei };
     }
     ```

### FR-06: Pre-Flight Fork Simulator & Private Routing
- **Requirement:** Eliminate on-chain transaction reverts and frontrunning.
- **Specification:**
  1. Prior to signing, simulate execution via `eth_call` with state overrides:
     - Verify contract emits `LiquidationExecuted`.
     - Verify the contract's net profit meets or exceeds `MIN_NET_PROFIT_USD`.
  2. If simulation passes, sign transaction using `OPERATOR_PRIVATE_KEY`.
  3. Broadcast directly to the **Arbitrum Nitro Sequencer private RPC** or **Flashbots Protect** (`https://rpc.flashbots.net?bundle=arbitrum`).
  4. Never transmit execution calldata across public p2p mempools.

---

## 3. Configuration & Environment Schema

```typescript
export interface OpenXFlashloanConfig {
  chainId: number;                // 42161 (Arbitrum), 59144 (Linea), 49986 (Status)
  rpcUrl: string;                 // Private / Dedicated Alchemy or Infura endpoint
  privateRelayUrl?: string;       // Flashbots / Sequencer direct endpoint
  executorAddress: Address;       // Deployed FlashLoanExecutor contract
  treasuryAddress: Address;       // Address where realized profits are swept
  operatorPrivateKey: Hex;        // 32-byte signing key (held in secure keystore)
  minNetProfitUsd: number;        // Minimum threshold (default: 50.0)
  maxGasUsd: number;              // Max gas ceiling (default: 2000.0)
  maxPriceImpactBps: number;      // Maximum allowable DEX slippage (default: 200 bps)
  scanWindowBlocks: number;       // Rolling block depth for borrow logs (default: 50000)
}
```

---

## 4. Verification & Acceptance Criteria

| Criteria ID | Verification Method | Acceptance Standard |
|---|---|---|
| **AC-01** | Multicall3 Indexer Smoke Test | Successfully fetches and computes health factors for $\ge 1,000$ active Aave borrowers in $< 5.0\text{ seconds}$. |
| **AC-02** | Zero-Hardcode Lint Gate | AST grep verifies zero instances of hardcoded USD prices or borrower address arrays in `src/`. |
| **AC-03** | Close Factor Expansion Test | Unit test proves close factor dynamically switches from $50\%$ to $100\%$ when borrower $HF < 0.9500$. |
| **AC-04** | Fork Simulation Revert Gate | Anvil fork test verifies that an attempted liquidation on a healthy borrower ($HF = 1.02$) is aborted prior to broadcast. |
| **AC-05** | Private Routing Confirmation | Integration test verifies transaction broadcast HTTP POST headers point exclusively to the private relay URL. |
