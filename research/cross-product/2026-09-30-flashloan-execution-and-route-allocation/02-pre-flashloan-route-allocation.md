# 02 — Pre-Flashloan Route Allocation: Finding Profit Before Borrowing

> **Topic:** Algorithmic Route Discovery & Sizing | **Target Networks:** Arbitrum One, Ethereum Mainnet  
> **Status:** Mathematical & Algorithmic Blueprint  

---

## 1. Why Route Allocation Must Precede the Flash Loan

A common rookie question in DeFi engineering is: *"Can my smart contract borrow $1,000,000 via flash loan first, and then search the blockchain to see where it can buy low and sell high?"*

The answer is an unequivocal **NO**. Searching for routes on-chain is technically and economically impossible for three reasons:

1. **EVM Gas Computation Limits:** Finding an optimal arbitrage or liquidation path requires evaluating dozens of pool combinations, solving non-linear convex equations, and reading storage across hundreds of contracts. Performing graph traversal on-chain would cost tens of millions of gas units, exceeding the block gas limit (32M gas) and costing hundreds of dollars in transaction fees even if it reverts.
2. **Deterministic Execution:** The EVM is deterministic. Once a transaction is submitted, it executes exactly what the bytecode dictates. If the parameters (targets, pool addresses, amounts) are not supplied in the transaction calldata, the contract has no mechanism to "guess" where profitable liquidity resides.
3. **Mempool Front-Running & MEV Vulnerability:** If a contract spent gas searching for liquidity on-chain without strict pre-calculated slippage limits, generalized front-running bots would immediately sandwich the trade or copy the transaction, leaving the contract with a reverted transaction and lost gas.

> **Core Principle:** **100% of route discovery, capital sizing, multi-pool split allocation, and profitability simulation is computed OFF-CHAIN.** The on-chain contract simply acts as a dumb, hyper-fast execution pipeline that processes the pre-compiled payload.

---

## 2. Step 1: Graph Representation & Negative Cycle Detection

Off-chain bot runners (searchers and keepers) model all decentralized liquidity as a directed weighted graph $G = (V, E)$:
- **Vertices ($V$):** Distinct ERC-20 tokens (e.g. WETH, USDC, USDT, ARB, Pendle PT, sUSDai).
- **Edges ($E$):** Liquidity venues between tokens (Uniswap v2/v3/v4 pools, Curve pools, Balancer pools, Maverick, Camelot).
- **Weights ($w$):** The exchange rate from Token $i$ to Token $j$.

In a standard arbitrage loop from Token $A \to B \to C \to A$, a profitable opportunity exists if:
$$R_{A \to B} \times R_{B \to C} \times R_{C \to A} > 1.0$$

Because graph algorithms (like Bellman-Ford or Dijkstra) find **minimum weight paths** (additions) rather than products, searchers take the **negative natural logarithm** of the exchange rate:
$$w_{i \to j} = -\ln(R_{i \to j})$$

The product condition transforms into a summation:
$$-\ln(R_{A \to B}) - \ln(R_{B \to C}) - \ln(R_{C \to A}) < 0$$

Finding a profitable flash loan arbitrage route is mathematically equivalent to **detecting a negative-weight cycle in a directed graph**.

---

## 3. Step 2: The Sizing Paradox & Convex Optimization ($x^*$)

Once a negative cycle (e.g. USDC $\to$ WETH $\to$ USDT $\to$ USDC) is identified, the next critical question is: **How much capital should be borrowed?**

Borrowing too little or too much results in a net loss:
- **If borrow amount $x$ is too small:** The gross profit spread is tiny (e.g. +$0.50), which fails to cover the transaction gas cost ($1.50).
- **If borrow amount $x$ is too large:** Automated Market Maker (AMM) price impact shifts the pool price against the trader ($x \cdot y = k$). As $x$ increases, slippage grows exponentially until the price discrepancy is completely obliterated, turning the trade deeply negative.

```
Profit ($)
  ^
  |                     Peak Profit: x*
  |                           /\
  |                          /  \
  |                         /    \
  |     Gas Cost Floor     /      \
  |     ------------------/        \
  |                      /          \  AMM Price Impact / Slippage Drag
  |                     /            \
  +--------------------+--------------+------------------------> Borrow Amount (x)
  0                x_min             x_max
```

### Mathematical Derivation of Optimal Size $x^*$ for a 2-Pool Constant Product Cycle
Consider a cycle between Pool 1 (reserves $x_1, y_1$, fee $\gamma_1$) and Pool 2 (reserves $x_2, y_2$, fee $\gamma_2$).
The output of swapping $x$ into Pool 1 is:
$$y_{\text{out}} = \frac{\gamma_1 y_1 x}{x_1 + \gamma_1 x}$$

Swapping $y_{\text{out}}$ back into Pool 2 yields:
$$x_{\text{out}} = \frac{\gamma_2 x_2 y_{\text{out}}}{y_2 + \gamma_2 y_{\text{out}}}$$

