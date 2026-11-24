# TL;DR — LP managers (Delta Liquidity) and trading on top of their liquidity

**Session:** [README](./README.md) · **Mode:** read-only. Static bundle analysis, bytecode decoding, `eth_call` / `eth_simulateV1`. Nothing sent.

- **Why LP managers proliferate:** v4 makes pools nearly free (Robinhood has 1.15M v4 pools), every new token needs liquidity, concentrated liquidity is hard for retail, and communities want fee-sharing and locks. Managers monetize volume, not capital.
- **Delta's revenue model (measured and documented):**
  - **7.5% of the swap fees users claim** (older ladder managers take 1%).
  - **1% of filled limit-order principal.**
  - **1% vault fee.**
  - Rewards are paid in ETH and nothing is minted.
- **Delta today:** 12 transactions in 29 h (ladder v9 only), 213 limit orders ever, 21 small vaults. The liquidity sits in its own ecosystem tokens (PONS, NET, memecoins) at 0.3–0.9% fee tiers.
- **Keeper income:** `settle` (limit orders) and `harvest` (vaults) are public but **pay the caller nothing**.
- **Instant-trade test:** exact quotes flagged **+232 bps / +$22.77** buying NET on its Uniswap v2 pair and selling on v3/v4. A full simulation proved it **false**: NET taxes **3.3% on buys from that pair and 5% on sells into it**, and nothing elsewhere. The real outcome is a loss of about $40.
- **Engine bug found:** the token-behavior probe (`pool-universe.ts:278-305`) checks only sells into one pool per token, so pair-specific taxes pass as "0%". Fix: per-route, bidirectional tax simulation before admitting any trade.
