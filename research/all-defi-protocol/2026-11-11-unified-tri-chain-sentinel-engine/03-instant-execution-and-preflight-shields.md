# Instant Execution & Off-Chain Preflight Simulation Shields

## Zero-Loss Guarantee Across EVM and Move

A core tenet of the autonomous sentinel is that **reverts must never consume gas on-chain**. Every potential trade is subjected to a dual-layered simulation shield:

### 1. EVM Simulation Shield (Base & Arbitrum)
- **Local RAM Mathematical Verification:**
  - Before querying the network, the engine computes $HF = \frac{\text{Collateral} \times \text{Price} \times \text{LLTV}}{\text{Total Borrow}}$.
  - If $HF \ge 1.0000$, no transaction is generated.
- **Node Preflight Simulation:**
  - For Morpho: `publicClient.simulateContract` or `eth_call` simulates the entire liquidation, Uniswap v3 / Camelot swap, flashloan repayment, and operator profit check.
  - For Aave v3: `publicClient.simulateContract({ address: arbExecutor, functionName: 'executeFlashLiquidation', args: [liqParams] })`.
  - Only if the simulation receipt indicates positive execution is `writeContract` called to broadcast the transaction.

### 2. Move Simulation Shield (Sui Mainnet)
- **PTB Dry-Run Simulation:**
  - `client.simulateTransaction({ transaction: tx, include: { effects: true } })` executes the PTB against the latest Sui checkpoint without submitting to consensus.
  - The effects status (`sim.Transaction.effects?.status.success`) is verified. If the spread is negative or Move aborts (e.g., slippage or balance mismatch), the transaction is immediately discarded off-chain.
  - **Result:** $0.00 gas spent across all simulation cycles.

### 3. Latency Profile
- Ingestion Latency: ~40-80 ms (via Multicall3 on EVM, gRPC on Sui).
- Preflight Simulation Latency: ~100-150 ms.
- Total Reaction Time: <350 ms from trigger condition to signed mempool inclusion.
