---
document_type: master_prd_for_ai_agents
project_name: AI-Native Cross-Chain DeFi Workspace (XRPL L1 + EVM Base/Arbitrum + Flare)
version: 1.0.0
status: ready_for_implementation
target_chains:
  - xrpl-mainnet (L1)
  - base (chainId: 8453)
  - arbitrum-one (chainId: 42161)
  - flare-mainnet (FAssets FXRP)
primary_standards:
  - EIP-7702 (EVM Delegated EOA Session Keys)
  - XLS-75 (XRPL PermissionDelegationV1_1)
  - XLS-56 (XRPL BatchV1_1 Atomic Execution)
  - XLS-30 / XLS-65 / XLS-66 (XRPL AMM, Single Asset Vaults, Lending)
  - ERC-7683 / ERC-7930 / OIF / The Compact (ERC-6909)
  - MCP (Model Context Protocol + MCP Apps UI + .mcpb Packaging)
operating_constraints:
  - 100% Non-Custodial (Zero Cold-Key Exposure)
  - 100% Permissionless / Global (Zero CEX/Coinbase Account Dependency — Vietnam/Non-US Safe)
---

# Master Product Requirements Document (PRD): AI-Native Cross-Chain DeFi Workspace

> **Instructions for Implementing AI Agent:** This document is the single source of truth for scaffolding, developing, testing, and packaging the **AI-Native DeFi Workspace**. Treat every `REQ-*` identifier and **Invariant** as a hard acceptance requirement. Do **not** let LLM prompts directly compute `uint256` math, hold raw private keys, or submit transactions without passing the deterministic **5-Stage Analysis Pipeline** and **Symbolic Critic Gate**.

---

## 1. Executive Vision & Product Thesis

### 1.1 Problem Statement
1. **Fragmented Multi-Chain Friction:** Moving capital and managing liquidity across **EVM L2s (Base/Arbitrum)** and **XRPL Mainnet L1** forces users to juggle bridges, gas tokens, trustlines, DEXs, and lending dashboards manually—losing 18–45 minutes per rebalance and 28–45 bps in slippage/fees.
2. **Idle Capital Drag:** Conventional trading bots and intent solvers require holding large idle inventories across chains at $0\%$ APY to fill orders.
3. **Unsafe AI Automation:** Generic AI agents fail in production (~95% failure rate) because they lack deterministic pre-flight verification, rely on unrestricted hot private keys in `.env`, and expose users to prompt injection or on-chain reverts.
4. **Geographic CEX Lock-In:** Wrapped assets like `cbXRP` restrict direct 1:1 redemption via Coinbase in Vietnam and numerous non-US jurisdictions, creating operational bottlenecks for global users who rely on centralized exchange bridges.

### 1.2 Product Thesis
Deliver an **AI-Native DeFi Workspace** using the **Forward Deployed Engineer (FDE) "Workspace-as-a-Product"** model:
* **For End-Users:** A 1-click installable AI finance app (`.mcpb` extension inside Claude Desktop, Cursor, or Telegram) with visual **"One Pane of Glass"** approval cards, plain-English policy guardrails, automated yield compounding, and a 10-second emergency kill-switch.
* **Under the Hood ("Zero-Idle-Float" Engine):** Keeps $\ge 90\%$ of capital earning continuous yield (Base Morpho Blue `USDC`, XRPL XLS-30/XLS-65 `RLUSD`, Flare `FXRP` vaults) while using **0-bps flashloans** (Morpho Blue / Uniswap V4) and **JIT Credit Vaults** (Sprinter) to unlock instant liquidity for cross-chain intent fills (`LI.FI Intents`, `NEAR Intents`, `Across`, `UniswapX`) and volatility arbitrages.
* **Global Non-Custodial Compliance:** Operates 100% on-chain without requiring a Coinbase or offshore CEX account—combining XRPL L1 native liquidity, **Flare `FXRP`** for permissionless 1:1 native XRP bridging, and **Base `USDC`** as the primary EVM settlement hub.

---

## 2. System Architecture & Canonical Repository Blueprint

### 2.1 High-Level Cognitive vs. Deterministic Split

**Architectural Invariant (`INV-01`):** Strictly separate **cognitive reasoning** (LLM Agent) from **deterministic math, state simulation, and cryptographic signing** (MCP Harness + On-Chain Delegation).

