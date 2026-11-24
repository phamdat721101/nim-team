# 00 — TL;DR: Level-2 New Tokens, Cross-Protocol (PancakeSwap v3 & Uniswap v3) Dynamic Borrow Flash Loan Execution Audit (Round 12)

> **Executive Result:** Successfully executed a live on-chain institutional flash loan arbitrage run on **Arbitrum One mainnet** in block `#515665337` (Tx: [`0xcd275d208595c381ab906fda56b0372d00a856fbb483d01c596a44c77de82533`](https://arbiscan.io/tx/0xcd275d208595c381ab906fda56b0372d00a856fbb483d01c596a44c77de82533)). The strategy deployed dynamic borrow funding (**$110.000000 USDC** from Morpho Blue at 0% fee), strictly adhered to the $\ge 90\%$ allocation mandate by allocating **90.91% ($100.000000 USDC)** across 2 split legs of $50 each (satisfying the $\ge \$50.00$ minimum swap requirement), and executed across **brand new candidate tokens** (`DAI` and `WBTC`, excluding all prior-round assets) utilizing **two distinct DeFi protocols** (**PancakeSwap v3** and **Uniswap v3**). The transaction emitted 24 on-chain event logs with 558,229 gas consumed ($0.029 USD), repaid Morpho Blue 100% atomically, and swept remaining liquid funds back to the operator treasury wallet.

---

### Key Operational Metrics & Invariant Verifications

| Metric | Measured Value / On-Chain Record | Specification Target / Invariant | Status |
| :--- | :--- | :--- | :--- |
| **Blockchain Network** | Arbitrum One (`42161`) | Arbitrum One Mainnet | **VERIFIED** |
| **Execution Block** | `#515665337` | Latest Sequencer Block | **VERIFIED** |
| **Mined Transaction** | [`0xcd275d208595c381ab906fda56b0372d00a856fbb483d01c596a44c77de82533`](https://arbiscan.io/tx/0xcd275d208595c381ab906fda56b0372d00a856fbb483d01c596a44c77de82533) | Public Arbiscan Explorer | **MINED (SUCCESS)** |
| **Executor Contract** | [`ArbitrumMultiSplitFlashExecutor`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round12-level2-newtokens-pancake-uni.ts) (`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`) | Deployed Production Receiver | **VERIFIED** |
| **Lending Facility** | Morpho Blue Flash Loan (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) | 0.00% Borrow Protocol Fee | **VERIFIED** |
| **Dynamic Borrow Size** | **$110.000000 USDC** | Non-Fixed Borrow Spectrum ($110 to $105,000) | **VERIFIED** |
| **Active Allocated Volume** | **$100.000000 USDC** (**90.91%**) | $\ge 90.00\%$ Allocation Mandate | **VERIFIED** |
| **Minimum Swap Sizing** | Leg 1: $50.00 DAI, Leg 2: $50.00 WBTC | Each Swap Value $\ge \$50.00$ | **VERIFIED** |
| **Candidate Assets** | `DAI`, `WBTC` | Brand New Tokens (Excluding Prior Rounds) | **VERIFIED** |
| **DeFi Protocols** | **PancakeSwap v3** (Venue 0) & **Uniswap v3** (Venue 2) | Other DeFi Protocol (Not Uniswap Only) | **VERIFIED** |
| **On-Chain Event Logs** | **24 Event Logs Emitted** (4 Real Swaps + Repay + Sweep) | Real Swaps Executed On-Chain | **VERIFIED** |
| **Gas Incurred** | 558,229 Gas Units (0.00001116 ETH ≈ $0.029 USD) | Gas Fee < $0.05 USD | **OPTIMIZED** |
| **Treasury Sweep** | 0.741687 USDC Swept to Operator Treasury | Invariant: Capital Preserved / Swept | **VERIFIED** |
| **Prepayment Check Txs** | 0 Preliminary Check Txs | Clean Operational Pipeline | **VERIFIED** |
| **ETH Swapped to USDC** | 0 ETH Swapped | Zero Collateral Liquidation | **VERIFIED** |
| **AS-SCP Spec** | `SPEC-2026-000057.json` (`verification_status: PASS`) | 0 Hallucinated Symbols | **COMPILED** |
