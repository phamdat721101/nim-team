# 02 — Cross-Product Integration Matrix: OpenX + HyperMove + n-payment

> **Module:** Ecosystem Architecture Mapping · **Target Products:** OpenX, HyperMove, n-payment SDK, XRPL/EVM Rails

---

## 1. Ecosystem Synergy Overview

The decoupled data pipeline context engine is not a standalone bot; it is a **compositional apex** that binds every primary product in the workspace portfolio into a unified decentralized financial OS:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   OPENX PORTAL & GATEWAY                               │
│  • Agent Governance & Policy Dashboard (:7411) • Operator Risk Tiers (A/B/C)           │
│  • 0G Storage REM Memory Archive               • Real-Time P&L & Telemetry Streaming   │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Telemetry / Constraints / Key Orchestration
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   HYPERMOVE WEBMCP GATEWAY                             │
│  • High-Throughput Streamable HTTP / SSE       • Context Card Synthesizer (~110 tok)   │
│  • Typed Tools: `inspect`, `simulate`, `exec`  • Dream Cycle Cognitive Consolidation   │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Typed Intent & Verified Payloads
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                       n-payment SDK                                    │
│  • Universal AssetClient (XRP/IOU/MPT/ERC-20)  • x402 A2A Micropayment Rail ($0.01)   │
│  • Safe MultiSend / ERC-4337 Batch Executor    • XLS-65/ERC-4626 Vault Protocol Bridge │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Signed Transactions
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              ON-CHAIN SETTLEMENT RAILS                                 │
│  • XRPL: RLUSD, XLS-30 AMM, XLS-65 Vaults, XLS-66 Lending, XLS-47 Price Oracles       │
│  • EVM (Base / Arbitrum): Morpho Blue, Steakhouse Vaults, Ethena sUSDe Basis           │
│  • Flare: FTSO Data Feeds, FAssets (FXRP), TEE Enclaves                                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Product-by-Product Integration Details

### 2.1 n-payment SDK: Execution & Settlement Substrate

The `n-payment` SDK provides the cryptographic execution primitives, eliminating the need for the agent to construct raw blockchain transactions:

| n-payment Module | Function in Data Pipeline Architecture | Code Reference / API |
|---|---|---|
| **`AssetClient`** | Universal token abstraction across XRP, IOUs, MPTs, and EVM ERC-20s. Evaluates balances, preflight checks, and authorization in 1 line. | `const asset = kit.resolve('RLUSD'); await asset.transfer(...)` |
| **`x402 Payment Client`** | Powers the Agent-to-Agent (A2A) Context Card monetization rail. Collects $0.005–$0.02 per Decision Context Card via HTTP 402 payment channels. | `const x402 = new X402Client(kit, wallet); await x402.settle(challenge)` |
| **`SafeMultiSendAdapter`** | Batches approval, withdraw, swap, and deposit into a single atomic transaction on EVM chains, preventing sandwich attacks. | `await safeAdapter.dispatchBatch([...txPayloads])` |
| **`XrplVaultAdapter`** | Interfaces with XRPL XLS-65 Single Asset Vaults and XLS-66 Lending brokers for capital deployment. | `await defi.vault.deposit(vaultId, amount)` |

### 2.2 HyperMove WebMCP: Context Synthesizer & Tool Server

HyperMove serves as the interface between the high-speed data stream and the cognitive agent:

1. **Context Card Synthesizer**: Ingests the output of the Rust/Go deterministic state engine (Redis TSDB) and dynamically renders the compact 110-token `ContextCard` on demand.
2. **Streamable HTTP / SSE Transport**: Streams real-time market event triggers directly to the agent's MCP client with zero polling overhead.
3. **Dream Cycle Cognitive Feedback**: Failed transactions, execution slippage, or protocol anomalies are automatically captured as episode logs (`submit_episode_log`), clustered, and consolidated during nightly Dream Cycles into durable risk rules stored in `lessons.jsonl`.

### 2.3 OpenX Agent Portal: Operator Control Tower & Memory Archival

The OpenX Portal provides the human-in-the-loop and institutional governance layer:

1. **Policy & Risk Tier Management**: Operators configure hard constraints per agent (e.g., Tier A: max $50,000 allocation, approved venues only: Morpho Steakhouse, Ethena, XRPL XLS-65).
2. **Dynamic Fleet Telemetry**: Real-time visualization of agent capital allocation, net APY yield curves, and transaction execution latencies.
3. **0G Storage Merkle Archival**: Cryptographically commits hourly trade vectors and decision cards to the 0G decentralized storage network, ensuring full auditability for LP depositors.
4. **AES-256-GCM Credential Vault**: Stores isolated session keys and wallet secrets in `DeviceAuthVault`, ensuring private keys are never exposed in browser or prompt contexts.

---

## 3. Detailed Component Interaction Flow

```mermaid
sequenceDiagram
    autonumber
    participant OnChain as DEX/Lending Protocols
    participant StateEngine as Rust State Engine
    participant HyperMove as HyperMove WebMCP
    participant Agent as OpenX Agent (LLM)
    participant Harness as n-payment Policy Harness
    participant Settlement as On-Chain Settlement (Safe/XRPL)

    OnChain->>StateEngine: Stream Raw Swaps/Rate Ticks (<15ms)
    StateEngine->>StateEngine: Compute Net Spread & TWAR Drift (<5ms)
    StateEngine->>HyperMove: Update Redis State Vector
    HyperMove->>Agent: Emit 110-Token ContextCard via SSE Trigger
    Agent->>HyperMove: Call `simulate_intent` (TargetVenue, Amount)
    HyperMove->>Harness: Run Fork Simulation & Slippage Check
    Harness-->>HyperMove: Simulation OK (Realized Slippage: 2 bps)
    HyperMove-->>Agent: Simulation Result (Expected Net Gain: +$1,580/yr)
    Agent->>HyperMove: Call `execute_rebalance_intent`
    HyperMove->>Harness: Verify Hard Policy (Caps, Whitelist)
    Harness->>Settlement: Dispatch Atomic Batch (Session Key)
    Settlement-->>Harness: Tx Confirmed (0x7a8b... / tesSUCCESS)
    Harness-->>HyperMove: Execution Success
    HyperMove-->>Agent: Return Settled State
    HyperMove->>OpenX Portal: Stream Telemetry & 0G Storage Archive
```
