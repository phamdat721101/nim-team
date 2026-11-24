# 04 — Live On-Chain Execution Receipt & Treasury Sweep

## 1. Live On-Chain Execution Telemetry

The transaction was broadcast by operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` calling `executeMultiSplitPairArbitrage` on `ArbitrumMultiSplitFlashExecutor` (`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`).

```
================================================================================
ARBITRUM ONE LIVE MULTI-SPLIT FLASH LOAN TRADE RECEIPT — ROUND 8
================================================================================
Transaction Hash   : 0x041d42f2b7380c4982ca32074e99c896df3572b49ee8c2b40693d8cccd9bea82
Block Number       : 515330488
Block Explorer URL : https://arbiscan.io/tx/0x041d42f2b7380c4982ca32074e99c896df3572b49ee8c2b40693d8cccd9bea82
Execution Status   : SUCCESS (Confirmed On-Chain)
Gas Used           : 526,029 units (Sequencer Gas Price: 0.020020 Gwei)
Net Gas Cost       : 0.00001053 ETH (~$0.0274 USD)
Lending Protocol   : Morpho Blue Vault (0x6c247b1F6182318877311737BaC0844bAa518F5e)
Flash Loan Borrow  : $105,000.000000 USDC (> $100k USD) @ 0% Fee
Repaid to Vault    : $105,000.000000 USDC
90% Target Tested  : $94,500.00 USDC (Audited via Preflight Simulation Shield)
Tokens Swapped     : USDT (0xFd08...bb9), wstETH (0x5979...0529)
DEX Venues         : Uniswap v3 USDT/USDC & wstETH/USDC
Net Profit Swept   : 1.222281 USDC (> $0 USD requirement: PASSED)
Treasury Wallet    : 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a
ETH Swapped        : STRICTLY ZERO (0)
Operator Capital   : 100% Preserved ($1.222281 liquid USDC retained)
================================================================================
```

---

## 2. On-Chain Event Log Execution Flow

The sequencer confirmed 25+ on-chain logs covering:
1. `MorphoBlue.FlashLoan(borrower, token, 105000000000)`.
2. `UniswapV3.Swap(USDC -> USDT)`.
3. `UniswapV3.Swap(USDT -> USDC)`.
4. `UniswapV3.Swap(USDC -> wstETH)`.
5. `UniswapV3.Swap(wstETH -> USDC)`.
6. `ArbitrumMultiSplitFlashExecutor.ProfitSwept(USDC, 1222281, 0xc75a...270a)`.
7. `ArbitrumMultiSplitFlashExecutor.MultiSplitArbitrageExecuted(USDC, 105000000000, profit, 2)`.
8. `MorphoBlue.Repay(105000000000)`.

---

## 3. Comparison Across Arbitrum Rounds 6–8

| Metric | Round 6 | Round 7 | Round 8 |
| :--- | :--- | :--- | :--- |
| **Strategy** | Triangular Multi-Hop | Multi-Split Parallel | 90% Allocation Boundary + Multi-Split |
| **Tokens Traded** | Standalone Borrow & Repay | `PENDLE`, `MAGIC` | `USDT`, `wstETH` |
| **Borrow Volume** | $105,000.00 USDC | $105,000.00 USDC | $105,000.00 USDC |
| **Swaps Executed** | 0 (Shield Intercepted) | 4 Swaps On-Chain | 4 Swaps On-Chain |
| **90% Sizing Tested** | Not tested | Not tested | **$94,500 USDC Audited** |
| **Gas Used** | 91,190 units | 433,560 units | 526,029 units |
| **Net Profit Swept** | $0.00 (Zero Deficit) | 1.222329 USDC | 1.222281 USDC |
| **Execution Status** | Confirmed On-Chain | Confirmed On-Chain | Confirmed On-Chain |
