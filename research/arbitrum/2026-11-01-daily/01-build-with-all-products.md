# Arbitrum Build Brainstorm With All Workspace Products — 2026-11-01

> Cross-product strategic synthesis across all 13 workspace products documented in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified Arbitrum One network state, Stylus activation governance, Fast Feed WebSocket streaming, and Paxos USDG incentives.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | Arbitrum Live Touchpoint | Concrete Build Move (2026-11-01) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | Arbitrum One EVM, dynamic PGA priority fee bidding | **Dynamic Priority Fee Ingestion**: Wire `eth_maxPriorityFeePerGas` into `src/adapters/evm.ts` to ensure Arbitrum transactions clear PGA queues during high volatility without stuck nonces. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, Fast Feed sub-block streaming | **Arbitrum Fast Feed WebMCP Tool**: Implement `mcp_arbitrum_fast_feed_subscribe` tool connecting to `wss://arb1-txfeed.arbitrum.io/` for sub-50ms transaction feedback on agent actions. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Lending statement tracking, Arbitrum One | **Morpho USDG Vault Statement**: Ingest Morpho Blue Arbitrum USDG pools ($179.58M TVL) into the canonical APSD-L v2.1 statement generator with cryptographic proof anchors. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Real-time DeFi borrow discovery on Arbitrum | **Stylus Deployment Gate**: Enforce Rule #04 hard-block on any Stylus testnet/mainnet deployment scripts until `[Constitutional] AIP: Stylus Activation Contract` is ratified. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **USDG Incentive Tracker Tool**: Add `arbitrum:usdg:rewards` command monitoring whether connected Morpho Blue and Fluid pools meet the $10M 30-day threshold for the 2M ARB reward pool. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server, ERC-8004 identity hooks | **BoLD Dispute Sentinel Tool**: Expose `mcp_arbitrum_bold_dispute_status` tool allowing agents to verify L1 rollup settlement state before executing large cross-chain liquidity moves. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Anvil fork simulator & multi-debt unwinds | **2-Block Re-Org Safety Test**: Add automated test asserting `currentBlock >= eventBlock + 2` before broadcasting simulated flash loan rollover transactions (Rule #03). |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | Regional developer portal (APAC) | **Stylus Rust & ArbOS 61 Workshop**: Publish technical article explaining the Trail of Bits security audit scope and how ArbOS 61 manages WASM execution gas. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | Arbitrum DEX arbitrage, Aave v3 / Balancer | **Multi-Split Arbitrum DEX Solver**: Integrate Fluid and Morpho Blue Arbitrum liquidity pools into the multi-split convex route optimizer for enhanced liquidation margins. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Stellar / Arbitrum cross-chain benchmark | **Cross-Chain WASM Execution Spec**: Benchmark Stylus Rust contract efficiency against Stellar Soroban WASM runtimes. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Swipeable prediction cards on Orbit | **Stylus Reopening Date Prediction Card**: Launch prediction card on whether Stylus activations will reopen before or after December 1, 2026. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Governance watchdog analyst | **ArbitrumDAO AIP Watchdog**: Continuous poller monitoring forum proposals and Tally voting on `[Constitutional] AIP: Stylus Activation Contract`. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #07 BoLD Verification Strategy**: Deterministic verification strategy validating multi-party dispute bond parameters before approving rollup state rollbacks. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. openx-rollover: Stylus Deployment Hard-Block (Rule #04)
- **Constraint**: `ArbOwner.setWasmActivationGas` is raised to `2^64 - 1` across Arbitrum One, Nova, and Sepolia.
- **Implementation in Deployment Scripts**:
  ```typescript
  import { ethers } from 'ethers';

  async function assertStylusActivationAllowed(provider: ethers.Provider) {
    const arbOwner = new ethers.Contract('0x0000000000000000000000000000000000000070', [
      'function wasmActivationGas() external view returns (uint64)'
    ], provider);
    const gas = await arbOwner.wasmActivationGas();
    const MAX_UINT64 = 18446744073709551615n;
    if (BigInt(gas) === MAX_UINT64) {
      throw new Error('STYLUS_ACTIVATION_FROZEN: setWasmActivationGas == 2^64 - 1. Awaiting AIP ratification and Trail of Bits audit.');
    }
  }
  ```

### 2.2. HyperMove: Sub-Block Fast Feed Ingestion
- **Architecture**:
  - Connect to `wss://arb1-txfeed.arbitrum.io/`.
  - Receive preconfirmations at 100–125ms frequency.
  - Ingest pending lending and liquidation transactions into the 5,000-key LRU cache (`${txHash}:${logIndex}`) to give agent users early warning before block confirmation.