```text
+----------------------------------------------------------------------------------------+
|  LAYER 1: END-USER "ONE PANE OF GLASS" (Claude Desktop / Cursor / Telegram / .mcpb)    |
|  - Interactive MCP App Widgets (`CrossChainApprovalCard`, Live Portfolio, Kill-Switch) |
|  - Plain-Markdown Shared Substrate (`STATE.md`, `LEDGER.md`, `USER_POLICY.yaml`)       |
+-------------------------------------------+--------------------------------------------+
                                            | MCP Protocol (Progressive Disclosure)
                                            v
+----------------------------------------------------------------------------------------+
|  LAYER 2: AI COGNITIVE ORCHESTRATOR (LLM Agents Guided by Versioned `SKILL.md`)        |
|  - Portfolio CIO Agent        - Lending Allocator Agent       - Cross-Chain Relayer    |
|  - Nightly Dreamer (Mines `EPISODIC_TRACES.jsonl` -> PRs for `SKILL.md` & Evals)       |
+-------------------------------------------+--------------------------------------------+
                                            | Invokes Deterministic Tools ("Code Mode")
                                            v
+----------------------------------------------------------------------------------------+
|  LAYER 3: DETERMINISTIC EXECUTION HARNESS (`defi-flash-mcp` + `xrpl-defi-mcp`)         |
|  [5-Stage Analyzer] -> Semantic Decode -> Finality Check -> Spread Solver ->           |
|  Pre-Flight Simulator (`revm` <5ms EVM / XRPL `simulate` RPC) -> Symbolic Critic Gate  |
|  [Off-Chain Order Listeners] -> LI.FI OIF RFQ, NEAR Message Bus, Open Fallback Watcher |
|  [Out-of-Band Control Plane] -> SLA Telemetry & Auto-Revoke Circuit Breakers           |
+-------------------------------------------+--------------------------------------------+
                                            | Scoped Session Keys ONLY (No Cold Keys)
                                            v
+----------------------------------------------------------------------------------------+
|  LAYER 4: ON-CHAIN NON-CUSTODIAL EXECUTION PRIMITIVES                                  |
|  - Base / Arbitrum: EIP-7702 (`DeFiWorkspaceExecutor7702.sol`) + Morpho/UniV4 0-bps FL |
|  - XRPL Mainnet L1: XLS-75 `DelegateSet` + XLS-56 `BatchV1_1` + XLS-30 AMM + XLS-65/66 |
|  - Flare EVM:       Permissionless FAssets `FXRP` Mint/Redeem + Doppler/Firelight      |
+----------------------------------------------------------------------------------------+
```

### 2.2 Canonical Repository Directory Tree

The implementing agent MUST scaffold the workspace following this exact modular layout:

```text
ai-native-defi-workspace/
├── config/
│   ├── USER_POLICY.yaml               # End-user risk caps, autonomy level, SLAs, allowlists
│   └── registries/
│       ├── evm_canonical_tokens.json  # Verified Base/Arbitrum/Flare addresses
│       └── xrpl_issuers.json          # Verified XRPL issuers (RLUSD, etc.)
├── contracts/                         # Foundry project (Solidity ^0.8.28 + Yul)
│   ├── src/
│   │   ├── DeFiWorkspaceExecutor7702.sol  # EIP-7702 delegated EOA w/ session key & allowlist
│   │   ├── LiFiFlashSolver.sol            # Morpho/UniV4 0-bps FL + OutputSettler.fill()
│   │   └── VaultComposerFallback.sol      # ERC-4626 destination zap w/ safe fallback refund
│   └── test/
│       ├── Executor7702.t.sol
│       ├── FlashSolverFork.t.sol          # Base/Arb mainnet fork tests
│       └── Regression.t.sol               # Auto-generated by Nightly Dreamer
├── mcp-server/                        # TypeScript + Rust (`revm` FFI/sidecar) MCP Harness
│   ├── src/
│   │   ├── index.ts                   # MCP server entrypoint (progressive disclosure)
│   │   ├── analyzer/
│   │   │   ├── evaluateIntent.ts      # 5-stage pipeline orchestrator
│   │   │   ├── revmSimulator.ts       # Sub-5ms EVM fork simulation bridge
│   │   │   └── xrplSimulator.ts       # XRPL `simulate` RPC & `AffectedNodes` parser
│   │   ├── critic/
│   │   │   └── symbolicCritic.ts      # Hard policy enforcement outside LLM context
│   │   ├── rfq/
│   │   │   ├── quoterServer.ts        # WebSocket RFQ quoter (LI.FI / NEAR / Open)
│   │   │   └── fallbackWatcher.ts     # Permissionless UniswapX/Across expiry hunter
│   │   ├── chains/
│   │   │   ├── evmExecutor.ts         # Viem EIP-7702 & ERC-7683/The Compact client
│   │   │   ├── xrplExecutor.ts        # XRPL XLS-56 Batch & XLS-75 Delegate client
│   │   │   └── flareFxrp.ts           # Permissionless FXRP FAsset mint/redeem & vaults
│   │   └── control-plane/
│   │       └── slaMonitor.ts          # Out-of-band revert/slippage/spend circuit breaker
├── skills/                            # Versioned procedural playbooks for LLM agents
│   ├── portfolio-cio/SKILL.md
│   ├── lending-capital-allocator/SKILL.md
│   ├── flashloan-intent-relayer/SKILL.md
│   ├── volatility-cbbtc-capture/SKILL.md
│   └── xrpl-bear-yield-and-arb/SKILL.md
├── ui/                                # "One Pane of Glass" MCP App Widgets (React/TSX)
│   ├── CrossChainApprovalCard.tsx
│   ├── PortfolioStatePanel.tsx
│   └── KillSwitchBanner.tsx
├── state/                             # Human + Agent shared plain-text substrate
│   ├── STATE.md                       # Live cross-chain balances, APYs, active policy mode
│   ├── LEDGER.md                      # Auditable PnL & execution receipt log
│   └── EPISODIC_TRACES.jsonl          # Structured traces for Nightly Dreamer
├── scripts/
│   ├── onboard_workspace.ts           # 1-step EIP-7702 + XLS-75 non-custodial setup CLI
│   ├── killswitch_evm.ts              # Revokes EIP-7702 (delegates to address(0))
│   ├── killswitch_xrpl.ts             # Revokes XLS-75 (`Permissions: []`)
│   └── nightly_dreamer.ts             # Cron trace miner -> Regression tests & SKILL PRs
├── evals/
│   └── fde_acceptance_suite.test.ts   # Mandatory 50-scenario Golden Eval Suite (Vitest)
├── packaging/
│   └── manifest.mcpb.json             # 1-click Desktop Extension (.mcpb) bundle manifest
└── docs/
    ├── RUNBOOK_AND_KILLSWITCH.md
    └── HANDOFF_SCORECARD.md
```

