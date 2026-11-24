# TL;DR — Float liquidity: what sits unclaimed in DeFi, why, and what can be claimed

**Session:** [README](./README.md) · **Mode:** read-only. Multicall scans, `eth_call` simulations, log tracing. No signer.

- **Easy-to-claim float is already competed to about zero.**
  - Pair excess (`skim`) across **all 30,002 Aerodrome pools** totals **$59.61**. The top $29 sat in WETH/USDC, simulated fine for $0.0009 of gas, and was **absorbed by a retail swap within minutes**. v2-style pools treat excess as free input to the next trade.
  - Arbitrum v2 factories: $1.47.
  - Router leftovers (Universal Router, SwapRouter02, v3 position manager, on Base and Arbitrum): **$0**.
- **Big float is stuck or not yours.** About **$0.30M** sits in token contracts with no public exit: 620,596 ARB inside the ARB contract, 19,746 USDG inside the USDG contract, USDC/USDT sent to each other's contracts. Others' unclaimed airdrops and LP fees belong to their owners.
- **"Float" that pays is caller incentives**: liquidations and keeper triggers, already ranked in the [census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/00-tldr.md).
- **Actionable:**
  1. Add **excess-aware quoting** to the flashloan finder: use pair excess as bonus input on V2/Solidly hops.
  2. Check your **own** unclaimed rewards and refunds (needs your OK to query reward APIs with the operator address).
  3. Measure the excess arrival rate before building any standalone skim bot.
