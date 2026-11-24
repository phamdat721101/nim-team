# 04 -- Build with All 13 Workspace Products (Tempo Integration Blueprint)

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Tempo Network](../README.md)  
> **Framework:** Cross-Product Architectural Synthesis against [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md)

---

## 1. Product Integration Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                        TEMPO NETWORK INTEGRATION MATRIX (13 PRODUCTS)                                  │
├────┬─────────────────────────────┬──────────────────────────┬──────────────────────────────────────────┤
│ #  │ Product                     │ Target Tempo Mechanism   │ Specific Architectural Move              │
├────┼─────────────────────────────┼──────────────────────────┼──────────────────────────────────────────┤
│ 1  │ OpenX                       │ TIP-20 Precompiles & MPP │ Settle per-task AI jobs in TIP-20 USDC   │
│    │                             │                          │ with task fulfillment hash in 32B memo   │
│ 2  │ HyperMove                   │ WebMCP + MPP Sessions    │ Expose WebMCP tools for streaming MPP    │
│    │                             │                          │ sessions ("OAuth for Money")             │
│ 3  │ n-payment SDK               │ Chain 4217 & MppClient   │ Export Tempo chain adapter + MPP HTTP    │
│    │                             │                          │ 402 client with stablecoin-native gas    │
│ 4  │ payment-skill               │ TIP-20 transferWithMemo  │ Host-portable policy gate validating     │
│    │                             │                          │ session allowances before Tempo signing  │
│ 5  │ agent-payment               │ Stripe Connect & Bridge  │ Bridge fiat-to-stablecoin onramp and     │
│    │                             │                          │ merchant checkout escrow for AI agents   │
│ 6  │ openx-rollover              │ Morpho Blue Singleton    │ 0-fee flashloan refinancing across       │
│    │                             │                          │ Tempo Morpho Blue (0x10EE9AAC...)        │
│ 7  │ rollover-skill              │ Fee AMM & Stablecoin DEX │ Automated collateral rebalancing across  │
│    │                             │                          │ Tempo system Fee AMM (0xfeec...)         │
│ 8  │ test-payment                │ Tempo Moderato Testnet   │ Automated E2E test suite running MPP     │
│    │                             │ (Chain ID 42431)         │ 402 challenge-credential handshakes      │
│ 9  │ OpenX-S                     │ Bridge Multi-Rail Link   │ Cross-settle Stellar SEP-31 payments     │
│    │                             │                          │ into Tempo TIP-20 treasury accounts      │
│ 10 │ Kinetic                     │ Sub-Second Simplex BFT   │ Instant ~0.6s prediction card outcome    │
│    │                             │                          │ resolution and TIP-20 prize payouts      │
│ 11 │ openx-deep-research-analyst │ TIP-403 Compliance Radar │ Watchdog monitoring TIP-403 transfer     │
│    │                             │                          │ policy proposals and Fee AMM slippage    │
│ 12 │ brain-skill / openx-builder │ viem/tempo Templates     │ Scaffold Tempo-native agent services     │
│    │                             │                          │ with precompile ABI bindings             │
│ 13 │ nim-skill                   │ Strict Enforcer & Memory │ Enforce MPP session caps and Rule #01-#08│
│    │                             │                          │ invariants before broadcast              │
└────┴─────────────────────────────┴──────────────────────────┴──────────────────────────────────────────┘
```

---

## 2. Concrete Code & Interface Specifications

### Move 1: Native Tempo Chain Adapter & MPP Client (`n-payment SDK`)
```typescript
// n-payment/src/chains/tempo.ts
import { defineChain } from 'viem';

