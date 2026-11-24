# Base Build Brainstorm With All Workspace Products — 2026-11-01

> Cross-product strategic analysis across all 13 workspace products in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified Base L2 network state, CDP AgentKit evolution, and Morpho Blue $4.3B+ dominance.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | Base Live Touchpoint | Concrete Build Move (2026-11-01) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | Base Mainnet x402, EIP-3009, Smart Wallets | **Rule #05 Hotfix in `src/adapters/x402.ts`**: Inject explicit `assertSpendCap(amount)` before calling `signer.signTypedData(domain, types, value)` for EIP-3009 bearer authorizations. Block untrusted `maxAmountRequired` exploits. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, CDP AgentKit, Base DeFi Swaps | **CDP MPC Enclave Tool Provider**: Integrate AWS Nitro Enclave session-key management to allow agents on HyperMove to sign Base transactions without holding private keys in memory. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Lending statement tracking, Arbitrum/Base | **Base Morpho Vault Statement Generator**: Add canonical APSD-L v2.1 statements specifically auditing Base cbBTC/USDC Morpho Blue vault health factors and LLTV margins. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Real-time borrow discovery, SSE stream | **Base L2 Event Ingestion Pipeline**: Wire `https://mainnet.base.org` logs into `/api/explore/stream` to monitor Base Morpho Blue debt liquidations and borrow events in real-time. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **Base Gasless Paymaster Probe**: Expose `base:paymaster:check` tool verifying Coinbase Smart Wallet paymaster sponsorship availability before submitting agent payments. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server for agent payments | **Superchain ERC-7802 Bridge Tool**: Implement `mcp_base_superchain_bridge` tool allowing agents to transfer USDC between Base, OP Mainnet, and Zora via unified ERC-7802 standards. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Base Sepolia x402 demo dApp | **Nitro Enclave Mock Test**: Add unit test verifying that EIP-3009 signing throws `SpendCapExceededError` when a simulated 402 server requests more than the session allowance. |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | Builder community portal | **Smart Wallet & AgentKit Masterclass**: Publish step-by-step developer guide in Vietnamese detailing Coinbase Smart Wallet passkeys, paymaster sponsorship, and x402 micropayments on Base. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | DEX arbitrage, Morpho Blue borrow | **Base Morpho Flash Loan Route Solver**: Add Morpho Blue Base flashloan facility ($4.3B TVL) into the multi-hop arbitrage path solver for zero-capital liquidations. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Cross-chain execution | **Base-to-Stellar Bridge Spec**: Map EIP-3009 authorizations to Stellar SEP-31 cross-border remittance corridors. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Prediction cards on low-fee L2s | **Base DeFi Milestone Cards**: Launch prediction cards on Morpho Blue surpassing $5B TVL and Aerodrome Slipstream volume milestones. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Governance watchdog analyst | **Superchain Upgrade Proposal Monitor**: Continuous daemon monitoring Optimism Governance and Base sequencer upgrades for hardfork signals. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #07 Enforcer Verification**: Add deterministic schema validation for Superchain ERC-7802 cross-L2 token transfer messages. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. P0 Hotfix: `n-payment` Adapter Pre-Sign Cap (Rule #05)
- **Problem**: In `/Users/phamdat/payment/n-payment/src/adapters/x402.ts`, `X402Adapter.pay()` extracts `maxAmountRequired` directly from the merchant server's HTTP response headers:
  ```typescript
  // Current flawed implementation
  const maxAmount = challenge.maxAmountRequired;
  const auth = await this.signEIP3009Authorization(maxAmount);
  ```
- **Remediation**:
  ```typescript
  // Fixed implementation enforcing Rule #05
  const requestedAmount = BigInt(challenge.maxAmountRequired);
  if (this.policyEngine) {
    this.policyEngine.assertWithinSingleTransactionLimit(requestedAmount);
    this.policyEngine.assertWithinCumulativeDailyCap(requestedAmount);
  }
  const auth = await this.signEIP3009Authorization(requestedAmount.toString());
  ```

### 2.2. openx-rollover: Real-Time Base Morpho Ingestion
- **Architecture**:
  - Connect to Base Mainnet RPC filter for `MorphoBlue.Borrow(id, caller, onBehalf, amount, shares)` and `MorphoBlue.Liquidate(...)`.
  - Ingest events into the existing 5,000-entry LRU deduplication cache (`${txHash}:${logIndex}`).
  - Stream parsed debt position warnings to `/api/explore/stream` when borrower LLTV margin drops below 5.0%.
