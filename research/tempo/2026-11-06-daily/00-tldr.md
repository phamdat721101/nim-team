# 00 -- TL;DR: Tempo Network Inaugural Daily Research & Machine Payments Protocol (MPP)

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Tempo Network](../README.md)  
> **Date:** 2026-11-06  
> **Standard:** Multi-Protocol Empirical Verification, Technical Architecture & Cross-Product Mapping

---

## 1. Headline Protocol Metrics & Network Configuration

| Metric / Parameter | Value / Verified State | Verification Source / Architecture Note |
|---|---|---|
| **Ecosystem Role** | Payments-First Layer 1 Blockchain | Co-incubated by **Stripe** and **Paradigm** |
| **Mainnet Status** | Live Mainnet (Launched March 2026) | Operational production blockchain |
| **Mainnet Chain ID** | `4217` (`0x1079`) | `https://rpc.tempo.xyz` / `wss://rpc.tempo.xyz` |
| **Testnet Chain ID** | `42431` (`0xa5bf`) (Moderato) | `https://rpc.moderato.tempo.xyz` |
| **Execution Engine** | **Reth SDK** (Rust-based EVM) | Modular, ultra-high-throughput EVM execution client |
| **Consensus Engine** | **Simplex BFT** (Commonware) | Pipelined BFT consensus; **~0.6s deterministic finality** |
| **Native Gas Model** | **Zero Volatile Token; Stablecoin-Native** | Gas paid in TIP-20 stablecoins (USDC, USDT, EURC) via **Fee AMM** |
| **Core Standard** | **TIP-20 Enshrined Tokens** | System precompile with built-in **32-byte transfer memos** |
| **Open Protocol** | **Machine Payments Protocol (MPP)** | Open HTTP 402 standard (`mpp.dev`) co-authored by Stripe & Tempo |
| **Morpho Blue Singleton** | `0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97` | Deployed Morpho Blue lending & flashloan singleton |
| **Key Partners / Backers** | Stripe, Paradigm, Bridge, Visa, Mastercard | OpenAI, Anthropic, Shopify, Deutsche Bank, Standard Chartered |

---

## 2. 6 Core Strategic Architecture Takeaways

### 1. Stablecoin-Native Gas via Protocol Fee AMM
Tempo permanently eliminates the single largest point of friction in blockchain payments: the requirement to acquire, hold, and price-risk a volatile native token (like ETH or SOL) simply to pay network fees. On Tempo, users and autonomous agents pay fees directly in any approved **TIP-20** stablecoin. Under the hood, protocol precompiles route the fee through a system-level **Fee AMM (`0xfeec...`)**, automatically converting it into the validator's preferred reward asset via two-hop routing (TIP-1033) without exposing users to price slippage.

### 2. Machine Payments Protocol (MPP): Standardizing HTTP 402
Co-authored by Stripe and Tempo, MPP (`mpp.dev`) revives and formalizes the dormant HTTP `402 Payment Required` status code into a universally interoperable internet standard. Built around an extensible **Challenge–Credential–Receipt** flow, MPP allows AI agents and automated microservices to negotiate pricing, choose payment methods, and settle fees natively within standard HTTP headers (`WWW-Authenticate: Payment` and `Authorization: Payment`), bridging decentralized crypto rails with traditional Stripe merchant processing.

### 3. MPP Sessions: "OAuth for Money" for AI Agent Streaming
High-frequency autonomous agent interactions (such as per-token LLM inference, continuous web scraping, or vector database queries) cannot tolerate the latency and gas overhead of broadcasting a separate L1 transaction for every 50 tokens. MPP introduces **MPP Sessions**, creating pre-authorized, cryptographically bounded state channels. Agents establish a session with strict spend caps and duration limits, stream micropayments off-chain at sub-millisecond speeds, and settle periodically on Tempo.

### 4. TIP-20 Precompiles with Native 32-Byte Transfer Memos
Unlike standard ERC-20 tokens deployed as bespoke bytecodes with varying implementations and interfaces, TIP-20 tokens are enshrined at the protocol level. Crucially, every TIP-20 transfer accepts a native **32-byte transfer memo** (`bytes32 memo`), mirroring the enterprise reconciliation superpowers of XRPL and Stellar. This enables automated enterprise accounting, invoice tracking, and agent order-matching directly from raw block events with zero indexer latency.

### 5. Reth SDK & Simplex BFT: Sub-Second Deterministic Settlement
Tempo combines Paradigm's high-performance Rust execution engine (**Reth**) with Patrick O'Grady's **Simplex BFT consensus** (via Commonware). Simplex decouples transaction execution from block proposal pipelining, delivering sub-second (~0.6s) deterministic block finality. Transactions are irreversible upon commit, eliminating multi-block confirmation waits and chain re-organization risks for payment merchants.

### 6. Dedicated Payment Blockspace Isolation
To protect commercial payments from the volatile congestion that frequently paralyzes general-purpose blockchains, Tempo partitions blockspace into dedicated payment lanes. High-frequency decentralized exchanges and complex contracts cannot starve or price out routine point-of-sale settlements, recurring subscriptions, or agentic payment channels.

---

## 3. Locked Sentence
> On 2026-11-06, bd-team established deep daily research and prompt v1.01 for Tempo Network, integrating its Reth EVM execution, Simplex BFT sub-second finality, stablecoin-native gas, and Stripe's Machine Payments Protocol (MPP) directly into our 13-product agentic payment matrix.
