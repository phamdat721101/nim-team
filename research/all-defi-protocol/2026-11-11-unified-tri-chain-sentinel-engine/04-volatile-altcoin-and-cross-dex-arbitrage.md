# Volatile Altcoin & Cross-DEX Spatial Arbitrage Integration

## Overview & Strategic Rationale (Option B)
While isolated lending markets on Morpho Blue and Aave v3 hold massive liquidatable bounties (>$422k USD), the closest positions are collateralized by yield-bearing stablecoins (`yoUSD`, `mBASIS`, `sUSDS`, `syrupUSDG`) and staked ETH derivatives (`wstETH`, `weETH`) whose health factors fluctuate slowly against debt accrual.

To maximize trigger frequency and capture intra-day dislocations, the sentinel engine has been expanded (Option B) to surveil **volatile altcoins and meme tokens** across Base, Arbitrum, and Sui:

```
+--------------------------------------------------------------------------------------------------+
|                          VOLATILE ALTCOIN & CROSS-DEX ARBITRAGE RADAR                            |
+----------------------------------+-------------------------------+-------------------------------+
|       BASE MAINNET (8453)        |      ARBITRUM ONE (42161)     |      SUI MAINNET (4btiuiM)    |
+----------------------------------+-------------------------------+-------------------------------+
| • VIRTUAL / WETH (Uni v3 / Aero) | • ARB / USDC (Uni v3 / Cam)   | • NAVX / SUI (Cetus / FlowX)  |
| • AERO / WETH (Uni v3 / Aero)    | • GMX / WETH (Uni v3 / Cam)   | • DEEP / SUI (DeepBook / Cet) |
| • DEGEN / WETH (Uni v3 / Aero)   | • PENDLE / USDC (Uni v3 / Cam)| • SUI / USDC (DeepBook / Blue)|
| • BRETT / WETH (Uni v3 / Aero)   | • Flashloan: Balancer (0%)    | • Flashloan: DeepBook v3 (0%) |
| • Flashloan: Morpho Blue (0%)    | • Preflight: simulateContract | • Preflight: simulateTx PTB   |
+----------------------------------+-------------------------------+-------------------------------+
```

## On-Chain Execution Routing

### 1. Base Mainnet Volatile Execution
- **Executor Contract:** `0x68c850bb0d8dc5be5584aca725dfaca00d7f384a` (`BaseFlashLoanLiquidationExecutor`)
- **Flash Source:** Morpho Blue 0% fee flashloan (`IMorpho(MORPHO_BLUE).flashLoan`)
- **Execution Function:** `executeMultiSplitPairArbitrage`
- **Routing:**
  - Leg 1: Swap flash-borrowed WETH for target volatile token on Uniswap v3 / Aerodrome.
  - Leg 2: Sell target volatile token back to WETH on the alternate venue (Aerodrome / Uniswap v3).
  - Repay: Exact principal repaid to Morpho Blue.
  - Sweep: Surplus profit swept directly to Treasury (`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`).

### 2. Sui Mainnet Volatile Execution
- **Operator Wallet:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`
- **Flash Source:** DeepBook v3 0% fee flashloan (`borrow_flashloan_base`)
- **Routing:**
  - Leg 1: Hot-potato borrowed SUI swapped to `NAVX` / `DEEP` / `USDC` via Cetus Router.
  - Leg 2: Target coin swapped back to SUI via Bluefin / FlowX / Turbos.
  - Repay: `splitCoins` isolates exact borrowed principal and returns to DeepBook pool (`return_flashloan_base`).
  - Sweep: Profit transferred to operator wallet.

## Safety & Revert Guarantee
Every route is simulated off-chain via `simulateContract` (EVM) or `client.simulateTransaction` (Sui gRPC) prior to broadcast. If spread falls below profitability or a sandwich bot attacks the pool, the transaction is rejected off-chain with **$0.00 gas spent**.
