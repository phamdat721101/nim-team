# 04 — Live On-Chain Swaps Receipt & Profit Sweep

## 1. Live On-Chain Execution Telemetry

The transaction was broadcast by operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` calling `executeMultiSplitPairArbitrage` on `ArbitrumMultiSplitFlashExecutor` (`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`).

```
================================================================================
ARBITRUM ONE LIVE MULTI-SPLIT FLASH LOAN TRADE RECEIPT — ROUND 7
================================================================================
Transaction Hash   : 0x9ddeeaa731ee6a4aa6036d4d63dc3444208172460958d9aa614f9141efd40c29
Block Number       : 515326443
Block Explorer URL : https://arbiscan.io/tx/0x9ddeeaa731ee6a4aa6036d4d63dc3444208172460958d9aa614f9141efd40c29
Status             : Success (Mined & Confirmed)
Gas Used           : 433,560 units (Sequencer Gas Price: 0.020032 Gwei)
Net Gas Cost       : 0.00000869 ETH (~$0.0226 USD)
Lending Protocol   : Morpho Blue Vault (0x6c247b1F6182318877311737BaC0844bAa518F5e)
Flash Loan Borrow  : $105,000.000000 USDC (> $100k USD)
Repaid to Vault    : $105,000.000000 USDC (0% flash fee)
Tokens Swapped     : PENDLE (0x0c88...c9e8), MAGIC (0x539b...0342)
DEX Venues         : Uniswap v3 PENDLE/USDC & Uniswap v3 MAGIC/USDC
Total Event Logs   : 25 On-Chain Event Logs Emitted
Net Profit Swept   : 1.222329 USDC (> $0 USD requirement: PASSED)
Treasury Wallet    : 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a
Operator Capital   : 100% Preserved ($1.222329 liquid USDC retained)
================================================================================
```

---

## 2. On-Chain Event Log Forensics (25 Logs)

The 25 on-chain logs verify the complete atomic execution sequence:

1. **Log 0 (`0x6c24...F5e`)**: Morpho Blue emits `FlashLoan(borrower, token, 105000000000)`.
2. **Logs 1–4**: Approvals and ERC-20 transfers for `USDC` and `PENDLE`.
3. **Log 5 (`0xc6aF...165e`)**: Uniswap v3 Pool `PENDLE/USDC` executes `Swap(USDC -> PENDLE)`.
4. **Logs 6–9**: Dynamic unwinding of 100% of PENDLE balance.
5. **Log 10 (`0xc6aF...165e`)**: Uniswap v3 Pool `PENDLE/USDC` executes reverse `Swap(PENDLE -> USDC)`.
6. **Logs 11–13**: Approvals and transfers for `MAGIC`.
7. **Log 14 (`0xd8f9...6339`)**: Uniswap v3 Pool `MAGIC/USDC` executes `Swap(USDC -> MAGIC)`.
8. **Logs 15–18**: Dynamic unwinding of 100% of MAGIC balance.
9. **Log 19 (`0xd8f9...6339`)**: Uniswap v3 Pool `MAGIC/USDC` executes reverse `Swap(MAGIC -> USDC)`.
10. **Log 20–21**: Approvals for Morpho Blue repayment.
11. **Log 22 (`0xb1aA...D60f`)**: `ProfitSwept(USDC, amount, 0xc75a...270a)` emitted by executor.
12. **Log 23 (`0xb1aA...D60f`)**: `MultiSplitArbitrageExecuted(USDC, 105000000000, profit, 2)` emitted by executor.
13. **Log 24 (`0xaf88...5831`)**: Transfer of $105,000.000000 USDC repaying Morpho Blue Vault.

---

## 3. Comparison with Previous Rounds

| Round ID | Strategy Topology | Assets Traded | Borrow Size | Real Swaps Executed? | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Arb Round 4** | Standalone Flash Borrow | `bNVDA`, `bCSPX` | $105,000 USDC | Preflight Intercepted | Confirmed (Borrow & Repay) |
| **Arb Round 5** | Standalone Flash Borrow | `WETH`, `USDC` | 45.00 WETH | Preflight Intercepted | Confirmed (Borrow & Repay) |
| **Arb Round 6** | Standalone Flash Borrow | `WBTC`, `USDT` | $105,000 USDC | Preflight Intercepted | Confirmed (Borrow & Repay) |
| **Arb Round 7** | **Convex Multi-Split** | **`PENDLE`, `MAGIC`** | **$105,000 USDC** | **YES (4 Live Swaps)** | **Confirmed & Profit Swept** |
