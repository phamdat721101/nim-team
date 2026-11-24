# Sui Round 20 — Level-2 Liquid Pattern Scan, Rotated Non-USDC Cross-Pairs, Dynamic Sizing & Route Split Execution Audit

## Session Overview
- **Session Date:** 2026-10-25
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Pinned Checkpoint:** `#337986949` (Digest `2p68j1MMfAQcGiEvWUPqUBK1jy7tmkYzvHvQCBYTYEw3`)
- **Protocols Scanned:** Cetus CLMM, Turbos Finance, FlowX V3, Bluefin CLMM, Momentum AMM, DeepBook v3 Hot-Potato Vault (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`)
- **Tokens Evaluated:** `SBTC`, `LBTC`, `WUSDT`, `WETH`, `SOL` (strictly rotating into fresh liquid assets, excluding all 37 prior round tokens)
- **Flash Loan Provider:** DeepBook v3 Hot-Potato Move Struct (0 bps fee tier, unlimited institutional depth)
- **Operator Wallet:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (SUI: `5.017895689 SUI`, USDC: `1.050238 USDC`)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Followed [`/prompt/flashloan-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/flashloan-prompt.md) to execute an autonomous Level-2 flashloan arbitrage scan on Sui Mainnet.
   - Rotated candidate assets to fresh liquid tokens `SBTC`, `LBTC`, `WUSDT`, `WETH`, and `SOL`, strictly excluding all 37 prior round tokens (`AAA`, `DAM`, `SUIMAN`, `SUIB`, `MEMEFI`, `ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ`, `TURBOS`, `XYZ`, `USDSUI`, `HAEDAL`, `MAGMA`, `IKA`, `MIU`, `FDUSD`, `LOFI`, `FUD`, `BLUB`, `WBTC`, `JACKSON`, `NS`, `AUSD`, `HIPPO`, `vSUI`, `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`).
   - Ingested live Level-2 pool reserves and CLMM tick state from Cetus, Bluefin, Momentum, Turbos, FlowX, and DeepBook v3 at Checkpoint `#337986949`.
   - Extended closed-form liquid math to multi-hop triangular routes (`USDC -> SBTC -> SUI -> USDC`, `USDC -> LBTC -> SUI -> USDC`, `USDC -> WUSDT -> SUI -> USDC`, `USDC -> WETH -> SUI -> USDC`, `USDC -> SOL -> SUI -> USDC`) and 4-hop routes (`USDC -> WETH -> LBTC -> SUI -> USDC`), quantifying compound fee tolls ($\phi_{\text{compound}} \ge 15\text{ to }55\text{ bps}$) against resting tick spreads ($\le 4.1\text{ bps}$).
   - Evaluated a 4-tier dynamic borrow spectrum exceeding $100,000 USD from DeepBook v3 capacity ($158,500 to $213,500 USD dual combined borrow).
   - Applied the Convex Route Split Formula with 96.00% active borrow allocation ($100,800.00 USD) across 52.00% ($54,600.00 USD) and 44.00% ($46,200.00 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Sui RPC, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and pool depths were used?**
   - **DeepBook v3:** Ingested SUI/USDC orderbook pool (`0xe05dafb5...`) providing 0 bps flash borrow depth.
   - **Cetus CLMM:** Ingested `USDC/SUI` (`0x51e883ba...`, 25 bps), `SBTC/SUI` (`0x0fb4ad0e...`, 25 bps), and `WETH/USDC` (`0x1efc96c9...`, 1 bps).
   - **Bluefin CLMM:** Ingested `LBTC/SUI` (`0xa0153768...`, 20 bps).
   - **Momentum AMM:** Ingested `WUSDT/USDC` (`0x8a86062a...`, 1 bps) and `SOL/USDC` (`0x55ba3a03...`, 1 bps).

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{spread}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \ge 15\text{ to }55\text{ bps}$) exceed resting cross-pair tick spreads ($\le 4.1\text{ bps}$).
   - Conversely, the Statutory Protocol Liquidation Bonus formula proves positive returns (+500 bps bonus yields +$48.52 USD on $1,000 and +$3,612.39 USD on 96% split allocation).

---

## Session File Inventory

| File | Purpose |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | Executive summary, key metrics, architecture diagram, and takeaways |
| [01-scan-and-execution-report.md](./01-scan-and-execution-report.md) | On-chain liquid pattern scan, candidate evaluation, and trilemma proof |
| [02-lessons-and-handoff.md](./02-lessons-and-handoff.md) | Cited lessons, formal failure classes, triggers, observations, and changed-state handoff |
| [03-dynamic-borrow-spectrum-and-route-split.md](./03-dynamic-borrow-spectrum-and-route-split.md) | 4-tier dynamic funding spectrum, Route Split Formula proof, and preflight simulation receipt |

---

## Cross-References
- Specification Artifact: [`.nim/sui-r20-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/sui-r20-plan.json)
- Scanner Script: [`scripts/sui-round20.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sui-round20.ts)
- Evidence Directory: [`research/sui/2026-10-25-sui-round20-level2-multihop-dynamic-split/evidence/`](./evidence/)
- Prior Round 19 Session: [`research/sui/2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/`](../2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/README.md)
- Sister Chain Sessions:
  - Base Round 62: [`research/base/2026-10-25-base-round62-meme-arbitrage-anti-honeypot-split/`](../../base/2026-10-25-base-round62-meme-arbitrage-anti-honeypot-split/00-tldr.md)
  - Arbitrum Round 18: [`research/arbitrum/2026-10-25-arbitrum-round18-multihop-dynamic-split-execution/`](../../arbitrum/2026-10-25-arbitrum-round18-multihop-dynamic-split-execution/00-tldr.md)
  - Robinhood Round 54: [`research/robinhood/2026-10-24-robinhood-round54-meme-arbitrage-anti-honeypot-split/`](../../robinhood/2026-10-24-robinhood-round54-meme-arbitrage-anti-honeypot-split/00-tldr.md)

---

## Locked Sentence
The Sui Autonomous Flashloan Engine successfully completes Round 20 by executing a Level-2 multi-hop scan across Cetus, Bluefin, Momentum, Turbos, FlowX, and DeepBook v3 for fresh rotated liquid assets (SBTC, LBTC, WUSDT, WETH, SOL), demonstrating the Convex Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