Net Profit $\Pi(x)$ before gas is:
$$\Pi(x) = x_{\text{out}}(x) - x - \text{Fee}_{\text{flash}}(x)$$

To maximize profit, searchers compute the first derivative with respect to $x$ and set it to zero:
$$\frac{d\Pi(x)}{dx} = 0$$

For constant-product pools, this yields a closed-form solution:
$$x^* = \frac{\sqrt{x_1 x_2 y_1 y_2 \gamma_1 \gamma_2} - x_1 y_2}{\gamma_1 y_2 + \gamma_1 \gamma_2 x_2}$$

For concentrated liquidity (Uniswap v3/v4) with tick boundaries, a closed form does not exist. Searchers use numerical optimization algorithms (**Golden Section Search** or **Brent's Method**) to find $x^*$ within 5 to 10 milliseconds.

---

## 4. Step 3: Multi-Pool Split Routing (Order Allocation)

When large discrepancies exist, a single pool often cannot absorb $x^*$ without severe price distortion. The pre-allocation engine splits the borrowed flash capital across multiple venues:

```
                          +-------------------------> Uniswap v3 (0.05% pool) [60% of x*]
                          |                           Liquidity: High Depth
                          |
[Flash Borrow: $100k USDC]-+-------------------------> Curve 2pool (Stableswap) [25% of x*]
                          |                           Liquidity: Low Slippage Curve
                          |
                          +-------------------------> Camelot DEX (v3 Algebra) [15% of x*]
                                                      Liquidity: Shallow Tick Depth
```

The allocator balances the marginal price impact across all routes:
$$\frac{d(\text{Output}_1)}{dx_1} = \frac{d(\text{Output}_2)}{dx_2} = \dots = \frac{d(\text{Output}_n)}{dx_n} = \lambda$$

This guarantees that every dollar borrowed produces maximum aggregate output across all target pools.

---

## 5. Step 4: Pre-Flight Local Fork Simulation

Before creating or signing any transaction, the autonomous agent executes a **zero-cost local simulation**:

1. **State Forking:** The agent pulls the latest state of the blockchain (via local `revm` Rust EVM or `anvil --fork-url`).
2. **Pending Mempool Ingestion:** The agent applies pending transactions to ensure the price hasn't already moved.
3. **Execution Dry-Run:** The agent calls `eth_call` or simulates the exact `executeStrategy` transaction.
4. **Accounting Audit:**
   $$\text{Net Profit} = \text{SimulatedOutput} - \text{LoanPrincipal} - \text{FlashFee} - (\text{GasUnitsUsed} \times \text{EffectiveGasPrice})$$
5. **Threshold Verification:**
   - If $\text{Net Profit} > \text{minProfitThreshold}$ (e.g. +$25.00 USDC) $\implies$ **DISPATCH**.
   - If $\text{Net Profit} \le 0$ $\implies$ **DISCARD IMMEDIATELY**. Zero gas spent.

---

## 6. Step 5: Private Relay Submission (MEV Shielding)

If a profitable flash loan route is broadcast to the public mempool (p2p gossip), it will be stolen within 50 milliseconds:
- **Searcher Copying:** Generalized MEV front-runners detect profitable transactions, copy the calldata, replace the receiver address with their own contract, and bid a higher gas fee.
- **Sandwich Attacks:** Sandwich bots front-run the swap legs, widening the spread and causing your atomic profit assertion to revert.

To prevent this, the pre-allocated transaction is submitted strictly through **Private Relays**:
- **Ethereum Mainnet:** Flashbots Protect (`eth_sendBundle`), Titan Builder, BeaverBuild.
- **Arbitrum One:** Arbitrum Sequencer Feed (Nitro L2 first-come-first-served queue) with private RPC endpoints.

---

## 7. Pre-Allocation Architecture Checklist

```
+---------------------------------------------------------------------------------------------+
|                            PRE-FLASHLOAN ALLOCATION WORKFLOW                                |
+---------------------------------------------------------------------------------------------+
|                                                                                             |
|  [1. Fast Market Feed] ----------> Ingests order books, ticks, and pool reserves            |
|                                                                                             |
|  [2. Cycle Detection] -----------> Bellman-Ford on -ln(R) identifies loop                   |
|                                                                                             |
|  [3. Convex Sizer] --------------> Computes x* balancing slippage vs. fee                   |
|                                                                                             |
|  [4. Split-Route Allocator] -----> Divides x* across pool depths (e.g. 60/25/15)            |
|                                                                                             |
|  [5. Local Fork Simulation] -----> revm / eth_call verifies NetProfit > GasCost              |
|                                                                                             |
|  [6. Calldata Encoder] ----------> Packs targets, paths, minProfit into bytes userData      |
|                                                                                             |
|  [7. Private Bundle Relay] ------> Dispatches atomic transaction directly to Block Builder   |
|                                                                                             |
+---------------------------------------------------------------------------------------------+
```
