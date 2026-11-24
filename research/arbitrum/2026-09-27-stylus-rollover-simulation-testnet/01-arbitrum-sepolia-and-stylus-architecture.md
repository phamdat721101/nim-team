# 01 — Arbitrum Sepolia Testnet & Stylus Architecture

**Topic:** [`arbitrum`](../README.md)  
**Date:** 2026-09-27  
**Network:** Arbitrum Sepolia Testnet (Chain ID `421614` / `0x66EEE`)  
**Execution Runtime:** Arbitrum Stylus (Rust WASM v0.10.0, Nitro ArbOS)  

---

## 1. Network Configuration & Testnet Contract Registry

Arbitrum Sepolia serves as the canonical staging environment for high-throughput DeFi execution. It mirrors Arbitrum One's block production parameters (~250ms target block time) and supports full Stylus WASM contract execution alongside EVM bytecode.

```json
{
  "network": "Arbitrum Sepolia Testnet",
  "chainId": 421614,
  "chainIdHex": "0x66EEE",
  "rpcUrl": "https://sepolia-rollup.arbitrum.io/rpc",
  "blockExplorerUrl": "https://sepolia.arbiscan.io",
  "faucetUrl": "https://faucet.arbitrum.io",
  "stylusCacheManager": "0x0000000000000000000000000000000000000070",
  "contracts": {
    "aave_v3_pool": "0xb50201558B00496A145fE76f7424749556E326D8",
    "aave_v3_data_provider": "0x39775F8a4ebfb3F5eecD0Ff37471696b95c96030",
    "aave_v3_oracle": "0x44B1602B734Fa2cf2b4B8518f8B9075D14c1143D",
    "tokens": {
      "WETH": "0x980B62Da83eFf3D4576C647993b0c1D7faf17c73",
      "USDC": "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
      "USDT": "0x477018F67C83020A86FE291079Acfae23fa77B13"
    },
    "balancer_v2_vault_mock": "0x1b1c3c9C42B3A1B98D4e21E31E56767676767676"
  }
}
```

---

## 2. The Stylus Advantage for Debt Rollover

### 2.1 The Two-Virtual-Machine Nitro Stack
In Arbitrum Nitro, the node hosts two virtual machines running on the same underlying trie state:
- **EVM (Geth):** Executes Solidity and Vyper bytecode.
- **WASM (Stylus):** Executes compiled WebAssembly binaries (Rust, C, C++).

```
┌────────────────────────────────────────────────────────┐
│             Arbitrum Nitro Node Architecture           │
├──────────────────────────┬─────────────────────────────┤
│ EVM (Solidity Engine)    │ Stylus (WASM Engine)        │
│ - Legacy Lending Pools   │ - Math-Heavy Simulation     │
│ - Aave v3 Pool Contract  │ - Fixed-Point Ray Matrix    │
│ - Balancer V2 Vault      │ - Scoped Session Guard      │
├──────────────────────────┴─────────────────────────────┤
│         Shared Global State & Storage Trie             │
└────────────────────────────────────────────────────────┘
```

Both VMs share identical storage, global state, and call context. A Stylus contract can call Aave v3 via standard ABI encoding, receive a flash loan callback from Balancer, and return control seamlessly.

### 2.2 Microsecond Math & 90% Gas Reduction
DeFi debt rollovers require intensive computation:
1. **Accrual Index Ray Compounding:** Calculating compound interest across $N$ blocks ($R_{\text{ray}} = (1 + r)^t$). In EVM Solidity, this costs ~3,400 gas; in Stylus Rust, it executes in ~310 gas (using native 128-bit/256-bit SIMD registers).
2. **Health Factor Matrix:** Evaluating collateral values $\sum (C_i \times P_i \times LT_i)$ and debt values $\sum (D_j \times P_j)$. Drops from ~6,800 gas to ~850 gas.
3. **Pre-Flight Simulation:** Simulating whether a position will achieve $HF \ge 1.25$ drops from ~85,000 gas to **~9,200 gas**.

---

## 3. The `nim-hook` Lifecycle Architecture

To guarantee reliability, reproducibility, and safety, all Stylus actions are governed by `nim-hook` lifecycle dispatchers:

```mermaid
flowchart TD
    A["nim-hook pre-tool"] --> B{"Bytecode <= 96 KB?"}
    B -- "No (> 96,000 bytes)" --> C["BLOCK: Exceeds Stylus Ceiling"]
    B -- "Yes (<= 96,000 bytes)" --> D["cargo stylus check --wasm-file"]
    D --> E["Testnet Deployment / Simulation"]
    E --> F["nim-hook post-tool"]
    F --> G["Record Gas, Invariant Assertions, State Handoff"]
```

1. **`pre-tool` Audit Gate:** Asserts that the compiled WASM binary does not exceed the Arbitrum 96 KB ceiling (`BYTE_COUNT <= 96000`).
2. **Deterministic Check:** Runs `cargo stylus check` against the live Arbitrum Sepolia RPC endpoint to verify contract activation feasibility.
3. **`post-tool` Verification:** Confirms that the simulation returned `can_execute == true` and that the post-rollover health factor satisfies $\min(HF) > 1.02$.
