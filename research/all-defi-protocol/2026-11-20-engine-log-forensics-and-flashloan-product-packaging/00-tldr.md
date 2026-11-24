# 00 — TL;DR

- **The market was not quiet.** From Nov 19 15:40Z to Nov 20 12:59Z, Morpho paid about **$85k gross across 201 liquidations**, almost all of it on Base cbBTC/USDC in four BTC-wick bursts. Three bots took 98% of it.
- **The engine caught $0, for three structural reasons:**
  - The Mac slept 45% of the window, covering **76% ($64.4k)** of the value. pmset confirms DarkWake cycles every ~15.5 min.
  - While the engine was awake, the winners landed at **tx index 2 with 15 gwei priority**, the Chainlink SVR same-bundle pattern. The engine "detected" 4–36 s later and simulated `position is healthy`. All 120 SIM REVERTs in the window are post-hoc.
  - The Robinhood lane fired 16 on-chain strikes, and all reverted. One target is a phantom: an 18-decimal WETH loan read with 6 decimals gives a `$62B` trigger. The bug is at `scripts/unified-alpha-engine.ts:470`.
- **Prior claims corrected:** file 14 of the Nov 19 session ("0 Morpho liquidations, 100% solvent") is wrong for its own run window. The engine itself logged and sim-reverted the 04:36Z cbLTC liquidations.
- **Profit path:** hosting, then SVR/Atlas participation for cbBTC/WETH markets, then event-driven top-of-block submission for push-feed markets. Adding more lanes is not on the path.
- **Packaging:** ship a non-custodial **Flashloan Truth Kit**. It reuses the public MCP at `mcp.overguild.com`, a public skill variant with execution removed, and an `autopsy` CLI. The paid tier runs through HyperMove x402, with an agent listing on OpenX. The XRPL variant is AMM+CLOB route truth: no native flashloans, with XLS-66 loan autopsy later.
