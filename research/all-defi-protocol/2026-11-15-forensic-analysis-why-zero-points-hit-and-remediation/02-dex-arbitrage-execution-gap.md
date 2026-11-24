# 02 — The DEX Arbitrage Execution Gap: Telemetry vs On-Chain Broadcast

## 1. The Evidence: Actionable Arbitrage Detected

At 09:11:26 UTC, `scripts/fast-multicall-evm-sentinel.log` recorded the following entry:

```text
🎯 [ACTIONABLE NAMI ARBITRAGE] cbBTC | Dir: BUY_NAMI_SELL_UNI | Size: $250 | Net Profit: +$4.32 USD
```

This confirms two things:
1. **The mathematical model works**: The Nami QuoterV2 and Uniswap v3 QuoterV2 real-time static call simulation verified a live price dislocation between Nami CLAMM (`0x0b32f738...`) and Uniswap v3 (`0x3d4e44...`) capable of delivering **+$4.32 net profit** on a $250 trade size, after subtracting L2 gas.
2. **The trade was never executed on-chain**.

---

## 2. Root Cause: Scanner Telemetry vs Transaction Dispatcher

Inspection of `scripts/fast-multicall-evm-sentinel.ts` lines 240–264 reveals why the opportunity was missed:

```typescript
// Asynchronous Nami CLAMM DEX Arbitrage Engine (Base)
let namiStatusDesc = 'Nami: Scanning...';
let isNamiEvaluating = false;

const triggerNamiEvaluation = () => {
  if (isNamiEvaluating) return;
  isNamiEvaluating = true;
  scanNamiBaseArbitrage(baseCtx.publicClient)
    .then(opps => {
      const exec = opps.find(o => o.isExecutable);
      if (exec) {
        namiStatusDesc = `${exec.symbol} (${exec.direction.slice(4, 8)}): +$${exec.netProfitUsd.toFixed(2)}`;
        logLine(`🎯 [ACTIONABLE NAMI ARBITRAGE] ${exec.symbol} | Dir: ${exec.direction} | Size: $${exec.tradeSizeUsd} | Net Profit: +$${exec.netProfitUsd.toFixed(2)} USD`);
        
        // ❌ GAP: NO ON-CHAIN EXECUTION CALL HERE!
        // The function logs the profitable spread and immediately resets isNamiEvaluating = false!
      } else {
        ...
      }
      isNamiEvaluating = false;
    })
    .catch(() => {
      isNamiEvaluating = false;
    });
};
```

### Contrast with Liquidation Lane
In the Morpho liquidation lane (lines 482–501), the sentinel contains an active execution block:
```typescript
sim = await baseCtx.publicClient.simulateContract({ ... });
logLine(`  ✅ [BASE SIMULATION SUCCESS] Broadcasting live liquidation...`);
const txHash = await baseCtx.walletClient.writeContract(sim.request);
logLine(`  🚀 [TX BROADCASTED] Hash: ${txHash}`);
```

In the Nami DEX lane, **there is zero dispatch code**. The scanner was designed as a read-only telemetry probe. When market dislocations occur, it logs them to standard output, but leaves the profit on the table.

---

## 3. Robinhood Uniswap v4 State

A similar architecture exists for the Robinhood Chain Uniswap v4 scanner (lines 214–238):
- `evaluateRobinhoodV4EquityOpportunities` scans tokenized stock pools (`NVDA`, `MSTR`, `GOOGL`, `AAPL`).
- Spreads are currently small (0–2 bps) or negative after factoring in the fixed router gas floor ($30 USDG bridge fee).
- Even if a positive dislocation appears, it is wired only to `logLine(`🎯 [ACTIONABLE V4 ARBITRAGE]`)`.

---

## 4. Remediation: Building the Automated Flashloan DEX Dispatcher

To capture instant profit from DEX dislocations:
1. **Uncollateralized Flashloan Route**:
   - Borrow $250–$2,500 USDC from Morpho Blue or Balancer at 0% fee.
   - Swap USDC $\to$ cbBTC on Nami Algebra Router (`0xDB5F3B...`).
   - Swap cbBTC $\to$ USDC on Uniswap v3 SwapRouter02 (`0x262E2B...`).
   - Repay the flashloan; retain the residual USDC profit in the executor contract.
2. **Execute via Deployed Contract**:
   - The deployed `EIP7702BatchFlashExecutor` (`0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f`) supports arbitrary external multicalls via `executeBatchLiquidationWithSession` or direct swap commands.
   - Adding a dedicated `executeDEXArbitrage` method will allow the sentinel to broadcast immediately upon detecting `exec.isExecutable === true`.
