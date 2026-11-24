# Forensic Running Job Analysis, Baseline Drift Fix, and Quad-Chain Huntable Positions Census

**Date:** 2026-11-16  
**Session Slug:** `2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions`  
**Topic:** `all-defi-protocol`  
**Status:** COMPLETE & VERIFIED  

---

## Executive Summary & Key Takeaways

1. **Why Zero Points Hit Across 186k+ EVM & 21k+ Sui Cycles**:
   - **Solvent On-Chain Reality**: All active loans across Base, Arbitrum, Robinhood, and Sui currently maintain $HF \ge 1.000000$. Morpho Blue and NAVI smart contracts are immutable bitwise state machines; executing against solvent accounts results in immediate on-chain revert.
   - **100% Preflight Simulation Shield ($0.00 Capital Loss)**: Every prospective liquidation is pre-simulated off-chain (`simulateContract` / `eth_call`). Zero failed transactions were submitted to public mempools, preserving 100% of wallet capital ($0.00 gas wasted on reverts).
   - **Phantom Sentinel Discount Root Cause Discovered & Patched**: Robinhood `COIN/USDG` logging `HF: 0.9595` was revealed as an oracle baseline compounding bug. The position on-chain is healthy ($HF = 1.0313$, $+313.3$ bps buffer). When `exactHf` was calibrated, `baselinePrice` was un-synchronized, causing price ratio discounts to compound. Sentinel has been patched and hot-reloaded.
   - **Telemetry-to-Execution Gap on DEX Arb**: Nami cbBTC arbitrage detected `+$4.32` net profit during US morning spikes, but was running in telemetry-only mode without an automated multicall dispatcher.
   - **Macro Liquidation Clock Regime**: Asian morning and afternoon (10:00–20:00 GMT+7) account for only 1% to 12% of daily liquidation events. The primary volume window (20:00–10:00 GMT+7, capturing 91% of daily volume) begins now.

2. **Quad-Chain Huntable Positions Census (Live at 19:35 GMT+7 / 12:35 UTC)**:
   - **Base (8453)**: `yoUSD/USDC` cluster (8 batch targets, $2,014 debt) has contracted to **HF 1.000082 (0.8 bps buffer)**, crossing in $<8$ hours. High-LLTV LST/LRT loops (`wstETH/WETH`, `weETH/WETH`) sit at **HF 1.0135–1.0212** ($7.62M debt, $-1.33\%$ threshold).
   - **Arbitrum (42161)**: `WBTC/USDC` (`0x2C5A...`) holds **$20,736 debt at HF 1.01377**, requiring only a **-1.36% BTC drop ($64,333)** — 3.8× closer than Base cbBTC ($62,010). `sUSDS/USDT0` holds **$34,411 debt at HF 1.0025** (25.3 bps buffer).
   - **Robinhood (4663)**: `spUSDG/USDG` (`0x39F4...`) holds **$5,217,019 debt at HF 1.0025** (25.4 bps buffer). `wsNET/USDG` ($182 debt) at **HF 1.0171** drifts at 128.5% APR towards liquidation in 115 hours. `ORBIT/SPCX` ($2,424 debt) at **HF 1.06705** offers 12.7% LIF bonus on strict FIFO sequencer.
   - **Sui (NAVI)**: 53 live borrowers streamed. Whale `0x606b19...` ($5,628 debt) at **HF 1.0602**; Whale `0x05118e...` ($9,327 debt) at **HF 1.0404** (-3.88% SUI drop); DeepBook v3 vs Pyth dislocation at **-207.57 bps**.

---

## Session File Inventory

| File | Purpose | Key Artifacts / Findings |
|---|---|---|
| [00-tldr.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/00-tldr.md) | High-level synthesis & executive scorecard | Root cause scorecard, quad-chain hotlist, immediate action items |
| [01-forensic-job-analysis-why-zero-points-hit.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/01-forensic-job-analysis-why-zero-points-hit.md) | Comprehensive engineering diagnosis | Mathematical breakdown of solver states, capital shield verification, DEX execution gap |
| [02-sentinel-baseline-drift-discovery-and-fix.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/02-sentinel-baseline-drift-discovery-and-fix.md) | Technical autopsy of Robinhood COIN/USDG | On-chain diagnostic, ratio compounding formula, patch implementation, verified hot reload |
| [03-quad-chain-live-market-state-and-huntable-census.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/03-quad-chain-live-market-state-and-huntable-census.md) | Quad-chain census & macro state | 4,348 EVM + 53 Sui positions, price drop strike levels, buffer metrics, liquidity depths |
| [04-execution-readiness-and-us-open-action-playbook.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/04-execution-readiness-and-us-open-action-playbook.md) | Operational roadmap for 20:00–10:00 GMT+7 | Trigger triggers, EIP-7702 session key routing, Move PTB execution, risk limits |

---

## Cross-References

- [Quad-Chain Full Positions Census (2026-11-16)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-quad-chain-full-positions-census/README.md)
- [Huntable Positions & Market State Deep-Dive (2026-11-16)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-huntable-positions-and-market-state-deepdive/README.md)
- [Liquidation Time of Day GMT+7 (2026-11-15)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-15-liquidation-time-of-day-gmt7/README.md)
- [Forensic Zero-Hit Analysis (2026-11-15)](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-15-forensic-analysis-why-zero-points-hit-and-remediation/README.md)
- [Live Borrower Registry](file:///Users/phamdat/biz-team/bd-team/scripts/logs/borrower-registry.json)
- [Fast Multicall EVM Sentinel](file:///Users/phamdat/biz-team/bd-team/scripts/fast-multicall-evm-sentinel.ts)
- [On-Chain Diagnostic Script](file:///Users/phamdat/biz-team/bd-team/scripts/test-robinhood-coin-strike.ts)

---

## Locked Sentence

Zero points were hit because every borrower across all four networks remained mathematically solvent ($HF \ge 1.000000$), our off-chain preflight simulation shields successfully intercepted 100% of prospective calls to preserve $0.00 wallet capital loss, and the apparent underwater Robinhood loan was an un-synchronized sentinel ratio compounding artifact that is now fully patched and verified on-chain as we enter the prime 20:00–10:00 GMT+7 liquidation volume window.
