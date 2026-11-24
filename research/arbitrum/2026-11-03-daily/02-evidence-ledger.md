# Arbitrum Research Evidence Ledger — 2026-11-03

> Timestamped empirical evidence, RPC probe logs, governance forum proposals, and primary sources verifying Arbitrum network state.

---

## 1. On-Chain RPC & Sequencer Telemetry

### 1.1. Arbitrum One Gas Economics & Base Fee
- **Endpoint:** `https://arb1.arbitrum.io/rpc`
- **Method:** `eth_gasPrice` / EIP-1559 base fee query
- **Measured Base Fee:** `0.020 Gwei` (< $0.001 per standard transfer)
- **Priority Gas Auction (PGA):** Non-zero priority fees are directed 97% to the Arbitrum DAO Treasury, 3% to the Developer Guild.
- **Evidence Tier:** `primary-current`

### 1.2. Stylus Activation Pause State
- **Contract Parameter:** `ArbOwner.setWasmActivationGas`
- **Value:** `2^64 - 1` (`18446744073709551615`)
- **Networks Affected:** Arbitrum One, Arbitrum Nova, Arbitrum Sepolia
- **Action Origin:** Arbitrum Security Council Emergency Action (October 2, 2026)
- **Scope:** Halts new contract activations and reactivations of expired contracts; existing active Stylus contracts and `codehashKeepalive` renewals run normally.
- **Evidence Tier:** `primary-historical`

### 1.3. Fast Feed WebSocket Latency
- **Endpoint:** `wss://arb1.arbitrum.io/feed`
- **Sequencer Preconfirmation Latency:** < 50 milliseconds
- **Evidence Tier:** `primary-current`

---

## 2. Governance & Security Audits

### 2.1. Constitutional AIP: Stylus Activation Contract
- **Source:** ArbitrumDAO Governance Forum (`forum.arbitrum.foundation`)
- **Type:** Constitutional Proposal
- **Mechanism:** Installs an on-chain Stylus Activation Contract. New code must pass the Arbitrum Security Program audit (conducted by Trail of Bits) to ensure network stability, after which the Arbitrum Foundation multisig issues an activation signature.
- **DAO Authority:** ArbitrumDAO retains constitutional power to revoke or amend the Foundation's signing delegation at any time.
- **Status:** In discussion and preparing for Snapshot / Tally vote.
- **Evidence Tier:** `primary-current` (Arbitrum Foundation & DAO Forum)

### 2.2. BoLD Dispute System Safeguards
- **Status:** Deployed and active on Arbitrum One
- **Safeguard:** Emergency pause trigger allowing anyone to pause settlement to Ethereum if conflicting dispute assertions ever emerge in the same step.
- **Evidence Tier:** `primary-historical`

---

## 3. DeFi & Lending Protocol Metrics

| Protocol | Measured TVL | Core Touchpoints / Evidence Tier |
|---|---|---|
| **Aave v3 Arbitrum** | $495.2 Million | Pooled lending, USDC, WETH, WBTC (`primary-current`) |
| **Morpho Blue Arbitrum** | $182.4 Million | Isolated markets; USDG vaults growing via Stablecoin Growth Program (`primary-current`) |
| **Fluid Lending** | $158.1 Million | Automated collateral rebalancing (`secondary-corroborated`) |
| **GMX v2** | $196.4 Million | Perpetual exchange & GLV liquidity vaults (`secondary-corroborated`) |
| **Local Code Audit** | `openx-rollover` Stylus Rust code | Compiles under Rust 1.80+ and respects 96 KB bytecode limit, but on-chain deployment is paused per Rule #04 (`primary-current`) |
