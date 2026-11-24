# XRPL Daily Research — 2026-11-10 · Cross-Product Build Architecture

> **Focus:** Translating XRPL BatchV1_1 atomic multi-transactor execution, XLS-75 permission delegation, and RLUSD institutional liquidity into engineering deliverables across our 13 workspace products.

---

## 1. 13-Product Integration Grid

| # | Product | Role | Current Version | XRPL Tech Stack & Amendment Actionable Integration |
|---|---|---|---|---|
| 01 | **n-payment** | CORE | `0.31.0` | **XLS-75 Scoped Sub-Key Signer:** Upgrade `XrplFacilitatorClient` to sign transactions using XLS-75 operational delegated keys, strictly quarantined to `Payment` transaction types. Prevent master seed leakage. |
| 02 | **HyperMove** | CORE | `0.1.0` | **WebMCP XRPL Native Tools:** Add `mcp_xrpl_send_rlusd`, `mcp_xrpl_clob_order`, and `mcp_xrpl_batch_execute` to the HyperMove tool registry, enabling AI agents to interact directly with XRPL. |
| 03 | **OpenX** | CORE | Workspace | **APSD-L v2.1 XRPL Ledger Balance Auditor:** Ingest XRPL RLUSD trustlines and escrow objects into user financial statements with cryptographic ripple-epoch ledger proofs. |
| 04 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | **BatchV1_1 Atomic Rollover Envelope:** Construct atomic batch envelopes combining debt settlement and new loan origination legs, enforced with `Flags: tfAllOrNothing` (65536). |
| 05 | **payment-skill** | SDK | `2.1.0` | **XRPL RLUSD Position Backtester:** Add read-only simulation tools calculating XRPL CLOB pathfinding costs and slippage for multi-currency settlement routes. |
| 06 | **agent-payment** | SDK | `3.0.0` | **CAIP-2 XRPL OWS Key Management:** Support CAIP-2 `xrpl:0` address derivation and XLS-75 signer envelope creation within host-portable payment skill. |
| 07 | **test-payment** | EXAMPLE | `1.0.0` | **RLUSD x402 End-to-End Suite:** Expand reference dApp to run automated test cases verifying HTTP 402 payment unlocking via RLUSD trustline transfers on XRPL Testnet. |
| 08 | **OverGuild Page** | COMMUNITY | `0.0.0` | **XRPL Agent Builder Guide:** Publish tutorial in HCMC builder community explaining how to construct atomic `Batch` transactions and utilize XLS-75 delegated keys in TypeScript. |
| 09 | **OpenX-S** | VARIANT | Missing | **Cross-Consensus Settlement Benchmark:** Benchmark XRPL 3.5s consensus finality and transaction fees against Stellar Soroban and EVM L2s. |
| 10 | **Kinetic** | LIGHTHOUSE | Missing | **XRP / RLUSD Prediction Cards:** Deploy rapid binary prediction cards on XRP price volatility and amendment consensus voting deadlines. |
| 11 | **openx-deep-research-analyst** | LIGHTHOUSE | Missing | **Amendment Voting Watchdog:** Monitor validator voting thresholds in real time for XLS-65 (Single-Asset Vaults) and XLS-66 (Lending Protocol). |
| 12 | **brain-skill** | SDK | Missing | **XRPL Amendment Spec Ingest:** Ingest and parse official ripple.com amendment documentation and rippled release changelogs into vector database. |
| 13 | **openx-builder-skill** | SDK | Missing | **XRPL CLI Scaffolding:** Scaffold production TypeScript projects pre-configured with `xrpl.js`, XLS-75 delegated key management, and atomic batch constructors. |
| 14 | **nim-skill** | HARNESS | `0.17.0` | **XRPL WebSocket Reconnect & Fee Guard:** Configure `nim-guard` to enforce 12-drop fee ceilings and manage WebSocket reconnection backoff on `s1.ripple.com`. |

---

## 2. Immediate Engineering Sprint Priorities

1. **Sprint P0 (n-payment):** Implement XLS-75 `SignerEntries` and delegated signer support in `packages/core/src/adapters/xrpl.ts`.
2. **Sprint P1 (openx-rollover):** Build `BatchV1_1` transaction serializer with `tfAllOrNothing` enforcement in `scripts/`.
3. **Sprint P2 (HyperMove):** Package `XrplFacilitatorClient` methods as WebMCP tool schemas.
