# 01 — Cross-Product Build Matrix: Veda & Embedded Yield Infrastructure

**Date:** 2026-09-25 (Friday)  
**Topic:** [Veda (Embedded Yield Earning)](../README.md)  
**Session:** `2026-09-25-daily`  

---

## 1. Executive Product Thesis

Veda’s **BoringVault** infrastructure and **Embedded Yield (Yield-as-a-Service)** model transform how capital is managed in decentralized finance. Rather than requiring users or autonomous AI agents to actively monitor dozens of fragmented liquidity pools, rebalance collateral, and optimize gas across chains, Veda abstracts strategy execution behind a minimalist, non-custodial smart contract core (~100 LOC) governed by on-chain Merkle trees.

For our **12 products**, Veda provides the missing institutional yield-generation engine:
1. **Capital Productivity for AI Agents (`n-payment`, `HyperMove`)**: Autonomous agents holding idle operational floats between payment tasks can programmatically sweep capital into Veda BoringVaults via the `Teller` contract to earn 4%–12% APY, rather than letting capital sit idle.
2. **Cryptographic Statement & Rate Auditing (`OpenX`)**: Veda's `Accountant` contract publishes rate bounds, and its `Manager` contract executes transactions strictly against immutable Merkle trees, giving `OpenX` deterministic, mathematically verifiable audit trails for APSD-L v2.1 position reports.
3. **Consumer & Developer Distribution (`payment-skill`, `OverGuild`)**: Integrating Veda’s B2B2C embedded yield API allows regional builders and AI developers to offer "DeFi Earn" features inside their applications with single-function calls.

---

## 2. 12-Product Integration Matrix

| Product | Role | Direct Match-Point to Veda & Embedded Yield | Priority | Implementation Path |
|---|---|---|:---:|---|
| **✅ n-payment** | CORE | Automated Agent Treasury Cash Sweeps into BoringVaults; dual-mode deposit/redemption codecs (`Teller.deposit` and `Teller.bulkWithdraw`). | **P0** | Add `src/yield/veda.ts` implementing `VedaYieldRouter` with automatic share-lock cooldown tracking and rate verification via `Accountant`. |
| **✅ HyperMove** | CORE | WebMCP Embedded Yield Tool Suite: expose `veda.vault.quote`, `veda.vault.deposit`, `veda.accountant.rate`, and `veda.queue.status` in the agent tool registry. | **P0** | Deploy 4 tool definitions in `hypermove-app/src/mcp/tools/veda.ts`, allowing browser-based and autonomous agents to manage vault deposits. |
| **✅ OpenX** | CORE | Ingest Veda BoringVault contracts into APSD-L v2.1 statement engine; audit Accountant rate updates against Merkle tree execution leaves. | **P0** | Implement `VedaBoringVaultStatementAuditor` parsing `ExchangeRateUpdate` and `ManagerRebalance` events to verify zero uncollateralized slippage. |
| **❌ OpenX-S** | VARIANT | Stellar Soroban / Anchor integration for embedded yield; bridge Stellar USDC into Veda Ethereum/Arbitrum BoringVaults via Axelar/Allbridge. | P2 | Design cross-chain bridge gateway routing Soroban treasury floats into Veda-managed Ether.fi Liquid USD vaults. |
| **❌ Kinetic** | LIGHTHOUSE | Prediction markets on Veda partner TVL growth (Ether.fi Liquid, Lombard LBTC) and APY spread performance vs. benchmark Aave rates. | P1 | Scaffold automated market maker contracts for Veda vault APY outcome forecasting and TVL milestone settlement. |
| **✅ brain-skill** | SDK | LLM prompt context compaction: compress Veda BoringVault Merkle trees and Accountant rate invariants into 80-token Decision Context Cards. | P1 | Add Veda vault schema compactors in `brain-skill/src/defi/veda.ts`, eliminating raw contract calldata overhead for calling agents. |
| **❌ openx-builder-skill**| SDK | Automated scaffold tool generating frontend React/Vue components for Veda BoringVault deposits, APY display, and share-lock timers. | P1 | Create `@openx/veda-react` containing `<BoringVaultCard />`, `<YieldOptimizer />`, and `<ShareLockCountdown />`. |
| **✅ payment-skill** | SDK | Host-portable tool wrapper for Veda Teller operations; auto-detects `shareLockPeriod` before scheduling downstream agent withdrawals. | **P0** | Wire `veda_deposit` and `veda_redeem` tools into Claude, Cursor, Windsurf, Kiro, and Continue host skill directories. |
| **✅ agent-payment** | SDK | Autonomous budget allocator: policy-gated rule engine routing agent revenues above a threshold float into Veda vaults. | P1 | Add `AutoSweepPolicy` module allowing agents to maintain a $50 liquid reserve while routing surplus earnings into Veda. |
| **✅ test-payment** | EXAMPLE | End-to-end tutorial and interactive test harness depositing mock USDC into a local Veda BoringVault instance on Anvil. | P1 | Create `examples/veda-embedded-yield-sweep.ts` demonstrating deposit, rate calculation, share-lock wait, and redemption. |
| **❌ openx-deep-research-analyst** | LIGHTHOUSE | Autonomous research agent tracking Veda BoringVault rebalances, strategy performance, and DeFi protocol risk exposure across L2s. | P1 | Build scheduled scraping agent monitoring Veda smart contract logs and publishing daily risk assessment reports to OpenX. |
| **✅ OverGuild Page** | COMMUNITY | Developer education and technical teardowns on Veda BoringVault architecture and embedded yield for APAC builders. | P1 | Publish bilingual (EN/VI) guide: *"Mastering BoringVaults: How Veda Delivers Non-Custodial Embedded Yield to $32B in Deposits"*. |