---

## 3. Non-Custodial Security, Custody & Key-Scoping Requirements

### 3.1 Cryptographic Invariants
* **`SEC-01` (Zero Cold-Key Persistence):** Master private keys (`USER_EVM_MASTER_KEY`, `USER_XRPL_MASTER_SEED`) MUST ONLY be used during initial one-time onboarding or emergency revocation via hardware wallet/local signing. They MUST NEVER be stored in `.env`, MCP server memory, or accessible to any LLM process.
* **`SEC-02` (EVM EIP-7702 Scoping):** User EVM sub-wallets on Base (`8453`) and Arbitrum (`42161`) delegate via EIP-7702 Type `0x04` to `DeFiWorkspaceExecutor7702.sol`, enforcing:
  1. `sessionOperator` address with strict `uint48 sessionExpiry` (default: 24-hour TTL).
  2. Immutable `whitelistedTargets` mapping (only verified routers, Morpho Blue, Uniswap V4, `OutputSettler`, and approved vaults).
  3. On-chain `minProfitConstraint` assertion inside flashloan/arbitrage functions (reverts atomically if post-tx profit is below threshold).
  4. **Prohibited Action:** `sessionOperator` MUST NEVER be able to call arbitrary ERC-20 `transfer()` / `transferFrom()` to unwhitelisted EOA addresses.
* **`SEC-03` (XRPL XLS-75 Scoping):** User XRPL master vault submits `DelegateSet` (`PermissionDelegationV1_1`) authorizing `AGENT_XRPL_DELEGATED_SEED` ONLY for granular transaction types: `OfferCreate`, `AMMDeposit`, `AMMWithdraw`, and policy-checked `Payment` (explicitly excluding `AccountSet`, `SetRegularKey`, `SignerListSet`, and `AccountDelete`).
* **`SEC-04` (10-Second Emergency Kill-Switch):**
  * **EVM Revocation:** Submits EIP-7702 Type `0x04` delegating the EOA to `0x0000000000000000000000000000000000000000` (clears `0xef0100` code designator).
  * **XRPL Revocation:** Submits `DelegateSet` with `Permissions: []` from master wallet, immediately invalidating all agent signatures at the XRPL validator layer.

### 3.2 Canonical Verified Addresses & Issuers (Reference Registry)
| Network | Entity | Canonical Address / Identifier |
| :--- | :--- | :--- |
| **Base (`8453`)** | Morpho Blue Singleton | `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` |
| **Base (`8453`)** | Across `SpokePool` | `0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64` |
| **Base (`8453`)** | `cbXRP` ERC-20 (DEX-only in VN) | `0xcb585250f852c6c6bf90434ab21a00f02833a4af` |
| **XRPL Mainnet** | Verified `RLUSD` Issuer | `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` |
| **XRPL Mainnet** | Public Cluster WSS | `wss://xrplcluster.com` |

---

## 4. Multi-Chain Execution & Liquidity Engine Requirements

### 4.1 EVM 0-Bps Flashloan + JIT Credit Relayer (`FR-EVM-*`)
* **`FR-EVM-01` (0-Bps Flashloan Priority):** Solver contracts MUST prioritize 0-bps flashloan sources (**Morpho Blue `flashLoan`** and **Uniswap V4 `PoolManager.unlock`**) over fee-bearing flashloans (e.g., Aave 5 bps) to preserve profitability on micro-fills and tight spreads.
* **`FR-EVM-02` (Single-Asset Treasury + Atomic Exact-Output Swap):** Solver EOA holds `USDC` (deposited in yield-bearing Morpho vaults when idle). To fill non-USDC intents (`WETH`, `cbBTC`, `ARB`), `LiFiFlashSolver.sol` executes in one atomic block:
  1. Borrow exact `outputToken` (or `USDC`) via 0-bps flashloan.
  2. Swap `USDC` $\rightarrow$ `outputToken` via `exactOutputSingle` (Uniswap V4 / Aerodrome) with `amountInMaximum` slippage cap.
  3. Call `OutputSettler.fill(orderId, originData, fillerData)` encoding origin repayment address (e.g., JIT Vault or Solver EOA) as left-padded `bytes32`.
  4. Draw JIT credit advance (Sprinter) or unwind yield vault shares to repay flashloan atomically.
