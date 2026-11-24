# 00 — TL;DR: Zero-capital flash-loan strategy map

**Question:** Across the DeFi ecosystem, what can produce *instant* profit with zero capital, using flash loans or callbacks, and what should the engine integrate next?

**Answer in five lines:**

1. **There is no "instant profit right now" sitting on-chain.** On Morpho (all chains), every HF < 1 position with real debt has $0 collateral (bad debt), except one: **ynETHx/msETH on mainnet, $998k debt, HF 0.9717, only partly liquidated.** That is worth about $26k gross if its collateral can be exited within the 2.62% bonus. **Follow-up ([04](04-ynethx-mseth-aero-metaswap-analysis.md)):** it can't be exited. At market prices the position is already insolvent, an atomic liquidation loses about 6% per unit, ynETHx instant redemption is closed, and Aero has no usable pool for either token on mainnet. Deeper check ([05](05-crosschain-intent-multi-protocol-integration.md)): the whole market exits only about 12.7 WETH of ynETHx, there is no user withdrawal queue, and the only zero-capital path is a bundle triggered when YieldNest refills its redemption buffer.
2. **Profitable zero-capital lanes are liquidations (Tier A) and depeg/volatility events (Tier B).** Pure DEX arbitrage, cross-chain relaying, and tokenized-equity trades are saturated, need capital, or aren't atomic ([01](01-strategy-map.md)).
3. **You often don't need a flash loan at all.** Morpho's `onMorphoLiquidate` callback, Euler v2 EVC deferred checks, and UniswapX `executeWithCallback` pay first and settle within the same call.
4. **The current sentinel shows constants as profit.** Sui Vector 2, the Across intents, the Robinhood HIMS trade, and the whale list are hardcoded. Only the Morpho on-chain loop is real ([02](02-live-signals.md) § 1).
5. **Build order:** a truth layer, then a universal multi-chain Morpho liquidator with accrual-aware HF and a per-collateral exit-route check, then Morpho pre-liquidations, then Euler v2 / Aave forks on newer chains, then event monitors (redemptions, PSMs, LLAMMA), then the Sui rebuild ([03](03-build-plan.md)).

**Realistic expectation:** most days the engine stays idle. Wins come from crossings that can be predicted in advance (accrual on LST markets), from less-contested chains and protocols, and from stress events, with roughly $300–$26k per event, uneven and not guaranteed. The most reliable revenue is selling the **radar** as a paid OpenX/HyperMove agent, not the race.

**Follow-up ([07](07-profit-resource-inventory-and-intent-hunting.md)):** cross-chain intent order flow is observable (Across, deBridge, Relay), but no cross-chain fill can be financed by a flash loan, because repayment arrives later on another chain. Measured relayer margin is 1–5.5 bps. Zero-capital resources to add next: oracle-update streams (Pyth Hermes, Chainlink), LST rate updates, the Morpho pre-liquidation registry, Aave/Euler borrower sets built from events, and MEV-Share backruns.
