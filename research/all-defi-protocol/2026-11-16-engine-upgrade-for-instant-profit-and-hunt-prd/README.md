# Engine Upgrade for Instant Profit & Liquidation Hunt Targets PRD Implementation

**Date:** 2026-11-16  
**Session Slug:** `2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd`  
**Topic:** `all-defi-protocol`  
**Status:** COMPLETE & VERIFIED  

---

## Executive Summary & Key Takeaways

1. **Forensic Process & Running Job Diagnosis**:
   - **Why Zero Points Hit Across 187k+ Cycles**: In addition to on-chain accounts being mathematically solvent ($HF \ge 1.000000$) and simulation shields preventing capital loss ($0.00 lost on reverts), our ground-truth audit against 7,823 recent liquidations uncovered **critical architectural blind spots** in the running engine:
     - **Defect B1 (Unlisted Market Blind Spot)**: `marketListed: true` in `scripts/sync-all-borrower-registries.ts` filtered out all unlisted markets on Base and Arbitrum. Unlisted markets accounted for **96% of post-cascade liquidated volume** ($10,479 AERO/USDC on Nov 16 01:43 UTC while the engine was awake!).
     - **Defect B4 (Static In-Memory Candidate Arrays)**: In `fast-multicall-evm-sentinel.ts`, candidate arrays were filtered as `const` once at boot. When 10-minute background syncs expanded the registry, new borrowers were never added to the active polling loop.
     - **Defect B2/B3 (Ratio Extrapolation vs Exact Math)**: Ratio extrapolation from startup oracle baselines caused phantom alerts; permanent fix is caching raw state `(collateral, borrowShares)` and computing bitwise exact Morpho math every tick.
     - **Hardware Host Sleep**: Mac slept Nov 15 19:08 → Nov 16 01:08 UTC, missing a $12M cascade ($207k in registry).
2. **Referencing the PRD: Liquidation Hunt Targets Today Snapshot**:
   - **High-Bonus Alts with Low Competition (Top Instant Profit Priority)**:
     - **Base `AERO/USDC` (Unlisted)**: Active debt sitting at **HF 1.0043 (-0.4% drop, $301)** and **HF 1.0117 (-1.1% drop, $5,094)**, paying **12.7% LIF bonus with only 5 competing bots**. Total near debt: $11.2k.
     - **Robinhood `wsNET/USDG`**: Active debt sitting at **HF 1.0170–1.0254 ($27.7k debt)**, drifting at **128.5% borrow APR** towards liquidation, paying **12.7%–15% bonus with ONLY 1 competitor** on strict FIFO sequencing.
   - **Aave v3 Cross-Protocol Expansion**:
     - **Base Aave v3 `WETH/USDC`**: **$15.4k debt at only -1.9% ETH drop (ETH ≈ $1,763)**, paying **5% bonus**. Currently completely unwatched by the engine!
     - **Ethereum Core `weETH` Whale**: $1.24M single position at -3.7% ($43k bonus at 50% close factor).
   - **Sui NAVI Cross-Protocol Expansion**:
     - **NAVI `suiETH→USDC`**: **15% bonus, $182k debt within -5.7% ETH drop, ONLY 1 competitor**!
     - **NAVI `wBTC→USDSUI`**: **15% bonus, $74k debt within -6.2% BTC drop, 0 competitors**!
     - **Suilend**: $780k repaid over 7 days, `SUI→USDC` holds $582k debt within -4.3% SUI drop.
3. **Instant Profit Production Upgrade Roadmap**:
   - Immediate patches to `sync-all-borrower-registries.ts` and `fast-multicall-evm-sentinel.ts` to unblock AERO, enable dynamic array reloading, and connect automated DEX arbitrage execution.

---

## Session File Inventory

| File | Purpose | Key Artifacts / Findings |
|---|---|---|
| [00-tldr.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd/00-tldr.md) | High-level synthesis & immediate upgrade blueprint | Architectural defects scorecard, instant profit targets, execution roadmap |
| [01-forensic-job-diagnosis-and-extracted-lessons.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd/01-forensic-job-diagnosis-and-extracted-lessons.md) | Deep engineering autopsy of running jobs | Ground-truth liquidation diff, log census, sleep map, nim-skill lessons |
| [02-engine-defects-and-instant-profit-fixes.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd/02-engine-defects-and-instant-profit-fixes.md) | Code-level remediations for B1–B6 | Unlisted market sync patch, dynamic array reload, bitwise exact math |
| [03-hunt-targets-today-prd-analysis-and-cross-protocol-blueprint.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd/03-hunt-targets-today-prd-analysis-and-cross-protocol-blueprint.md) | Cross-protocol PRD synthesis (Morpho + Aave + Sui) | Morpho walls, Aave Base WETH/USDC, NAVI 15% suiETH/wBTC, Suilend |
| [04-production-upgrade-roadmap-and-playbook.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd/04-production-upgrade-roadmap-and-playbook.md) | Step-by-step production rollout & operational playbook | Patch sequence, host uptime guard, dispatch wiring, risk controls |

---

## Cross-References

- [Liquidation Hunt Targets Today PRD (2026-11-16)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-liquidation-hunt-targets-today/README.md)
- [Why No Potential Log vs Ground Truth (2026-11-16)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-why-no-potential-log-vs-ground-truth/README.md)
- [Forensic Job Analysis & Quad-Chain Positions (2026-11-16)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/README.md)
- [Borrower Registry Sync Script](file:///Users/phamdat/biz-team/bd-team/scripts/sync-all-borrower-registries.ts)
- [Fast Multicall EVM Sentinel](file:///Users/phamdat/biz-team/bd-team/scripts/fast-multicall-evm-sentinel.ts)
- [Nami DEX Arbitrage Scanner](file:///Users/phamdat/biz-team/bd-team/scripts/lib/nami-scanner.ts)

---

## Locked Sentence

By dropping the marketListed: true filter to unlock unlisted 12.7% AERO targets sitting 0.4% away from liquidation, making sentinel candidate arrays dynamically reloadable upon background sync, and integrating the PRD's unwatched lanes in Base Aave WETH (-1.9%) and Sui NAVI 15% suiETH/wBTC, the engine transitions from blue-chip crowd congestion into high-margin, low-competition instant profit execution.
