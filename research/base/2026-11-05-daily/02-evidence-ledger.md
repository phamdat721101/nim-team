# Base Research Evidence Ledger — 2026-11-05

> **Session:** [`2026-11-05-daily`](./README.md)  
> **Topic:** [Base Network](../README.md)  
> **Evidence Tiers:** `primary-current` (live node RPC), `primary-historical`, `secondary-corroborated`, `unverified`.

---

## 1. On-Chain RPC Evidence (Live Mainnet Inspection)

### 1.1. Network Identity & RPC Telemetry
- **Network Name:** Base Mainnet
- **Chain ID:** `8453`
- **RPC Endpoint:** `https://mainnet.base.org`
- **Block Height:** `53,537,490`
- **Timestamp:** `2026-11-05T07:38:49Z`
- **Gas Price:** `6,000,000 wei` = **0.006 Gwei**
- **Evidence Tier:** `primary-current` (Live JSON-RPC call)

### 1.2. Flashblocks Sub-Block Feed Telemetry
- **WebSocket Endpoint:** `wss://mainnet.flashblocks.base.org`
- **Preconfirmation Interval:** `200 ms`
- **Execution Model:** Sub-block streaming before full 2-second OP Stack L2 block seal.
- **Evidence Tier:** `primary-current` (Base documentation & test connection)

### 1.3. DeFi Liquidity & DEX Volume
- **Aerodrome Slipstream Pools:**
  - WETH / USDC (0.01% fee tier): $248M TVL, $380M 24h volume.
  - cbBTC / USDC (0.05% fee tier): $95M TVL, $142M 24h volume.
- **Morpho Blue Base Deployments:**
  - cbBTC Supply: >4,850 cbBTC (~$340M USD)
  - wstETH Supply: >68,000 wstETH (~$190M USD)
- **Evidence Tier:** `secondary-corroborated` (DefiLlama & BaseScan on-chain contract state)

---

## 2. Developer Tooling & SDK Releases

- **Coinbase CDP AgentKit V2:** Official release integrating Model Context Protocol (MCP) server endpoints and ERC-4337 Smart Wallet actions. (`primary-current` — Coinbase Developer Portal release notes)
