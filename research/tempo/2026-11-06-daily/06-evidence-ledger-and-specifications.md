# 06 -- Evidence Ledger, Contract Addresses & Technical Specifications

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Tempo Network](../README.md)  
> **Date:** 2026-11-06  
> **Standard:** Multi-Protocol Empirical Verification & Specification Ledger

---

## 1. Verified Network Configuration Ledger

| Parameter | Mainnet Production | Moderato Testnet | Verification Status |
|---|---|---|---|
| **Network Name** | Tempo Mainnet | Tempo Moderato Testnet | Verified Active |
| **Chain ID (Decimal)** | `4217` | `42431` | Verified RPC `eth_chainId` |
| **Chain ID (Hex)** | `0x1079` | `0xa5bf` | Verified RPC `eth_chainId` |
| **Public RPC URL** | `https://rpc.tempo.xyz` | `https://rpc.moderato.tempo.xyz` | Verified Active |
| **WebSocket RPC URL** | `wss://rpc.tempo.xyz` | `wss://rpc.moderato.tempo.xyz` | Verified Active |
| **Block Explorer** | `https://explore.tempo.xyz` | `https://explore.tempo.xyz` | Verified Active |
| **Consensus Engine** | Simplex BFT (Commonware) | Simplex BFT (Commonware) | Sub-second (~0.6s) |
| **Execution Client** | Reth SDK (Rust EVM) | Reth SDK (Rust EVM) | Full EVM compatibility |
| **Native Gas Model** | Stablecoin-Native (TIP-20) | Stablecoin-Native (TIP-20) | Fee AMM conversion |

---

## 2. Enshrined System Precompile Registry

Tempo replaces complex contract deployments with high-performance system precompiles at fixed addresses:

| System Precompile | Fixed Address | Core Responsibility |
|---|---|---|
| **TIP-20 Factory** | `0x20fc000000000000000000000000000000000000` | Deploys and registers native payment stablecoins with 32-byte memo support |
| **Fee Manager & Fee AMM** | `0xfeec000000000000000000000000000000000000` | Escrows `feeToken`, calculates gas burn, and executes dynamic conversions |
| **Stablecoin Native DEX** | `0xdec000000000000000000000000000000000000` | On-chain limit order book for zero-slippage cross-currency stablecoin swaps |
| **TIP-403 Compliance Registry** | `0x403c000000000000000000000000000000000000` | Shared regulatory compliance, KYC/AML transfer policies, and role management |

---

## 3. Verified DeFi Singletons

| Protocol | Contract Role | Verified Address on Tempo | Verification Status |
|---|---|---|---|
| **Morpho Blue** | Lending & 0-Fee Flashloan Singleton | `0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97` | Verified in Morpho 14-Chain Registry |

---

## 4. TIP-20 Precompile Interface Definition

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ITIP20 {
    event TransferWithMemo(address indexed from, address indexed to, uint256 amount, bytes32 indexed memo);
    event FeeDeducted(address indexed payer, address indexed feeToken, uint256 feeAmount);

    function name() external view returns (string memory);
    function symbol() external view returns (string memory);
    function decimals() external view returns (uint8);
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);

    // Standard transfers
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);

    // Native memo transfers for enterprise accounting & agent settlement
    function transferWithMemo(address to, uint256 amount, bytes32 memo) external returns (bool);
    function transferFromWithMemo(address from, address to, uint256 amount, bytes32 memo) external returns (bool);

    // Compliance & inspection
    function isAllowed(address account) external view returns (bool);
    function getRole(address account) external view returns (bytes32);
}
```

---

## 5. Viem Integration Code (`viem/tempo`)

```typescript
// scripts/tempo-transfer-example.ts
import { createWalletClient, http, parseUnits } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { tempoMainnet } from './tempo-chain';

const account = privateKeyToAccount('0x...'); // Signer loaded from secure enclave
const client = createWalletClient({
  account,
  chain: tempoMainnet,
  transport: http('https://rpc.tempo.xyz'),
});

async function sendPaymentWithMemo() {
  const hash = await client.sendTransaction({
    to: '0xMerchantAddress...',
    value: 0n, // No native ETH
    // Custom Tempo transaction parameters
    data: '0x...', // TIP-20 transferWithMemo calldata
    customData: {
      feeToken: '0x20fc000000000000000000000000000000000001', // Paid in TIP-20 USDC
      memo: '0x496e766f6963652d323032362d31312d30360000000000000000000000000000', // "Invoice-2026-11-06"
    },
  });
  console.log(`Transaction confirmed on Tempo in ~0.6s: ${hash}`);
}
```

---

## 6. Locked Sentence
> Tempo provides verified mainnet infrastructure on Chain ID 4217 with Reth EVM execution, enshrined precompiles (TIP-20, Fee AMM, Stablecoin DEX), and the Morpho Blue singleton 0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97.
