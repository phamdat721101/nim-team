# Deep Research: Latest Market State & Comprehensive Huntable Positions Census

**Session Slug**: `2026-11-16-huntable-positions-and-market-state-deepdive`  
**Topic**: `all-defi-protocol`  
**Date**: November 16, 2026  
**Audited Networks**: Base Mainnet (8453), Arbitrum One (42161), Robinhood Chain (4663), Sui Mainnet  

---

## Takeaways

1. **LST/LRT Correlated Looping is the P0 Hunting Lane ($7.6M Debt, 135–212 bps Buffer)**:
   - Recursive stakers in `wstETH/WETH`, `weETH/WETH`, and `cbETH/WETH` on Base have compressed to within **1.33% to 2.08% of insolvency**.
   - Top targets: `weETH/WETH` (`0x13B3...`, $442k debt, HF 1.0140) and `wstETH/WETH` (`0xc8DF...`, $368k debt, HF 1.0135), offering **+$63,000+ in addressable liquidation bounties** on minor exchange rate drops.
2. **Arbitrum syrupUSDG Hosts a $94.6M Carry Trade Stack Within 101–288 bps**:
   - Institutional borrowers looping Maple Finance's `syrupUSDG` against `USDG` represent over **$94.7M in open debt**. The closest whale (`0x6EFc...`, $7.3M debt) sits at **HF 1.0101** (101 bps buffer).
3. **Robinhood Chain First-Come Stock Tokens Offer Immediate Retail Bounties**:
   - `ORBIT / SPCX` borrower `0xAE85...` ($2,424 debt) sits at **HF 1.06705** (-6.28% drop needed). On Robinhood's FIFO sequencer, this single position pays a **12.7% liquidation incentive (+$307 net bounty)** with zero flashbots competition.
4. **Sui NAVI Protocol Monitored Live via BorrowEvent Stream**:
   - 30 active borrowers tracked; mid-tier target `0x4ce6...` ($2,249 debt) sits at **HF 1.1292**, while whale `0x0511...` ($9,327 debt) sits at **HF 1.0404** (-3.88% drop to strike).
5. **Macro Retest Levels Define the $60.5M Volatile Collateral Cascade**:
   - If BTC retests its Saturday night low of $62,010 (-5.2%), over **$60.5M of cbBTC debt** enters liquidation on Base, followed by $2.32M of WETH at $1,712.

---

## File Table

| File | Purpose |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Executive summary, opportunity matrix across 4 chains, and prioritized hotlist. |
| [`01-latest-macro-and-defi-market-state.md`](./01-latest-macro-and-defi-market-state.md) | Post-weekly-close market conditions, volatility drivers, and cross-chain execution environment. |
| [`02-morpho-base-huntable-positions-census.md`](./02-morpho-base-huntable-positions-census.md) | Granular audit of Base LST/LRT looping positions ($7.6M debt), Pendle PT fixed rate loans, and volatile spot ladders. |
| [`03-robinhood-and-arbitrum-huntable-positions.md`](./03-robinhood-and-arbitrum-huntable-positions.md) | Analysis of Robinhood stock tokens (`ORBIT/SPCX`) and Arbitrum's $94.6M `syrupUSDG/USDG` cluster. |
| [`04-sui-navi-huntable-positions.md`](./04-sui-navi-huntable-positions.md) | Sui NAVI active borrower census, PTB execution advantages, and liquid staking loop tracking. |
| [`05-actionable-hunt-playbook-and-hotlist.md`](./05-actionable-hunt-playbook-and-hotlist.md) | Three-tier execution playbook with exact borrower targets, addresses, and daemon integration directives. |

---

## Cross-References

- [`research/all-defi-protocol/2026-11-15-forensic-analysis-why-zero-points-hit-and-remediation/`](../2026-11-15-forensic-analysis-why-zero-points-hit-and-remediation/): Forensic audit of 9-hour zero-hit root causes.
- [`research/all-defi-protocol/2026-11-15-eip-7702-and-session-keys-smart-contract-upgrade/`](../2026-11-15-eip-7702-and-session-keys-smart-contract-upgrade/): Base contract deployment and session key architecture.
- [`scripts/deep-market-positions-census.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/deep-market-positions-census.ts): Multi-chain GraphQL census script.
- [`scripts/fast-multicall-evm-sentinel.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/fast-multicall-evm-sentinel.ts): Tri-chain multicall sentinel daemon.

---

## Locked Sentence

A comprehensive multi-chain census identifies over \$105.2M of near-insolvency debt, led by Base LST/LRT looping positions sitting just 135 to 212 bps from strike (\$7.6M debt, +\$342k bounties) and Robinhood's first-come stock-token market (\$2.4k debt, +\$307 bounty), establishing the definitive high-probability liquidation hotlist for the Monday trading session.
