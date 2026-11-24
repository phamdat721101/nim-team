# 03 — Delta: US cash open (13:40–15:44 UTC re-run)

Re-ran the same analysis on the log lines written after [01](01-liquidation-lane-log-forensics.md)/[02](02-stock-flashloan-arb-feasibility.md) (398 new sentinel lines).

## Liquidation lane: unchanged

- The same 7 zombies keep cycling: 77 Base aborts and 11 Arbitrum aborts.
- There were 0 broadcasts, 0 Robinhood liquidations and 0 new borrowers near HF 1.
- The Sui sentinel has logged nothing since 12:18 UTC. It is alive (pid 37934) but only logs discovery events.

## Stock lane: new "ACTIONABLE" alerts are real, but they are not money

- From 14:41 UTC (11 minutes after the US open) both daemons log `ACTIONABLE V4 ARBITRAGE` on SPY 1bp vs dyn: 12 lines in the sentinel and 6 in the sniper, at +0.19 to +0.8 bps, "+$0.06 to +$0.24".
- **Neither daemon trades.** The sentinel (`fast-multicall-evm-sentinel.ts:222-240`) and the sniper only log. There were 0 `SIMULATION SUCCESS` and 0 `TX BROADCASTED` lines.

On-chain replay, blocks 116,635,270–116,692,701 (~105 min across the open):

| Metric | Pre-open (8.8 h, file 02) | Open (105 min) |
|---|---|---|
| Swaps | 2,831 | 2,752 |
| Net-of-fee windows | 21 | **65** |
| Median lifetime | 1 block | **4 blocks (~0.44 s)** |
| Longest | 3 blocks | **168 blocks (18.5 s, peak +1.34 bps)** |
| Peak net edge | +3.42 bps | **+8.04 bps** |

- **Fees actually charged:** the Swap event `fee` field includes the protocol fee. The pools charge 1bp → **1.25 bps**, 5bp → **6.25 bps**, dyn → **4.0 bps** (5.0 on 4 swaps), and 30bp → **34.99 bps**.
- **Capturable size:** pool active liquidity limits how much can be traded before the gap closes.
  - At the +8.04 bps peak, about **$780** of SPY moves the shallower pool to parity, which captures about **$0.31**.
  - Typical +1.5–2 bps windows allow about $160–245 of trade, which captures about **$0.02**.
  - Upper bound for the whole 105-minute open: **about $2**, before competition.
- The engine sizes every alert at a flat $3,000 at mid price, so its "Net Profit" overstates capturable value by roughly **10–50×**.

## What changed in the verdict

The open does widen and slow down the gaps enough that a poller (the backrunner's 250 ms) could sometimes reach them, so latency is no longer the only blocker. Depth is the binding constraint: the SPY cluster's active liquidity caps a single arb at a few hundred dollars. Gap-day stock-loan liquidation (file 02, path 1) remains the only stock + flashloan route with meaningful size.
