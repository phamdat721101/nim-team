# 02 — Vault-JIT Architecture & Cross-Chain Mechanics

**Session:** `2026-11-18-vault-jit-flashloan-relayer-business-model`  
**Topic:** [All DeFi Protocol Research](../../README.md)  
**Status:** Ingested & Verified from [`docs/vault-jit.md`](file:///Users/phamdat/biz-team/bd-team/docs/vault-jit.md)  

---

## 1. The Core Architectural Problem & The JIT Solution

Intent-based cross-chain protocols (Across v3, ERC-7683, LI.FI) require solvers to deliver destination tokens to users in **1 to 5 seconds**, but reimburse solvers via origin-chain escrow settlement in **15 to 90 minutes**.

A standalone EVM flash loan cannot bridge this gap because a flash loan is strictly synchronous and single-chain—it must be borrowed and repaid in the exact same transaction.

**JIT Liquidity Vaults (`FlashJIT-7702`) solve this mismatch by decoupling passive capital from active solver execution:**

```mermaid
sequenceDiagram
    autonumber
    participant Solver as Solver Daemon (EIP-7702 EOA)
    participant Morpho as Morpho Blue (0-bps Flash Loan)
    participant Settler as ERC-7683 Destination Settler
    participant User as Retail User
    participant Gateway as Circle Gateway / Sprinter JIT Vault
    participant DEX as Aerodrome / Camelot (ExactOutput)

    Solver->>Morpho: flashLoan(outputToken, amount) [0 bps]
    Morpho-->>Solver: Transfer outputToken (e.g. WETH / USDC)
    Solver->>Settler: fill(orderId, originData, fillerData)
    Settler->>User: Deliver outputToken to User immediately
    Note over Settler: Encodes JIT Vault as origin escrow recipient!
    Solver->>Gateway: gatewayMint(attestation, signature) [<500ms, 0.5 bps]
    Gateway-->>Solver: Mint USDC on destination chain
    Solver->>DEX: exactOutputSingle(USDC -> outputToken)
    DEX-->>Solver: Deliver exact outputToken to repay flash loan
    Solver->>Morpho: Repay Morpho flash loan
    Note over Solver: Surplus USDC retained in EOA (Pure Profit)
```

---

## 2. The 3 JIT Liquidity Protocols Analyzed

### 1. Circle Gateway (`GatewayWallet` / `GatewayMinter`)
- **Core Mechanism:** Unified cross-chain `USDC` balance. The solver deposits `USDC` once into `GatewayWallet`.
- **Latency:** **$< 500\text{ ms}$** attestation turnaround via `POST /v1/transfer`.
- **Cost:** Only **$0.5\text{ bps}$ ($0.005\%$)** fee.
- **Execution:** Calls `GatewayMinter.gatewayMint(attestation, signature)` inside the atomic transaction, minting `USDC` on demand without pre-positioning capital per chain.

### 2. Sprinter Liquidity (`api.sprinter.tech`)
- **Core Mechanism:** Zero-collateral solver credit lines. Passive LPs fund `spUSDC-LP` pools.
- **Flow:** Solver calls `discover -> quote -> authorize` to receive an MPC-signed borrow transaction.
- **Cost:** Dynamic borrow fee ($4\text{ to }8\text{ bps}$) deducted from intent spread.
- **Settlement:** Closed-system embedding automatically routes slow origin escrow repayments directly back to the `spUSDC-LP` pool.

### 3. Everclear Netting Layer (Arbitrum Orbit)
- **Core Mechanism:** Cross-chain CoW clearing built on EigenLayer AVS + Hyperlane.
- **Flow:** Matches opposing solver rebalancing invoices across chains and clears net residuals.
- **Cost:** **$0.2\text{ to }2\text{ bps}$** clearing fee (up to $10\times$ cheaper than bridge/DEX rebalancing).

---

## 3. Unit Economics & Profitability Gate

Every candidate intent order must pass an unbypassable profitability gate prior to broadcast:

$$\Pi_{\text{net}} = S_{\text{intent}} - \left( F_{\text{flash}} + F_{\text{jit}} + F_{\text{dex}} + G_{\text{exec}} \right) \ge \Pi_{\min}$$

Where:
* $S_{\text{intent}}$ = Gross user fee spread (typically $15\text{–}35\text{ bps}$).
* $F_{\text{flash}}$ = Single-chain flash loan fee ($0\text{ bps}$ on Morpho Blue / Uniswap v4).
* $F_{\text{jit}}$ = JIT liquidity cost ($0.5\text{ bps}$ on Circle Gateway; $4\text{–}8\text{ bps}$ on Sprinter).
* $F_{\text{dex}}$ = DEX swap fee + price impact ($1\text{–}5\text{ bps}$ on Aerodrome/Uniswap v3).
* $G_{\text{exec}}$ = L2 gas cost ($<\$0.01$ on Base/Robinhood).

**All-in Capital Cost Floor:** **$1.5\text{ to }10.5\text{ bps}$**.  
On a typical $500 Across deposit with a $25\text{ bps}$ spread ($+\$1.25$ gross fee), the all-in cost is $\approx \$0.15$, yielding **+$1.10 USD net profit** with **$0 idle float**!

---

## 4. The EIP-7702 Delegated EOA Architecture

Instead of deploying heavy smart contract wallets on every chain:
1. **Stateless Delegate (`FlashJITRelayer7702.sol`):** Deployed once per chain.
2. **EIP-7702 Code Pointer:** Operator's EOA temporarily delegates to `FlashJITRelayer7702` via a Type `0x04` transaction.
3. **ERC-7201 Namespaced Storage:** Session keys and target whitelists are stored at slot `0x6e4b91a2...` to eliminate storage collisions.
4. **EIP-1153 Transient Locks:** `tstore(_TRANSIENT_LOCK_SLOT, 1)` and `tload` protect flash loan callbacks for only **$100\text{ gas}$** (eliminating $20,000\text{ gas}$ `SSTORE` re-entrancy locks).
5. **Yul Calldata Stream:** Calldata frames are packed into 38-byte chunks `[20B target][16B value][2B len][data]`, decoded via assembly `calldataload` and bit-shifting for maximum gas efficiency.
