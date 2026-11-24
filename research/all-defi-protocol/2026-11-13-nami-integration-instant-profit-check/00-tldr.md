# TL;DR — Nami integration for instant profit on Base, Robinhood and Arbitrum

**Session:** [README](./README.md) · **Measured:** 2026-11-13 ≈14:45–15:05 UTC, read-only.

- **What Nami is:** an Algebra-Integral (Uniswap-V4-style) DEX with dynamic fee, anti-snipe and "MEV-X" plugins, plus ve(3,3) voting and a planned veNAMI credit line. It is deployed on **Base, Ethereum and Robinhood; not Arbitrum.** It is in its **Genesis LP phase until 2026-11-26**, and NAMI trades at ≈ $8.6.
- **Live state:**
  - **Base:** 13 pools, including thin stock pools (NVDAc, MSTRc, GOOGLc, METAc vs USDC, $3–22k TVL) with 3–4× daily turnover.
  - **Robinhood:** one WETH/NAMI pool, and it is empty.
- **Instant profit: none found.**
  - **Arbitrage:** 120 round-trip quotes (Nami vs Uniswap v3 and Aerodrome Slipstream, $100–2,000, both directions) were all negative. The best was −$0.07. Gaps of up to 17 bps exist, but they are smaller than fees plus Nami's thin depth at the current price.
  - **Liquidations:** none by design.
  - **Launch sniping:** blocked by the anti-snipe plugin.
- **Where Nami's money is:** Genesis points (up to 100k NAMI) for LPs over time. That takes capital and NAMI price risk, not a flash loan.
- **Do:**
  1. Add Nami as a read-only quote venue on Base, and log positive gaps to the miss ledger.
  2. Watch the Robinhood factory for its first stock pools (first-come ordering).
  3. Watch Nami Credit's launch.

Details: [01 what is live](./01-what-nami-is-and-measured-state.md) · [02 test and plan](./02-instant-profit-test-and-integration-plan.md).
