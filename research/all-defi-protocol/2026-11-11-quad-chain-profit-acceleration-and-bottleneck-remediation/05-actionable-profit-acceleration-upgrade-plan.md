# Actionable Profit Acceleration Upgrade Plan

## Overview
This engineering plan specifies the four modular upgrades designed to transition our quad-chain system from passive surveillance to active profit execution.

---

## Upgrade Module 1: Pre-Oracle Price Feed Anticipation Engine
- **File:** `scripts/lib/oracle-predictor.ts`
- **Purpose:** Monitor off-chain spot pricing against resting on-chain oracle ticks for Base Morpho targets (`wstETH / WETH`, `yoUSD / USDC`).
- **Logic:**
  1. Fetch real-time Uniswap v3 & Aerodrome pool spot prices for collateral and loan assets.
  2. Compute `predictedHealthFactor`:
     $$\widehat{HF} = \frac{\text{Collateral} \times \text{SpotPrice} \times \text{LLTV}}{\text{BorrowAssets}}$$
  3. If $\widehat{HF} < 1.000000$ and on-chain $HF \ge 1.000000$, flag position as `PENDING_LIQUIDATION`.
  4. Pre-encode liquidation calldata and poll for block header / oracle transmit events to broadcast with elevated priority gas fee.

---

## Upgrade Module 2: Arcadia Slipstream Concentrated Liquidity Unwinder
- **File:** `scripts/lib/arcadia-unwinder.ts`
- **Purpose:** Decode and prepare the atomic unwinding calldata for Margin Account #15046's collateral (Token ID `2255092` in `0x4857DB576eE0e45F10525eC59527BfD10beeC60b`).
- **Logic:**
  1. Query `positions(2255092)` on Aerodrome Slipstream NonfungiblePositionManager.
  2. Synthesize `decreaseLiquidity` and `collect` multicall parameters to liquidate 100% of the position (~24.5 WETH and ~$57,000 USDC).
  3. Pre-encode the swap route from WETH $\to$ USDC on Aerodrome pool `0x2a430bebd2082d8e05d56d64dede8944279bbc24`.
  4. Ensure `ArcadiaDutchAuctionBidder.bidCallback` executes these operations atomically, pays `amountToPay` in USDC to `LiquidatorL2`, and forwards the surplus **`+$12,152`** to the treasury.

---

## Upgrade Module 3: Event-Driven DEX Swap Backrunning Stream
- **File:** `scripts/lib/event-stream-sniper.ts`
- **Purpose:** Replace passive resting quote polling with WebSocket/RPC event streaming on Base and Arbitrum.
- **Logic:**
  1. Subscribe to `Swap` events on high-volume pools:
     - Base: Aerodrome & Uniswap v3 `USDC/WETH`, `AERO/WETH`, `VIRTUAL/WETH`.
     - Arbitrum: Uniswap v3 & Camelot `WETH/USDC`, `weETH/WETH`.
  2. Upon detecting an order exceeding $10,000 notional:
     - Calculate post-swap tick dislocation.
     - Compute net arbitrage profit after 30 bps pool fee.
     - If net profit $> \$50.00$, immediately fire flashloan backrun through `BaseFlashLoanLiquidationExecutor` or `ArbitrumFlashLoanExecutor`.

---

## Upgrade Module 4: Robinhood USDG Parity Flash Arbitrage
- **File:** `scripts/lib/robinhood-scanner.ts`
- **Purpose:** Leverage the **$55,429,097 USDG** uncollateralized 0-fee flash facility on Robinhood Chain (4663).
- **Logic:**
  1. Continuously compare Robinhood Chain Uniswap v4 pool quotes (HIMS, SEASON, UNFOLD) against external DEX and off-chain indices.
  2. Execute zero-fee flash borrows in USDG, swap through v4 PoolManager hooks, and settle atomically with zero interest.

---

## Rollout & Risk Verification Matrix

| Step | Action | Safety Gate | Expected Downtime |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Build and test `scripts/lib/oracle-predictor.ts` | Dry-run against live Base Morpho positions | 0s (Background) |
| **Phase 2** | Build and test `scripts/lib/arcadia-unwinder.ts` | Forge test + simulateContract preflight | 0s (Background) |
| **Phase 3** | Integrate into `unified-tri-chain-sentinel.ts` | Hot-swap daemon task | < 5s restart |
| **Phase 4** | Validate gas runways and zero revert guarantee | Check ETH/SUI balances post-upgrade | 0s |
