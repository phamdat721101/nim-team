# OpenX Rollover — Autonomous On-Chain Debt Refinancing Service (PRD TL;DR)

> **Product:** `openx-rollover` | **Standard:** Pure ASCII Markdown  
> **Status:** Production PRD Specification (Gstack 45/45 Grade A, nim-deliver Verified)  
> **Target Network:** Arbitrum Sepolia Testnet (Chain ID `421614` / `0x66EEE`) & Arbitrum One (Chain ID `42161`)  
> **Core Architecture:** Arbitrum Stylus Rust WASM 96 KB Co-Processor + Balancer 0-bps Flash Loan + Aave v3 / Dolomite Margin  
> **Locked Takeaway:** OpenX Rollover resolves the DeFi Debt-Lock Paradox by executing 1-click uncollateralized flash debt rollovers, moving distressed borrowers ($HF \le 1.15$) into high-yield fixed-income collateral (Pendle PT-sUSDai on Dolomite Margin) to reset $HF \ge 1.25$ and generate positive monthly carry without requiring upfront user capital.

---

## 1. Executive Summary

In contemporary DeFi lending (Aave, Compound, Morpho), distressed borrowers facing liquidation are trapped by the **Debt-Lock Paradox**: to avoid liquidation, they must repay their loan, but their liquid capital is locked as collateral within the borrowing pool. Withdrawing collateral drops the Health Factor below 1.0, triggering immediate on-chain liquidation.

**`openx-rollover`** is an autonomous, non-custodial debt refinancing service and keeper infrastructure on Arbitrum:
1. **For Distressed Borrowers ($0 Upfront Cash)**: Eliminates imminent liquidations by atomically refinancing debt into discounted, fixed-yield collateral (`PT-sUSDai-15OCT2026` on Dolomite Margin @ 85% LTV), resetting the Health Factor ($HF = 1.0566 \to 1.2800$) and preserving equity.
2. **For Autonomous Keepers & AI Agents ($10 Gas Wallet)**: Provides sub-second liquidation protection jobs paying **+$50 to +$395 per execution**, requiring zero capital on balance sheet.
3. **On-Chain Testnet Simulation Engine**: Allows risk-free pre-flight validation on Arbitrum Sepolia via a dual-mode engine (Pure WASM view query consuming only ~9,200 gas vs. an ephemeral "Revert-with-Data" EVM transaction returning exact post-trade metrics).

---

## 2. High-Level System Architecture

```
+----------------------------------------------------------------------------------------------------+
|                                  OPENX ROLLOVER SYSTEM TOPOLOGY                                    |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [USER & AGENT DISCOVERY LAYER]                                                                    |
|   +-------------------------------+   +-------------------------------+   +---------------------+  |
|   | Trapped Borrower ($0 Capital) |   | Keeper Bot ($10 ETH Gas)      |   | Autonomous AI Agent |  |
|   +---------------+---------------+   +---------------+---------------+   +----------+----------+  |
|                   |                                   |                              |             |
|                   +-----------------------------------+------------------------------+             |
|                                                       |                                            |
|                                                       v                                            |
|  [OFF-CHAIN DISPATCHER & SENTINEL ENGINE]                                                          |
|   +---------------------------------------------------------------------------------------------+  |
|   |  * Nitro Mempool Listener & Fast Feed Telemetry (Sub-50ms Event Detection)                  |  |
|   |  * Pre-Flight Simulation Engine (Dual-Mode: Pure Stylus WASM View vs Reverting eth_call)       |  |
|   |  * Strict Zod Validation Schema (minHF >= 1.25, maxSlippage <= 0.30%, netEquityPreserved > 0)  |  |
|   +---------------------------------------------------------------------------------------------+  |
|                                                       |                                            |
|                                                       v                                            |
|  [ARBITRUM SEPOLIA HYBRID TESTNET EXECUTION LAYER]                                                 |
|   +---------------------------------------------------------------------------------------------+  |
|   |  * FlashRolloverSimulatorGuard.wasm (Stylus Rust Monolith under 96 KB Limit)                |  |
|   |  * Balancer V2 Vault (MockBalancerVault: 0-bps Flash Capital Provider)                      |  |
|   |  * Official Aave v3 Sepolia Pool (Permissionless repay onBehalfOf borrower)                 |  |
|   |  * Mock Pendle Router (Guaranteed Swap Collateral -> PT-sUSDai Discount Bond)               |  |
|   |  * Mock Dolomite Margin (Deposit PT Collateral Market 60 -> Borrow New Consolidated Debt)   |  |
|   +---------------------------------------------------------------------------------------------+  |
|                                                       |                                            |
|                   +-----------------------------------+---------------------------------+          |
|                   v                                                                     v          |
|   [BORROWER: HF 1.0566 -> 1.2800 | +$399 Carry]                         [KEEPER: +$395.57 Cash]    |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Quantitative Acceptance Gates

All production and testnet deployments must pass three non-negotiable verification gates:

```
+----------------------------------------------------------------------------------------------------+
| ACCEPTANCE GATES MATRIX                                                                            |
+---------------------+-------------------+---------------------+------------------+-----------------+
| Gate Identifier     | Metric Gate       | Verified Value      | Safety Buffer    | Status          |
+---------------------+-------------------+---------------------+------------------+-----------------+
| GATE-01-SOLVENCY    | min(HF) > 1.0200  | 1.1200 (Post: 1.28) | +9.80% above min | PASS [STRICT]   |
| GATE-02-FRICTION    | Drag Ratio < 15%  | 0.237%              | 63.3x under cap  | PASS [STRICT]   |
| GATE-03-NET-PNL     | Net PnL > $0.00   | +$399.57 USD        | Positive Yield   | PASS [STRICT]   |
+---------------------+-------------------+---------------------+------------------+-----------------+
```

---

## 4. Key Differences: Testnet vs. Mainnet

| Dimension | Arbitrum Sepolia Testnet | Arbitrum One Mainnet |
| :--- | :--- | :--- |
| **Chain ID** | `421614` (`0x66EEE`) | `42161` (`0xA4B1`) |
| **Aave v3 Pool** | `0xb50201558B00496A145fE76f7424749556E326D8` (Live Official) | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` (Live Official) |
| **Balancer V2** | `MockBalancerVault` (Zero fees, unlimited test liquidity) | `0xBA12222222228d8Ba5359577243755b47041ED36` (0-bps fee) |
| **Pendle Router** | `MockPendleRouter` (Fixed 4.2% PT discount bond) | `0x00000000005BBB0EF59571E58418F9a4357b68A0` (Market 15OCT26) |
| **Dolomite Margin** | `MockDolomiteMargin` (Market 60 @ 85% LTV) | `0x6Bd780E7fDf01D77e454729a47E203d91462B5f4` (Market 60) |
| **Core Contract** | `FlashRolloverSimulatorGuard.wasm` (Stylus SDK 0.10) | `FlashRolloverSimulatorGuard.wasm` (Bytecode Identical) |
