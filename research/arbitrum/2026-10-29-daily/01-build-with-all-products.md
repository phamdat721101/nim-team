# 01 — Build With All Products (2026-10-29)

> Cross-examines today's primary Arbitrum signals (Stylus pause scope & reopening AIP, Arbitrum Stablecoin Growth Program with USDG on Morpho/Fluid, ArbOS Elara Fast Feed WebSocket, Robinhood Chain tokenized equity volume, and ERC-8004 agent registries) against all 13 products in the workspace portfolio, grounded in verified repo facts from `_brain/product-state.md`.

---

## 1. Verified Repository State (Ground Truth Check)

Before formulating architecture or build proposals, we ground our claims directly against the current repository state:

| Role | Product | Repo Path | Actual Status / Contents | Relevance to Today's Arbitrum Signals |
|---|---|---|---|---|
| CORE | **n-payment** | `/Users/phamdat/payment/n-payment` | `v0.31.0` on `main`. Zero Stylus files; pure TypeScript EVM/multi-chain SDK (XRPL, Stellar, Celo, EVM). | Needs dynamic PGA fee bidding (`eth_maxPriorityFeePerGas`) on Arbitrum One; USDG routing support. |
| CORE | **HyperMove** | `/Users/phamdat/hypermove/hypermove-app` | `v0.1.0` on `main`. Recent commit `f2defc6` added flashloan research MCP. | Direct candidate for Fast Feed WebSocket integration (`mcp_arbitrum_fast_feed`) and ERC-8004 Agent Card registration. |
| CORE | **OpenX** | `/Users/phamdat/openx/fhe-ai-context` | Monorepo on `main`. FHE AI context & agent marketplace. | APSD-L v2.1 statement tracking; USDG lending audit on Morpho/Fluid; Stablecoin Growth Program alignment. |
| LIGHTHOUSE | **openx-rollover** | `/Users/phamdat/openx/openx-rollover` | `v0.1.0` on `main`. Contains real Rust Stylus contract (`ArbitrumRolloverSessionGuard.rs`) targeting Sepolia testnet. | **CRITICAL:** Sepolia is PAUSED alongside mainnet. Cannot deploy until AIP Stylus Activation Contract passes. Live stream needs Fast Feed. |
| SDK | **payment-skill** | `/Users/phamdat/payment/payment-skill` | `v2.1.0` on `main`. Read-only DeFi position backtester wrapper. | Add Morpho/Fluid Arbitrum pool backtesting including new USDG vaults. |
| SDK | **agent-payment** | `/Users/phamdat/payment/agent-payment` | `v3.0.0` on `main`. Contains real ERC-8004 references in `src/mcp-server.ts`. | Bind canonical Arbitrum One addresses (`0x8004...`) to MCP agent passport verification. |
| EXAMPLE | **test-payment** | `/Users/phamdat/payment/test-payment` | `v1.0.0` on `main`. Multi-debt unwind and Anvil fork test suite. | Anvil fork of Arbitrum One post-ArbOS Elara for testing PGA priority fee escalations and USDG unwinds. |
| COMMUNITY | **OverGuild** | `/Users/phamdat/biz-team/overguild` | Developer community portal (HCMC/APAC). | Onboarding guides: ERC-8004 Agent Cards on Arbitrum One and building with ArbOS Elara Fast Feed. |
| VARIANT | **OpenX-S** | `/Users/phamdat/openx/stellar-openx` | Missing locally; Stellar/Soroban agent marketplace. | Cross-chain WASM execution benchmark: Soroban vs Stylus once activation unpauses. |
| LIGHTHOUSE | **Kinetic** | `/Users/phamdat/initia/signal` | Missing locally; high-throughput prediction cards. | Fast settlement on Arbitrum Orbit rollups with 125ms sub-blocks. |
| LIGHTHOUSE | **openx-deep-research-analyst** | `/Users/phamdat/openx/openx-deep-research-analyst` | Missing locally; autonomous governance analyst. | Watchdog agent tracking AIP: Stylus Activation Contract on Arbitrum Forum/Snapshot/Tally. |
| SDK | **brain-skill** | `/Users/phamdat/openx/brain-skill` | Missing locally; specification ingestion engine. | Ingest ArbOS Elara, Fast Feed specifications, and Trail of Bits audit reports into `_ingest/`. |
| SDK | **openx-builder-skill** | `/Users/phamdat/openx/openx-builder-skill` | Missing locally; Stylus scaffolding loop. | Align contract templates with Trail of Bits security standards required for Stylus reactivation. |

---

## 2. Product-by-Product Build Brainstorm & Tactical Roadmap

### 1. openx-rollover (Roll-Over Sentinel)
- **Stylus Deployment Gate Enforcement:**
  - `openx-rollover/contracts/stylus-rollover-testnet/` contains `ArbitrumRolloverSessionGuard.rs`. Our verified finding confirms that `setWasmActivationGas` on Arbitrum Sepolia is raised to `2^64 - 1`. **Do not run `deploy-stylus-testnet.sh`** until the newly introduced governance proposal `[Constitutional] AIP: Stylus Activation Contract` is ratified.
  - Continue local simulation via `cargo stylus check` and Anvil/Docker testnodes (`offchainlabs/nitro-node:v3.12.2`). Prepare the activation metadata payload required for the proposed Foundation multisig gating contract.
