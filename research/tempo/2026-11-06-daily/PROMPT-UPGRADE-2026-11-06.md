# Prompt Upgrade: Version 1.01 (Tempo Network)

> **Date:** 2026-11-06  
> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Tempo Network](../README.md)  
> **Target File:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md)  
> **Change Summary:** Established inaugural prompt `v1.01` codifying 8 invariant rules, 25 monitoring surfaces, and 13-product workspace integration.

---

## 1. Upgrade Rationale & Strategic Context

Tempo is the first blockchain purpose-built for commercial stablecoin payments and AI agent micropayments, co-incubated by Stripe and Paradigm. Prior agent workflows lacked codified rules for:
1. Handling blockchains with **zero native volatile gas tokens** where fees are paid exclusively in stablecoins via system Fee AMMs.
2. Negotiating the **Machine Payments Protocol (MPP / `mpp.dev`)** over HTTP 402 using Challenge-Credential-Receipt lifecycles.
3. Managing streaming micropayments via **MPP Sessions** ("OAuth for Money") without spamming L1 transactions.
4. Requiring **native 32-byte transfer memos** on TIP-20 precompiles for automated ERP and task reconciliation.
5. Operating within **sub-second (~0.6s) Simplex BFT consensus** without waiting for multi-block confirmation delays.

This prompt upgrade codifies these 8 rules permanently into our daily research and product workflows.

---

## 2. Codified Rules Breakdown

### Rule #01 (Stablecoin-Native Gas & Fee AMM Invariant)
- **Requirement:** Agents must never attempt to fund native ETH or SOL on Tempo. All transactions must specify a valid `feeToken` (TIP-20 stablecoin).
- **Protection:** Eliminates the "bricked gas trap" where agents hold USDC but fail to transact due to zero native gas tokens.

### Rule #02 (Machine Payments Protocol HTTP 402 Conformance Gate)
- **Requirement:** Enforces the standardized MPP flow: `402 Payment Required` -> `WWW-Authenticate: Payment` -> `Authorization: Payment` -> `Payment-Receipt`.
- **Protection:** Prevents proprietary API paywall fragmentation and enables seamless routing across both crypto-native (Tempo) and traditional card (Stripe) rails.

### Rule #03 (MPP Sessions & Streaming Micropayment Invariant)
- **Requirement:** High-frequency inference or data queries must open an MPP Session state channel rather than broadcasting individual on-chain transactions.
- **Protection:** Bounds client spend (`maxCumulativeAmount`, `validUntil`) while reducing transaction fee overhead by 99%+.

### Rule #04 (TIP-20 Precompile & 32-Byte Native Transfer Memo Invariant)
- **Requirement:** Mandates that every agent payment, task bounty, or vendor payout include a 32-byte memo (`bytes32 memo`).
- **Protection:** Guarantees instantaneous transaction reconciliation for enterprise accounting without relying on third-party indexers.

### Rule #05 (Reth EVM Execution & Simplex BFT Finality Gate)
- **Requirement:** Aligns client timeout thresholds to sub-second (~0.6s) deterministic finality.
- **Protection:** Eliminates unnecessary confirmation polling loops, enabling instant UI and agent execution feedback.

### Rule #06 (Dedicated Payment Lane Isolation Invariant)
- **Requirement:** Prioritizes core commercial and agent payment transactions in dedicated blockspace partitions.
- **Protection:** Insulates payment workflows from gas price spikes caused by speculative trading.

### Rule #07 (Prepare-Don't-Sign Custody & Session Spend Allowance Invariant)
- **Requirement:** Zero private keys in agent context; all payments pre-validated against session policies before signing.
- **Protection:** Prevents prompt-injection draining attacks and enforces compliance boundaries.

### Rule #08 (Morpho Blue Singleton & Isolated Credit Invariant)
- **Requirement:** Mandates the verified Tempo Morpho Blue singleton address: `0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97`.
- **Protection:** Prevents cross-chain address confusion and ensures 0-fee flashloans execute against verified liquidity.

---

## 3. Monitoring Surfaces Expansion (25 Surfaces)
Surfaces #1 through #25 now comprehensively track:
- Core repositories (`tempoxyz/tempo`, `paradigmxyz/reth`, `commonware-xyz/commonware`).
- Network RPCs (Mainnet `4217`, Testnet `42431`) and Explorer (`explore.tempo.xyz`).
- Precompiles (`0x20fc...`, `0xfeec...`, `0xdec0...`, `0x403c...`).
- Enterprise platforms (Stripe Agent Toolkit, Bridge APIs, Visa/Mastercard pilots, OpenAI/Anthropic sandboxes).
- Deployed DeFi singletons (Morpho Blue on Tempo).

---

## 4. Locked Sentence
> Prompt v1.01 establishes the canonical research and integration standard for Tempo Network, enforcing stablecoin-native gas, MPP HTTP 402 conformance, streaming sessions, and TIP-20 precompiles across all 13 workspace products.