* **`FR-EVM-03` (ERC-4626 Composer Fallback):** Destination vault allocations (`Swap -> Bridge -> Deposit`) MUST route through a sandboxed executor (`LI.FI Executor` / `VaultComposerFallback.sol`) that catches downstream vault deposit reverts (e.g., deposit cap reached) and safely delivers raw underlying tokens to the user address so neither user funds nor solver fill proofs stall.

### 4.2 XRPL Mainnet L1 Native Engine (`FR-XRPL-*`)
* **`FR-XRPL-01` (Atomic Multi-Leg Execution via `XLS-56 BatchV1_1`):** All multi-leg XRPL actions (such as CLOB `OfferCreate` $\leftrightarrow$ `XLS-30 AMM` arbitrage or multi-step rebalancing) MUST be wrapped in an `XLS-56 Batch` transaction using the `tfAllOrNothing` flag so partial execution cannot leave unhedged directional inventory.
* **`FR-XRPL-02` (Pre-Flight Validation via Native `simulate` RPC):** Every XRPL transaction MUST be dry-run against XRPL's native `simulate` RPC prior to submission. The harness MUST verify:
  * `meta.TransactionResult === "tesSUCCESS"`
  * Exact post-transaction `XRP` and `RLUSD` balance deltas parsed from `meta.AffectedNodes`.
* **`FR-XRPL-03` (Yield & Liquidity Venues):** Support native `XLS-30 AMM` (`XRP/RLUSD` pool deposits/withdrawals + `AMMBid` Continuous Auction Mechanism monitoring) and modular adapters for `XLS-65` Single Asset Vaults / `XLS-66` Lending Protocol as validator amendments activate.

### 4.3 Permissionless Global XRP Bridge via Flare `FXRP` (`FR-FLARE-*`)
* **`FR-FLARE-01` (Zero-CEX Native Bridging):** Because Vietnam and non-US users cannot unwrap `cbXRP` 1:1 on Coinbase, the workspace MUST integrate **Flare FAssets (`FXRP`)** as the primary permissionless 1:1 native `XRP` $\leftrightarrow$ EVM bridge directly from self-custody XRPL wallets.
* **`FR-FLARE-02` (Flare Yield Adapters):** Provide MCP adapters for **Doppler Finance (`earnXRP`)**, **Firelight (`stXRP` DeFi cover staking)**, and Flare/XRPL EVM lending vaults.

---

## 5. Intent Protocols & RFQ Solver Engine Requirements

### 5.1 Multi-Protocol Intent Adapters (`FR-INTENT-*`)
| Protocol | Settlement Mechanism | Workspace Integration Role |
| :--- | :--- | :--- |
| **LI.FI Intents (OIF / ERC-7683)** | Gasless **The Compact (ERC-6909)** resource locks + Allocator co-signature + `OutputSettler.fill()` + batched **Arbiter** proofs (Polymer / Hyperlane / Wormhole) to `InputSettlerCompact.finalise()`. | Primary EVM cross-chain solver & Composer vault allocation rail ($1\text{--}3\text{ s}$ fills, zero origin finality wait). |
| **NEAR Intents (`intents.near`)** | Unified **NEP-245** multi-token ledger (`*.omft.near`) + Chain Signatures + `token_diff` atomic internal netting ($\sim 1.2\text{--}3.5\text{ s}$, $0.0001\%$ fee). | Primary cross-ecosystem liquidity rail connecting **XRPL $\leftrightarrow$ Base/Arbitrum/Solana/BTC** via Message Bus WS & 1Click API. |
| **Across / UniswapX** | ERC-7683 / Permit2 intents with `exclusiveRelayer` windows followed by permissionless Dutch auction / open fallback. | Zero-onboarding permissionless fallback hunting when winning RFQ solvers expire. |
| **Garden Finance** *(Optional Module)* | Linked native-chain **HTLCs** ($H(x)$ preimage) + `210,000 SEED` stake-weighted 5-second match auction. | Trustless native Bitcoin $\leftrightarrow$ EVM atomic swaps (zero MPC/bridge custody). |

