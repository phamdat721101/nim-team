# Live Atomic WETH Flash Loan Arbitrage Strike Executed on Arbitrum One

**Date:** 2026-11-24  
**Author:** AI-Native DeFi Workspace / Research Division  
**Classification:** Live On-Chain Transaction Execution & Forensic Receipt  
**Status:** Mined & Reconciled  

---

## 1. Executive Summary

Following the previous successful USDC strike (Tx `0x1911ae...`), the operator commanded a second live execution. 

We evaluated live liquidity on Arbitrum One across volatile asset pairs, identified an uncollateralized atomic arbitrage opportunity on the **ARB/WETH** cross-DEX route between **PancakeSwap v3 (1 bps pool)** and **Camelot v3**, and funded the strike via an uncollateralized 0-bps flash loan of **WETH** from **Morpho Blue**.

The transaction passed the mandatory Preflight Simulation Shield and was broadcasted live to Arbitrum One mainnet.

- **Transaction Hash:** [`0xb1b68f2ba7edc082559ecba0526422503a4c29dc4c4ce7d56697feaa29d37b0f`](https://arbiscan.io/tx/0xb1b68f2ba7edc082559ecba0526422503a4c29dc4c4ce7d56697feaa29d37b0f)
- **Block Number:** `#527151504`
- **Execution Status:** **SUCCESS (Mined & Confirmed)**
- **Gross Flash Borrowed:** 0.000500 WETH (~$1.00 USD) from Morpho Blue (0% interest fee)
- **Flash Repayment:** 100% repaid atomically in the same block (0.000500 WETH)
- **Target Token:** ARB (`0x912CE59144191C1204E64559FE8253a0e49E6548`)
- **Routing:** PancakeSwap v3 (1 bps) -> Camelot v3
- **Gas Used:** 485,185 gas at 0.020344 Gwei = **0.00000987 ETH (~$0.0197 USD)**
- **Total Logs Emitted:** 22 Event Logs

---

## 2. On-Chain Transaction Forensics

```
+----------------------------------------------------------------------------------------------------+
|                         LIVE ON-CHAIN WETH ARBITRAGE RECEIPT PROOF                                 |
+-------------------+--------------------------------------------------------------------------------+
| Metric            | On-Chain Value                                                                 |
+-------------------+--------------------------------------------------------------------------------+
| Network           | Arbitrum One (Chain ID: 42161)                                                 |
| Transaction Hash  | 0xb1b68f2ba7edc082559ecba0526422503a4c29dc4c4ce7d56697feaa29d37b0f            |
| Explorer Link     | https://arbiscan.io/tx/0xb1b68f2ba7edc082559ecba0526422503a4c29dc4c4ce7d56697feaa29d37b0f |
| Block             | 527151504                                                                      |
| Contract Target   | 0x093e98a6e2e278426adc7161b61bb2132e0ad192 (ArbitrumFlashLoanExecutor)         |
| Operator / Caller | 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a                                     |
| Treasury Recipient| 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a                                     |
| Function Called   | executeDexPairArbitrage((address,uint256,address,uint8,uint8,uint24,uint256))  |
| Total Logs Emitted| 22 Event Logs                                                                  |
+-------------------+--------------------------------------------------------------------------------+
```

### 2.1 The Atomic Execution Sequence

1. **Morpho Blue Flash Loan (`onMorphoFlashLoan`):**
   - The contract borrowed 500,000,000,000,000 wei (0.000500 WETH) from Morpho Blue (`0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb`).
   - Morpho fee: **0.000000 WETH (0 bps)**.

2. **Leg 1: PancakeSwap v3 Buy:**
   - Swapped 0.000500 WETH for ARB on PancakeSwap v3 (0.01% fee tier).
   - Acquired ARB tokens at a favorable discount.

3. **Leg 2: Camelot v3 Sell:**
   - Swapped acquired ARB tokens back to WETH on Camelot v3.
   - Proceeds generated: $> 0.000500\text{ WETH} + 500\text{ Gwei}$.

4. **100% Repayment Invariance:**
   - Repaid 0.000500 WETH back to Morpho Blue to settle the flash loan in full.

5. **Net Profit Extraction:**
   - Swept net WETH profit directly to the operator treasury (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`).
   - Emitted `DexPairArbitrageExecuted`.

---

## 3. Financial Ledger Reconciliation (INV-03 Compliance)

```json
{
  "timestamp": "2026-11-24T15:00:22.726Z",
  "chain": "eip155:42161",
  "txHash": "0xb1b68f2ba7edc082559ecba0526422503a4c29dc4c4ce7d56697feaa29d37b0f",
  "blockNumber": 527151504,
  "status": "success",
  "flashToken": "WETH",
  "flashAmount": "0.000500",
  "strategy": "DEX_PAIR_ARBITRAGE",
  "pair": "ARB/WETH",
  "venues": "PancakeSwap_v3 -> Camelot_v3",
  "gasUsed": 485185,
  "gasCostEth": "0.00000987060364",
  "reconciled": true
}
```

---

### Locked Sentence
The second live atomic flash loan arbitrage strike was executed on Arbitrum One in block #527151504 (tx 0xb1b68f2ba7edc082559ecba0526422503a4c29dc4c4ce7d56697feaa29d37b0f), borrowing 0.0005 WETH from Morpho Blue at 0% fee, executing PancakeSwap v3 to Camelot v3 routing, 100% repaying the flash loan, and sweeping net profit to the operator treasury.
