# TL;DR — Float liquidity moving to v4 hooks and Aero: is there a gap to hit?

**Session:** [README](./README.md) · **Measured:** 2026-11-14 03:20–04:30 UTC, read-only.

- **Where liquidity is moving:**
  - **Ethereum:** v4 ($660M) has nearly caught v3 ($751M); v3 halved in a year.
  - **Base:** v4 doubled in 90 days ($41M → $89M). The bigger move is **Aerodrome → Aero** (launched Oct 21): Aero Slipstream's top pools did **$709M** of volume in 24h, while legacy Aerodrome pools still hold about $78M but earn little flow.
  - **Arbitrum:** shrinking across all versions.
- **v4 hooks now carry about half the flow.** A full real-time hour ([04](./04-realtime-liquidity-and-lp-management.md)) shows hooked pools carry 58% of Base v4 swaps and 49% on Robinhood (Arbitrum 3%). The first ~6-minute sample (79% hookless) was unrepresentative. The hooks seen are launchpad hooks (Clanker MEV module, Doppler-style multicurve), token-tax hooks, and one **signed-quote (off-chain intent) hook**. REA's EVM tool is Linux-only, so hooks were fingerprinted with the selector fallback.
- **Gap when liquidity moves: no.**
  - In the 02:28 crash, raw cross-venue gaps reached 36–38 bps. But Aero and Aerodrome **raised their dynamic fees from about 0.05% to 0.405%** during the move.
  - The best gap after real fees was **+1.8 bps** (Uni v3 vs v4, sampled every 30 blocks ≈ 6 s).
  - Gap scoring must read `fee()` at the block; the label fees are wrong.
- **New LP patterns close the taker's window.** In-tx tick shifts, atomic rebalances, signed quotes and dynamic fees all do this. No JIT was seen. Bunni is reported closed.
- **Off-chain intent fills:** UniswapX on Base and Arbitrum is RFQ-exclusive.
  - **100 of 100 recent fills went to the exclusive quoter's contract**, inside the exclusive window, with zero open orders.
  - One quoter wins about 60% on both chains.
  - Public fillers get nothing; the way in is to become a quoter.
- **Do:**
  1. Read the per-block `fee()` in scanners.
  2. Add a hook classifier.
  3. Log UniswapX fills for a week to measure quoter margin before applying.
  4. Treat stranded legacy-Aerodrome LPs as a service opportunity, not an arbitrage one.

- **How LPs manage positions now** ([04](./04-realtime-liquidity-and-lp-management.md)): an Aero-team-owned manager toggles about $4M of 0.1–2% bands on and off every 2–60 s on Base, Arbitrum and Robinhood. Hooks add "walls" only during a swap. 54–63% of adds are one-sided, limit-order style. Swap-based rebalances survive mainly in Arbitrum v3 ALMs.

Details: [01 where liquidity is moving](./01-where-liquidity-is-moving.md) · [02 gaps when liquidity moves](./02-price-gaps-when-liquidity-moves.md) · [03 LP patterns and intent fills](./03-new-lp-patterns-and-intent-fills.md) · [04 real-time check](./04-realtime-liquidity-and-lp-management.md).
