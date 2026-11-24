# TL;DR — Why the flashloan engine hit zero trades in 3 days

**Session:** [README](./README.md) · **Mode:** read-only.

- **Verified:**
  - No trade attempt reached `writeContract`. Operator transaction counts haven't moved today (Robinhood 10, Base 64, Arbitrum 114).
  - The last Base transaction (Nov 11) was a contract deployment, and the last Robinhood one (Nov 4) the executor deployment.
  - No value has accumulated anywhere.
  - The daemon has restarted 3 times since last evening, and logs only to the terminal.
- **It's a design result, not bad luck:**
  1. **Wrong targets.** Robinhood Morpho, the best measured lane (first-come, 12.7% bonus, $20.7k at $0.29 gas), is **not in the daemon's query at all**: `chainId_in: [8453, 42161]`. The Robinhood lane that does exist is synthetic and has no send path.
  2. **Self-blinding filter.** The Morpho list is health factor 1.00–1.08, the first 100 of 4,737, refreshed every 30 s. A position **disappears from the list the moment it becomes liquidatable**.
  3. **Losing venue structure.** On Base and Arbitrum, liquidations are won inside the oracle-update transaction (Atlas / SVR auctions) or with $45–90 gas bids. The daemon polls and reacts after, from a ~265 ms round trip.
  4. **Nothing to arbitrage.** Measured edges are ≤ +2.76 bps (≈$2/h total), and the one big gap was a tax trap.
  5. **The real engine isn't wired up.** `cycle-watch` (the good finder) isn't running and isn't connected to the sender; the installed CLI is broken; the tax probe has a blind spot.
- **Fix order** ([02](./02-fix-plan.md)): watch Robinhood Morpho → index borrowers and recompute HF on-chain at each feed update → shadow ledger vs real winners → remove synthetic lanes → split the daemon and persist logs → engine hygiene → colocate → go live only on a positive shadow verdict, with your approval.
