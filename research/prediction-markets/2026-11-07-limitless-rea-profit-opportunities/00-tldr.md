# Limitless profit opportunities: what the evidence supports

As of 2026-11-07. Size L: public-system reverse engineering,36 strategy/method families and bounded economic checks. This is a research package, not a live trading instruction or complete security audit.

**The best initial build is a fee/rules/settlement-aware opportunity screener, followed by measured maker experiments.** There is no demonstrated forecast edge or recurring trading profit in this investigation. The [strategy map](01-profit-patterns-and-niches.md) distinguishes payoff identities, statistical bets, liquidity provision, and business revenue.

Fresh evidence changes several assumptions:

- New collateral-fee venues differ from legacy venues. The [documented standard fee](https://docs.limitless.exchange/developers/migrate-to-new-trading-venues) is5% × price × (1−price) per share, rounded per match; the fee is outside the signed order. Both sampled fee modules instead expose an on-chain maximum of1000bps of notional. This is a disclosed trust boundary, not evidence that excess fees were charged.
- The [YES book already incorporates NO liquidity](https://docs.limitless.exchange/api-reference/trading/orderbook). Mirroring it does not create a second venue or a free pair arbitrage.
- A sampled BTC price ladder is labeled `group` but has no NegRisk adapter and contains overlapping thresholds. Two football groups do have the adapter, three on-chain questions and zero conversion fees at the sampled block. A group label alone does not establish an exhaustive event partition.
- For those sports groups, the adapter's oracle is the NegRiskOperator, whose configured oracle is a Safe proxy with threshold2; the operator delay getter returns0. This is distinct from a crypto market's named Chainlink/Pyth data source. Safe modules and the binary crypto oracle authority were not fully traced.

**Measured sample:** ten binary books and six child books across two NegRisk groups. Six binary books had enough visible depth on both sides for the1-share pair calculation; all six were negative after standard fees. Four basket calculations across the two NegRisk groups were also negative before gas. Four binary samples lacked one side at the selected size. These historical, non-atomic snapshots are not a census or live execution proof.

REA analyzed five shipped frontend files from a72-file capture. Contract analysis used source/ABI, runtime-bytecode comparisons and pinned public RPC reads because REA's EVM provider does not support this macOS host. Private backend code, matching fairness, queue position and oracle-worker internals remain unknown.

Start with [ranked gaps and experiments](05-ranked-gaps-and-experiments.md). No order placement, wallet signing, contract write, credential access or rule activation occurred.
