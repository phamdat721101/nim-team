# 01 -- Build Moves With All 13 Workspace Products

**Date:** 2026-11-03  
**Topic:** [All DeFi Protocol](../README.md)  
**Session:** `2026-11-03-daily`  
**Purpose:** Concrete, architectural integration blueprints across all 13 workspace products, translating cross-protocol DeFi mechanics (Morpho Blue 0-fee flash loans, Aave v4 MCP governance, Fluid Smart Debt, Pendle fixed carry, and Uniswap v4 transient hooks) into immediate shipping deliverables.

---

## Workspace Monorepo Alignment Matrix

| # | Product | Current Version | Role | Core DeFi Build Move & Immediate Deliverable |
|---|---|---|---|---|
| 1 | **n-payment** | `0.31.0` | CORE | Fix pre-sign spend caps (Rule #83/Rule #05); ship `FluidAdapter` and `PendlePtAdapter` alongside existing `MorphoBlueAdapter` and `AaveV3Pool` in `src/research/adapters/`. |
| 2 | **HyperMove** | `0.1.0` | CORE | Integrate WebMCP tools exposing Aave MCP (`mcp.aave.com`) and Morpho GraphQL API; attach x402 reverse-proxy paywall (15 bps facilitator fee). |
| 3 | **OpenX** | `—` | CORE | Launch "Autonomous DeFi Risk Guardian" agent category; index live health factors across Morpho, Aave, and Fluid with TEE-attested queries (x402 USDC). |
| 4 | **OpenX-S** | `—` | VARIANT | Deploy Stellar Soroban bridge listener for USDG and RLUSD carry yields; connect SEP-31 cross-border corridors to DeFi liquidity pools. |
| 5 | **Kinetic** | `—` | LIGHTHOUSE | Add prediction cards for DeFi protocol milestones: "Will Aave v4 reach $5B TVL before Q1 2027?" and "Will Morpho activate protocol fee switch (>0 bps) before Dec 2026?". |
| 6 | **openx-rollover** | `0.1.0` | LIGHTHOUSE | Multi-venue debt shifting engine: shift distressed borrow positions from Aave v3 (5 bps fee) to Morpho Blue (0 bps) and Fluid Smart Debt via atomic flashloans. |
| 7 | **rollover-skill / flashloan-agent** | Sibling | SDK | Add dynamic lender selection routing: query `MorphoBlue.balanceOf()` -> fallback to `Uniswap v4 PoolManager.unlock()` -> fallback to `Aave v3 Pool.flashLoan()`. |
| 8 | **payment-skill** | `2.1.0` | SDK | Integrate read-only DeFi backtester with Pendle PT fixed yield vs Morpho Blue borrow APR delta-neutral carry simulations. |
| 9 | **agent-payment** | `3.0.0` | SDK | Implement ERC-8004 agent identity registry gating for liquidation sentinels and automated rebalancing bots across Arbitrum One and Base. |
| 10 | **test-payment** | `1.0.0` | EXAMPLE | Add reference test scenario executing `fetchWithPayment(url)` to trigger a read-only flashloan simulation on Robinhood Chain Orbit Nitro RPC. |
| 11 | **openx-deep-research-analyst** | `—` | LIGHTHOUSE | Automate 48h DAO timelock tracking on Aave v4 curator hubs and Morpho Vaults (Steakhouse, Gauntlet) to generate alerts before risk increases activate. |
| 12 | **brain-skill / openx-builder-skill** | `—` | SDK | Ingest cross-chain DeFi protocol telemetry (GraphQL + RPC) and compile 1-click publishing bundles to OpenX portal. |
| 13 | **nim-skill** | Harness | SYSTEM | Codify `SPEC-2026-00053` with strict enforcer verification, memory cache prefix assembly, and zero-balance-sheet invariant gates. |

---

## Detailed Architectural Blueprints

### 1. n-payment (CORE — v0.31.0)
- **Problem Statement:** `src/research/adapters/morpho.ts` and `src/aave/{client,delegation,flash,gho,vault,yield}.ts` exist, but lack Fluid Smart Debt integration and fail Rule #83: signers construct EIP-712 bearer credentials before checking session spend caps.
- **Architectural Fix:**
  - Audit `src/client.ts` and `src/adapters/x402.ts`: enforce that `validateSessionSpendLimit(amount, asset, policy)` is evaluated synchronously before any wallet signing prompt.
  - Implement `FluidAdapter` in `src/research/adapters/fluid.ts`:
    ```typescript
    export class FluidAdapter {
      constructor(private readonly provider: JsonRpcProvider, private readonly vaultResolver: string) {}
      async getPosition(user: string, vaultId: number): Promise<FluidPosition> {
        // Query read-only Fluid Vault Resolver contract
      }
    }
    ```
  - Expose `getOptimalFlashloanLender(token: string, amount: bigint, chainId: number)` returning Morpho Blue (0 bps), Uniswap v4 (0 bps), or Aave v3 (5 bps) based on real-time reserve balances.

### 2. HyperMove (CORE — v0.1.0)
- **Problem Statement:** HyperMove makes Web3 dApps agent-callable via WebMCP, but agents currently lack direct discovery of mature DeFi protocols.
- **Architectural Fix:**
  - Bridge the official Aave MCP server (`mcp.aave.com`, 56 tools) into HyperMove's WebMCP gateway.
  - Wrap Morpho's GraphQL API (`api.morpho.org/graphql`) into a native WebMCP toolset: `morpho_get_markets`, `morpho_get_vault_allocations`, `morpho_simulate_rebalance`.
  - Gate execution behind HyperMove's x402 reverse-proxy: each read query costs $0.005 USDC, and rebalancing transaction preparation costs 15 bps of rebalanced capital.

### 3. OpenX (CORE — Marketplace)
- **Problem Statement:** Marketplace lacks standardized agent cards for institutional lending risk and portfolio monitoring.
- **Architectural Fix:**
  - Create the **"DeFi Lending Sentinel"** seller agent profile running inside an Intel SGX / AMD SEV TEE enclave.
  - The Sentinel streams Arbitrum sequencer Fast Feed and Base Flashblocks, continually auditing user loan health factors across Morpho, Aave, and Fluid.
  - Users pay 1.00 USDC per day via x402 subscription; if Health Factor drops below 1.10, the Sentinel triggers an automated emergency flash-rollover via `openx-rollover`.

### 4. OpenX-S (VARIANT — Stellar-Native Marketplace)
- **Problem Statement:** Stellar ecosystem holds strong cross-border fiat rails (MoneyGram SEP-31/SEP-38), but lacks high-yield DeFi money market connectivity.
- **Architectural Fix:**
  - Deploy a Soroban cross-chain state listener indexing Paxos USDG on Arbitrum and Ripple RLUSD on XRPL.
  - Allow Stellar agent wallets to swap fiat into USDG / RLUSD and allocate to institutional 0-fee carry pools, collecting 5.2%–8.5% net yield with local fiat off-ramps.

### 5. Kinetic (LIGHTHOUSE — Prediction-Card dApp)
- **Problem Statement:** Protocol upgrades and fee switch activations create high-volatility financial events that retail traders cannot hedge.
- **Architectural Fix:**
  - Launch high-conviction binary prediction cards:
    - *Card A:* "Will Morpho DAO vote to activate the protocol fee switch (>0 bps) on Ethereum Mainnet before December 31, 2026?" (Settlement source: `MorphoBlue.fee` read on Ethereum).
    - *Card B:* "Will Aave v4 Unified Liquidity Layer deploy on Arbitrum One before Q2 2027?" (Settlement source: Aave governance changelog).

### 6. openx-rollover (LIGHTHOUSE — v0.1.0)
- **Problem Statement:** Currently simulates Arbitrum Aave v3 rollovers, but lacks cross-protocol debt shifting to 0-fee venues.
- **Architectural Fix:**
  - Add **Tri-Protocol Debt Shift Engine**:
    1. Borrow USDC from Morpho Blue at 0 bps flashloan fee.
    2. Repay user's Aave v3 borrow position (burning debt shares).
    3. Withdraw user's collateral (e.g., cbBTC / wstETH) from Aave v3.
    4. Deposit collateral into Fluid Smart Debt or Morpho Blue vault.
    5. Borrow USDC against the new collateral to repay the 0 bps flashloan.
  - User retains their collateral, lowers their borrow rate by 150–280 bps, and pays a 15 bps software preservation fee to `openx-rollover` with zero capital outlay.

### 7. rollover-skill / flashloan-agent (SDK — Sibling)
- **Problem Statement:** Flashloan runners fail when a single lender lacks sufficient liquidity for a multi-million-dollar trade.
- **Architectural Fix:**
  - Implement **Multi-Split Flash Routing**:
    - Query `MorphoBlue.balanceOf(token)` across the 14-chain registry.
    - If required amount $M \le \text{MorphoBalance}$, route 100% through Morpho (0 bps fee).
    - If $M > \text{MorphoBalance}$, borrow available liquidity from Morpho at 0 bps, and source the remainder through Uniswap v4 `unlock()` (0 bps) and Aave v3 (5 bps fee), minimizing the blended cost of capital.

### 8. payment-skill (SDK — v2.1.0)
- **Problem Statement:** Position backtester only evaluates simple historical borrow rates without modeling basis carry trades.
- **Architectural Fix:**
  - Add `simulateDeltaNeutralCarry(asset: string, horizonDays: number)`:
    - Ingest historical Pendle PT fixed yield curves (e.g. PT-USDG maturing in 90 days).
    - Compare against historical Morpho Blue variable borrow rates.
    - Output net carry return, maximum drawdown under funding rate inversions, and breakeven borrow APR thresholds.

### 9. agent-payment (SDK — v3.0.0)
- **Problem Statement:** Unidentified autonomous agents executing flashloans risk being throttled by RPCs or flagged by compliance monitors.
- **Architectural Fix:**
  - Bind agent execution to ERC-8004 On-Chain Agent Registries.
  - Agents present verifiable cryptographic identity and TEE execution attestation, unlocking institutional liquidity pools (e.g. Clearpool Prime / Cicada vaults) with pre-negotiated borrow limits.

### 10. test-payment (EXAMPLE — v1.0.0)
- **Problem Statement:** Lacks an end-to-end integration test demonstrating zero-capital flash execution.
- **Architectural Fix:**
  - Add `npm run test:flashloan-simulation`:
    - Queries Robinhood Chain Morpho singleton (`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`).
    - Simulates borrowing $1,000,000 USDG at 0 bps fee.
    - Verifies repayment solvency within the same block frame.

### 11. openx-deep-research-analyst (LIGHTHOUSE)
- **Problem Statement:** External curators can alter risk parameters (LLTV, oracle feeds) on Meta-Vaults, exposing passive depositors to sudden liquidation vulnerability.
- **Architectural Fix:**
  - Deploy continuous monitoring daemon tracking the 48-hour timelock contracts of Steakhouse Financial, Gauntlet, Sentora, and Spark.
  - Publish automated warning reports to OpenX portal 36 hours before any risk-increasing parameter change takes effect.

### 12. brain-skill / openx-builder-skill (SDK)
- **Problem Statement:** Manual ingestion of multi-chain DeFi data delays research synthesis.
- **Architectural Fix:**
  - Package `~/.brain-skill/bin/brain-skill ingest-defi` command:
    - Fetches Aave MCP tools, Morpho GraphQL endpoint, and DefiLlama protocol APIs.
    - Generates markdown evidence ledgers and compiles 1-click publishing artifacts to the OpenX marketplace.

### 13. nim-skill (Harness — SYSTEM)
- **Problem Statement:** Daily research scripts must enforce strict zero-balance-sheet invariants and AST-verified code contracts.
- **Architectural Fix:**
  - Compile `SPEC-2026-00053` verifying AST dependencies from `ArbitrumFlashLoanExecutorArtifact.ts::FLASH_EXECUTOR_ABI` and `ArbitrumMultiSplitFlashExecutorArtifact.ts::MULTI_SPLIT_EXECUTOR_ABI`.
  - Enforce workspace guards, memory cache prefix stability, and log compaction on all daily runs.