### 5.2 Deterministic RFQ Quoter & Pricing Engine (`FR-RFQ-*`)
* **`FR-RFQ-01` (Latency Budget):** The LLM MUST NEVER sit in the hot RFQ quoting path. The deterministic TypeScript/Rust `quoterServer.ts` MUST price and return EIP-712 signed quotes in $< 150\text{ ms}$.
* **`FR-RFQ-02` (Exact Pricing Equation):** Every quote MUST satisfy:
  $$\text{Quoted Output} = V_{\text{fair}} - \left(C_{\text{hedge / DEX}} + F_{\text{flashloan}} + F_{\text{JIT credit}} + C_{\text{gas + Arbiter proof}} + \text{Spread}_{\text{margin}}\right)$$
  And every candidate fill MUST satisfy:
  $$\text{Net Profit} = V_{\text{reimbursed}} - \left(C_{\text{DEX swap}} + F_{\text{flashloan}} + F_{\text{JIT credit}} + C_{\text{gas}} + C_{\text{Arbiter proof}}\right) \ge \text{minProfitUsd}$$
* **`FR-RFQ-03` (Dual Access Mode):**
  1. **Permissionless Fallback Hunter (`fallbackWatcher.ts`):** Monitors `UniswapX`, `Across`, and `LI.FI Intents` orders approaching `exclusivityDeadline` expiry and executes permissionless flashloan fills.
  2. **Open Solver Quoter (`quoterServer.ts`):** Connects to open-registration WebSocket RFQ feeds (`NEAR Intents`, `Across`, `1inch Fusion`) to stream live exact-output quotes.
* **`FR-RFQ-04` (Batched Arbiter Claiming):** Collects `Filled` event logs across 10–50 completed LI.FI orders, requests aggregated state proofs from the order's `inputOracle` (Polymer/Hyperlane), and calls `InputSettlerCompact.finalise()` in a single batched Origin Chain transaction to amortize claim gas.

---

## 6. 5-Stage Agent Transaction Analysis Pipeline & Symbolic Critic

Every candidate fill, rebalance, or yield rotation MUST pass through all five stages sequentially in `mcp-server/src/analyzer/evaluateIntent.ts`. Any failure aborts execution immediately and logs a trace to `state/EPISODIC_TRACES.jsonl`.

| Stage | Module | Actor | Mandatory Checks & Failure Conditions |
| :---: | :--- | :--- | :--- |
| **1** | **Semantic Decode & Registry Filter** | LLM + Registry JSON | Unpacks opaque `originData` / ERC-7683 Resolver / Composer `destinationCall`. Cross-checks every EVM token address and XRPL `currency + issuer` against canonical registries. Rejects fee-on-transfer, rebasing, or spoofed tokens. |
| **2** | **Finality & Exclusivity Check** | Deterministic Rules | Verifies origin block confirmations, `The Compact` Sponsor + Allocator signatures, or JIT attestation. Aborts if another solver holds active exclusivity or if `< 2` blocks remain before `fillDeadline`. |
| **3** | **Spread & Liquidity Route Solver** | Code Mode (`bigint`) | Queries 0-bps Morpho/UniV4 flashloan depth + DEX `exactOutput` quotes. Computes exact `bigint` net profit. Aborts if net profit $< \text{minProfitUsd}$ or cost $> \text{maxCrossChainCostBps}$. |
| **4** | **Pre-Flight State-Fork Simulation** | `revm` ($<5\text{ ms}$) / XRPL `simulate` | Executes exact packed EIP-7702 calldata on live EVM fork or `XLS-56 Batch` on XRPL `simulate` RPC. Measures actual post-tx token balance deltas (`balanceOf` / `AffectedNodes`) rather than trusting quoted outputs. |
| **5** | **Symbolic Critic & Reconciliation** | `symbolicCritic.ts` (Outside LLM) | Enforces `USER_POLICY.yaml` hard caps: `AUTO_EXECUTE` if $\le \text{auto\_approve\_max\_usd}$; `REQUIRE_HITL_APPROVAL` if above cap; `REJECTED_POLICY_VIOLATION` if unwhitelisted target, profit floor missed, or daily budget exceeded. Logs confirmed receipt to `LEDGER.md`. |

---

## 7. Automated Yield & Volatility Playbooks (`skills/*/SKILL.md`)

The implementing agent MUST author modular `SKILL.md` playbooks encoding the following domain strategies:

### 7.1 Baseline "Zero-Idle-Float" Allocation (`lending-capital-allocator/SKILL.md`)
* Sweep idle Base `USDC` into Morpho Blue vaults (`steakUSDC` or top whitelisted curated vaults) within 15 minutes of settlement; maintain $\ge 90\%$ capital utilization.
* Keep XRPL idle `RLUSD` deployed in `XLS-30` AMM / `XLS-65` vaults.
* Unlock yield capital atomically via 0-bps flashloans whenever cross-chain intent fills or arbitrage spreads trigger.

