# Artifact 02: On-Chain Approvals & EOA Mode Switch

## Executive Summary
This document provides the operational record of the two foundational protocol adaptations executed on Base L2 to enable programmatic EIP-712 order matching and settlement: dual on-chain ERC-20 allowances and the automated account abstraction mode switch from `smartWallet` to `eoa`.

---

## 1. Dual Allowance Architecture on Base L2

Limitless Exchange decouples contract settlement from fee collection on Base:
1. **Conditional Tokens Settlement:** Executed by `CTFExchange.sol` (`0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5`).
2. **Protocol Fee Collection:** Executed by `FeeModule.sol` (`0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565`).

Both smart contracts pull USDC directly from the trader's address during relayer match settlement. Without an allowance to *both* contracts, the relayer's transaction reverts.

### On-Chain Transaction Ledger

| Contract Name | Spender Address | Approved Amount | Transaction Hash | Base Block |
| :--- | :--- | :--- | :--- | :--- |
| **CTF Exchange** | `0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5` | `10.0 USDC` | [`0xad789003b5bd448f35d89be73e119f335bc59f2f9da0ef90581a1ef70819e8a9`](https://basescan.org/tx/0xad789003b5bd448f35d89be73e119f335bc59f2f9da0ef90581a1ef70819e8a9) | `53967053` |
| **Fee Module** | `0x7B6ffe5bA8B5ec7afB0AaBaE629D12dA5bC62565` | `10.0 USDC` | [`0x4a796f6953100692194a6a0477ebccde61f809b5c3624c13d273cd37407de8e9`](https://basescan.org/tx/0x4a796f6953100692194a6a0477ebccde61f809b5c3624c13d273cd37407de8e9) | `53968510` |

---

## 2. Resolving the Smart Wallet Mismatch via EOA Switch

When executing the initial order submission, the Limitless Order Matching Engine returned:
```
[ORDER SUBMISSION ERROR]: Signer does not match - you should use embedded address for smart wallet
```

### Root Cause
When an account logs into the Limitless web application, Limitless defaults the profile setting to `tradeWalletOption: "smartWallet"` (Etherspot ERC-4337 contract wallet). Under smart-wallet mode, the CLOB expects orders to be signed by an embedded Privy key on behalf of the smart contract address.

When an autonomous bot or external script trades directly via `@limitless-exchange/sdk`, the order is signed by the trader's native EOA (`0xc75aAeBD...`).

### The Automated Fix
An authenticated HMAC-signed HTTP `PUT /profiles` request was dispatched:
```javascript
const response = await client.http.client.put('/profiles', {
  tradeWalletOption: 'eoa'
});
```

The Limitless API updated user `1446394` (`nim2589`) to:
```json
{
  "client": "eoa",
  "tradeWalletOption": "eoa",
  "tradeWalletChoosen": true
}
```
This permanently unblocks programmatic EIP-712 order submission for the wallet.
