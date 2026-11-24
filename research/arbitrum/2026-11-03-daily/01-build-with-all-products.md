# Arbitrum Build Brainstorm With All Workspace Products — 2026-11-03

> Cross-product strategic synthesis across all 13 workspace products documented in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified Arbitrum network state, the Constitutional AIP Stylus Activation Contract reopening, Fast Feed sub-50ms execution, and BoLD multi-party dispute safeguards.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | Arbitrum Live Touchpoint | Concrete Build Move (2026-11-03) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | Arbitrum One EVM, PGA Bidding, x402 | **Dynamic PGA Bidding Module**: Integrate `eth_maxPriorityFeePerGas` percentile estimation in `src/adapters/arbitrum.ts` to ensure agent transactions succeed during competitive sequencer auctions without overpaying. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, Fast Feed, GMX/Camelot | **Fast Feed Sub-50ms Trigger Provider**: Deploy WebSocket action provider streaming Arbitrum Nitro sub-block events into HyperMove, alerting agents of intra-block liquidations. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Arbitrum, Fhenix, Phala TEE | **BoLD Withdrawal Safety Badging**: Display real-time BoLD dispute assertion health on cross-chain Arbitrum task payouts. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Stylus rollover simulation | **Stylus Activation Audit Packager**: Prepare Trail of Bits audit submission package for `openx-rollover`'s Rust WASM debt unwinder contract in anticipation of the Activation Contract AIP passing. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **Aave v3 vs Morpho Arbitrum Backtester**: Build CLI command comparing liquidation risk and net borrowing costs between Aave v3 pooled debt and Morpho Blue USDG isolated markets. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server, x402 facilitator | **2-Block Nitro Re-Org Guard**: Assert `currentBlock >= eventBlock + 2` before executing automated debt settlement or payment releases on Arbitrum One. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Integration test suite, Anvil fork | **Arbitrum Sepolia Keepalive Renewal Demo**: Add integration test demonstrating automated `codehashKeepalive` contract renewal calls during the Stylus freeze. |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | APAC Developer Community | **Vietnamese Stylus WASM Tutorial**: Publish technical article explaining the Security Council freeze, Trail of Bits audit workflow, and Rust contract compilation under 96 KB. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | L2 DEX Arbitrage | **PGA Priority Fee Dynamic Split Solver**: Calibrate the flashloan route solver to account for the 97% DAO priority fee toll when evaluating resting spot gaps across Camelot and Uniswap v3. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Cross-chain execution | **WASM Execution Profiler**: Compare Stylus Rust WASM execution speed and memory gas consumption against Soroban WASM runtimes. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Prediction market cards | **Stylus Reopening AIP Prediction Card**: Deploy swipeable cards predicting the date of ArbitrumDAO Tally voting conclusion for the Stylus Activation Contract. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Gemini 3.5 ADK | **ArbitrumDAO Proposal Watchdog**: Automate tracking of forum discussions, Snapshot polls, and Tally votes on `[Constitutional] AIP: Stylus Activation Contract`. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #08 Enforcer Strategy**: Deterministic verification gate enforcing Stylus deployment pauses and Trail of Bits audit signature validation. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. openx-rollover: Stylus Activation Submission Preparation
- **Context**: The `[Constitutional] AIP: Stylus Activation Contract` will require contracts to pass an audit through the Arbitrum Security Program (Trail of Bits) before Foundation multisig signing.
- **Preparation**:
  - Run `cargo stylus check` to confirm bytecode is strictly under the 96 KB limit (currently ~48 KB uncompressed).
  - Clean and strip all unnecessary debug symbols and unused dependencies.
  - Compile the deterministic verification bundle with SHA-256 hash ready for submission upon AIP passage.

### 2.2. HyperMove: Fast Feed Sequencer Integration
- **Context**: Fast Feed provides sub-50ms sequencer feedback, far faster than public RPC polling.
- **Integration**:
  - Connect to `wss://arb1.arbitrum.io/feed`.
  - Process sequencer sequence numbers to confirm trade inclusion in <50ms, allowing autonomous agents to execute multi-leg strategies without blocking.

### 2.3. n-payment: PGA Priority Fee Optimization
- **Context**: Dynamic priority fee bidding ensures fast inclusion during congestion without wasting agent capital.
- **Feature**:
  - Estimate priority fees based on the 25th, 50th, and 75th percentiles of recent block bids.
  - Apply an economic cap based on task value to ensure fees never exceed 5% of gross transaction value.
