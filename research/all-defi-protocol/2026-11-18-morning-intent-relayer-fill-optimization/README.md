# Morning (00:00–08:00 UTC) Intent Relayer Fill Optimization & Low-Competition MEV Architecture

## Session Overview
- **Session Slug:** `2026-11-18-morning-intent-relayer-fill-optimization`
- **Topic:** `all-defi-protocol`
- **Execution Date:** 2026-11-18
- **Focus:** Optimization of autonomous relayer order filling during the morning market regime (00:00 to 08:00 UTC / 07:00 to 15:00 GMT+7), exploiting institutional solver downtime, surging Asian retail volume, low L1 base fees (<5 gwei), and elevated Across v3 Public Window expiration rates (>85%).

---

## Key Takeaways
1. **The Morning Solver Gap:**
   During the morning window (00:00–08:00 UTC), primary institutional relayers (Wintermute, Flow Traders) scale down liquidity commitments. Across v3 `exclusivityDeadline` expiration rates surge from ~65% to **over 85%**, leaving hundreds of live user intent deposits open to the public without sub-second competition.
2. **High-Frequency Morning Order Flow:**
   Live production streaming (`task-14195` / `task-14315`) captured **259 live Across deposits** in just 60 minutes (~4.3 deposits/min), generating 13 reciprocal CoW netting pairs between Base and Arbitrum.
3. **The Morning Latency Calibration (800ms Cadence):**
   Upgraded [`multi-chain-intent-relayer-daemon.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/multi-chain-intent-relayer-daemon.ts) into `MORNING HIGH-EXPIRY` mode:
   - Polling cadence tightened from 2,500ms $\rightarrow$ **800ms**.
   - Added bit-exact token decimal resolution and USD pricing (WETH @ $3,150, USDC @ $1.00, cbBTC @ $91k).
   - CoW netting paired reciprocal flows with zero net capital migration.
4. **Economic Margin Advantage in the Morning:**
   Ethereum L1 gas prices drop to 2–5 gwei during morning hours, cutting UMA settlement and Across HubPool rebalancing friction to **< 1.0 bps** (compared to 3–5 bps during US trading hours), significantly widening net margins for independent relayers.

---

## File Table
| Filename | Purpose | Status |
| :--- | :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-morning-intent-relayer-fill-optimization/00-tldr.md) | Executive summary and morning operational roadmap | Verified |
| [`01-morning-market-regime-and-relayer-gap-forensics.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-morning-intent-relayer-fill-optimization/01-morning-market-regime-and-relayer-gap-forensics.md) | Comprehensive market regime analysis and institutional solver gaps | Verified |
| [`02-morning-engine-optimizations-and-cow-execution.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-morning-intent-relayer-fill-optimization/02-morning-engine-optimizations-and-cow-execution.md) | Technical engine upgrades, multicall packing, and CoW netting mechanics | Verified |

---

## Cross-References
- Upstream: [`research/all-defi-protocol/2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/)
- Active Relayer Daemon: [`scripts/multi-chain-intent-relayer-daemon.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/multi-chain-intent-relayer-daemon.ts)
- Specification: [`.nim/morning-relayer-optimization-spec-20261118.json`](file:///Users/phamdat/biz-team/bd-team/.nim/morning-relayer-optimization-spec-20261118.json)

---

## Locked Sentence
> By synchronizing the autonomous relayer engine to the morning market regime when institutional solver desks operate with reduced capital buffers, the system captures elevated 85%+ public window expiration rates across Base and Arbitrum with sub-second 800ms cadence and minimal L1 rebalancing friction.
