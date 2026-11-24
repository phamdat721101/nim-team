# Quad-Chain Full Positions Census: Arbitrum, Robinhood, Sui & Base

**Session Slug**: `2026-11-16-quad-chain-full-positions-census`  
**Topic**: `all-defi-protocol`  
**Date**: November 16, 2026  
**Audited Networks**: Arbitrum One (42161), Robinhood Chain (4663), Sui Mainnet, Base Mainnet (8453)  

---

## Takeaways

1. **Arbitrum WBTC is 3.8× Closer to Strike than Base cbBTC**:
   - `WBTC / USDC` (`0x2C5AD228...`) on Arbitrum requires **only a -1.36% dip in Bitcoin price** ($64,333) with $20.7k in open debt (HF 1.01378). In contrast, Base cbBTC requires -5.20% ($62,010), proving that Arbitrum is the premier Bitcoin liquidation lane right now.
2. **Robinhood Chain Holds the Highest Margin & Largest Mega-Debt ($320M+)**:
   - 1,099 monitored borrowers across 48 markets. With no MEV builder auctions (strict FIFO sequencing) and a 12.7% liquidation incentive on retail stock tokens (`ORBIT/SPCX`, `NVDA`, `SPY`), Robinhood delivers the highest net take-home profit per trade.
   - `spUSDG / USDG` sits at an ultra-narrow **25.4 bps buffer (HF 1.00254)** with $5.21M in open debt.
3. **Sui NAVI Protocol Whales Beat Base Blue-Chips on Proximity**:
   - Monitored live via `BorrowEvent` streaming. Whale `0x05118e...` ($9.3k debt, HF 1.0404) requires only a **-3.88% drop in SUI price**, beating Base cbXRP (-9.06%) by more than 500 bps. PTB atomic execution eliminates contract deployment overhead.
4. **Arbitrum Hosts a $94.7M Institutional USDG Stack Within 101–288 bps**:
   - 7 institutional carry trade borrowers in `syrupUSDG / USDG` represent $94,711,313 USD of debt guarded by Chainlink DualAggregator, with the closest whale sitting at HF 1.0101 (101 bps buffer).
5. **Quad-Chain Sentinel Synchronization**:
   - Our running sentinels (`task-11306` and `task-11539`) track all 4,293 registered borrowers and 30–50 live Sui accounts simultaneously, ensuring zero single-chain blindness.

---

## File Table

| File | Purpose |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Executive summary, quad-chain comparative matrix, and key architectural shifts. |
| [`01-arbitrum-one-full-census.md`](./01-arbitrum-one-full-census.md) | Granular breakdown of Arbitrum One (322 borrowers): WBTC near strike (-1.36%), sUSDS rate drift, and $94.7M syrupUSDG stack. |
| [`02-robinhood-chain-full-census.md`](./02-robinhood-chain-full-census.md) | Audit of Robinhood Chain (1,099 borrowers): Nitro FIFO edge, 12.7% stock token bounties (`ORBIT/SPCX`), and $210M USDe/spUSDG whales. |
| [`03-sui-navi-and-move-ecosystem-census.md`](./03-sui-navi-and-move-ecosystem-census.md) | Complete census of Sui NAVI borrowers from live `BorrowEvent` stream, Close Factor rules, and PTB atomic execution. |
| [`04-cross-chain-comparative-hotlist.md`](./04-cross-chain-comparative-hotlist.md) | Definitive cross-chain master hotlist ranking the top 10 positions across all 4 chains by net profitability. |

---

## Cross-References

- [`research/all-defi-protocol/2026-11-16-huntable-positions-and-market-state-deepdive/`](../2026-11-16-huntable-positions-and-market-state-deepdive/): Base LST/LRT looping deep-dive.
- [`research/all-defi-protocol/2026-11-15-forensic-analysis-why-zero-points-hit-and-remediation/`](../2026-11-15-forensic-analysis-why-zero-points-hit-and-remediation/): Forensic audit of 9-hour zero-hit root causes.
- [`scripts/inspect-all-registry.py`](file:///Users/phamdat/biz-team/bd-team/scripts/inspect-all-registry.py): Python registry analyzer for 4,293 registered borrowers.
- [`scripts/fast-multicall-evm-sentinel.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/fast-multicall-evm-sentinel.ts): Multi-chain EVM multicall sentinel daemon.
- [`scripts/fast-sui-sentinel.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/fast-sui-sentinel.ts): Sui NAVI lending sentinel daemon.

---

## Locked Sentence

Expanding beyond Base reveals that Arbitrum One holds the closest volatile Bitcoin target in DeFi (-1.36% drop to strike on \$20.7k WBTC debt), Robinhood Chain offers the highest net margin on FIFO retail stock liquidations (12.7% bonus, \$2.4k ORBIT debt), and Sui Mainnet provides atomic zero-contract execution on a \$9.3k whale sitting at HF 1.0404.
