# 01 — Build With All Products (2026-10-31)

> Cross-examines today's primary Arbitrum signals (Stylus ArbOS 61 activation gate & Trail of Bits audit, Arbitrum Stablecoin Growth Program with USDG on Morpho/Fluid, ArbOS Elara Fast Feed WebSocket, BoLD dispute safety circuits, and Robinhood Chain Orbit volume) against all 13 products in the workspace portfolio, grounded in verified facts from `_brain/product-state.md`.

---

## 1. Verified Repository State (Ground Truth Check)

Before formulating architecture or build proposals, we ground our claims directly against the current repository state:

| Role | Product | Repo Path | Actual Status / Contents | Relevance to Today's Arbitrum Signals |
|---|---|---|---|---|
| CORE | **[`n-payment`](file:///Users/phamdat/payment/n-payment)** | `/Users/phamdat/payment/n-payment` | `v0.31.0` on `main`. TypeScript EVM/multi-chain SDK (XRPL, Stellar, Celo, EVM). | Needs dynamic PGA fee bidding (`eth_maxPriorityFeePerGas`) on Arbitrum One; USDG routing support. |
| CORE | **[`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app)** | `/Users/phamdat/hypermove/hypermove-app` | `v0.1.0` on `main`. WebMCP platform for AI agent execution. | Candidate for Fast Feed WebSocket integration (`mcp_arbitrum_fast_feed`) and ERC-8004 Agent Card registration. |
| CORE | **[`OpenX`](file:///Users/phamdat/openx/fhe-ai-context)** | `/Users/phamdat/openx/fhe-ai-context` | Monorepo on `main`. FHE AI context & agent marketplace. | APSD-L v2.1 statement tracking; USDG lending audit on Morpho/Fluid; Stablecoin Growth Program alignment. |
| LIGHTHOUSE | **[`openx-rollover`](file:///Users/phamdat/openx/openx-rollover)** | `/Users/phamdat/openx/openx-rollover` | `v0.1.0` on `main`. Contains real Rust Stylus contract (`ArbitrumRolloverSessionGuard.rs`) targeting Sepolia testnet. | **CRITICAL:** Sepolia is PAUSED alongside mainnet. Cannot deploy until AIP Stylus Activation Contract passes. Live stream needs Fast Feed. |
| SDK | **[`payment-skill`](file:///Users/phamdat/payment/payment-skill)** | `/Users/phamdat/payment/payment-skill` | `v2.1.0` on `main`. Read-only DeFi position backtester wrapper. | Add Morpho/Fluid Arbitrum pool backtesting including new USDG vaults. |
| SDK | **[`agent-payment`](file:///Users/phamdat/payment/agent-payment)** | `/Users/phamdat/payment/agent-payment` | `v3.0.0` on `main`. Contains real ERC-8004 references in `src/mcp-server.ts`. | Bind canonical Arbitrum One addresses (`0x8004...`) to MCP agent passport verification. |
| EXAMPLE | **[`test-payment`](file:///Users/phamdat/payment/test-payment)** | `/Users/phamdat/payment/test-payment` | `v1.0.0` on `main`. Multi-debt unwind and Anvil fork test suite. | Anvil fork of Arbitrum One at block `519,875,726` for testing PGA priority fee escalations and USDG unwinds. |
| COMMUNITY | **[`OverGuild`](file:///Users/phamdat/biz-team/overguild)** | `/Users/phamdat/biz-team/overguild` | Developer community portal (HCMC/APAC). | Onboarding guides: ERC-8004 Agent Cards on Arbitrum One and building with ArbOS Elara Fast Feed. |
| VARIANT | **OpenX-S** | `/Users/phamdat/openx/stellar-openx` | Missing locally; Stellar/Soroban agent marketplace. | Cross-chain WASM execution benchmark: Soroban vs Stylus once activation unpauses. |
| LIGHTHOUSE | **Kinetic** | `/Users/phamdat/initia/signal` | Missing locally; high-throughput prediction cards. | Fast settlement on Arbitrum Orbit rollups with 125ms sub-blocks. |
| LIGHTHOUSE | **openx-deep-research-analyst** | `/Users/phamdat/openx/openx-deep-research-analyst` | Missing locally; autonomous governance analyst. | Watchdog agent tracking AIP: Stylus Activation Contract on Arbitrum Forum/Snapshot/Tally. |
| SDK | **brain-skill** | `/Users/phamdat/openx/brain-skill` | Missing locally; specification ingestion engine. | Ingest ArbOS Elara, Fast Feed specifications, and Trail of Bits audit reports into `_ingest/`. |
| SDK | **openx-builder-skill** | `/Users/phamdat/openx/openx-builder-skill` | Missing locally; Stylus scaffolding loop. | Align contract templates with Trail of Bits security standards required for Stylus reactivation. |

---

## 2. Product-by-Product Build Opportunities & Technical Action Items

### 1. `openx-rollover` (Roll-Over Sentinel)
- **Stylus Deployment Gate Enforcement (Rule #04)**:
  - `openx-rollover/contracts/stylus-rollover-testnet/` contains `ArbitrumRolloverSessionGuard.rs`. Our verified finding confirms that `setWasmActivationGas` across Arbitrum One, Nova, and Sepolia remains at `2^64 - 1`. **Hard-block all live deployment scripts** until `[Constitutional] AIP: Stylus Activation Contract` is ratified and the Trail of Bits security audit clears.
  - Continue local simulation via `cargo stylus check` and Anvil/Docker testnodes (`offchainlabs/nitro-node:v3.12.2`). Prepare the activation metadata payload required for the proposed Foundation multisig gating contract.
- **Fast Feed Sub-Block Borrow Discovery (Rule #05)**:
  - Upgrade `/api/explore/stream` from public polling to the Arbitrum Fast Feed WebSocket (`wss://arb1-txfeed.arbitrum.io/`). By monitoring individual borrower collateral changes across 125ms PGA ordering rounds, `openx-rollover` can detect undercollateralized positions up to 2 seconds before public RPC blocks finalize.

### 2. `OpenX` (Portal & Statement Tracking)
- **USDG Support in APSD-L v2.1 Statements**:
  - With Morpho Blue ($168M TVL) and Fluid ($153M TVL) launching native USDG lending vaults on Arbitrum One, upgrade the APSD-L v2.1 parsing schema to index USDG position health factors, supply APY, and liquidation thresholds.
- **Arbitrum Stablecoin Growth Program Alignment**:
  - The Arbitrum Foundation's 2M ARB incentive program (200k ARB for $10M USDG TVL) offers direct non-dilutive treasury growth. OpenX can position its 1-click execution routing to prioritize USDG vaults on Morpho and Fluid to capture allocation credit.

### 3. `HyperMove` (WebMCP for AI Agents)
- **Fast Feed WebMCP Tool (`mcp_arbitrum_fast_feed`)**:
  - Implement an MCP tool wrapper that subscribes to `wss://arb1-txfeed.arbitrum.io/` using an on-chain USDG ticket, allowing external agent swarms to stream raw sub-block sequencer feeds.
- **ERC-8004 Discovery Card Publisher**:
  - Expose HyperMove's execution endpoints via an ERC-8004 Agent Card JSON metadata document, enabling any ERC-8004 compliant agent on Arbitrum One or Base to discover HyperMove's tools.

### 4. `n-payment` SDK (`v0.31.0`)
- **Dynamic PGA Priority Fee Adapter (Rule #01)**:
  - Submitting transactions with static or zero priority fees risks sequencer starvation during PGA rounds. Implement a dynamic fee provider in `src/adapters/arbitrum.ts` that queries `eth_maxPriorityFeePerGas` and enforces the 97% DAO treasury revenue discipline.
- **Native USDG Payment Corridors**:
  - Add Paxos USDG on Arbitrum One to `n-payment`'s accepted settlement currencies, leveraging zero slippage and enterprise compliance.

### 5. `agent-payment` & `payment-skill`
- **ERC-8004 Canonical Address Binding**:
  - Bind `agent-payment/src/mcp-server.ts` hooks to verified canonical Arbitrum One contracts:
    - `IdentityRegistry`: `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`
    - `ReputationRegistry`: `0x8004BAa17C55a88189AE136b182e5fdA19dE9b`
- **Stylus Pause Safety Interceptor (Rule #04)**:
  - Add an automated preflight check for `setWasmActivationGas == 2^64 - 1` before attempting Stylus WASM contract invocations.

### 6. `test-payment` (`v1.0.0`)
- **Anvil Fork Simulation at Block `519,875,726`**:
  - Establish an automated integration test against a local Anvil fork of Arbitrum One at block `519,875,726`.
  - Simulate PGA priority fee bidding spikes and verify that debt unwinds enforce 2-block confirmation depth before executing.

### 7. `OverGuild` Community Portal
- **Technical Onboarding Tutorials**:
  - Publish an APAC/Vietnamese developer guide: "Demystifying Arbitrum Stylus: How to Pass Trail of Bits Network Stability Audits & Deploy via ArbOS 61 Activation Contracts".
  - Feature a guide on capturing USDG incentives through the Arbitrum Stablecoin Growth Program.

---

## 3. Prioritized Implementation Roadmap

| Priority | Task Description | Target Product | Technical Dependencies |
|---|---|---|---|
| **P0 (Critical)** | Hard-block testnet Stylus deploy scripts until AIP passes (Rule #04) | `openx-rollover` | `deploy-stylus-testnet.sh` preflight check |
| **P0 (Critical)** | Implement dynamic PGA fee bidding in Arbitrum adapter (Rule #01) | `n-payment` | `eth_maxPriorityFeePerGas` RPC endpoint |
| **P1 (High)** | Integrate ArbOS Elara Fast Feed WebSocket with USDG tickets (Rule #05) | `HyperMove`, `openx-rollover` | `wss://arb1-txfeed.arbitrum.io/` + on-chain `Tickets` contract |
| **P1 (High)** | Ingest Morpho Blue & Fluid USDG vaults into APSD-L v2.1 statements | `OpenX`, `payment-skill` | Morpho GraphQL API + Fluid Lending contracts |
| **P2 (Medium)** | Bind ERC-8004 Identity & Reputation registries on Arbitrum One | `agent-payment` | `0x8004A...` and `0x8004B...` registries |
| **P2 (Medium)** | Run Anvil fork tests against block `519,875,726` with 2-block re-org check | `test-payment` | Anvil RPC + Arbitrum state |
| **P3 (Backlog)** | Publish Stylus ArbOS 61 audit & USDG Growth Program developer guides | `OverGuild` | Developer documentation & markdown assets |
