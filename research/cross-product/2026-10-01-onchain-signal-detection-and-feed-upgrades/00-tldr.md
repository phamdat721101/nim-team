# 00 — TL;DR: 6 On-Chain Decentralized Signal Detection Architectures

> **Topic:** Autonomous Arbitrum One Flash Loan Engine Upgrade  
> **Session Slug:** `2026-10-01-onchain-signal-detection-and-feed-upgrades`  
> **Scope:** 100% Purely Decentralized On-Chain Signals (Excluding all Centralized Exchanges / CEX feeds)  
> **Standard:** Pure ASCII English Markdown  

---

### Executive Summary

The production Flash Loan Sentinel on Arbitrum One currently relies on a single reactive paradigm: **polling spot ticks (`slot0` / `globalState`) every ~350ms**. While effective at maintaining a 100% capital safety record (zero gas loss across 800+ cycles), polling is reactive, lags incoming flow, and ignores the rich structural state of the underlying protocols.

To upgrade the system without relying on centralized intermediaries (no Binance, Coinbase, or off-chain CEX APIs), we specify and architect **6 purely on-chain, decentralized signal detection solutions**:

```
                                  [PURE ON-CHAIN SIGNAL MATRIX]
                                                │
       ┌───────────────────────────────┬────────┴──────────────────────┬───────────────────────────────┐
       ▼                               ▼                               ▼                               ▼
[1. Nitro Fast Feed]        [2. Oracle Radar]               [3. Reactive Push]              [4. Stable Invariant]
 Calldata decoding of        Chainlink heartbeat &           Sub-15ms WebSocket push         Curve & Balancer skew
 pending inbox batches       deviation forecasting           of Swap & Liquidation events    curvature divergence
       │                               │                               │                               │
       └───────────────────────────────┼───────────────────────────────┴───────────────────────────────┘
                                       │
                      ┌────────────────┴────────────────┐
                      ▼                                 ▼
           [5. Pendle Rate Curve]            [6. Tick Vacuum Radar]
            Fixed yield vs borrow basis       Full-depth bitmap scanner
            structural spread (>100 bps)      exploiting thin liquidity zones
```

---

### The 6 Decentralized On-Chain Signal Architectures

| # | Signal Solution | Target Protocols | Signal Type | Detection Latency | Core Alpha / Edge |
| :- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Nitro Sequencer Fast Feed** | Sequencer Inbox (`arb1.arbitrum.io/feed`) | **Pre-Execution** | **< 20 ms** | Decodes pending swap calldata; submits atomic backrun in the same batch before external bots react. |
| **2** | **Oracle Deviation & Liquidation Radar** | Chainlink AggregatorV3 & Pyth Network | **Predictive** | **1–2 blocks ahead** | Tracks 0.5% deviation threshold; pre-calculates insolvent borrower $HF < 1.0$ *before* the oracle update tx confirms. |
| **3** | **WebSocket Event-Driven Push** | Uniswap v3, Camelot, PancakeSwap | **Reactive (Instant)** | **< 15 ms** | Replaces 350ms pull polling with `eth_subscribe: 'logs'` on `Swap` events; zero idle CPU/network waste. |
| **4** | **StableSwap Invariant Skew** | Curve 2pool / Balancer Composable | **Structural** | **Block-level** | Exploits $A$-parameter price curvature when pool balances deviate from 50/50 (USDe, USDai, USDC, USDT). |
| **5** | **Pendle Yield Term Structure Basis** | Pendle AMM & Morpho Blue | **Fixed Income Basis** | **Continuous** | Captures risk-free rate spread between PT discount implied yield and Morpho variable borrow rates (+100–140 bps). |
| **6** | **Concentrated Liquidity Tick Vacuum** | Uniswap v3 & Camelot Tick Bitmaps | **Microstructure Depth** | **Continuous** | Identifies zero-liquidity voids ($L \approx 0$) where micro-orders cause extreme price jumps (+50–200 bps). |

---

### Core Upgrades to the Flash Loan Engine

1. **Elimination of CEX Dependencies:** 100% of intelligence is derived from Arbitrum Nitro nodes, contract storage, event logs, and mathematical protocol invariants.
2. **Transition from Polling to Reactive Event Streams:** Replacing HTTP polling with persistent WebSocket RPC connections decreases response latency by **95% (from ~350ms to ~15ms)**.
3. **Multi-Horizon Capital Allocation:**
   - *Micro-Horizon (<250ms):* Fast feed backruns and tick vacuum snipes ($250 to $2,500).
   - *Block-Horizon (~250ms):* Reactive event push and oracle-triggered liquidations ($5,000 to $82,000).
   - *Macro-Horizon (Hourly/Daily):* Curve StableSwap re-pegging and Pendle PT maturity basis carry ($10,000 to $50,000).

---

### Directory Content Map

- [`01-nitro-sequencer-fast-feed-decoding.md`](./01-nitro-sequencer-fast-feed-decoding.md): Fast feed WebSocket architecture, calldata decoding, and atomic backrunning.
- [`02-oracle-deviation-and-predictive-liquidations.md`](./02-oracle-deviation-and-predictive-liquidations.md): Chainlink heartbeat modeling, 0.5% deviation triggers, and preemptive liquidation queuing.
- [`03-websocket-event-driven-reactive-push.md`](./03-websocket-event-driven-reactive-push.md): Sub-15ms push event stream architecture replacing pull polling.
- [`04-stableswap-invariant-skew-and-virtual-price.md`](./04-stableswap-invariant-skew-and-virtual-price.md): Curve $A$-parameter curvature formulas and Balancer Composable Stable pool skew detection.
- [`05-pendle-rate-term-structure-basis.md`](./05-pendle-rate-term-structure-basis.md): Implied yield discount curves, maturity basis calculations, and Morpho 0-bps borrow pairing.
- [`06-concentrated-liquidity-gamma-and-tick-vacuum.md`](./06-concentrated-liquidity-gamma-and-tick-vacuum.md): Full tick bitmap traversal, liquidity gap detection, and high-gamma execution.
- [`07-system-upgrade-architecture-and-typescript-spec.md`](./07-system-upgrade-architecture-and-typescript-spec.md): Production TypeScript service engine specification, Zod schemas, and integration plan.
- [`README.md`](./README.md): Master session overview, takeaways, and verification logs.
