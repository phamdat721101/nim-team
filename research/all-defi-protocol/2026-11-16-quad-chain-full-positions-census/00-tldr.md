# 00 — TL;DR: Quad-Chain Full Positions Census (Arbitrum, Robinhood, Sui & Base)

## Executive Summary

To eliminate single-chain bias, we expanded the surveillance infrastructure to encompass the **complete borrower universe across Arbitrum One, Robinhood Chain, and Sui Mainnet**, alongside Base. 

Analyzing the live on-chain registry ([`scripts/logs/borrower-registry.json`](file:///Users/phamdat/biz-team/bd-team/scripts/logs/borrower-registry.json), 4,293 active loans) and real-time Sui `BorrowEvent` streams reveals **massive, high-conviction liquidation targets on Arbitrum, Robinhood, and Sui that rival or exceed Base in expected profitability**:

1. **Arbitrum One (322 Monitored Borrowers across 19 Markets)**:
   - **Volatile Crypto Alert**: `WBTC / USDC` (`0x2C5AD228...`): **$20,736.37 Debt** | **HF: 1.01378** | **Drop to Strike: ONLY -1.36%**! A minor $880 dip in Bitcoin spot price immediately pushes this loan into liquidation.
   - **Stable-Pair Drift**: `sUSDS / USDT0` (`0xc17A3F83...`): **$34,418.55 Debt** | **HF: 1.00262 (26.2 bps buffer)**.
   - **Institutional Carry Stack**: Over **$94.7M Debt** concentrated in `syrupUSDG / USDG` between HF 1.010 and 1.035, led by `0x6EFc...` (**$7.31M debt, HF 1.01010**, 101 bps buffer).

2. **Robinhood Chain (1,099 Monitored Borrowers across 48 Markets)**:
   - **First-Come Nitro Advantage**: No private flashbots bundles; winner is determined strictly by FIFO transaction arrival.
   - **Mega-Stablecoin Stacks**:
     - `spUSDG / USDG` (`0x39F434F2...`): **$5,217,308.95 Debt** | **HF: 1.00254 (ONLY 25.4 bps buffer!)**.
     - `USDe / USDG` (`0x8986F939...`): **$26,511,102.99 Debt** | **HF: 1.00664 (66.4 bps buffer)**.
     - `USDe / USDG` (`0x502D222e...`): **$60,501,224.78 Debt** | **HF: 1.01374 (137 bps buffer)**.
     - `mGLO / USDG` (`0x086eb9C2...`): **$16,004,680.19 Debt** | **HF: 1.01389 (138 bps buffer)**.
   - **Retail Tokenized Stock Loans (12.7% Incentive)**:
     - `ORBIT / SPCX` (`0xAE85EE07...`): **$2,424.74 Debt** | **HF: 1.06705** (-6.28% drop needed) | **+$307.94 USD Net Bounty**.
     - `ORBIT / SPCX` (`0xFd444718...`): **$5,011.08 Debt** | **HF: 1.11378** (-10.22% drop needed) | **+$636.41 USD Net Bounty**.
     - `wsNET / USDG`: $182 Debt at **HF 1.0175** with **128.5% borrow APR** (pure time decay).

3. **Sui Mainnet (NAVI Protocol Live BorrowEvent Stream)**:
   - **Atomic PTB Advantage**: Borrow, liquidate, seize, and swap on Cetus/DeepBook execute in a single programmable transaction without deploying a smart contract.
   - **Whale Radar**:
     - `0x05118e69...`: **$9,327.40 Debt** | **HF: 1.0404** | **Drop to Strike: ONLY -3.88%** in SUI price.
     - `0xfc08ef20...`: **$48,465.10 Debt** (`afSUI/SUI` loop) | **HF: 1.0427 (427 bps buffer)**.
     - `0x5ee7b9f1...`: **$13,834,407 Debt** | **HF: 1.0791 (791 bps buffer)**.
   - **Mid-Tier Candidates**:
     - `0x4ce6c20c...`: **$2,249.12 Debt** | **HF: 1.1292**.
     - `0x997e3d28...`: **$2,449.30 Debt** | **HF: 1.2452**.

---

## Quad-Chain Comparison Table

| Metric | Base Mainnet (8453) | Arbitrum One (42161) | Robinhood Chain (4663) | Sui Mainnet |
|---|---|---|---|---|
| **Active Borrowers Monitored** | 2,872 | 322 | 1,099 | 30–50 |
| **Distinct Active Markets** | 85 | 19 | 48 | 8 pools |
| **Closest Volatile Target** | `wstETH` (-1.33%) | **`WBTC` (-1.36%)** | `ORBIT` (-6.28%) | **`SUI` (-3.88%)** |
| **Closest Stable Target** | `yoUSD` (3.4 bps) | **`sUSDS` (26.2 bps)** | **`spUSDG` (25.4 bps)** | `afSUI` (427 bps) |
| **Mega-Debt Under Watch** | $60.5M cbBTC at $62k | **$94.7M syrupUSDG** | **$210M USDe/mGLO** | **$13.8M Whale** |
| **Ordering Mechanism** | Denim 200ms / SVR | Fast Feed / SVR | **FIFO (First-Come)** | Validator Gas Auction |
| **Execution Tooling** | `EIP7702BatchFlash` | Multicall Flash | Nitro Direct Multicall | **Move PTBs (Atomic)** |
