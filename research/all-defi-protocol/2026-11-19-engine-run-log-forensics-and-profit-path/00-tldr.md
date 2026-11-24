# 00 — TL;DR

**Question:** The unified flashloan engine has been running since Nov 18 16:04Z. Why has it found no potential, and how can it make a profit?

**Answer:**
1. **The engine was up for only 37% of the window** (259 of 705 min). The Mac slept from 19:43 to 23:49Z.
2. **About $360 gross was paid on-chain in that window.** $337 of it (94%) came from a single BTC wick at **22:50Z**, which liquidated Base Morpho cbBTC/USDC (11 borrowers, $211) and Arb Aave WBTC/USD₮0 ($127). The Mac was asleep at the time.
3. **Even awake, the engine would have caught $0.**
   - The EVM lane reads `lastUpdatedHf` from a registry and never from the chain.
   - That registry HF comes from a Morpho API snapshot, with `null → 1.0`, no timestamps, and a non-awaited 30-min resync. The cbBTC victims still read HF 1.005 after liquidation.
   - Aave coverage is only "borrowed in the last 10 h": 47 Arb rows and 0 Base rows. 0 of 8 Aave victims were in the registry.
   - Simulation reverts are swallowed silently, so the log shows nothing at all for Base/Arb.
4. **The Robinhood and relayer lanes are correctly quiet.** There were 40 oracle updates with 0 trigger crossings. The 87 "CoW matches" are all $0 / 0 bps noise.

**Profit path** (details in [02](02-profit-path.md)):
- Event-driven trigger prices for Base and Arb, reusing the RH-lane pattern.
- A full Aave borrower census.
- Batch Morpho liquidations with a PGA-aware tip.
- An always-on VPS host.

In this window that is a ceiling of about $360 gross, or roughly $150–250 net at a realistic win rate. The real upside is volatility days, which can be 100× this.
