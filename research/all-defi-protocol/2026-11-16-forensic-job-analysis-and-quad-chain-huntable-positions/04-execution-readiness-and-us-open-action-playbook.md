# Execution Readiness & US Open Action Playbook

**Session:** `2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions`  
**Window:** 2026-11-16 20:00 to 2026-11-17 10:00 GMT+7 (US Trading & Asian Open Peak Zone)  

---

## 1. Execution Infrastructure State Across Quad-Chains

```mermaid
flowchart LR
    subgraph QuadChains["Quad-Chain Dispatch Architecture"]
        direction TB
        BaseEngine["Base Mainnet (8453)<br/>• EIP-7702 Type 0x04 Session Key<br/>• Deployed Executor Contract: 0x17dc4f...<br/>• Zero Cloud VPS / Local Cryptographic Guard"]
        ArbEngine["Arbitrum One (42161)<br/>• Multicall3 Batched Simulation<br/>• Direct Aave v3 / Uniswap v3 Flashloan Router<br/>• Focus: WBTC/USDC (-1.36% strike)"]
        RHEngine["Robinhood Chain (4663)<br/>• Nitro Single-Sequencer FIFO<br/>• Zero MEV Public Mempool<br/>• Focus: spUSDG (25 bps) & wsNET Drift"]
        SuiEngine["Sui Mainnet<br/>• Zero-Contract Atomic Move PTBs<br/>• DeepBook v3 + Pyth Hermes Engine<br/>• Focus: Whale 0x05118e (-3.88% strike)"]
    end
```

### Readiness Checklist by Network

| Network | Chain ID | Wallet Balance | Deployed Execution Artifact | Latency Target | Status |
|---|---|---|---|---|---|
| **Base** | 8453 | 0.002266 ETH | `0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f` | ~300 ms | **ARMED (P0)** |
| **Arbitrum** | 42161 | 0.001771 ETH | Multicall3 Flash Executor Router | ~320 ms | **ARMED (P0)** |
| **Robinhood** | 4663 | 0.001994 ETH | Direct EOA Nitro FIFO Sequencer | ~290 ms | **ARMED (P1)** |
| **Sui** | Mainnet | 0.7938 SUI | Move PTB (`navi::liquidation_evaluator`) | ~4,200 ms | **ARMED (P1)** |

---

## 2. Trigger Playbook by Priority Tier

### Priority P0-A: Base `yoUSD/USDC` Micro-Batch Liquidation
- **Trigger Condition**: Any loan in the 8-target batch crosses $HF \le 1.000000$.
- **Current State**: Lowest loan sits at **HF 1.000082 (0.8 bps buffer)**, contracting at ~0.12 bps per hour.
- **Estimated Time to Cross**: **$<8$ hours** (during 20:00–04:00 GMT+7 window).
- **Execution Script**:
  ```bash
  cd scripts && npx tsx execute-yousd-batch.ts --live
  ```
- **Guaranteed Shield**: Off-chain simulation checks all 8 loans before broadcast; if any individual loan reverts, it is pruned from the batch array to ensure 100% execution success.

### Priority P0-B: Arbitrum `WBTC/USDC` Volatile Dip Strike
- **Target**: `0x2C5AD228Ab7745392cFA89Fe118aEb96C9bd3E1c` ($20,736 USDC debt).
- **Trigger Condition**: Bitcoin spot price falls to **$64,333** (-1.36% from current $65,220).
- **Execution Path**:
  1. Multicall3 detects oracle price update below $64,333.
  2. Initiates Aave v3 USDC flashloan ($20,736).
  3. Liquidates 0x2C5A on Morpho Arbitrum, seizing 0.3582 WBTC.
  4. Swaps WBTC $\to$ USDC on Camelot DEX / Uniswap v3 pool.
  5. Repays flashloan + 0.05% fee; sweeps +$864 USD net profit.

### Priority P0-C: Robinhood `spUSDG/USDG` Whale & Equity Drift
- **Target**: `0x39F434F2...` ($5,217,019 USDG debt, HF 1.0025) and `wsNET/USDG` ($182 debt, 128.5% APR).
- **Execution Advantage**: Robinhood uses Arbitrum Nitro FIFO. Submitting the transaction immediately upon oracle update guarantees top-of-block inclusion with zero priority fee bidding wars.

### Priority P0-D: Sui NAVI Protocol Whale Strike
- **Target**: `0x05118e69...` ($9,327 USDC debt, HF 1.0404).
- **Trigger Condition**: SUI price drops to **$1.749** (-3.88% from $1.820).
- **Execution Path**: Atomic Move PTB:
  1. DeepBook v3 flash-borrows 9,327 USDC.
  2. Executes NAVI liquidation, receiving SUI collateral.
  3. Swaps SUI back to USDC on DeepBook v3 orderbook.
  4. Repays DeepBook v3 loan in the exact same transaction block. Zero contract deployment needed.

---

## 3. Operational Protocols & Fail-Safes

1. **Keep Host Machine Awake**:
   - Prevent Mac sleep during the 20:00–10:00 GMT+7 window using `caffeinate` or ensuring power adapter connection to avoid missing market drops (Lesson: `check-host-uptime-before-diagnosing-zero-opportunities-20261115`).
2. **Strict $0.00 Capital Shield**:
   - Never bypass `simulateContract` / `simulateTransaction` preflights.
   - If an RPC returns `execution reverted`, do NOT re-submit without recalculating exact health factors.
3. **Session Key Guardrails**:
   - EIP-7702 local session keys enforce maximum single-trade limits and require pre-verified caller permissions.
4. **Heartbeat Monitoring**:
   - Inspect log outputs periodically via:
     ```bash
     tail -n 25 /Users/phamdat/.gemini/antigravity-cli/brain/9fcba911-1019-4dab-9e19-e598dc1ca125/.system_generated/tasks/task-11820.log
     tail -n 20 /Users/phamdat/.gemini/antigravity-cli/brain/9fcba911-1019-4dab-9e19-e598dc1ca125/.system_generated/tasks/task-11539.log
     ```
