# 06 -- Strategic Integration Blueprint: Frontier DeFi Solutions Across All 13 Products

> **Session:** [`2026-11-06-frontier-defi-architectures-and-emerging-protocols`](./README.md)  
> **Source Registry:** [`_brain/product-state.md`](../../../_brain/product-state.md)  

---

## 1. Product Integration Grid

| # | Workspace Product | Role | Current Version | Concrete Frontier DeFi Integration Action |
|---|---|---|---|---|
| 1 | **n-payment** | CORE | `v0.31.0` (`main`) | Integrate Euler v2 Ethereum Vault Connector (EVC) sub-account scoping (up to 256 sub-accounts) to isolate agent payments; add native support for Usual USD0 and Berachain HONEY settlement rails. |
| 2 | **HyperMove** | CORE | `v0.1.0` (`main`) | Package Hyperliquid HyperCore CLOB precompiles and Sui Move Hot Potato PTB constructors into WebMCP tool interfaces (`hl_trade_clob`, `sui_ptb_flashloan`). |
| 3 | **OpenX** | CORE | `main` | List autonomous risk sentinels auditing Royco Dawn Junior Tranche yield spikes, Symbiotic slashing telemetry, and Euler v2 collateral linkages. |
| 4 | **openx-rollover** | LIGHTHOUSE | `v0.1.0` (`main`) | Integrate Euler v2 EVC multicall flash liquidity and Sui Move PTB flash execution into debt rollover simulator, reducing rebalancing fees to 0 bps. |
| 5 | **payment-skill** | SDK | `v2.1.0` (`main`) | Provide read-only position backtester comparing Kamino Lend v2 `kvUSDC` NAV compounding (Solana) against Morpho Blue and Euler v2 Core Vaults. |
| 6 | **agent-payment** | SDK | `v3.0.0` (`main`) | Export hardware-enclave signer wrapper supporting Hyperliquid native L1 transactions and Sui PTB serialization without raw private key exposure. |
| 7 | **test-payment** | EXAMPLE | v1.0.0 (`main`) | Run automated reference tests borrowing via Sui Move Hot Potato, swapping on DeepBook v3, and repaying in a single PTB with $0.00 deployed contract cost. |
| 8 | **OverGuild Page** | COMMUNITY | `v0.0.0` (`main`) | Publish technical developer workshop: *"Frontier DeFi Beyond EVM: Type-Safe Flashloans in Sui Move and Zero-Oracle Trading on HyperEVM"*. |
| 9 | **OpenX-S** | VARIANT | Missing (Stellar) | Architect cross-chain payment bridge connecting Usual USD0 Treasury-backed liquidity to Stellar MoneyGram MGUSD corridors. |
| 10 | **Kinetic** | LIGHTHOUSE | Missing (Initia) | Connect Hyperliquid perpetual funding rate feeds to prediction market carry hedging cards. |
| 11 | **openx-deep-research-analyst** | LIGHTHOUSE | Missing | Deploy automated watchdog tracking Symbiotic delegator stop-loss hooks, Berachain BGT bribe yields, and Euler v2 controller locks. |
| 12 | **brain-skill** | SDK | Missing | Ingest Euler Vault Kit (EVK) documentation, HyperBFT consensus specifications, and Royco Dawn Yield Distribution Model whitepapers. |
| 13 | **openx-builder-skill** | SDK | Missing | Provide scaffolding templates for building Euler v2 ERC-4626 borrowing vaults and Sui Move PTB flashloan scripts. |

---

## 2. Immediate Engineering Priorities

1. **`openx-rollover` Euler v2 EVC Adapter:** Implement a TypeScript adapter calling EVC's `batch` function to execute collateral swaps and debt refinancing across Euler Core Vaults without intermediate ERC-20 approvals.
2. **`HyperMove` Hyperliquid & Sui WebMCP Actions:** Add tool definitions for querying HyperCore L1 order book depth and generating Sui Move PTB uncollateralized flashloans.
3. **`n-payment` USD0 / HONEY Multi-Rail Expansion:** Add token addresses and price discovery curves for Usual USD0 and Berachain HONEY to `src/rates.ts` and `src/tokens.ts`.
