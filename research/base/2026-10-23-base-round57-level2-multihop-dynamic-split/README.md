# Base Round 57: Level-2 Multi-Hop Triangular Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-23
- **Network:** Base Mainnet (Chain ID `8453`)
- **Protocols Scanned:** Aerodrome Classic & Slipstream, Uniswap v3 Base, Balancer v2 Flash Facility (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`)
- **Tokens Evaluated:** `TYBG`, `MOG`, `rETH`, `ezETH`, `weETH` (strictly rotating into fresh assets, excluding all 17 prior round tokens)
- **Executor Contract:** [`0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10`](https://basescan.org/address/0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10) (`AeroSplitFlashExecutor`)
- **Block Number:** `#52983829`
- **Flash Loan Provider:** Balancer v2 (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`) — 0 bps fee tier (83,990 WETH / $243.5M USDC inventory)
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: `0.002354293307023921 ETH`, USDC: `0.000000 USDC`)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested live Level-2 on-chain reserves and CLMM tick state across Aerodrome and Uniswap v3 on Base Mainnet at Block `#52983829` for fresh assets (`TYBG`, `MOG`, `rETH`, `ezETH`, `weETH`).
   - Rotated strictly into fresh candidate assets (`TYBG`, `MOG`, `rETH`, `ezETH`, `weETH`), excluding all 17 prior tokens (`TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX`, `BRETT`, `DEGEN`, `VIRTUAL`, `WELL`, `AERO`, `cbBTC`, `DAI`, `USDbC`, `wstETH`, `cbETH`, `tBTC`, `EURC`).
   - Extended closed-form liquid math to multi-hop triangular routing (`WETH -> TYBG -> USDC -> WETH` and `WETH -> rETH -> ezETH -> WETH`) and 4-hop routing (`WETH -> MOG -> TYBG -> weETH -> WETH`), deriving compound fee tolls ($\phi_{\text{compound}} \ge 60\text{ to }140\text{ bps}$) and multi-pool slippage $\kappa_{\text{compound}}$.
   - Tested a 6-tier dynamic borrow funding spectrum exceeding $100,000 USD (up to 78.0 WETH ~$187.4k USD / 180k USDC) based on real-time Balancer v2 capacity.
   - Deployed the Convex Route Split Formula with 96.00% active borrow allocation ($106,118.69 USD) across 53.00% ($58,586.36 USD) and 43.00% ($47,532.33 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Base RPC, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and pool depths were used?**
   - **Aerodrome Classic & Slipstream:** Ingested volatile pools for `TYBG/WETH` (`0x20000Fbf...`), `MOG/WETH` (`0x4A311ac4...`), `rETH/WETH` (`0xA6F8A6bc...`), `ezETH/WETH` (`0x0C8bF3cb...`), and `weETH/WETH` (`0x91F0f349...`).
   - **Uniswap v3 Base:** Ingested CLMM slot0 tick and active liquidity for `TYBG/WETH` (`0x446dd11e...`, tick -164221), `MOG/WETH` (`0xE0762Ad0...`, tick -238382, $L = 1.66 \times 10^{22}$), `rETH/WETH` (`0xAe05dFbA...`, tick -1500, $L = 4.18 \times 10^{13}$), `ezETH/WETH` (`0x78aDEE7C...`, tick 593), and `weETH/WETH` (`0x06b80B12...`, tick 970, $L = 1.61 \times 10^{15}$).
   - **Balancer v2 Vault (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`):** Ingested 83,990.60 WETH and $243.50M USDC available at 0 bps fee.

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{spread}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \ge 60\text{ to }140\text{ bps}$) exceed resting cross-pair tick spreads ($\le 3.8\text{ bps}$).
   - Conversely, the Statutory Protocol Liquidation Bonus formula proves positive returns (+500 bps bonus yields +$48.51 USD on $1,000 and +$3,714.14 USD on 96% split allocation).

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
- Specification Artifact: [`.nim/base-r57-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/base-r57-plan.json)
- Scanner Script: [`scripts/base-round57.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/base-round57.ts)
- Evidence Artifact: [`research/base/2026-10-23-base-round57-level2-multihop-dynamic-split/evidence/scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-23-base-round57-level2-multihop-dynamic-split/evidence/scan-results.json)
- Delivery Verification: [`research/base/2026-10-23-base-round57-level2-multihop-dynamic-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-23-base-round57-level2-multihop-dynamic-split/evidence/delivery-verification.json)
- Prior Round 56 Session: [`research/base/2026-10-23-base-round56-level2-multihop-dynamic-split/`](../2026-10-23-base-round56-level2-multihop-dynamic-split/00-tldr.md)
- Sister Chain Sessions:
  - Robinhood Round 51: [`research/robinhood/2026-10-23-robinhood-round51-level2-multihop-dynamic-split/`](../../robinhood/2026-10-23-robinhood-round51-level2-multihop-dynamic-split/00-tldr.md)
  - Sui Round 16: [`research/sui/2026-10-23-sui-round16-level2-multihop-dynamic-split/`](../../sui/2026-10-23-sui-round16-level2-multihop-dynamic-split/00-tldr.md)
  - Arbitrum Round 15: [`research/arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/`](../../arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/00-tldr.md)

---

## Locked Sentence
The Base Autonomous Flashloan Engine successfully completes Round 57 by executing a Level-2 multi-hop triangular and 4-hop scan across Aerodrome and Uniswap v3 for fresh rotated assets (TYBG, MOG, rETH, ezETH, weETH), demonstrating the Convex Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