export const tempoMainnet = defineChain({
  id: 4217,
  name: 'Tempo Mainnet',
  nativeCurrency: {
    decimals: 6,
    name: 'USD Coin',
    symbol: 'USDC',
  },
  rpcUrls: {
    default: { http: ['https://rpc.tempo.xyz'], webSocket: ['wss://rpc.tempo.xyz'] },
  },
  blockExplorers: {
    default: { name: 'Tempo Explorer', url: 'https://explore.tempo.xyz' },
  },
  contracts: {
    tip20Factory: { address: '0x20fc000000000000000000000000000000000000' },
    feeManager: { address: '0xfeec000000000000000000000000000000000000' },
    stablecoinDex: { address: '0xdec0000000000000000000000000000000000000' },
    morphoBlue: { address: '0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97' },
  },
});
```

### Move 2: WebMCP Tool for Streaming MPP Sessions (`HyperMove`)
```typescript
// hypermove-app/src/mcp/tools/mppSessionTool.ts
export interface OpenMppSessionParams {
  merchantUrl: string;
  maxCumulativeSpendUsd: number;
  durationSeconds: number;
}

export const mppSessionToolDefinition = {
  name: 'open_mpp_streaming_session',
  description: 'Opens a pre-authorized Machine Payments Protocol (MPP) session for high-frequency agent API consumption',
  parameters: {
    type: 'object',
    properties: {
      merchantUrl: { type: 'string', description: 'Target API endpoint supporting MPP HTTP 402' },
      maxCumulativeSpendUsd: { type: 'number', description: 'Maximum allowable spend in USD' },
      durationSeconds: { type: 'number', description: 'Session validity window' },
    },
    required: ['merchantUrl', 'maxCumulativeSpendUsd'],
  },
};
```

### Move 3: Task Settlement with 32-Byte Memos (`OpenX`)
```typescript
// fhe-ai-context/packages/contracts/src/settlement/TempoTaskSettler.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ITIP20 {
    function transferFromWithMemo(address from, address to, uint256 amount, bytes32 memo) external returns (bool);
}

contract TempoTaskSettler {
    address public immutable tip20Usdc;

    event TaskSettled(bytes32 indexed taskId, address indexed buyer, address indexed agentWorker, uint256 payout);

    constructor(address _tip20Usdc) {
        tip20Usdc = _tip20Usdc;
    }

    function settleTask(bytes32 taskId, address agentWorker, uint256 amount) external {
        // Enforces atomic settlement with taskId embedded in block log
        require(ITIP20(tip20Usdc).transferFromWithMemo(msg.sender, agentWorker, amount, taskId), "TIP20 transfer failed");
        emit TaskSettled(taskId, msg.sender, agentWorker, amount);
    }
}
```

---

## 3. Product-by-Product Impact & Execution Roadmap

1. **`n-payment SDK` (v0.32.0 Target):**
   - Ship native Tempo chain client (`Chain ID: 4217`) with `viem/tempo` integration.
   - Implement `fetchWithPayment` support for MPP HTTP 402 headers (`WWW-Authenticate: Payment`).
   - Add Fee AMM routing to allow users to pay gas in any TIP-20 stablecoin.
2. **`HyperMove`:**
   - Add WebMCP action providers for MPP Session creation, enabling AI agents in the browser or terminal to stream micropayments to paid API endpoints.
3. **`OpenX` Core Marketplace:**
   - Deploy task settlement contract utilizing TIP-20 `transferFromWithMemo`, eliminating off-chain invoice database synchronization.
4. **`openx-rollover` & `rollover-skill`:**
   - Add Tempo Morpho Blue singleton (`0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97`) to real-time liquidity radar, enabling 0-fee flashloan debt refinancing on Tempo.
5. **`agent-payment` & `payment-skill`:**
   - Integrate Stripe Connect merchant checkout API with Bridge fiat settlement, allowing agents to pay traditional invoices seamlessly.
6. **`test-payment`:**
   - Add Moderato Testnet (Chain ID `42431`) test fixtures verifying that invalid challenges or over-cap payment attempts revert cleanly.
7. **`nim-skill`:**
   - Codify Rule #01-#08 into the `harness.knowledge` and `enforcer` gates, ensuring zero unverified contracts or unbounded payments escape to production.

---

## 4. Locked Sentence
> Integrating Tempo Network and the Machine Payments Protocol (MPP) equips our 13-product workspace with stablecoin-native gas, streaming micropayment sessions, and native Stripe merchant settlement across sub-second execution rails.
