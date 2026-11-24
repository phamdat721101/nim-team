# Artifact 01: Wallet State and On-Chain Allowance Audit

## Executive Summary
This document records the exact live cryptographic and token balances for the operator wallet on **Base L2 (Chain ID 8453)**, validating that funding requirements are fully satisfied while highlighting the mandatory ERC-20 token allowance prerequisite for Limitless CTF Exchange contracts.

---

## 1. Cryptographic Account Identity
- **Network:** Base L2 (EVM Chain ID `8453`, Hex `0x2105`)
- **Operator Public Address:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`
- **Private Key Custody:** Local file `~/.flashloan-agent/flashloan-skill/.env` (`OPERATOR_PRIVATE_KEY`)
- **Custody Compliance (Rule #05):** Zero private key bytes exposed to logs or runtime context.

---

## 2. On-Chain Asset Verification
Queried via native Base JSON-RPC node (`https://mainnet.base.org`):

| Asset | Contract Address | Decimals | Raw On-Chain Balance | Formatted Balance | USD Equivalent |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Native ETH** | `N/A` (Native gas) | 18 | `2295186208702288` | `0.00229518 ETH` | ~$6.00 USD |
| **Circle USDC** | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 | `5255059` | `5.255059 USDC` | $5.255 USD |

### Gas Feasibility
- Base L2 standard ERC-20 approval gas consumption: ~45,000 gas units.
- Current Base L2 gas price: ~0.005 to 0.015 Gwei.
- Transaction cost for `approve()`: $\approx 0.0000003 \text{ ETH} \approx \$0.0008 \text{ USD}$.
- Native ETH reserve covers over **2,500 on-chain approvals or settlements**.

---

## 3. Allowance Audit to Limitless Exchange Contracts
Programmatic check of ERC-20 allowance:
```javascript
const allowance = await usdcContract.allowance(
  '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a', // Trader
  '0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5'  // Limitless CTF Exchange
);
// Result: 0n (0.00 USDC)
```

### Protocol Requirement
Limitless Exchange relies on Gnosis Conditional Tokens Framework (CTF) contracts. While order matching occurs off-chain in the Central Limit Order Book (CLOB), on-chain trade settlement pulls collateral USDC directly from the trader's address to mint outcome shares. 
Without an on-chain allowance $\ge \text{trade size}$, any settled match reverts with `ERC20: transfer amount exceeds allowance`.

### One-Command Approval Dispatch
The trader daemon includes an automated on-chain approval dispatcher:
```bash
node scripts/limitless-trader-daemon.mjs --approve
```
This submits an `approve(0x05c748E2..., 10000000n)` (10.0 USDC pre-approval), sufficient for all micro-trading experiments while preventing excessive exposure.
