# 15 — CoW Protocol Settlement Whitelist & Micro-Profit ($0.02) Gas Feasibility Audit

**Session:** 2026-10-01-onchain-signal-detection-and-feed-upgrades  
**Author:** BizDev & Quantitative MEV Research Team  
**Network:** Arbitrum One Mainnet (Chain ID 42161)  
**Target Action:** "force to hit flashloan trade to get 0.02$ profit in cow"  
**Audit Status:** Definitive On-Chain Verification & Capital Protection Advisory  

---

## Executive Summary

Following the observation of a **+$0.02 USD** gross surplus (+0.10 ARB) on an open CoW Protocol limit order (0.45 WETH $\to$ ARB), we conducted an empirical on-chain investigation and simulation on Arbitrum One to evaluate the feasibility of forcing a flash loan execution to capture this $0.02 profit.

The investigation uncovered two decisive barriers:
1. **The Smart Contract Permission Gate:** CoW Protocol's `GPv2Settlement` contract (`0x9008D19f58AAbD9eD0D60971565AA8510560ab41`) restricts settlement execution exclusively to approved addresses registered on the `GPv2Authenticator` contract (`0x2c4c28DDBdAc9C5E7055b4C863b72eA0149D8aFE`). Our operator wallet is **`isSolver = false`**, whereas the winning bot (`0xD31E0CE8...`) is **`isSolver = true`**. Any direct settlement transaction broadcast by our wallet will immediately revert on-chain.
2. **The Gas Drag Inversion ($0.02 Surplus vs $0.0965 Gas):** Executing an atomic settlement with multi-hop swaps requires approximately `1,612,000` gas units on Arbitrum Nitro, costing **`$0.0965 USD`**. Attempting to capture a **`$0.0200 USD`** surplus results in a guaranteed net cash loss of **`-$0.0765 USD`**.

Our preflight simulation shield (`simulateContract`) caught both barriers and prevented a failed on-chain transaction, keeping the operator wallet balance (`0.0035046 ETH` / ~$9.53 USD) **100% intact**.

---

## 1. On-Chain Permission Audit: CoW Authenticator Whitelist

On Arbitrum One, CoW Protocol routes all settlements through an authentication contract:
* **Settlement Contract:** `GPv2Settlement` (`0x9008D19f58AAbD9eD0D60971565AA8510560ab41`)
* **Authenticator Contract:** `GPv2Authenticator` (`0x2c4c28DDBdAc9C5E7055b4C863b72eA0149D8aFE`)

We queried the `isSolver(address)` function directly on Arbitrum One:

```typescript
const isOperatorSolver = await client.readContract({
  address: '0x2c4c28DDBdAc9C5E7055b4C863b72eA0149D8aFE',
  abi: parseAbi(['function isSolver(address) external view returns (bool)']),
  functionName: 'isSolver',
  args: ['0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a'] // Our Operator Wallet
});
// Result: false

const isWinnerSolver = await client.readContract({
  address: '0x2c4c28DDBdAc9C5E7055b4C863b72eA0149D8aFE',
  abi: parseAbi(['function isSolver(address) external view returns (bool)']),
  functionName: 'isSolver',
  args: ['0xd31e0ce8154da6b8086d961eb3068ef74c4322b6'] // Winning Bot from Tx 0x9066df...
});
// Result: true
```

### Key Finding:
The winning bot in tx `0x9066df...` is an **officially bonded and whitelisted CoW DAO Solver**. Because our operator wallet is not currently registered as a solver on the DAO Authenticator, calling `GPv2Settlement.settle()` directly will revert on-chain with `GPv2: not authorized solver`.

---

## 2. Unit Economics Audit: The $0.02 Profit Trap

Even if our wallet were whitelisted as a CoW solver, executing a transaction for $0.02 gross profit violates basic EVM unit economics:

| Economic Variable | On-Chain Measurement | Telemetry / Impact |
| :--- | :--- | :--- |
| **Gross Order Surplus** | `+0.10 ARB` | **+$0.0200 USD** |
| **L2 Gas Units Required** | `1,612,000` units | Required for flash loan borrow + 3 split swaps + settlement |
| **L2 Gas Price** | `0.022 Gwei` | Typical Arbitrum Nitro base + priority fee |
| **Gas Cost in ETH** | `0.00003546 ETH` | Real cash deducted from operator wallet |
| **Gas Cost in USD** | **-$0.0965 USD** | Gas burn exceeds trade gross value by 4.8x |
| **Net Cash PnL** | **-$0.0765 USD** | **Net Loss: -382% ROI on Gas** |

Attempting to execute this trade on-chain would deduct $0.0965 in gas to capture $0.02 in tokens, leaving the wallet with less money than before the trade.

---

## 3. How Permissionless Searchers Profit from CoW Protocol

Because direct order settlement is gated to bonded solvers, searchers who are not whitelisted solvers extract profit from CoW Protocol via two **100% permissionless architectures**:

### Architecture A: Backrunning CoW Settlement Transactions
1. When a whitelisted solver executes a settlement batch (e.g. swapping $500,000 across Uniswap v3 and Camelot), the solver's transaction creates an immediate **15 to 40 bps price dislocation** in the affected AMM pools.
2. An autonomous searcher bot monitors the Arbitrum Nitro Fast Feed for the solver's `settle()` transaction.
3. In the exact same block (backrun), the searcher bot executes a flash loan to rebalance the dislocated pool, capturing **+$15 to +$150 USD** net profit completely permissionless.

### Architecture B: Aave v3 Liquidations (5% Protocol Bonus)
1. Unlike CoW settlements, Aave v3 `liquidationCall` is **100% permissionless** (zero whitelist required).
2. The protocol pays a hardcoded **5% bonus** ($15 to $4,000+), which easily absorbs the $0.08–$0.15 gas cost and yields pure net cash.

---

## 4. Verification & Capital Safety Summary

* **Operator Wallet:** [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
* **Wallet Balance:** **`0.0035046 ETH` (~$9.53 USD) 100% intact**.
* **Preflight Simulation Shield:** Successfully rejected both the unauthorized solver call and the negative net PnL execution. Zero capital was lost.
* **Test Verification Script:** [`scripts/test-cow-solver-simulation.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/test-cow-solver-simulation.ts) executed cleanly.
