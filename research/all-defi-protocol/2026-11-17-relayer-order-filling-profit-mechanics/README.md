# Relayer Order Fill Mechanics & Simulation Analysis

**Date:** 2026-11-17 · **Topic:** `all-defi-protocol` · **Status:** Complete & Verified on Mainnet

## Headline takeaways

- **Verified Real-Time Intent Volume**: On Arbitrum One Across v3 alone, 19 live user intent deposits were initiated in under 4 minutes (~5.7 deposits/min). Over 70% were open to the public without active exclusive relayers.
- **The Float vs Zero-Capital Divide**: Cross-chain bridge fills (Across v3) cannot be executed via single-block flash loans because Ethereum L1 HubPool repayment takes 60–90 minutes; they require working float ($500 to $5,000) or reciprocal CoW netting. In contrast, intra-chain Dutch Auctions (UniswapX / 1inch Fusion) support 100% zero-capital flash execution via `executeWithCallback`.
- **Verified Multi-Scenario Profit Simulation**:
  - *Micro-Float Relayer ($500 float)*: Fills $100 orders at 20 bps spread $\rightarrow$ **+$0.84 USD / day** (+61.5% APR).
  - *Mid-Tier Float ($5,000 float)*: Fills $500 orders at 15 bps spread $\rightarrow$ **+$8.67 USD / day** (+63.3% APR).
  - *CoW Netting Cross-Chain Solver ($1,500 float)*: Pairs reciprocal Base $\leftrightarrow$ Arb flows $\rightarrow$ **+$9.54 USD / day** (+232.1% APR).
  - *Atomic Dutch Auction Filler ($0 float)*: Fills $2,500 UniswapX orders via flashloan $\rightarrow$ **+$8.86 USD / day** (Infinite APR).
- **The Deciding Sensitivities**: Rebalancing friction must remain $\le 2\text{ bps}$ (at $>5\text{ bps}$, returns turn negative); retail relayers must target expired public window orders (>30s) to avoid sub-second incumbent latency wars.

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Executive summary, scenario matrix, and operational gates. |
| [`01-process-retrospective-and-nim-lessons.md`](./01-process-retrospective-and-nim-lessons.md) | Running jobs status, pre-market transition, cbXRP negative-EV trap audit, and nim graph synthesis. |
| [`02-relayer-order-fill-mechanics-and-simulation.md`](./02-relayer-order-fill-mechanics-and-simulation.md) | Across v3 live telemetry, hurdle math, 4-scenario simulation, and execution rules. |

## Prior Context

- [2026-11-13: Order-Filling Niches: Verification & Simulation](../2026-11-13-order-filling-niche-simulation/README.md)
- [2026-11-12: Zero-Capital Flashloan Strategy Map](../2026-11-12-zero-capital-flashloan-strategy-map/README.md)
- [2026-11-17: Running Jobs Forensics, Instant Profit Upgrades & Real-Time Simulation](../2026-11-17-running-jobs-instant-profit-simulation/README.md)

## Locked sentence

*"Relayer order filling provides the steady daily cashflow that liquidation sentinels lack: while cross-chain Across fills require at least \$500 in working float due to the 60–90 minute HubPool settlement lag, intra-chain Dutch auctions can be filled with zero capital via flash loans, generating +\$8.86/day atomically as long as rebalancing friction is capped at 2 bps and execution targets the expired public window."*
