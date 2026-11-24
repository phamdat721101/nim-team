# Pre-Oracle Propagation & Intra-Block Radar

## 1. The Pre-Oracle Price Propagation Engine

### The Opportunity in Sub-10 Bps Margins
Currently on Base Mainnet, two high-value Morpho Blue positions are perched on the razor's edge of insolvency:
- **`yoUSD / USDC`:** Debt `$4,076`, Health Factor **`1.00039`** (**3.85 bps** distance).
- **`wstETH / WETH`:** Debt `$37,883`, Health Factor **`1.00079`** (**7.94 bps** distance).
- **`yoUSD / USDC` Whale:** Debt `$242,758`, Health Factor **`1.00396`** (**39.6 bps** distance, **+$10,924** bounty).

In these markets, the liquidation bonus is fixed at **4.5% to 5.0%**. A single liquidation on the yoUSD whale yields **+$10,924.12** in net cash with zero upfront capital.

### The Problem: Reactive Oracle Polling
In standard liquidation bots (and our current resting polling loop):
1. Chainlink relayer submits `transmit()` on-chain.
2. Block $N$ is mined, updating `oracle.price()`.
3. Searcher bot reads `oracle.price()` in block $N+1$.
4. Searcher bot simulates liquidation and broadcasts tx in block $N+2$.
5. **Result:** Public MEV searchers running mempool monitoring on the sequencer feed have already executed the liquidation in block $N$ immediately behind `transmit()`.

### The Solution: Spot-to-Oracle Anticipation
Chainlink price feeds on Base (e.g. wstETH/ETH, ETH/USD) follow deterministic rules:
- Deviation threshold: $0.50\%$ (50 bps).
- Heartbeat: 24 hours.

By continuously comparing **spot DEX prices** (Aerodrome and Uniswap v3) against the **last on-chain Chainlink round**:
1. When spot price moves past the deviation threshold, we know with mathematical certainty that a Chainlink update transaction is pending.
2. We compute the **projected Health Factor** $\widehat{HF}$:
   $$\widehat{HF} = \frac{\text{Collateral} \times \text{SpotPrice} \times \text{LLTV}}{\text{BorrowShares} \times \text{TotalBorrowAssets} / \text{TotalBorrowShares}}$$
3. If $\widehat{HF} < 1.000000$, we pre-assemble the exact `executeMorphoMarketLiquidation` calldata.
4. The moment the Chainlink `transmit()` transaction appears in the sequencer feed or block header, our liquidation is submitted in the exact same bundle or block.

---

## 2. Event-Driven Intra-Block DEX Backrunning

### The Mathematical Flaw of Passive Polling
Passive polling reads the blockchain at discrete intervals (e.g. every 350ms):
```typescript
const [priceAero, priceUni] = await Promise.all([getAeroPrice(), getUniPrice()]);
const spread = (priceUni - priceAero) / priceAero;
```
Because active market makers and CEX-DEX arbitrageurs continually normalize prices, passive polling will **always see an efficient market with negative spreads (-10 to -70 bps)**.

### The Event-Driven Backrunning Architecture
Arbitrage spreads are not static; they are created when a trader executes a large order:
```
Trader Swaps 100 WETH -> USDC on Aerodrome
  -> Aerodrome USDC/ETH Price drops by 120 bps (dislocation!)
  -> Uniswap v3 USDC/ETH Price is still at 0 bps (unmoved)
  -> Transient Spread: +120 bps - 60 bps (fees) = +60 bps NET PROFIT
```

This dislocation lasts for **one transaction or one block**.

### Implementation with `client.watchContractEvent`
To capture these transient profits, the sentinel replaces polling with event streams:

```typescript
// Listen to all large Swap events on Aerodrome Slipstream and Uniswap v3
publicClient.watchContractEvent({
  address: [AERODROME_USDC_ETH_POOL, UNISWAP_USDC_ETH_POOL],
  abi: SWAP_EVENT_ABI,
  eventName: 'Swap',
  onLogs: async (logs) => {
    for (const log of logs) {
      const { amount0, amount1 } = log.args;
      // If swap size exceeds $10,000 equivalent, calculate instant dislocation
      if (isLargeSwap(amount0, amount1)) {
        await evaluateInstantBackrun(log.address);
      }
    }
  }
});
```

When a large swap occurs, the handler immediately evaluates the countervailing leg on the peer DEX and submits a flash backrun within milliseconds.
