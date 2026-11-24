# 01 — Build With All Products (2026-10-29)

> Cross-examines today's Aave signals (live `mcp.aave.com` tool expansion to 56 tools with governance APIs, V4 served chains & Sentora curator model, V3.8 transient reentrancy guard carve-out, and Direct-to-AIP SPCXc/CoW Protocol proposals) against all 13 products in the workspace portfolio, grounded in verified repository facts from `_brain/product-state.md`.

---

## 1. Verified Repository Ground Truth

Before evaluating architecture or build proposals, all claims are cross-checked against our actual monorepo state:

| Role | Product | Repo Path | Actual Status / Contents | Relevance to Today's Aave Signals |
|---|---|---|---|---|
| CORE | **n-payment** | `/Users/phamdat/payment/n-payment` | `v0.31.0` on `main`. Ships `src/aave/{client,delegation,flash,gho,vault,yield}.ts` against Aave V3 Pool addresses; `AutonomousDeFiAllocationVault` live. | Can integrate sGHO (4.50% APY) into `AutonomousDeFiAllocationVault`; currently V3-only. |
| CORE | **HyperMove** | `/Users/phamdat/hypermove/hypermove-app` | `v0.1.0` on `main`. Recent commit `f2defc6` added flashloan research MCP. | Candidate to mirror `mcp.aave.com`'s 56 tools; PRD for `guarded_prepare` under Sentora curator pattern. |
| CORE | **OpenX** | `/Users/phamdat/openx/fhe-ai-context` | Monorepo on `main`. FHE AI context & agent marketplace. | APSD-L v2.1 statement auditing on Aave V3; can surface pending governance parameter changes as position risk warnings. |
| LIGHTHOUSE | **openx-rollover** | `/Users/phamdat/openx/openx-rollover` | `v0.1.0` on `main`. Read-only Arbitrum DeFi position discovery and rollover backtesting. | Monitors Aave V3 borrow positions; must ensure flash loan callbacks remain compliant with upcoming V3.8 reentrancy guard. |
| SDK | **payment-skill** | `/Users/phamdat/payment/payment-skill` | `v2.1.0` on `main`. Read-only DeFi position backtester wrapper. | Backtests Aave V3 positions (Arbitrum, Base); enforces 5 bps flashloan premium accounting vs Morpho 0 bps. |
| SDK | **agent-payment** | `/Users/phamdat/payment/agent-payment` | `v3.0.0` on `main`. Contains ERC-8004 identity and policy-gated dispatchers. | Integrates Aave prepare-don't-sign unsigned transaction payloads into policy-checked agent wallets. |
| EXAMPLE | **test-payment** | `/Users/phamdat/payment/test-payment` | `v1.0.0` on `main`. Multi-debt unwind and Anvil fork test suite. | Anvil fork simulation suite for Aave V3 liquidations and V3.8 reentrancy callback tests. |
| COMMUNITY | **OverGuild** | `/Users/phamdat/biz-team/overguild` | Developer community portal (HCMC/APAC). | Technical tutorials on leveraging `mcp.aave.com` to build autonomous position sentinels in TypeScript. |
| VARIANT | **OpenX-S** | `/Users/phamdat/openx/stellar-openx` | Missing locally; Stellar/Soroban agent marketplace. | Cross-chain credit benchmarks comparing Aave V3/V4 capital efficiency against Soroban liquidity pools. |
| LIGHTHOUSE | **Kinetic** | `/Users/phamdat/initia/signal` | Missing locally; prediction cards on high-throughput rollups. | Prediction cards on Aave governance votes (e.g. SPCXc Equities Hub listing, Tempo V4 deployment). |
| LIGHTHOUSE | **openx-deep-research-analyst** | `/Users/phamdat/openx/openx-deep-research-analyst` | Missing locally; autonomous governance analyst. | **Primary integration:** Connect directly to `mcp.aave.com` governance tools to monitor AIPs, votes, and execution payloads. |
| SDK | **brain-skill** | `/Users/phamdat/openx/brain-skill` | Missing locally; specification ingestion engine. | Ingest Aave V4 Hub & Spoke whitepapers, Sentora Hub governance docs, and V3.8 audit specs into `_ingest/`. |
| SDK | **openx-builder-skill** | `/Users/phamdat/openx/openx-builder-skill` | Missing locally; agent contract scaffolding loop. | Generate agent-callable adapters conforming to Aave's "prepare, don't sign" JSON-RPC model. |
| SUBSTRATE | **nim-skill** | `/Users/phamdat/pqd/nim-skill` | Local-first reliability substrate. | Enforce Rules #01-#04 + new Rule #05 (MCP governance tools) and Rule #06 (curator timelock gates). |

---

## 2. Product-by-Product Build Moves & Tactical Roadmap