- **Fast Feed Sub-Block Borrow Discovery:**
  - Upgrade `/api/explore/stream` from public polling to the Arbitrum Fast Feed WebSocket (`wss://arb1-txfeed.arbitrum.io/`). By monitoring individual borrower collateral changes across 125ms PGA ordering rounds, `openx-rollover` can detect undercollateralized positions up to 2 seconds before public RPC blocks finalize, drastically improving backtest fidelity.

### 2. OpenX Portal & Statement Tracking
- **USDG Support in APSD-L v2.1 Statements:**
  - With Morpho and Fluid launching native USDG lending and collateral vaults on Arbitrum One, upgrade the APSD-L v2.1 parsing schema to index USDG position health factors, supply APY, and liquidation thresholds.
- **Arbitrum Stablecoin Growth Program Grant Application:**
  - The Arbitrum Foundation's 2M ARB incentive program (200k ARB for $10M USDG TVL) offers direct non-dilutive treasury growth. OpenX can position its 1-click execution routing to prioritize USDG vaults on Morpho and Fluid to capture allocation credit.

### 3. HyperMove (iOS for AI Agents)
- **Fast Feed WebMCP Tool (`mcp_arbitrum_fast_feed`):**
  - HyperMove's core thesis is exposing web3 capabilities to AI agents via WebMCP. Implement an MCP tool wrapper that subscribes to `wss://arb1-txfeed.arbitrum.io/` using an on-chain USDG ticket, allowing external agent swarms to stream raw sub-block sequencer feeds.
- **ERC-8004 Discovery Card Publisher:**
  - Expose HyperMove's execution endpoints via an ERC-8004 Agent Card JSON metadata document, enabling any ERC-8004 compliant agent on Arbitrum One or Base to discover HyperMove's tools.

### 4. n-payment SDK (v0.31.0)
- **Dynamic PGA Priority Fee Adapter:**
  - Post-ArbOS Elara, submitting transactions with static or zero priority fees risks sequencer starvation during PGA rounds. Implement a dynamic fee provider in `fetchWithPayment` that queries `eth_maxPriorityFeePerGas` and enforces the 97% DAO treasury revenue discipline.
- **Native USDG Payment Corridors:**
  - Add USDG on Arbitrum One (`0x...` Paxos canonical address) to n-payment's accepted settlement currencies, leveraging zero slippage and enterprise-grade compliance (MAS / MiCA).

### 5. agent-payment & payment-skill
- **ERC-8004 Canonical Address Binding:**
  - `agent-payment/src/mcp-server.ts` already contains ERC-8004 hooks. Bind these hooks to the verified canonical Arbitrum One contracts:
    - `IdentityRegistry`: `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`
    - `ReputationRegistry`: `0x8004BAa17C55a88189AE136b182e5fdA19dE9b`
- **Morpho & Fluid Read-Only Backtesting:**
  - Extend `payment-skill`'s read-only position backtester (`v2.1.0`) to simulate debt unwinds across Morpho Blue USDG markets and Fluid DEX pairs.

### 6. test-payment
- **Anvil Fork Simulation of ArbOS Elara PGA Rounds:**
  - Create integration test scenarios in `test-payment` simulating competitive liquidations under ArbOS Elara: two competing agent transactions bidding increasing priority fees within a 125ms round, verifying 2-block confirmation depth and LRU deduplication.

### 7. OverGuild (APAC Builder Community)
- **Technical Workshop Series:**
  - Host an APAC developer webinar: *"Navigating Arbitrum's Post-Timeboost PGA Architecture & Building Trustless Agents with ERC-8004"*.
  - Publish code walkthroughs for setting up an authenticated Fast Feed WebSocket listener in TypeScript.

### 8. openx-deep-research-analyst
- **Governance Watchdog Deployment:**
  - Deploy an automated monitoring schedule tracking the progress of `[Constitutional] AIP: Stylus Activation Contract` through forum consensus, Snapshot temperature check, and on-chain Tally execution. Emit immediate alerts if Trail of Bits flags security findings or if voting concludes.

### 9. Kinetic
- **Sub-Second Prediction Resolution on Orbit:**
  - Adapt Kinetic's swipeable prediction card engine to settle on Arbitrum Orbit chains with 125ms block times, utilizing custom native gas tokens (similar to ApeChain's $APE model) for micro-stake fee abstraction.

### 10. nim-skill (Agent Reliability Substrate)
- **Preflight Gate Integration:**
  - Integrate Rule #04 (Stylus pause verification across One, Nova, and Sepolia) and Rule #05 (Fast Feed ticket credential verification) into `nim-guard` and `nim-enforcer`, preventing agent tasks from attempting unauthorized mainnet activations or unauthenticated stream connections.

---

## 3. What Did NOT Change Today (Anti-Hallucination Baseline)

- **The 96 KB Stylus Bytecode Limit:** Remains identical. The limitation is capacity, whereas the current constraint is network activation permission.
- **Nitro Deterministic Arithmetic Requirement:** Financial math must strictly reside in deterministic on-chain contracts or fixed-point integer logic; generative LLMs must never perform financial calculation.
- **PGA Revenue Split:** Remains 97% to Arbitrum DAO treasury and 3% to Developer Guild.
- **n-payment Stylus Codebase:** n-payment remains pure EVM/TypeScript; prior claims of Stylus code in n-payment remain refuted.

---

**Next:** [`PROMPT-UPGRADE-2026-10-29.md`](./PROMPT-UPGRADE-2026-10-29.md) · [`README.md`](./README.md)
