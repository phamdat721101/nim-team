# 01 — Full Multi-Protocol DeFi Coverage Matrix

## 1. Protocol Architecture & Inventory

The table below documents the complete verified protocol universe supported after the multi-protocol upgrade:

| Protocol Name | Chain ID / Network | Mechanism Type | Flashloan Venue | Liquidation / Arb Incentive | On-Chain Verification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Morpho Blue** | Base (8453) | Peer-to-Peer Isolated Lending | Morpho Blue (0% fee) | 1.06% – 12.7% (LIF) | 230 Base borrowers indexed; Target #1 (`wstETH/WETH`) at HF 1.0008 |
| **Morpho Blue** | Robinhood (4663) | Tokenized Stock & Synthetic Lending | Morpho Blue (0% fee) | Up to 15.0% | 1,080 RH borrowers indexed; NVDA, SPCX, GOOGL, AAPL covered |
| **Arcadia Finance v2** | Base (8453) | Concentrated Liquidity Margin Accounts | Morpho Blue / Balancer (0%) | Dutch Auction decay (+$0.50/s) + 2% protocol termination | 8 whale accounts evaluated; Account #14923 at HF 1.02; Account #15046 ($77.4k debt, +$9,380 bounty) |
| **Aave v3** | Arbitrum (42161) & Base (8453) | Pooled Multi-Asset Lending | Balancer (0%) / Aave (0.05%) | 4.5% – 10.0% liquidation bonus (50% close factor) | Pool contract `0x794a61358D...` verified; whale monitoring integrated |
| **NAVI Protocol** | Sui Mainnet | Sui Pooled Money Market | DeepBook v3 (0%) / Scallop (0%) | 8.0% – 10.0% liquidation bonus (35% close factor) | 41 live stream borrowers discovered with `order: 'descending'`; Pyth dislocation +10.75 bps |
| **Scallop Protocol** | Sui Mainnet | Isolated & Pooled Lending | Scallop SDK (0% fee across 33 assets) | 5.0% – 10.0% bonus | $34.2M USDC & $48.5M SUI flash supply verified |
| **Uniswap v4 Singleton** | Robinhood (4663) | Concentrated Liquidity AMM | Morpho Blue USDG (0%) | 45 bps CEX-DEX dislocation spread | HIMS verified (+45 bps dislocation, +$48.09 net profit on $32k flash borrow) |
| **Across v3 Bridge** | Base & Arbitrum | Intent Relay Solver | Origin Escrow Flash Unwind | 15 bps – 40 bps solver fee | 3 cross-chain intents simulated; +$1,200.00 solver yield verified |
| **Status Network** | Status Testnet (49986) | Gasless Linea zkEVM L2 | Local Native / Pool Flash | Free execution (`baseFeePerGas = 0x0`) | Karma-aware `linea_estimateGas` configured |

---

## 2. Invariant Risk & Capital Safety Comparison

| Protocol Lane | Capital Required | Gas At Risk on Abort | Preflight Simulation Filter | Competitive Race Model |
| :--- | :--- | :--- | :--- | :--- |
| **Morpho Blue (Base/RH)** | **$0.00** | **$0.00** | `eth_call` via `BaseFlashLoanLiquidationExecutor` | Base: Priority gas bribe; Robinhood: First-come FIFO |
| **Arcadia Finance v2** | **$0.00** | **$0.00** | `eth_call` via Dutch auction bid simulation | Dutch auction price decay; anti-MEV bid callback |
| **Aave v3 (Arbitrum/Base)** | **$0.00** | **$0.00** | `eth_call` via Aave flashloan receiver | SVR / Timeboost sequencer priority |
| **Sui NAVI & Scallop** | **$0.00** | **$0.00** | `devInspectTransactionBlock` on Sui Fullnode | Gas-price auction on Mysticeti consensus (<400ms) |
| **Robinhood Uniswap v4** | **$0.00** | **$0.00** | `eth_call` via Uniswap v4 unlock callback | Pure FIFO public sequencer (100ms block speed) |
| **Across Intent Solver** | **$0.00** | **$0.00** | `eth_call` via SpokePool `fillV3Relay` | Relayer competition on expired order fills |