### 1. openx-deep-research-analyst (Autonomous Governance Watchdog)
- **Native MCP Governance Tool Ingestion:**
  - `mcp.aave.com` now exports `search_governance_proposals`, `get_governance_proposal`, `get_proposal_votes`, and `get_proposal_payloads`.
  - Wire `openx-deep-research-analyst` directly to these tools via JSON-RPC/SSE. Eliminate external web scraping; retrieve structured voting status on `SPCXc to Aave V4 Equities Hub` and `Aave V4 Deployment on Tempo` directly from the protocol.

### 2. openx-rollover (Roll-Over Sentinel)
- **V3.8 Reentrancy Guard Audit for Flash Executors:**
  - With V3.8 advancing to Snapshot, confirm that `openx-rollover`'s flash execution logic (`ArbitrumMultiSplitFlashExecutor`, `ArbitrumFlashLoanExecutor`) interacts strictly via the exempted `flashLoan` / `flashLoanSimple` entry points.
  - Assert that no mid-callback calls to reentrancy-guarded state functions (e.g. `supply`, `withdraw`) occur outside the approved reentrancy perimeter.

### 3. OpenX Portal & Statement Tracking
- **Proactive Governance Risk Banners in APSD-L v2.1:**
  - When users view their Aave V3 positions on Arbitrum or Base, query pending governance proposals (such as the ETH/BTC LTV and Liquidation Threshold revision by LlamaRisk).
  - If a proposal alters liquidation parameters for assets the user holds, display an automated risk warning banner: *"AIP pending: Liquidation threshold for collateral X scheduled to adjust from Y% to Z% upon execution."*

### 4. HyperMove (iOS for AI Agents)
- **Aave MCP Tool Surface Expansion (56 Tools):**
  - Update HyperMove's WebMCP catalog to expose all 56 tools from `mcp.aave.com`.
  - Add native support for sGHO vault actions (`prepare_sgho_action`, `get_sgho_preview`) and stkGHO migrations (`prepare_stkgho_migrate`), allowing agents to route idle stablecoins into 4.50% APY sGHO automatically.
- **`guarded_prepare` Reference Architecture (Sentora Model):**
  - Use the Sentora Liquidity Hub's 48h DAO timelock and 50% revenue-share contract model as the design blueprint for HyperMove's upcoming `guarded_prepare` specification, enabling third-party policy engines to manage risk on top of Aave rails.

### 5. n-payment SDK (v0.31.0)
- **sGHO Integration in AutonomousDeFiAllocationVault:**
  - `n-payment` already ships `src/aave/vault.ts` and `src/aave/yield.ts`. Expand the allocation vault to support sGHO (ERC-4626) alongside Aave V3 aUSDC lending.
  - At 4.50% APY with deep liquidity and zero lockup, sGHO provides an ideal conservative yield park for unrouted payment float.

### 6. agent-payment & payment-skill
- **Prepare-Don't-Sign Custody Validation:**
  - Integrate Aave MCP's `preview_action` into `payment-skill`'s policy-gated dispatcher. Before an agent requests user signing for debt repayment or collateral rebalancing, `preview_action` verifies that post-action health factor remains $> 1.25$.
- **Flashloan Fee Toll Invariant:**
  - Explicitly document and enforce Aave V3's 5 bps flashloan fee in the read-only backtester, routing to Morpho Blue (0 bps) whenever uncollateralized borrowing is simulated.

### 7. test-payment
- **Anvil Simulation of V3.8 Reentrancy Edge Cases:**
  - Construct local Anvil tests simulating Aave V3.8 transient storage reentrancy protection: assert that non-exempt reentrant calls revert with the new guard error, while `flashLoanSimple` callbacks complete atomically.

### 8. OverGuild
- **APAC Developer Workshop:**
  - Host a technical webinar: *"Building Autonomous DeFi Agents with Aave's Official MCP (`mcp.aave.com`)"*. Demonstrate how to query positions, audit governance, and construct unsigned transaction payloads in under 50 lines of TypeScript.

### 9. nim-skill
- **Harness Governance Gate & Timelock Verification:**
  - Formalize Rule #05 (MCP governance introspection) and Rule #06 (curator timelock verification) into `nim-guard` preflight checks for all Aave-interacting agent skills.

---

## 3. What Did NOT Change Today (Anti-Hallucination Baseline)

- **Arbitrum Deployment Scope:** Aave V4 remains **NOT deployed** on Arbitrum. Arbitrum is strictly V3-only (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`).
- **Prepare-Don't-Sign Invariant:** Aave MCP does not and will never accept private keys or broadcast transactions directly. Agent tools must remain strictly read-only and unsigned-payload-generating.
- **Flashloan Toll Difference:** Aave V3 charges 5 bps on flash loans; Morpho Blue charges 0 bps. Never equate the two.
- **Periphery Exploit Distinction:** Recent peripheral incidents (e.g. FlashLoopAdapter) were third-party vulnerabilities; Aave core contracts have zero unpatched critical vulnerabilities.

---

**Next:** [`PROMPT-UPGRADE-2026-10-29.md`](./PROMPT-UPGRADE-2026-10-29.md) · [`README.md`](./README.md)