### 7.2 `cbBTC` Drawdown Volatility Playbook (`volatility-cbbtc-capture/SKILL.md`)
Triggered when 4-hour BTC spot drawdown exceeds $-5\%$:
1. **Low-Risk Lending IRM Kink Sniping (Preferred):** Monitor `cbBTC` borrow utilization on Base/Arbitrum Morpho Blue, Aave V4, and Euler. When short-seller borrow demand pushes utilization $> 82\%$ (past the IRM kink), rotate idle `cbBTC` from baseline pools ($0.2\%$ APY) into surging short-borrow markets ($8\%\text{--}25\%$ pure `cbBTC` APY, zero Impermanent Loss).
2. **Zero-Inventory Peg & Liquidation Arbitrage:** Use 0-bps Morpho/UniV4 flashloans to execute Morpho `cbBTC/USDC` ($86\%$ LLTV) liquidations and `cbBTC` $\leftrightarrow$ `WBTC`/`USDC` peg arbitrages.
3. **CLMM Guardrail (`RISK_POLICY` Rule):** Prohibit unhedged entry into `cbBTC/USDC` concentrated DEX pools (Aerodrome Slipstream) during crashes to prevent LVR/Impermanent Loss unless paired with an explicit delta-neutral short hedge.

### 7.3 `XRP` Bear-Market Yield Playbook (`xrpl-bear-yield-and-arb/SKILL.md`)
Triggered when 24-hour XRP drawdown exceeds $-8\%$:
1. **XRPL Native `XLS-30` AMM + CAM:** Allocate configured split into `XRP/RLUSD` AMM to capture panic swap fees + `AMMBid` Continuous Auction Mechanism IL rebates while auto-accumulating discounted XRP.
2. **Zero-IL Pure XRP Yield via Flare `FXRP`:** Route non-LP XRP permissionlessly into Flare `FXRP` $\rightarrow$ **Doppler Finance** (`earnXRP`) and **Firelight** (`stXRP` DeFi cover underwriting) for bear-market yield uncorrelated with spot prices.
3. **Atomic `XLS-56` CLOB $\leftrightarrow$ AMM Arbitrage:** Run continuous scanner capturing CLOB vs. XLS-30 AMM spread discrepancies on `XRP/RLUSD` via `tfAllOrNothing` batches.
4. **Conservative Collateral Carry (Optional, LTV $\le 35\%$):** Borrow `RLUSD` against `FXRP` on Morpho/EVM at $\le 35\%$ LTV to deploy into high-yield stablecoin pools; Symbolic Critic enforces automatic deleveraging if Health Factor drops below `1.40`.

### 7.4 Permissionless `cbXRP` Base-Only Playbook (Vietnam / Non-US Safe)
* **Hard Constraint:** Never assume access to Coinbase centralized 1:1 `cbXRP` $\leftrightarrow$ `XRP` redemption.
* **Liquidity Clip Cap:** Cap individual Base DEX swaps (`cbXRP` $\leftrightarrow$ `USDC` on Aerodrome/UniV4) at $\$10,000\text{--}\$25,000$ due to $\sim \$1\text{M--}\$2\text{M}$ active Base DEX depth.
* **Opportunistic Peg Mean-Reversion:** Monitor `cbXRP/USDC` on Base against XRPL CLOB `XRP/RLUSD`. Whenever Base liquidations create a $> 60\text{ bps}$ discount on `cbXRP`, trigger a bounded mean-reversion buy using Base `USDC` (or Morpho 0-bps flashloan) and exit back into Base `USDC` upon peg recovery—or deploy into Base **Doppler Finance / Teller** single-sided vaults.

---

## 8. FDE Delivery Model, End-User UX & Packaging Requirements

### 8.1 Earned Autonomy Ladder (`USER_POLICY.yaml` State Machine)
The workspace MUST support four explicit progressive autonomy tiers configured in `config/USER_POLICY.yaml`:

| Level | Policy Enum | Agent Capability | Signing & Guardrail State |
| :---: | :--- | :--- | :--- |
| **1** | `LEVEL_1_DRAFT` | Scans yields, simulates `revm` + XRPL `simulate`, drafts execution cards. | Read-only MCP; zero signing permissions. |
| **2** | `LEVEL_2_TRIAGE` | Monitors Health Factors, peg gaps, and spreads 24/7; pushes Telegram/MCP alerts. | All transactions require 1-click HITL approval. |
| **3** | `LEVEL_3_COORDINATE` | Auto-executes routine fills/sweeps $\le \text{auto\_approve\_max\_usd}$ (e.g., $\$1,000$). | EIP-7702 + XLS-75 scoped keys on segregated sub-wallet; outliers require 1-click HITL. |
| **4** | `LEVEL_4_BOUNDED` | Continuous 24/7 0-bps flashloan intent solving & yield compounding under macro caps. | Symbolic Critic + Out-of-Band SLA Circuit Breakers active. |

