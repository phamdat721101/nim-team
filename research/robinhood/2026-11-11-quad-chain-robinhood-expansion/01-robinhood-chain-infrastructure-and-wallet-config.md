# Robinhood Chain Infrastructure & Operator Wallet Configuration

**Session:** [2026-11-11-quad-chain-robinhood-expansion](./README.md)  
**Network:** Robinhood Chain (Chain ID 4663)  
**Host Authentication:** [`~/.flashloan-agent/flashloan-skill/.env`](~/.flashloan-agent/flashloan-skill/.env)  

---

## 1. Network Topology & Technical Stack

Robinhood Chain is an institutional Layer 2 network deployed under the **Arbitrum Expansion Program (AEP)** as an **Arbitrum Orbit chain**:

```mermaid
graph TD
    subgraph Ethereum L1 / Arbitrum L2 Settlement
        L1["Ethereum Mainnet (Consensus & Data Availability)"]
        ArbOne["Arbitrum One (Settlement & Bridging Rollup)"]
    end

    subgraph Robinhood Chain L2 (Chain ID 4663)
        Sequencer["100ms FIFO Nitro Sequencer"]
        NitroEVM["Nitro Execution Environment (Cancun EVM + EIP-1153)"]
        MorphoRH["Morpho Blue ($55.34M USDG Flash Facility)"]
        V4RH["Uniswap v4 Singleton (PoolManager 0x8366...)"]
        Executors["Operator Executors (Portable & MultiVenue)"]
    end

    L1 --> ArbOne
    ArbOne --> Sequencer
    Sequencer --> NitroEVM
    NitroEVM --> MorphoRH
    NitroEVM --> V4RH
    NitroEVM --> Executors
```

### Key Technical Parameters
- **Chain ID:** `4663` (Hex: `0x1237`)
- **Execution Architecture:** Arbitrum Nitro (WASM-based fraud proofs, Cancun EVM compatibility)
- **Transient Storage:** Supported (`TSTORE`/`TLOAD` via EIP-1153)
- **Block Time / Sequencer Latency:** 100ms FIFO sequencing (eliminates priority gas auctions and mempool front-running)
- **Native Gas Token:** `ETH`
- **RPC Endpoint:** `https://rpc.mainnet.chain.robinhood.com`
- **Current Block Number:** `> 111,520,000`

---

## 2. Operator Wallet Authentication & Security Protocol

To operate seamlessly without duplicating sensitive credentials across repositories, the system reads operator credentials directly from the global secure path:
`~/.flashloan-agent/flashloan-skill/.env`

### Security Guarantees
1. **Zero Private Key Leakage:** The private key is never logged to stdout, files, or agent context. It is strictly hydrated into Viem's `privateKeyToAccount` inside memory.
2. **Derived EVM Address:**
   $$\text{Address} = \text{keccak256}(\text{PubKey})[12..31] = \mathbf{0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a}$$
3. **Multi-Chain Parity:** This identical operator address controls execution contracts across all 4 supported chains:
   - **Base Mainnet:** `BaseFlashLoanLiquidationExecutor` (`0x68c85...`), `ArcadiaDutchAuctionBidder` (`0x901a...`)
   - **Arbitrum One:** `ArbitrumFlashLoanExecutor` (`0xb1aac...`)
   - **Robinhood Chain:** `PortableMultiSplitFlashExecutor` (`0xba1bb...`), `MultiVenueExecutor` (`0xa278...`)
   - **Sui Mainnet:** Operator address `0xf6005...c30a`

---

## 3. Gas Accounting & Economic Runway

An on-chain inspection of the operator wallet on Robinhood Chain confirmed:
- **ETH Balance:** `0.001994208971868 ETH` (~**$5.38 USD** @ $2,700/ETH).
- **Current Gas Price:** `0.0200 Gwei`.
- **Average Transaction Cost:**
  $$\text{Tx Fee} = 55,000\text{ gas} \times 0.020\text{ Gwei} = 0.0000011\text{ ETH} \approx \mathbf{\$0.0012\text{ USD}}$$
- **Execution Capacity:**
  $$\text{Capacity} = \frac{0.001994\text{ ETH}}{0.0000011\text{ ETH}} \approx \mathbf{1,812\text{ transactions}}$$
  The operator requires **$0.00 in additional gas funding**; the existing balance supports continuous automated operations for months.

---

## 4. Deployed Execution Contracts on Robinhood Chain

Both production executors deployed on Robinhood Chain were verified live on-chain:

### 1. `PortableMultiSplitFlashExecutor`
- **Contract Address:** `0xba1bb00447cd75b941b14aecd09e37f9ab461e38`
- **Bytecode Size:** `19,985 bytes`
- **Owner:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (Confirmed via `owner()` view call)
- **Role:** Executes uncollateralized Morpho Blue flash loans, splits capital across multiple tokenized trading routes, and enforces atomic profitability.

### 2. `MultiVenueExecutor`
- **Contract Address:** `0xa27873424e74037d93dcf05d3a40556d07c2cfa8`
- **Bytecode Size:** `16,192 bytes`
- **Owner:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (Confirmed via `owner()` view call)
- **Role:** Cross-venue routing between Uniswap v4 pools, AMM slipstream routers, and lending market debt settlements.
