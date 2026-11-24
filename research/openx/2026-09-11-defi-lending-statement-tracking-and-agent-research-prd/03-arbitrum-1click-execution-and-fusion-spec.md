# 03 — Technical Specification: 1-Click Arbitrum Execution & 1inch Fusion Integration

**Scope:** Operator & Agent Execution on Arbitrum One / Arbitrum Sepolia  
**Target:** `openx-portal` Frontend, Gateway Sidecar, and Privy Wallet  
**PRD Reference:** PRD 010 (Part 3)  

---

## 1. Architectural Principles

1. **Strict Read-Only Agent Separation**: The autonomous AI research agent NEVER signs on-chain transactions or holds private keys. All blockchain mutations are initiated exclusively through operator-approved **1-Click Actions** authenticated via the browser's connected Privy wallet.
2. **Zero-Gas Friction via 1inch Fusion**: For position deleveraging, operators and agents sign an off-chain EIP-712 order. Professional market makers (resolvers) fill the order on-chain and pay all gas fees.
3. **Seam-Guarded Calldata**: Transactions prepared by the Gateway are strictly constrained to pre-verified contracts (`StatementCommitmentRegistry` or `1inch Settlement Contract`). Arbitrary calldata execution is strictly forbidden.

---

## 2. 1-Click Statement Commitment Flow (Arbitrum Sepolia)

```
[Operator Browser]                        [Gateway Sidecar :7411]              [Arbitrum Sepolia]
       │                                             │                                  │
       ├─► 1. Click "Commit Statement Hash" ────────►│                                  │
       │                                             ├─► 2. Validate report_id & hash   │
       │◄── 3. Return prepared tx payload ───────────┤                                  │
       │    { to: Registry, data: commit(...) }      │                                  │
       │                                             │                                  │
       ├─► 4. Privy prompts 1-Click signature ───────┼─────────────────────────────────►│
       │                                             │    StatementCommitmentRegistry   │
       │◄── 5. Receive txHash ───────────────────────┴──────────────────────────────────┤
       │                                                                                │
       ├─► 6. POST /v1/.../executions/submit { txHash } ───────────────────────────────►│
       │    (Gateway anchors receipt to Ethereum Sepolia for Creditcoin CC3 proof)      │
```

### Contract Interface (`StatementCommitmentRegistry.sol`)
```solidity
interface IStatementCommitmentRegistry {
    event StatementCommitted(
        address indexed committer,
        bytes32 indexed reportHash,
        string actionId,
        uint256 timestamp
    );

    function commit(bytes32 reportHash, string calldata actionId) external;
}
```

---

## 3. 1-Click Gasless Deleveraging Flow (1inch Fusion on Arbitrum)

When position LTV breaches $32\%$, the operator can click **"Deleverage Position via 1inch Fusion"**:

```
[Operator Browser (Privy)]              [Gateway Sidecar :7411]             [1inch Fusion Network]
       │                                             │                                  │
       ├─► 1. Click "Deleverage Position" ──────────►│                                  │
       │                                             ├─► 2. Calculate swap amount       │
       │                                             │    (Units to reach LTV = 0.28)   │
       │                                             ├─► 3. Fetch Fusion Quote & Nonce ─►│
       │◄── 4. Return EIP-712 Typed Data Structure ──┼──────────────────────────────────┤
       │                                             │                                  │
       ├─► 5. Privy wallet signs EIP-712 order ──────┤ (Zero Gas!)                      │
       │    (Off-chain cryptographic signature)      │                                  │
       │                                             │                                  │
       ├─► 6. Submit signed order ──────────────────►├─► 7. Broadcast order to Fusion ─►│
       │                                             │    (Resolvers compete in Dutch   │
       │                                             │     auction to execute swap)     │
       │◄── 8. Return Order Tracking ID & Arbiscan ──┴──────────────────────────────────┤
```

### EIP-712 Order Schema
```json
{
  "domain": {
    "name": "1inch Aggregation Router",
    "version": "5",
    "chainId": 42161,
    "verifyingContract": "0x111111125421cA6dc452d289314280a0f8842A65"
  },
  "types": {
    "Order": [
      { "name": "makerAsset", "type": "address" },
      { "name": "takerAsset", "type": "address" },
      { "name": "makingAmount", "type": "uint256" },
      { "name": "takingAmount", "type": "uint256" },
      { "name": "maker", "type": "address" },
      { "name": "salt", "type": "uint256" }
    ]
  },
  "message": {
    "makerAsset": "0x5979d7b546e38e414f7e9822514be443a4800529",
    "takerAsset": "0xaf88d065e77c8cc2239327c5edb3a432268e5831",
    "makingAmount": "857142000000000000",
    "takingAmount": "2975000000",
    "maker": "0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3",
    "salt": "1847291048291"
  }
}
```

---

## 4. Security & Safety Invariants

1. **Slippage Ceiling**: The 1inch Pathfinder and Fusion quoting engine enforces a maximum acceptable slippage of **$0.50\%$** ($50\text{ bps}$). Orders exceeding this threshold are rejected before user signature.
2. **Deterministic Amount Bound**: The Gateway validates that `takingAmount` (debt asset received) is sufficient to reduce LTV strictly below the target ($28\%$).
3. **Replay Protection**: Orders include unique cryptographic salts and expiry deadlines (typically 120 seconds for Fusion Dutch auctions).