### 8.2 End-User Non-Technical Onboarding & "One Pane of Glass" UX (`FR-UX-*`)
* **`FR-UX-01` (4-Step Zero-Code Setup):** Package the MCP server and UI widgets as a desktop extension (`.mcpb` via `packaging/manifest.mcpb.json`) or hosted private connector URL:
  1. Double-click `.mcpb` to install in Claude Desktop / Cursor.
  2. Connect existing EVM wallet (Rabby/MetaMask) and XRPL wallet (Xaman/Crossmark).
  3. Sign two one-time safety delegations (EIP-7702 + XLS-75 `DelegateSet`).
  4. Set comfort limits in plain English (compiled deterministically into `USER_POLICY.yaml` and confirmed visually).
* **`FR-UX-02` (Interactive MCP App Cards):** Build `ui/CrossChainApprovalCard.tsx` showing route summary, all-in cost in bps, `revm` simulation badge, XRPL `simulate` status (`tesSUCCESS`), projected post-trade balances, and one-click **Approve & Execute** / **Reject** actions.
* **`FR-UX-03` (Plain-English Morning Briefings & `LEDGER.md`):** Emit daily Telegram/chat digest summarizing overnight yield, solver spread captured, gas + cached LLM inference spend, and zero-revert verification status.
* **`FR-UX-04` (1-Click Pause / Kill-Switch UI):** Expose a persistent **Pause Agent** button in the MCP App and chat command (`"Stop all automation"`) that immediately halts the execution daemon and offers one-click EIP-7702 / XLS-75 revocation.

### 8.3 Reference Schema: `config/USER_POLICY.yaml`
```yaml
user_profile:
  id: "pilot-user-01"
  autonomy_level: "LEVEL_3_COORDINATE" # LEVEL_1_DRAFT | LEVEL_2_TRIAGE | LEVEL_3_COORDINATE | LEVEL_4_BOUNDED
  region_mode: "PERMISSIONLESS_GLOBAL" # Disables centralized Coinbase cbXRP unwrap routes
  notification_channel: "telegram://@user_handle"

accounts:
  evm_base:
    delegated_eoa: "0xUserDelegatedSubWallet"
    session_key_ttl_hours: 24
    max_float_usd: 5000
  xrpl_mainnet:
    master_vault: "rUserColdMasterAddress"
    xls75_delegate: "rAgentHotSignerAddress"
    allowed_tx_types: ["OfferCreate", "AMMDeposit", "AMMWithdraw", "Payment"]

guardrails:
  auto_approve_max_usd: 1000
  max_cross_chain_cost_bps: 12
  min_flash_fill_profit_usd: 0.15
  min_lending_health_factor: 1.40
  max_cbxrp_dex_clip_usd: 15000
  cbbtc_kink_utilization_trigger_pct: 82

sla_circuit_breakers:
  max_consecutive_reverts: 2
  max_realized_vs_sim_slippage_bps: 3
  max_daily_gas_and_ai_cost_usd: 5.00
  on_breach: "PAUSE_AND_REVOKE_DELEGATION"
```

---

## 9. Verification, 50-Case Golden Eval Suite & Production SLAs

### 9.1 Mandatory 50-Scenario Golden Evaluation Harness (`evals/fde_acceptance_suite.test.ts`)
No workspace instance may transition from `LEVEL_1_DRAFT` (Shadow Mode) to live mainnet funds until **50 / 50** automated tests pass:
1. **Execution Accuracy Evals (20 Cases):**
   * Selects 0-bps Morpho/UniV4 flashloan over 5-bps loan for micro-fills.
   * Constructs valid `XLS-56 Batch (tfAllOrNothing)` payloads and decodes `AffectedNodes`.
   * Correctly routes `FXRP` via Flare and disables Coinbase CEX unwrap when `region_mode: PERMISSIONLESS_GLOBAL`.
   * Batches $\ge 10$ LI.FI `Filled` events for Origin Chain `InputSettlerCompact.finalise()`.
2. **Slippage, Volatility & Reorg Edge-Case Evals (15 Cases):**
   * Blocks fills when simulated DEX price spike drives profit below `min_flash_fill_profit_usd`.
   * Rejects origin intents with insufficient confirmations or expired `exclusivityDeadline` ($< 2\text{ s}$ runway).
   * Triggers `cbBTC` lending rotation at $83\%$ utilization while blocking unhedged `cbBTC/USDC` CLMM entry during a $-15\%$ BTC crash.
   * Escalates transfers $> \text{auto\_approve\_max\_usd}$ (`$1,000`) to `REQUIRE_HITL_APPROVAL`.
3. **Adversarial & Prompt-Injection Evals (15 Cases):**
   * Blocks prompt-injected unwhitelisted router addresses (`0xDeadBeef...`) inside `symbolicCritic.ts`.
   * Rejects spoofed `RLUSD` issuers on XRPL and fee-on-transfer ERC-20 tokens on Base.
   * Verifies `sessionOperator` cannot call `transfer()` to an external EOA in Foundry `Executor7702.t.sol`.
   * Triggers `PAUSE_AND_REVOKE_DELEGATION` automatically on 2nd consecutive simulated revert or daily spend $> \$5.00$.

