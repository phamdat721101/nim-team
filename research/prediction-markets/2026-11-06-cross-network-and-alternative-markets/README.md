# Cross-Network Prediction Markets: Kalshi, Base, Solana, and Arbitrum

> **Date:** 2026-11-06  
> **Topic:** Prediction Markets (Cross-Network & Alternative Platforms)  
> **Author:** BD & Research Team (Harnessed via `nim-skill` + `nim-memory`)  
> **Strategic Anchor:** [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md) (`/Users/phamdat/initia/signal`) & 13 Workspace Products in [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md)

---

## 1. Executive Summary

While Polymarket on Polygon PoS represents the benchmark for global political volume, decentralized prediction markets are rapidly fragmenting across specialized blockchain execution environments and regulatory jurisdictions. 

In this session, we investigate the technical architectures, on-chain mechanics, fee models, and profit strategies across the primary alternative venues: **Kalshi** (CFTC-regulated US DCM with bank rails and parabolic fee curves), **Limitless Exchange** (Base L2 with **$1.0B+ volume** powered by sub-cent EIP-4844 blob gas), **Drift BET** (Solana SVM with unified cross-margin yield stacking and Pyth oracle health checks), **Azuro Protocol** (Arbitrum/Base B2B peer-to-pool liquidity backing 30+ dApps), **PredictIt** (academic $850 cap venue with massive negative-risk retail mispricings), and **Betfair Exchange** (£5B+ UK/European fiat exchange). Finally, we model cross-platform arbitrage mechanics and synthesize concrete multi-chain blueprints across all 13 workspace products, anchoring directly to [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md).

---

## 2. Key Takeaways

1. **Drift BET's Unified Margin Zero-Drag (Solana):** Unlike Polymarket where prediction capital sits idle, Drift allows traders to use yield-bearing collateral (staked SOL, BTC, USDC) to trade prediction markets, earning staking APR while simultaneously backing positions with sub-400ms finality.
2. **Limitless on Base High-Velocity Micro-Markets:** Surpassing $1.0B in volume, Limitless dominates 1-hour and 24-hour crypto price contracts. Using Base EIP-4844 blobs, gas fees are less than $\$0.001$, allowing automated bot scalpers to run high-frequency statistical arbitrage with zero liquidation risk.
3. **Kalshi's Institutional Taker Fee Advantage:** Kalshi’s fee formula $0.07 \times P(1 - P)$ makes trading high-probability ($P > 0.94$) contracts over 80% cheaper than 50/50 contracts. Institutional HFTs (Jane Street, Susquehanna) deploy millions capturing risk-free basis yield on macroeconomic Fed rate decisions backed by direct US bank clearing.
4. **Azuro's Risk-Free B2B Infrastructure Play:** On Azuro, profit is made without forecasting: LPs earn 15%–35% APR from pooled house spread in `Core.sol`, while front-end operators monetize retail betting traffic with a guaranteed 1.5%–3.0% spread commission without underwriting liability.
5. **Persistent Cross-Platform Arbitrage (3% – 8% Spreads):** Due to capital frictions between regulated US bank accounts and on-chain crypto wallets, wide price dislocations persist between Kalshi, Polymarket, and PredictIt. Pre-funded quantitative bots exploit these gaps to lock in risk-free net profits.
6. **Workspace Synergies — Kinetic Multi-Chain Routing:** We integrate these findings into our Lighthouse dApp [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md) by introducing a smart router that dispatches fast hourly crypto cards to Base (Limitless) and macro cards to Polygon (Polymarket), with cross-venue odds comparisons displayed directly on the card interface.

---

## 3. Session Directory Artifacts

| File | Title | Description |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | **Executive Summary & Cross-Network Matrix** | High-level summary, master comparison table across 7 venues, 6 core takeaways, and locked sentence. |
| [`01-multi-network-landscape-and-platforms.md`](./01-multi-network-landscape-and-platforms.md) | **Multi-Network Landscape & Platform Profiles** | Exhaustive breakdown of Kalshi (CFTC/DCM), Limitless (Base L2), Drift BET (Solana), Azuro Protocol (Arbitrum), PredictIt, and Betfair. |
| [`02-mechanics-and-architecture-by-network.md`](./02-mechanics-and-architecture-by-network.md) | **Mechanics & Architecture by Network** | Kalshi parabolic fee math, Base blob CTF execution, Solana hybrid DLOB & Pyth confidence intervals, and Azuro peer-to-pool equations. |
| [`03-how-winners-profit-outside-polymarket.md`](./03-how-winners-profit-outside-polymarket.md) | **How Winners Profit Outside Polymarket** | Specific alpha strategies: Kalshi macro basis trading, Limitless 1-hour crypto scalping, Drift cross-margin yield stacking, and PredictIt negative-risk basket arb. |
| [`04-cross-platform-and-cross-chain-arbitrage.md`](./04-cross-platform-and-cross-chain-arbitrage.md) | **Cross-Platform & Cross-Chain Arbitrage** | Mathematical conditions for inter-exchange arbitrage, pre-funded inventory management, and oracle resolution divergence defenses. |
| [`05-actionable-blueprints-for-workspace-products.md`](./05-actionable-blueprints-for-workspace-products.md) | **Actionable Blueprints for Workspace Products** | Implementation blueprints translating cross-network prediction mechanics into Kinetic, OpenX, n-payment SDK, HyperMove, and openx-rollover. |
| [`06-evidence-ledger-and-specifications.md`](./06-evidence-ledger-and-specifications.md) | **Evidence Ledger & Technical Specifications** | Verified Base contract addresses, Solana program IDs, REST/WebSocket API endpoints, and mathematical fee specifications. |
| [`README.md`](./README.md) | **Session Index and Overview** | This document: Complete index, key takeaways, file table, cross-references, and locked sentence. |

---

## 4. Cross-References

- **Web3 Prediction Markets Foundational Deep Dive:** Architecture, Gnosis CTF, and Onboarding. See [`../2026-11-06-state-mechanics-rules-and-onboarding/`](../2026-11-06-state-mechanics-rules-and-onboarding/).
- **Top Winner Strategies and Profit Mechanics:** Théo ($85M+), Domer, Kelly Criterion, and Avellaneda-Stoikov inventory skewing. See [`../2026-11-06-top-winner-strategies-and-profit-mechanics/`](../2026-11-06-top-winner-strategies-and-profit-mechanics/).
- **Kinetic Research Topic:** Consumer prediction cards & Somnia/Base integration. See [`../../kinetic/`](../../kinetic/).
- **Base Network:** Limitless Exchange and sub-cent L2 execution. See [`../../base/`](../../base/).
- **n-payment SDK:** Chain-agnostic payment SDK for agentic settlements. See [`../../n-payment/`](../../n-payment/).
- **Workspace State Snapshot:** Live status of all 13 products. See [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md).

---

## Locked Sentence

> *Prediction markets beyond Polygon reveal that liquidity follows architectural specialization—where Solana’s Drift BET eliminates capital drag via cross-margined lending collateral, Base’s Limitless captures high-velocity micro-markets via sub-cent blob transactions, and Kalshi unlocks institutional Wall Street capital under CFTC clearing—creating a rich multi-chain landscape unified by cross-venue arbitrage and consumer front-ends like Kinetic.*
