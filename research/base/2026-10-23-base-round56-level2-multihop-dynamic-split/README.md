# Base Round 56: Level-2 Multi-Hop Triangular Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-23
- **Network:** Base Mainnet (Chain ID `8453`)
- **Protocols Scanned:** Aerodrome Classic & Slipstream, Uniswap v3 Base, Balancer v2 Flash Facility (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`)
- **Tokens Evaluated:** `TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX` (strictly rotating into fresh assets, excluding all 12 prior round tokens)
- **Executor Contract:** [`0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10`](https://basescan.org/address/0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10) (`AeroSplitFlashExecutor`)
- **Block Number:** `#52983493`
- **Flash Loan Provider:** Balancer v2 (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`) — 0 bps fee tier (83,990 WETH / $243.4M USDC inventory)
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: `0.002354293307023921 ETH`, USDC: `0.000000 USDC`)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested live Level-2 on-chain reserves and CLMM tick state across Aerodrome and Uniswap v3 on Base Mainnet at Block `#52983493` for fresh assets (`TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX`).
   - Rotated strictly into fresh candidate assets (`TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX`), excluding all 12 prior tokens (`BRETT`, `DEGEN`, `VIRTUAL`, `WELL`, `AERO`, `cbBTC`, `DAI`, `USDbC`, `wstETH`, `cbETH`, `tBTC`, `EURC`).
   - Extended closed-form liquid math to multi-hop triangular routing (`WETH -> TOSHI -> USDC -> WETH` and `WETH -> MOXIE -> HIGHER -> WETH`), deriving compound fee tolls ($\phi_{\text{compound}} \ge 110\text{ bps}$) and multi-pool slippage $\kappa_{\text{compound}}$.
   - Tested a 6-tier dynamic borrow funding spectrum exceeding $100,000 USD (up to 75.0 WETH ~$180k USD / 175k USDC) based on real-time Balancer v2 capacity.
   - Deployed the Convex Route Split Formula with 96.00% active borrow allocation ($103,811.76 USD) across 52.00% ($56,231.37 USD) and 44.00% ($47,580.39 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Base RPC, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and pool depths were used?**
   - **Aerodrome Classic & Slipstream:** Ingested volatile pools for `TOSHI/WETH` (`0x081E4455...`), `MOXIE/WETH` (`0xc02Dc3a9...`), `HIGHER/WETH` (`0xcEdF5908...`), `SEAM/WETH` (`0x1B00a1aF...`), and `SNX/WETH` (`0x2970a1Fe...`).
   - **Uniswap v3 Base:** Ingested CLMM slot0 tick and active liquidity for `TOSHI/WETH` (`0x5aa4AD64...`, tick 168653, $L = 9.10 \times 10^{11}$), `SEAM/WETH` (`0x5A3bAF70...`, tick -122943, $L = 2.15 \times 10^{11}$), and `SNX/WETH` (`0xC5e2F2E1...`, tick -128922, $L = 1.18 \times 10^9$).
   - **Balancer v2 Vault (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`):** Ingested 83,990.47 WETH and $243.48M USDC available at 0 bps fee.

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{spread}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \ge 110\text{ bps}$) exceed resting cross-pair tick spreads ($\le 4.1\text{ bps}$).
   - Conversely, the Statutory Protocol Liquidation Bonus formula proves positive returns (+500 bps bonus yields +$48.51 USD on $1,000 and +$3,632.99 USD on 95% split allocation).

---

## Session File Inventory

| File | Purpose |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | Executive summary, key metrics, architecture diagram, and takeaways |
| [01-level2-scan-and-liquid-math.md](./01-level2-scan-and-liquid-math.md) | Level-2 on-chain pool depth data, fresh token verification, and multi-hop liquid math proof |
| [02-lessons-and-handoff.md](./02-lessons-and-handoff.md) | Cited lessons, formal failure classes, triggers, observations, and changed-state handoff |
| [03-dynamic-borrow-spectrum-and-route-split.md](./03-dynamic-borrow-spectrum-and-route-split.md) | 6-tier dynamic funding spectrum, Route Split Formula proof, and preflight simulation receipt |

---

## Cross-References
- Specification Artifact: [`.nim/base-r56-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/base-r56-plan.json)
- Scanner Script: [`scripts/base-round56.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/base-round56.ts)
- Evidence Artifact: [`research/base/2026-10-23-base-round56-level2-multihop-dynamic-split/evidence/scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-23-base-round56-level2-multihop-dynamic-split/evidence/scan-results.json)
- Delivery Verification: [`research/base/2026-10-23-base-round56-level2-multihop-dynamic-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-23-base-round56-level2-multihop-dynamic-split/evidence/delivery-verification.json)
- Prior Round 55 Session: [`research/base/2026-10-23-base-r55-level2-dynamic-split/`](../2026-10-23-base-r55-level2-dynamic-split/00-tldr.md)
- Sister Chain Sessions:
  - Robinhood Round 51: [`research/robinhood/2026-10-23-robinhood-round51-level2-multihop-dynamic-split/`](../../robinhood/2026-10-23-robinhood-round51-level2-multihop-dynamic-split/00-tldr.md)
  - Sui Round 16: [`research/sui/2026-10-23-sui-round16-level2-multihop-dynamic-split/`](../../sui/2026-10-23-sui-round16-level2-multihop-dynamic-split/00-tldr.md)
  - Arbitrum Round 15: [`research/arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/`](../../arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/00-tldr.md)

---

## Locked Sentence
The Base Autonomous Flashloan Engine successfully completes Round 56 by executing a Level-2 multi-hop triangular scan across Aerodrome and Uniswap v3 for fresh rotated assets (TOSHI, MOXIE, HIGHER, SEAM, SNX), demonstrating the Convex Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
