# Base Build Brainstorm With All Workspace Products — 2026-11-03

> Cross-product strategic synthesis across all 13 workspace products documented in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified Base network state, Denim upgrade preparations, Flashblocks 200ms preconfirmations, and Morpho Blue $4.34B lending dominance.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | Base Live Touchpoint | Concrete Build Move (2026-11-03) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | Base EIP-3009, x402 Facilitator, Smart Wallet | **Rule #05 Adapter-Level Cap Hotfix**: In `src/adapters/x402.ts`, assert `maxAmountRequired <= sessionPolicy.maxSingleTransactionLimit` before dispatching EIP-3009 `receiveWithAuthorization` signatures. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, CDP AgentKit, Flashblocks | **Flashblocks 200ms Execution Hook**: Wire Rollup-Boost WebSocket client into HyperMove execution engine, achieving sub-second preconfirmation feedback on DEX swaps. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Arbitrum, Fhenix, Base Morpho Blue | **Morpho cbBTC Vault Statement Auditing**: Ingest isolated vault health factors and liquidation thresholds for cbBTC/USDC borrowers via APSD-L v2.1 reports. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Multi-chain DeFi carry, Base SSE stream | **Denim-Compatible SSE Listener**: Update `/api/explore/stream` listener to parse the incoming Denim upgrade block headers and 200ms Flashblocks sub-events. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **CDP Nitro Enclave Signer Provider**: Add provider wrapper connecting agent session keys to AWS Nitro Enclave MPC signers with hardware-enforced daily spend caps. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server, x402 facilitator | **Superchain ERC-7802 Token Relayer**: Implement action provider verifying cross-L2 token burn/mint receipts between Base and OP Mainnet. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Base Sepolia x402 dual-protocol demo | **Sub-Cent Paymaster Test Suite**: Deploy integration tests validating gasless paymaster fallback behavior when quota is exhausted. |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | APAC Developer Community | **Vietnamese Tutorial on Flashblocks & CDP**: Publish comprehensive guide explaining 200ms preconfirmations, AgentKit action providers, and Smart Wallet passkeys for Vietnamese builders. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | L2 & Base DEX Arbitrage | **Aerodrome-Uniswap Flashblocks Arbitrage**: Optimize route evaluation intervals to 200ms sub-blocks, screening resting spot gaps on cbBTC and AERO pools. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Cross-chain execution | **Superchain Interop Benchmark**: Benchmark ERC-7802 cross-L2 asset transfers vs native EVM bridge latencies. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Prediction market cards | **Denim Upgrade Hardfork Prediction**: Deploy prediction cards on the exact mainnet activation block and gas fee variance of the Base Denim upgrade. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Gemini 3.5 ADK | **Base Sequencer Revenue Watchdog**: Monitor Base L2 sequencer fee splits and L1 blob submission costs. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #08 Enforcer Strategy**: Deterministic verification gate enforcing 200ms Flashblocks compatibility and Denim RPC derivation schemas. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. P0 Hotfix: `n-payment` Base x402 Adapter Spend Cap (Rule #05)
- **Problem**: In `src/adapters/x402.ts`, the Base EIP-3009 signing logic receives the seller's challenge and immediately signs the authorization without verifying that the requested amount is within the caller's allocated budget.
- **Remediation**:
  ```typescript
  // In src/adapters/x402.ts
  if (BigInt(paymentParams.value) > userPolicy.maxSingleTransactionLimit) {
    throw new PolicyViolationError(`EIP-3009 payment value exceeds single transaction cap`);
  }
  ```

### 2.2. HyperMove: Flashblocks 200ms Preconfirmation Feed
- **Context**: 200ms sub-blocks allow agents to confirm trade placement 10x faster than standard 2-second blocks.
- **Integration**:
  - Connect to `wss://sepolia.flashblocks.base.org/ws` (or mainnet Rollup-Boost endpoint).
  - Stream `sub_block_created` events to immediately update agent order-book state and trigger downstream micro-arbitrage.

### 2.3. openx-rollover: Morpho cbBTC Isolated Debt Sentinel
- **Context**: cbBTC/USDC market holds $1.65B+ in active debt on Base.
- **Feature**: Real-time liquidation risk monitor alerting borrowers when Bitcoin volatility brings health factor below 1.15x LLTV threshold.
