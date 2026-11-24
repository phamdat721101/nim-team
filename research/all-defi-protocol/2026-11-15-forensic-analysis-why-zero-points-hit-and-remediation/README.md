# Forensic Analysis: Why Zero Points Hit Across 9 Hours & Remediation Plan

**Session Slug**: `2026-11-15-forensic-analysis-why-zero-points-hit-and-remediation`  
**Topic**: `all-defi-protocol`  
**Date**: November 15, 2026  
**Audited Systems**: EVM Tri-Chain Sentinel (Cycle #71,500+), Sui NAVI Sentinel (Cycle #15,500+), Deployed Base Contract `0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f`  

---

## Takeaways

1. **Safety Shields Preserved 100% of Operator Capital**: Across >87,000 combined cycles on EVM and Sui, exact health factor simulations prevented executing into solvent loans ($HF \ge 1.000000$), resulting in exactly **$0.00 lost on reverts**.
2. **`yoUSD/USDC` is a Monotonic Yield Vault, Not a Volatile Target**: `yoUSD` oracle price ($1.071461) does not fluctuate with market volatility. The 4.5 bps buffer moves downward only through borrow interest vs vault yield drift (~0.000301 HF/day), requiring ~1.4 days of continuous drift to reach insolvency.
3. **Post-Cascade Air Pocket Blocks Volatile Collateral Liquidations**: The overnight cascade wiped out 1,126 loans ($23.5M debt). Surviving loans start at the 24h session low (`cbXRP` requires a -9.06% crash to $0.8712). Sunday's consolidation ($\pm 1.2\%$) never touched the strike threshold.
4. **Actionable Arbitrage Was Detected But Missing Execution Dispatcher**: At 09:11:26 UTC, the sentinel identified and logged `🎯 [ACTIONABLE NAMI ARBITRAGE] cbBTC | Net Profit: +$4.32 USD`. However, the Nami module was configured in telemetry-only mode without an automated transaction broadcaster.
5. **Macro Diurnal Drought**: 14:00–20:00 GMT+7 represents the lowest volatility window in crypto (only 1% of historical liquidation volume). Peak liquidation volume (58%–77%) occurs between 02:00–10:00 GMT+7.

---

## File Table

| File | Purpose |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Executive summary, metric breakdown table across all chains, and key findings. |
| [`01-morpho-liquidations-airpocket-and-vault-pegs.md`](./01-morpho-liquidations-airpocket-and-vault-pegs.md) | Deep dive into Morpho Blue protocol invariants, `yoUSD` rate drift math, and post-cascade air pocket levels. |
| [`02-dex-arbitrage-execution-gap.md`](./02-dex-arbitrage-execution-gap.md) | Code audit of `fast-multicall-evm-sentinel.ts` revealing the Nami +$4.32 telemetry gap and remediation route. |
| [`03-sui-navi-and-macro-liquidation-clock.md`](./03-sui-navi-and-macro-liquidation-clock.md) | Sui NAVI live borrower audit and 38,140-event liquidation volume distribution across GMT+7 diurnal cycle. |

---

## Cross-References

- [`research/all-defi-protocol/2026-11-15-eip-7702-and-session-keys-smart-contract-upgrade/`](../2026-11-15-eip-7702-and-session-keys-smart-contract-upgrade/): Base deployed contract and session key engine.
- [`research/all-defi-protocol/2026-11-15-liquidation-time-of-day-gmt7/`](../2026-11-15-liquidation-time-of-day-gmt7/): Comprehensive time-of-day liquidation analysis.
- [`scripts/fast-multicall-evm-sentinel.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/fast-multicall-evm-sentinel.ts): Tri-chain multicall sentinel daemon.
- [`scripts/fast-sui-sentinel.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/fast-sui-sentinel.ts): Sui NAVI lending sentinel daemon.

---

## Locked Sentence

Zero points hit because solvent protocol invariants and post-cascade price air pockets correctly prevented liquidation attempts, while actionable cross-DEX arbitrage opportunities (+ $4.32 on cbBTC) were logged to telemetry rather than routed to an automated execution broadcaster.
