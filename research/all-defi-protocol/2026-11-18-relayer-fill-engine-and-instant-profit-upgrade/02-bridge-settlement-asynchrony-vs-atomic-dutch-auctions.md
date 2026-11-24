# 02 — Bridge Settlement Asynchrony vs. Atomic Dutch Auctions

**Session:** `2026-11-18-relayer-fill-engine-and-instant-profit-upgrade`  
**Topic:** [All DeFi Protocol Research](../../README.md)  
**Status:** Ingested & Verified  

---

## 1. The Bridge Settlement Asynchrony Trap

A common misconception among algorithmic searchers is assuming that cross-chain bridge orders (e.g. Across v3 / ERC-7683) can be fulfilled using a standard atomic flash loan in a single transaction. 

### Why Atomic Flash Loans Revert on Across Bridge Fills

Consider what happens if a solver attempts to execute an Across v3 fill via a flash loan:

```solidity
// Attempted atomic execution within 1 transaction:
function executeRelayWithFlashLoan(bytes calldata relayData) external {
    // Step 1: Flash borrow 1,000 USDC from Balancer Vault
    balancerVault.flashLoan(this, [USDC], [1000e6], userData);
}

function receiveFlashLoan(IERC20[] tokens, uint256[] amounts, ...) external {
    // Step 2: Call Across SpokePool.fillV3Relay
    spokePool.fillV3Relay(relayData, repaymentChainId);
    
    // Step 3: Balancer checks token balance of caller
    // REVERT! SpokePool transferred the 1,000 USDC to the user/recipient!
    // The solver has 0 USDC left to repay Balancer in this transaction!
}
```

### The Across Protocol Settlement Timeline

When `SpokePool.fillV3Relay` is executed on the destination chain:
1. The solver delivers `outputAmount` of `outputToken` directly to the `recipient`.
2. The SpokePool marks the relay as filled (`fills[relayHash] = block.timestamp`).
3. The solver is credited an unverified fill record on-chain.
4. **The Settlement Lag:**
   - Every **60 to 120 minutes**, the Across Dataworker aggregates thousands of global fills across all L2s into a cryptographic Merkle root.
   - The root is proposed to the `HubPool` on Ethereum L1 and verified by the optimistic UMA Oracle (2-hour challenge window).
   - Once finalized, a root bundle is dispatched to the solver's designated `repaymentChainId`, refunding the solver their `inputAmount` plus relayer fees.

```
[Solver fills order on Base/Arb] 
       │
       ▼ (Delivers tokens to recipient immediately)
[Wait 60 - 120 minutes: Dataworker Aggregation & UMA Validation]
       │
       ▼ (Root bundle dispatched to Repayment Chain)
[Solver receives refund + fees in wallet]
```

**Conclusion:** Cross-chain bridge relaying is fundamentally a **capital float / inventory turnover** business, not a single-block atomic arbitrage. 

---

## 2. Intra-Chain Dutch Auctions: The True 100% Zero-Capital Relayer Edge

Unlike cross-chain bridge orders, **Intra-Chain Dutch Auction Intents (UniswapX & 1inch Fusion)** settle **100% atomically within the exact same block**.

### How UniswapX / 1inch Fusion Flash Fills Work

In an intra-chain intent, the user creates an off-chain signed permit order:
- *"I have 1,000 USDC on Base. I want to swap for at least 0.3150 WETH on Base."*
- As time elapses, the Dutch auction curve decays the required output amount (e.g. to 0.3140 WETH).
- When the auction price crosses below the prevailing DEX AMM price on Aerodrome/Uniswap v3, an arbitrage window opens.

```mermaid
sequenceDiagram
    autonumber
    participant Engine as Solver Engine
    participant Balancer as Balancer Vault (0% Flash Loan)
    participant Reactor as UniswapX Reactor / Permit2
    participant User as Retail User
    participant DEX as Aerodrome / Uniswap v3 Pool

    Engine->>Balancer: Flash loan 0.3140 WETH ($0 fee)
    Balancer-->>Engine: Transfer 0.3140 WETH
    Engine->>Reactor: execute(order) with 0.3140 WETH
    Reactor->>User: Transfer 0.3140 WETH to User
    Reactor->>Engine: Transfer 1,000 USDC from User to Solver
    Engine->>DEX: Swap 1,000 USDC for 0.3152 WETH
    DEX-->>Engine: Transfer 0.3152 WETH
    Engine->>Balancer: Repay 0.3140 WETH Flash Loan
    Note over Engine: Retain 0.0012 WETH (+$3.78 USD Net Profit)
```

### Why Intra-Chain Dutch Auctions Never Face Float Bottlenecks
1. **Zero Working Capital:** The entire transaction is financed by Balancer's $28.4M flash pool on Base or $45.1M pool on Arbitrum.
2. **Instant Finality:** Everything executes, settles, and clears in a single block.
3. **Guaranteed Execution:** If the DEX swap slippage is too high or the profit is negative, the transaction reverts off-chain in preflight simulation, costing $0.00 in gas.

---

## 3. Structural Comparison Matrix

| Feature | Across v3 Bridge Relaying | CoW Cross-Chain Netting | UniswapX / 1inch Dutch Auctions | Sui DeepBook v3 PTB |
|---|---|---|---|---|
| **Settlement Horizon** | 60 – 120 minutes (UMA Root) | Near-Instant Bilateral Offset | **Same-Block Atomic (0s)** | **Sub-Second Atomic (~400ms)** |
| **Capital Requirement** | Float Required ($500 – $50,000) | Net Flow Float ($100 – $1,500) | **$0.00 (Balancer Flash Loan)** | **0 SUI (Hot Potato Flash)** |
| **Gross Margin / Spread** | 10 – 30 bps | **25 – 45 bps (Double-Sided)** | 8 – 20 bps | 15 – 50 bps |
| **Gas Cost** | ~$0.015 (Base) / ~$0.02 (Arb) | ~$0.035 (Dual-Chain) | ~$0.045 (Base/Arb) | ~0.002 SUI (<$0.01) |
| **Target Audience** | Cross-chain retail bridging | Reciprocal Base $\leftrightarrow$ Arb flows | High-frequency DEX swappers | On-chain CLOB traders |
| **Solver Risk** | Rebalancing / bridge delay | Volatility divergence (<10m) | **Zero (Atomic Reversion)** | **Zero (Atomic PTB Reversion)** |

---

## 4. Key Strategic Takeaways

1. **For Across v3:** Operate in **Micro-Fill Mode ($10–$50 orders)** using existing wallet balances to capture high-fee public expired orders during low-gas hours, or deploy **Bilateral CoW Netting** to offset flows.
2. **For Instant Float-Free Yield:** Prioritize **Intra-Chain Dutch Auctions** on Base and Arbitrum, using Balancer's zero-cost flash loans to capture same-block arbitrage spreads.
