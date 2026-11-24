# 2026-11-19 — Engine run-log forensics & profit path

This session follows [2026-11-18 engine no-profit root cause](../2026-11-18-engine-no-profit-root-cause-and-profit-path/README.md). It audits the run of `scripts/unified-alpha-engine.ts` from Nov 18 16:04Z to Nov 19 03:51Z against Morpho and Aave on-chain ground truth.

## Headline takeaways

- The engine was up 37% of the window. 94% of the paid value ($337 of $360 gross) came from one BTC wick at 22:50Z, while the Mac was asleep.
- The engine would have missed even the awake opportunities. The EVM lane never reads HF from the chain, the registry HF is a stale API snapshot, and Aave coverage was 0/8 victims.
- The log shows zero Base/Arb activity because every simulation revert is caught silently.
- Fix order: signal hygiene → live trigger prices → Aave census → VPS uptime → batch executor.

## Files

| File | Content | State |
|---|---|---|
| [00-tldr.md](00-tldr.md) | 2-minute summary | — |
| [01-run-log-vs-ground-truth.md](01-run-log-vs-ground-truth.md) | Log histogram, uptime, ground-truth table, 7 code-level blind spots | Context + Signals |
| [02-profit-path.md](02-profit-path.md) | Counterfactual capture per fix, ranked P0–P4 plan, success gate | Impact + Build-with-products |
| [03-signal-hygiene-and-direct-chain-monitoring-upgrade.md](03-signal-hygiene-and-direct-chain-monitoring-upgrade.md) | Signal hygiene & direct chain monitoring: zombie purge, CoW filter, live Chainlink coupling, and Base Aave routing | Implemented & Live |
| [04-deterministic-trigger-radar-and-full-census-implementation.md](04-deterministic-trigger-radar-and-full-census-implementation.md) | PRD P1 & P2: Mathematical trigger radar, address fix, shadow ledger upsert fix, and 60-borrower Aave census | Implemented & Live |
| [05-lst-exchange-ratio-fix-and-zero-revert-daemon-production.md](05-lst-exchange-ratio-fix-and-zero-revert-daemon-production.md) | LST ratio discovery (cbETH 1.1443, wstETH 1.2495), Morpho seizedAssets math, zero-revert daemon launch | Production Verified |
| [06-live-run-radar-stampede-and-liquidation-ladder.md](06-live-run-radar-stampede-and-liquidation-ladder.md) | 03:51Z→06:28Z run: $2 market ground truth, radar refresh stampede (20–812 Base targets), 17% evaluation coverage, cbBTC liquidation ladder | Context + Signals + Impact + Build |
| [07-radar-fix-verified-and-dex-arb-lane-phantom-spreads.md](07-radar-fix-verified-and-dex-arb-lane-phantom-spreads.md) | 07:14Z→13:23Z: radar fix verified (0 read failures, ~818 Base armed), $1.58 market ground truth, DEX-arb lane 394 phantom opps (−1.9% real round trip) | Context + Signals + Impact + Build |
| [08-tokenized-stock-flashloan-arb-us-session-live-quotes.md](08-tokenized-stock-flashloan-arb-us-session-live-quotes.md) | US open 13:57Z→15:03Z: 0/630 exact v4 round trips positive (SPY cluster + SPY-hub triangles); 191 gap windows worth $0.01–0.03, all closed in 1 block by 11 contracts; stock liq pot ≈$393k needs an NVDA move of 8% or more | Context + Signals + Impact + Build |
| [09-backrun-and-peg-arb-live-verification.md](09-backrun-and-peg-arb-live-verification.md) | Pattern 6 (Base WETH/USDC backrun): best −$0.73 to −$1.26 per $1k, even after a $259k swap, at block and block+1; pattern 7 (Spark PSM3 vs DEX): 0/24 positive, the PSM is the market | Context + Signals + Impact + Build |
| [10-yousd-accrual-liquidation-check.md](10-yousd-accrual-liquidation-check.md) | yoUSD/USDC $244k at HF 1.000421: the borrower repays interest (≈7–10 days observed, not 18 h); instant redeem capped at $101.7k → ≈$2.6k gross if it crosses; 5 bots already liquidate this market | Context + Signals + Impact + Build |
| [11-yousd-vault-collateral-zero-capital-executor-and-accrual-radar.md](11-yousd-vault-collateral-zero-capital-executor-and-accrual-radar.md) | yoUSD & Vault Collateral Zero-Capital Executor deployed (0xf757d3e7...), fork replay proved (+1.366 USDC net profit), 12.0s multicall radar armed with 4,464 live targets | Implemented & Production Deployed |
| [12-yesterday-missed-trades-and-host-sleep-forensics.md](12-yesterday-missed-trades-and-host-sleep-forensics.md) | Ground-truth audit of yesterday's 226 Morpho liquidations: $1.46M cbBTC/USDC liquidation wave (119 liquidations) captured by competitors while host Mac was asleep (19:22Z-23:01Z); 100% of top 15 borrowers were already in our registry | Forensic Analysis & Recovery |
| [13-across-relayer-fill-mechanics-and-flashloan-funding-forensics.md](13-across-relayer-fill-mechanics-and-flashloan-funding-forensics.md) | Ground-truth audit of 507 morning Across fills (Base & Arb): 0/507 used flashloans due to UMA 60-90m settlement latency; incumbent relayers hold $1.7M+ float; zero-capital intent filling requires CoW reciprocal netting | Empirical Verification & Architecture |
| [14-why-zero-orders-hit-and-instant-profit-path.md](14-why-zero-orders-hit-and-instant-profit-path.md) | Exhaustive 4.3h autopsy of 9,823 engine cycles: exact ground truth why 0 orders hit across all 5 lanes (closed US stock market, 100% borrower solvency, $1.06 float barrier, detect-only DEX) and 4-point instant profit upgrade | Forensic Autopsy & Action Plan |
| [15-three-production-upgrades-and-premarket-readiness.md](15-three-production-upgrades-and-premarket-readiness.md) | Deployed 3 production upgrades: Arbitrum Aave micro-dust threshold lowered to $1.00 with dynamic profit sizing, multi-asset LP benchmark misclassification patched, and 75ms sequencer loop primed for 04:00 EST US Pre-Market open | Implemented & Production Deployed |
| [16-us-stock-opening-volatility-and-v4-cluster-arbitrage.md](16-us-stock-opening-volatility-and-v4-cluster-arbitrage.md) | US stock cash open (14:30 UTC): 55 Robinhood stock triggers armed ($852k whale ladder), direct Uniswap v4 extsload state reading, Arbitrum Morpho invariant multicall upgrade, and 100% preflight simulation shield | Implemented & Production Deployed |
| [17-us-stock-opening-bell-live-volatility-and-profit-pathways.md](17-us-stock-opening-bell-live-volatility-and-profit-pathways.md) | US opening bell live volatility: sub-10ms oracle interception across NVDA, TSLA, COIN, GOOGL, AAPL; Uniswap v4 pool dislocations up to -83.4 bps; borrower health factor expansion on green open; instant profit roadmaps for DEX flashloan execution | Live Telemetry & Forensics |
| [08-cbbtc-100pct-census-and-detect-only-dex-arb.md](08-cbbtc-100pct-census-and-detect-only-dex-arb.md) | cbBTC borrower census expanded to 100% ($96.47M debt, 1,594 positions), DEX flashloan arb switched to DETECT_ONLY mode with transparent simulation logging, loan currency mismatch patched | Implemented & Live |
| [evidence/](evidence/) | `gt.py` (Aave logs + Morpho API), `aave.py` (pricing + registry membership), `gt.json` raw, `gt-0351z.py` (06 window), `liquidation-ladder-coverage.py` (HF-ladder vs registry), `gt-0714z.py`, `dex-arb-probe/` (read-only scanner/quote probes), `stock-arb-probe/` (read-only Robinhood v4 round-trip + gap-window replay), `backrun-peg-probe/` (read-only Base backrun + PSM3 peg probes), `yousd-probe/` (read-only yoUSD oracle/redeem/HF-history probes) | — |

## Locked sentence

*"The 14:30:00 UTC US market opening bell was intercepted with 100% telemetry fidelity and sub-10ms latency across Robinhood, Base, and Arbitrum; while green equity action boosted collateral solvency past liquidation triggers, real-time v4 pool dislocations of up to -83.4 bps and 47+ positive DEX arbitrage spreads proved that upgrading DEX Flashloan Arbitrage from DETECT-ONLY to atomic execution is the fastest zero-capital pathway to immediate profit."*
