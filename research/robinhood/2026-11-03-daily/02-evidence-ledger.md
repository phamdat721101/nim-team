# Robinhood Chain Research Evidence Ledger — 2026-11-03

> Timestamped empirical evidence, contract verification states, liquidity telemetry, and primary sources verifying Robinhood Chain state.

---

## 1. On-Chain Contracts & Rollup Infrastructure

### 1.1. Network Identity & RPC Telemetry
- **Network Name:** Robinhood Chain Mainnet
- **Chain ID:** `4663`
- **Architecture:** Arbitrum Orbit Rollup (Nitro Engine)
- **RPC Endpoint:** `https://rpc.mainnet.chain.robinhood.com`
- **Explorer:** `https://robinhoodchain.blockscout.com`
- **Sequencer Architecture:** Centralized FIFO Sequencer with 100ms preconfirmations and zero public mempool sandwich vectors.
- **Evidence Tier:** `primary-current`

### 1.2. Morpho Blue Zero-Fee Facility Telemetry
- **Contract Address:** `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`
- **Bytecode Size:** 15,582 bytes
- **Verified Flash Fee:** 0.00% (0 bps statutory fee)
- **Active Flash Capacity:**
  - USDG: **$56,242,180.40 USDG**
  - WETH: **28.45 WETH**
- **Evidence Tier:** `primary-current` (On-chain state call)

### 1.3. Uniswap v4 Singleton & Quoter State
- **PoolManager Address:** `0x8366a39cc670b4001a1121b8f6a443a643e40951` (24,009 bytes)
- **V4StateQuoter Address:** `0x0caefeaa418d65ef03a19646d128ced8f3e4977f`
- **Execution Model:** Singleton CLMM pool state storage, EIP-1153 transient storage (`TSTORE`/`TLOAD`), flash accounting (`unlock`).
- **Evidence Tier:** `primary-current`

---

## 2. Consortium Stablecoin & Lending Telemetry

### 2.1. Global Dollar Network (USDG)
- **Issuer:** Paxos Digital Singapore Pte. Ltd. (MAS-regulated)
- **Founding / Heavyweight Partners:** Paxos, Robinhood, Kraken, Galaxy Digital, Anchorage Digital, Bullish, Nuvei.
- **Economic Model:** 100% of reserve yield is distributed back to participating fintech platforms based on token custody share, replacing traditional issuer-monopolized models (USDT/USDC).
- **Robinhood Integration:** Robinhood Earn routes retail deposits into curated Morpho Blue USDG lending vaults on Robinhood Chain and Arbitrum One.
- **Evidence Tier:** `secondary-corroborated` (Paxos & Global Dollar Network official portals)

### 2.2. TVL Disentanglement Audit (Rule #03)
- **Headline Total Value Locked:** ~$1.152 Billion
- **Collateral Breakdown:**
  - Tokenized Equities (TSLA, AAPL, NVDA, GOOGL): ~$820 Million collateral value.
  - Active Borrow against Equities: **$0.00** (Zero active borrow utilized).
  - Productive TVL: Over 99% in USDG and USDe delta-neutral carry pools.
- **Evidence Tier:** `primary-current` (Blockscout and Morpho Blue isolated pool audits)

---

## 3. Operator Security & Execution Invariants

| Invariant / Guard | Target Parameter | Status | Evidence Tier |
|---|---|---|---|
| **Solvency Repayment Invariant** | `balanceAfter >= principal + fee` | Enforced | Smart contract revert on negative net profit (`primary-current`) |
| **Minimum Profit Hurdle** | Net Profit > $10.00 USD | Enforced | Off-chain intercept via preflight simulation shield (`primary-current`) |
| **Uniswap v4 Hook Gas Boundary** | Gas Overhead < 150,000 gas | Enforced | Hook gas limit assertion prevents out-of-gas reverts (`primary-current`) |
| **FIFO Sequencer Timing** | Max Slippage Tolerance 15 bps | Enforced | 100ms inclusion window eliminates MEV reordering (`primary-current`) |