---

## 3. Cross-Product Execution Blueprint 1: Autonomous Agent Treasury Yield Sweep

```mermaid
sequenceDiagram
    autonumber
    participant Agent as Autonomous AI Agent
    participant SDK as n-payment SDK (v0.31.0)
    participant Teller as Veda Teller Contract
    participant Accountant as Veda Accountant Contract
    participant Vault as BoringVault Core (~100 LOC)
    participant Strategy as Curated DeFi Protocols (Aave/Morpho/Curve)

    Note over Agent,SDK: Agent detects idle operating float ($5,000 USDC)
    Agent->>SDK: sweepIdleTreasury({ minReserve: "$500", target: "EtherFi_Liquid_USD" })
    SDK->>Accountant: getRateSafe(USDC)
    Accountant-->>SDK: return rate (validated within safety bounds)
    SDK->>Teller: deposit(USDC, 4500, minSharesOut)
    Teller->>Vault: transferFrom(Agent, Vault, 4500 USDC)
    Teller->>Vault: mintShares(Agent, sharesIssued)
    Teller-->>SDK: emit Deposit(sharesIssued, shareLockUntil = block.timestamp + 3600)
    SDK-->>Agent: { status: "swept", shares: sharesIssued, lockPeriod: 3600s, currentAPY: "8.45%" }
    
    Note over Vault,Strategy: Off-chain solver executes rebalance via Manager Merkle Tree
    Vault->>Strategy: executeApprovedStrategy(merkleProof, calldata)
```

### Technical Specifications
1. **Surplus Float Detection**: When an autonomous agent’s liquid balance exceeds its configurable operating buffer (e.g. $500), `n-payment` initiates a non-custodial treasury sweep.
2. **Accountant Pre-Flight Check**: The agent queries `Accountant.getRateSafe()`. The transaction aborts if the exchange rate is stale, outside lower/upper deviation bounds, or undergoing cooldown.
3. **Deterministic Share-Lock Handling**: The `Teller` contract locks shares for a set duration (e.g. 1 hour) to defeat MEV sandwich attacks. `n-payment` records the exact `shareLockUntil` timestamp in the agent's memory store, preventing premature withdrawal attempts.

---

## 4. Cross-Product Execution Blueprint 2: Cryptographic Embedded Yield Statement Engine

```mermaid
flowchart TD
    subgraph OnChain ["On-Chain Veda Infrastructure"]
        BV["BoringVault Core<br>(ERC-20 Shares)"]
        ACC["Accountant Contract<br>(Rate Oracle & Bounds)"]
        MGR["Manager Contract<br>(Merkle Tree Root)"]
        DEC["DecoderAndSanitizer<br>(Calldata Verifier)"]
    end

    subgraph OpenXEngine ["OpenX Portal Audit Engine"]
        INGEST["Event Ingestion Layer<br>(ExchangeRateUpdate / Rebalance)"]
        MERKLE["Merkle Inclusion Validator<br>(Cryptographic Leaf Verification)"]
        BOUNDS["Rate Bound Checker<br>(Delta Invariant Validation)"]
        APSD["APSD-L v2.1 Generator<br>(Deterministic Yield Statement)"]
    end

    subgraph ConsumerPortal ["Institutional LP & Agent Dashboard"]
        DASH["OpenX Dashboard<br>(Verified Yield & Zero Slippage Audit)"]
    end

    BV --> INGEST
    ACC --> BOUNDS
    MGR --> MERKLE
    DEC --> MERKLE
    
    INGEST --> APSD
    MERKLE --> APSD
    BOUNDS --> APSD
    
    APSD --> DASH
```

### Technical Specifications
1. **Merkle Execution Audit**: `OpenX` monitors every rebalance transaction emitted by the Veda `Manager`. It cryptographically validates that the transaction calldata was a valid leaf on the on-chain Merkle tree and verified by the `DecoderAndSanitizer`.
2. **Rate Invariant Verification**: `OpenX` computes:
   $$\Delta \text{Rate} = \frac{\text{Rate}_{t} - \text{Rate}_{t-1}}{\text{Rate}_{t-1}}$$
   If $\Delta \text{Rate}$ exceeds the Accountant’s configured maximum tolerance or decreases without an authorized protocol haircut, `OpenX` flags an immediate risk sentinel alert.
3. **APSD-L v2.1 Output**: The verified telemetry compiles into an authenticated JSON-LD statement anchored with SHA-256 hashes, providing institutional capital allocators and enterprise partners (e.g., Kraken, MetaMask LPs) with mathematically provable yield accounting.
