# TL;DR — Profit sources beyond liquidation on Base, Arbitrum, Robinhood and Sui

**Session:** [README](./README.md) · **Measured:** 2026-11-13 ≈12:35 UTC. Read-only (DefiLlama, Merkl, Lighter APIs, web search).

- **Why liquidation only:** a flash loan can only capture income that is atomic and protocol-paid. Liquidation bonuses are the main one. Every bigger income pool (LP fees, perps funding, incentives, launchpads, bridging) needs capital, time, ordering or reputation.
- **The money (7 days):**

| Chain | Fees | DEX volume |
|---|---|---|
| Base | $14.6M | $6.8B |
| **Robinhood** | **$9.1M** | **$3.9B** |
| Arbitrum | $3.9M | $1.2B |
| Sui | $0.7M | $0.13B |

  Robinhood fees are DEX-led ($4.7M), then launchpads (Pons $1.1M), perps (Lighter + Arcus $0.85M) and Relay ($0.69M).
- **Incentive budgets:** Merkl pays **$101.5k/day on Robinhood** (vs $19k/day on Arbitrum). New this cycle: **Uniswap V4 stock-pair LP rewards at 17–57% APR** on pools of only $230k–$600k TVL.
- **Funding:** Lighter lists stock perps (NVDA…MSTR). MSTR funding is +0.000232 against ≈0 on CEXs. That makes a spot-token-long / perp-short carry candidate (unit unverified), and it earns LIT points.
- **Ranked for a small-capital operator:**
  1. Interest-drift liquidation (wsNET, ETA ≈ Nov 21–22, $0 capital)
  2. Incentivized V4 stock-pair LP on Robinhood
  3. Stock funding carry on Lighter
  4. Stock-collateral liquidations (event-driven)
  5. Stable vaults by 30-day mean
- **Dead or lottery for $1:** Base/Arbitrum cascades (fee auctions), DEX/NAV arbitrage, relaying, keeper calls, launchpad sniping, chain airdrops (no token announced).

Details: [01 money flows](./01-where-the-money-flows.md) · [02 catalog and ranking](./02-profit-source-catalog.md).
