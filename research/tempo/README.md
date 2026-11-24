# Tempo Network — Research Topic

Tempo is a payments-first Layer 1 blockchain co-incubated by **Stripe** and **Paradigm**, purpose-built for global real-world payments, remittances, corporate treasury settlement, and autonomous AI agent commercial transactions. Designed from the ground up to bypass the volatile gas tokens, unpredictable congestion, and finality delays of general-purpose DeFi blockchains, Tempo operates with an EVM-compatible **Reth SDK** execution layer, sub-second **Simplex BFT consensus** (Commonware), stablecoin-native gas fees via protocol **Fee AMM** precompiles, and an enshrined **TIP-20** token standard with native 32-byte transfer memos.

Together with Stripe, Tempo co-authored and launched the **Machine Payments Protocol (MPP / `mpp.dev`)**, formalizing the long-dormant HTTP 402 ("Payment Required") status code into an internet-native standard featuring *Challenge–Credential–Receipt* handshakes and streaming **MPP Sessions** ("OAuth for Money") for autonomous AI agents.

Our strategic focus evaluates Tempo as:
1. **The Native Machine Payment & MPP Frontier:** Core integration target for `n-payment SDK` (v0.31.0) and `agent-payment`, supporting both crypto-native stablecoin settlement on Tempo and traditional card/Stripe rails under a unified HTTP 402 interface.
2. **Autonomous Agent Tooling & WebMCP Execution:** Enabling `HyperMove` and `OpenX` agents to pay per token, per inference call, or per dataset query via MPP Sessions with zero human-in-the-loop friction and hardware-isolated session spend caps.
3. **Institutional Bridge to Real-World Commerce:** Leveraging Stripe's $1.1B acquisition of Bridge to enable seamless fiat-to-TIP-20 onramps and access to Stripe Connect's millions of enterprise merchants.
4. **Isolated Zero-Fee Credit & Capital Efficiency:** Utilizing the deployed Morpho Blue singleton on Tempo (`0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97`) for 0-fee flashloans, collateral rebalancing, and autonomous treasury management.

---

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-11-06 | **Inaugural Daily Research: Reth EVM, Simplex BFT Consensus, Machine Payments Protocol (MPP) & 13-Product Integration Blueprint** | [`2026-11-06-daily/`](./2026-11-06-daily/) | Inaugural research session establishing Tempo topic. Deep technical audit of Reth SDK execution, Commonware Simplex BFT (~0.6s finality), stablecoin-native gas via Fee AMM (`0xfeec...`), enshrined TIP-20 precompiles with 32-byte native memos, and Machine Payments Protocol (MPP / `mpp.dev`) HTTP 402 Challenge-Credential-Receipt flow. Mapped integration moves across all 13 workspace products in `_brain/product-state.md`. Upgraded canonical research prompt to `v1.01` with 8 Invariant Rules and 25 monitoring surfaces. |

---

## Working Hypotheses (Evolving)

- **Stablecoin-Native Gas Unlocks Mass Agentic Adoption:** Blockchains requiring volatile native tokens (ETH, SOL, AVAX) force agents to maintain multiple token reserves, rebalance inventory, and bear currency fluctuation risk. Paying transaction fees directly in the asset being transacted (USDC, USDT, EURC via TIP-20 Fee AMM) collapses onboarding friction to zero.
- **HTTP 402 Formalization (MPP) Replaces Proprietary API Gateways:** Autonomous agents cannot navigate credit card UI checkouts, captchas, or OAuth authorization flows designed for humans. Standardizing HTTP 402 into machine-readable `WWW-Authenticate: Payment` and `Authorization: Payment` headers turns every web API into a programmable agent paywall.
- **MPP Sessions Solve the Microtransaction L1 Dilemma:** Broadcasting an on-chain blockchain transaction for every 50-token LLM inference query creates untenable state bloat and fee overhead. Streaming MPP Sessions ("OAuth for Money") enable off-chain or state-channel micro-metering with batched on-chain settlement, combining sub-millisecond API responsiveness with cryptographic settlement guarantees.
- **Built-in Transfer Memos Eliminate Enterprise Reconciliation Debt:** By enshrining a 32-byte transfer memo directly into the TIP-20 protocol precompile (similar to XRPL and Stellar), Tempo eliminates the fragile external indexing pipelines that plague standard ERC-20 enterprise integrations.
- **Stripe + Bridge Creates the Default Enterprise Distribution Moat:** While other blockchains struggle to convince traditional businesses to accept crypto, Stripe's native support for Tempo and MPP allows traditional merchants to accept agentic payments with automatic fiat conversion into their standard bank accounts.

---

## Open Research Questions

1. What are the empirical slippage parameters and pool depth thresholds of the system Fee AMM (`0xfeec...`) when converting non-USDC TIP-20 tokens (e.g. EURC, XSGD) during high network throughput?
2. How does the throughput of Simplex BFT consensus scale under adversarial validator conditions or global WAN latencies across geographically distributed nodes?
3. What is the optimal channel closure and settlement frequency for MPP Sessions in high-frequency AI agent swarms to balance capital efficiency against on-chain fee overhead?
4. How do TIP-403 compliance registry hooks interact with privacy-preserving agent frameworks (such as Fhenix and Phala TEE enclaves in OpenX)?

---

## Cross-References

- **Machine Payments Protocol:** https://mpp.dev
- **Base Network:** OP Stack and CDP AgentKit. See [`../base/`](../base/).
- **XRPL:** XLS-65, RLUSD, and native transaction memos. See [`../xrpl/`](../xrpl/).
- **Arbitrum One:** Nitro, Fast Feed, and Stylus. See [`../arbitrum/`](../arbitrum/).
- **Robinhood Chain:** Arbitrum Orbit and USDG consortium. See [`../robinhood/`](../robinhood/).
- **All DeFi Protocol:** Cross-chain money markets and Morpho Blue. See [`../all-defi-protocol/`](../all-defi-protocol/).
- **Workspace State:** [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md).

---

## How to Add a Session Here

1. Create a session folder: `research/tempo/YYYY-MM-DD-daily/` or `research/tempo/YYYY-MM-DD-<slug>/`.
2. Follow standard ordered markdown numbering: `00-tldr.md`, `01-<slug>.md`, `...`, and `README.md`.
3. Add a row to the **Sessions** table above.
4. Run `python3 tools/build-research-data.py` to regenerate the dashboard data.