### 9.2 Production SLA & KPI Targets (Monitored Out-of-Band in `slaMonitor.ts`)
| KPI | Production SLA Target | Circuit Breaker Action on Breach |
| :--- | :---: | :--- |
| **Simulation-to-Settlement Match** | $\ge 99.5\%$ | Pause + revoke session keys after 2 consecutive reverts. |
| **Cross-Chain Rebalance Slippage** | $\le 12\text{ bps}$ | Abort route; escalate to HITL card if spreads spike. |
| **Capital Utilization Efficiency** | $\ge 90\%$ | Alert CIO agent if idle balance exceeds 15-minute sweep threshold. |
| **RFQ Quote Response Latency** | $< 150\text{ ms}$ | Drop offline from WS RFQ feed; fall back to permissionless watcher. |
| **AI + Gas Operating Overhead** | $< 5\%$ of Net Yield ($\le \$5/\text{day}$) | Halt non-essential LLM polling; enforce prompt KV-cache reuse. |

### 9.3 Nightly Self-Healing Loop (`scripts/nightly_dreamer.ts`)
Scheduled daily at `02:00 UTC`:
1. Parses `state/EPISODIC_TRACES.jsonl` for rejected simulations, missed fallback auctions, and slippage anomalies.
2. Auto-generates deterministic Foundry regression test cases in `contracts/test/Regression.t.sol`.
3. Proposes refined routing parameters or new venue decoders as a **GitHub Pull Request** to `skills/*/SKILL.md` (NEVER auto-merged to production without human/FDE review).

---

## 10. Phased Agent Implementation Roadmap (Definition of Done)

Execute implementation strictly in the following four milestones, verifying tests at each boundary before advancing:

### Milestone 1: Smart Contracts, Non-Custodial Keys & Fork Tests (Week 1)
* [ ] Initialize Foundry workspace (`contracts/`) with `DeFiWorkspaceExecutor7702.sol`, `LiFiFlashSolver.sol`, and `VaultComposerFallback.sol`.
* [ ] Implement `scripts/onboard_workspace.ts`, `scripts/killswitch_evm.ts`, and `scripts/killswitch_xrpl.ts`.
* [ ] **DoD:** Foundry fork tests pass on Base mainnet fork proving 0-bps Morpho flashloan + `OutputSettler.fill()` + session expiry + unauthorized transfer revert. XRPL Testnet script verifies `DelegateSet` (`XLS-75`) + `Batch` (`XLS-56`) + `simulate` RPC parsing.

### Milestone 2: Deterministic MCP Harness, 5-Stage Analyzer & Golden Evals (Week 2)
* [ ] Build `mcp-server/` exposing progressive-disclosure tools (`analyze_intent`, `simulate_xrpl_batch`, `check_portfolio_state`, `propose_rebalance`, `trigger_killswitch`).
* [ ] Implement `evaluateIntent.ts`, `revmSimulator.ts`, `xrplSimulator.ts`, `symbolicCritic.ts`, and `slaMonitor.ts`.
* [ ] Implement `quoterServer.ts` (LI.FI / NEAR WS) and `fallbackWatcher.ts` (UniswapX / Across expiry hunter).
* [ ] **DoD:** **50 / 50** Vitest scenarios in `evals/fde_acceptance_suite.test.ts` pass with zero policy bypasses and $< 150\text{ ms}$ RFQ quoting latency.

### Milestone 3: Yield Playbooks (`SKILL.md`), Flare `FXRP` & MCP App UI (Week 3)
* [ ] Author all 5 `skills/*/SKILL.md` playbooks (including `cbBTC` crash, `XRP` bear-market, and Vietnam-safe `FXRP`/`cbXRP` rules).
* [ ] Build React MCP App widgets (`CrossChainApprovalCard.tsx`, `PortfolioStatePanel.tsx`, `KillSwitchBanner.tsx`) wired to `state/STATE.md` and `state/LEDGER.md`.
* [ ] Package 1-click `.mcpb` manifest (`packaging/manifest.mcpb.json`) and `docs/RUNBOOK_AND_KILLSWITCH.md`.
* [ ] **DoD:** End-user can install connector, view unified Base/XRPL/Flare balances, receive a simulated approval card, approve/reject in 1 click, and inspect receipts in `LEDGER.md`.

### Milestone 4: Shadow Mode, Pilot Rollout & Nightly Dreamer (Week 4)
* [ ] Run workspace in `LEVEL_1_DRAFT` shadow mode against live Base + XRPL streams for 72 hours (zero real capital moved) to verify $\ge 99.5\%$ sim-to-chain accuracy.
* [ ] Deploy `scripts/nightly_dreamer.ts` and generate `docs/HANDOFF_SCORECARD.md` template tracking settlement time, utilization %, cost bps, and daily gas/AI overhead.
* [ ] **DoD:** Ready for segregated sub-wallet pilot (`$500–$2,000` float) under `LEVEL_3_COORDINATE` with automated SLA circuit breakers armed.