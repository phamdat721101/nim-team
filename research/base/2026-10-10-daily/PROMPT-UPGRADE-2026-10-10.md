# Daily Base Network Research Prompt v1.01 — Upgrade Proposal (2026-10-10)

> **Document Type:** Specification / Prompt Upgrade  
> **Topic:** [Base Network](../README.md)  
> **Previous Version:** `v1.00` (Baseline Scaffold)  
> **New Version:** **`v1.01`** (First Production AutoResearch Upgrade)  
> **Trigger:** Initial topic establishment + AutoResearch calibration across CDP AgentKit, tokenized equities, Samsung Wallet USDC, and Morpho Blue lending.

---

## 1. Rationale & Upgrade Context

The inaugural daily research sweep of the Base network revealed three critical architectural realities that require formal codification in the operational research prompt:

1. **Agent-Native Tooling Standards:** With Coinbase Developer Platform (CDP) packaging AgentKit into Model Context Protocol (MCP) servers and adopting `skill.md` standards, research queries must track MCP-compatible agent infrastructure rather than generic bot scripts.
2. **Sub-Cent L2 Fee Economics:** Post-EIP-4844 blob scaling, transaction fee estimation on Base requires accounting for OP Stack L1 data blob costs. Agent transaction pipelines must enforce gas sanity checks to guarantee micro-transaction feasibility.
3. **Credit Segmentation & Tokenization:** The emergence of $2.3B in tokenized equity trading volume alongside isolated Morpho Blue lending vaults requires evaluating collateral risk on an isolated, per-vault basis rather than using blended protocol averages.

---

## 2. Invariant Rules Added (Rules #01 – #03)

### Rule #01 (Smart Wallet, Passkey & CDP AgentKit MCP Invariant)
- **ERC-4337 & Passkey Enclaves:** All consumer-facing agent workflows must support Coinbase Smart Wallet passkeys (ERC-1271 signatures) and paymaster gas sponsorship. Never mandate legacy EOA private-key custody.
- **CDP AgentKit MCP Standard:** Any on-chain agent tool exposed on Base must adhere to the Model Context Protocol (MCP) specification to ensure interoperability with universal LLM clients.
- **Paymaster Fail-Safe:** Automated gas sponsorship must verify quota availability and provide explicit degradation pathways to user-paid execution without hard-blocking transactions.

### Rule #02 (EIP-4844 Blob Accounting & Sub-Cent L2 Gas Invariant)
- **Dual-Layer Gas Estimation:** Fee calculations must dynamically factor in OP Stack L1 execution and blob base fees (`l1BaseFee` and `l1BlobBaseFee`) alongside L2 execution gas.
- **Congestion Backoff:** If sequencer priority fees exceed 0.05 Gwei during network congestion bursts, background keepers and non-urgent payment settlement must back off exponentially.
- **Deterministic Off-Chain Verification:** All lending health factors, interest rate formulas, and liquidation payoffs must be calculated using deterministic libraries; never allow generative LLM hallucination of financial figures.

### Rule #03 (x402 Native Autonomous Payment & Isolated Vault Risk Invariant)
- **EIP-3009 Authorization Headers:** Paywalled agent APIs must implement the canonical x402 protocol using USDC with `receiveWithAuthorization` signatures.
- **Morpho Blue Vault Isolation:** Never average lending metrics across Morpho Blue. Each vault (e.g. cbBTC/USDC, wstETH/USDC, NVDAc/USDC) must be audited with its specific LLTV, oracle feed, and utilization rate.
- **5,000-Key LRU Deduplication:** Systems ingesting on-chain Base logs or handling agent payments must maintain an LRU cache of transaction hashes and payment nonces (capacity >= 5,000) to ensure strict idempotency.

---

## 3. Mandatory Preflight Query

Every Base operational task, research sweep, or smart contract scaffolding must pass this invariant check:

> *"Does this pipeline support Coinbase Smart Wallet passkeys or paymaster gas sponsorship, account for OP Stack L1 data blob fees, enforce x402 EIP-3009 authorization semantics, and isolate Morpho Blue market risk with 5,000-key LRU deduplication?"*

---

## 4. Expanded Canonical Monitoring Surfaces (18 Surfaces)

The monitoring sweep is expanded to cover 18 authoritative sources:
1. https://base.org & https://docs.base.org
2. https://x.com/base & https://x.com/jessepollak
3. Coinbase Developer Platform Hub (https://portal.cdp.coinbase.com & https://docs.cdp.coinbase.com)
4. Coinbase AgentKit Repository (https://github.com/coinbase/agentkit)
5. Basescan Explorer & Gas Tracker (https://basescan.org)
6. DefiLlama Base Dashboard (TVL, DEX volume, stablecoins, Aerodrome, Morpho, Aave v3)
7. L2BEAT Base Dashboard (TVS, TPS, Stage 1 status, fault proof progress)
8. OP Stack Superchain specifications (https://specs.optimism.io)
9. Aerodrome Finance Portal & Analytics (https://aerodrome.finance)
10. Morpho Blue Base Markets (https://morpho.org)
11. Aave v3 Base Market (https://app.aave.com)
12. Virtuals Protocol (AI Agent launchpad on Base)
13. Farcaster / Warpcast developer ecosystem (https://warpcast.com)
14. CoinGecko / CoinMarketCap for ETH, cbBTC, and Base ecosystem tokens (AERO, VIRTUAL)
15. Base Bridge & Canonical Deposit Portal (https://bridge.base.org)
16. Base RPC Health & Status Dashboard (https://status.base.org)
17. openx-rollover Live Stream API (/api/explore/stream)
18. n-payment Base Sepolia / Mainnet x402 test harness

---

## 5. Adoption & Verification Plan

- **Direct Deployment:** Propagated to `research/base/00-daily-research-prompt.md`.
- **Validation:** Successfully tested in today's `2026-10-10-daily` session, producing an F2 Gstack convergence score of **5/5** (Grade **A**).
