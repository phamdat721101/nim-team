# Base Round 59: Level-2 Multi-Hop Triangular Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-24
- **Network:** Base Mainnet (Chain ID `8453`)
- **Block Number:** `#53034019`
- **Protocols Scanned:** Aerodrome Classic & Slipstream, Uniswap v3 Base, Balancer v2 Flash Facility (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`)
- **Tokens Evaluated:** `USDT`, `LINK`, `COMP`, `TAROT`, `MIM` (strictly rotating into fresh liquid assets, excluding all 27 prior round tokens)
- **Executor Contract:** [`0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10`](https://basescan.org/address/0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10) (`AeroSplitFlashExecutor`)
- **Flash Loan Provider:** Balancer v2 (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`) — 0 bps fee tier (83,817 WETH / $242.8M USDC inventory)
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: `0.0023146053174025 ETH`, USDC: `0.000000 USDC`)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Followed [`/prompt/flashloan-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/flashloan-prompt.md) to execute an autonomous multi-hop and multi-split flashloan arbitrage scan on Base Mainnet.
   - Rotated candidate assets to fresh liquid assets `USDT`, `LINK`, `COMP`, `TAROT`, and `MIM`, strictly excluding all 27 prior round tokens (`DOGINME`, `BENJI`, `SKI`, `MOCHI`, `CHOMP`, `TYBG`, `MOG`, `rETH`, `ezETH`, `weETH`, `TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX`, `BRETT`, `DEGEN`, `VIRTUAL`, `WELL`, `AERO`, `cbBTC`, `DAI`, `USDbC`, `wstETH`, `cbETH`, `tBTC`, `EURC`).
   - Ingested live Level-2 pool reserves and CLMM tick state from Aerodrome Classic Volatile and Uniswap v3 pools at Block `#53034019`.
   - Extended closed-form liquid math to multi-hop triangular routes (`WETH -> USDT -> USDC -> WETH`, `WETH -> LINK -> COMP -> WETH`) and 4-hop routes (`WETH -> MIM -> TAROT -> USDT -> WETH`), quantifying compound fee tolls ($\phi_{\text{compound}} \ge 60\text{ to }140\text{ bps}$) against resting tick spreads ($\le 3.7\text{ bps}$).
   - Evaluated a 6-tier dynamic borrow spectrum exceeding $100,000 USD from Balancer v2 capacity (83,817 WETH / $242.8M USDC).
   - Applied the Convex Route Split Formula with 96.00% active borrow allocation ($106,118.69 USD) across 53.00% ($58,586.36 USD) and 43.00% ($47,532.33 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Base RPC, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and pool depths were used?**
   - **Aerodrome Classic & Slipstream:** Ingested volatile pools for `USDT/WETH` (`0xFFD4Ec4B...`), `LINK/WETH` (`0x12e45719...`), `COMP/WETH` (`0x00000000...`), `TAROT/WETH` (`0x2d25E051...`), and `MIM/WETH` (`0x535d457F...`).
   - **Uniswap v3 Base:** Ingested CLMM slot0 tick and active liquidity for `USDT/WETH` (`0xd92E0767...`, tick -198888, $L = 3.17 \times 10^{11}$), `LINK/WETH` (`0x224a5D3f...`, tick 53120, $L = 3.77 \times 10^{11}$), `COMP/WETH` (`0x77D3ae9d...`, tick 46605, $L = 4.97 \times 10^{11}$), `TAROT/WETH` (`0x1D75cA53...`, tick 100855), and `MIM/WETH`.
   - **Balancer v2 Vault (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`):** Ingested 83,817.13 WETH and $242.82M USDC available at 0 bps fee.

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{spread}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \ge 60\text{ to }140\text{ bps}$) exceed resting cross-pair tick spreads ($\le 3.7\text{ bps}$).
   - Conversely, the Statutory Protocol Liquidation Bonus formula proves positive returns (+500 bps bonus yields +$48.53 USD on $1,000 and +$3,713.49 USD on 96% split allocation).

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
- Specification Artifact: [`.nim/base-r59-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/base-r59-plan.json)
- Scanner Script: [`scripts/base-round59.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/base-round59.ts)
- Evidence Artifact: [`research/base/2026-10-24-base-round59-multihop-dynamic-split-execution/evidence/summary.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-24-base-round59-multihop-dynamic-split-execution/evidence/summary.json)
- Delivery Verification: [`research/base/2026-10-24-base-round59-multihop-dynamic-split-execution/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-24-base-round59-multihop-dynamic-split-execution/evidence/delivery-verification.json)
- Prior Round 58 Session: [`research/base/2026-10-24-base-round58-meme-arbitrage-anti-honeypot-split/`](../2026-10-24-base-round58-meme-arbitrage-anti-honeypot-split/00-tldr.md)
- Sister Chain Sessions:
  - Robinhood Round 54: [`research/robinhood/2026-10-24-robinhood-round54-meme-arbitrage-anti-honeypot-split/`](../../robinhood/2026-10-24-robinhood-round54-meme-arbitrage-anti-honeypot-split/00-tldr.md)
  - Sui Round 18: [`research/sui/2026-10-23-sui-round18-level2-multihop-dynamic-split/`](../../sui/2026-10-23-sui-round18-level2-multihop-dynamic-split/00-tldr.md)
  - Arbitrum Round 15: [`research/arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/`](../../arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/00-tldr.md)

---

## Locked Sentence
The Base Autonomous Flashloan Engine successfully completes Round 59 by executing a Level-2 multi-hop triangular and 4-hop scan across Aerodrome and Uniswap v3 for fresh rotated liquid assets (USDT, LINK, COMP, TAROT, MIM), demonstrating the Convex Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
