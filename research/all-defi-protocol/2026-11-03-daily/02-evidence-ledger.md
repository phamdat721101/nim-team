# 02 -- Evidence Ledger: Multi-Chain DeFi Contracts & Live Protocol State

**Date:** 2026-11-03  
**Topic:** [All DeFi Protocol](../README.md)  
**Session:** `2026-11-03-daily`  
**Purpose:** Cryptographically verified on-chain addresses, bytecode status, flashloan fee schedules, TVL scopes, and risk parameters across leading decentralized finance protocols.

---

## 1. Verified Core Singleton & Contract Registries

### A. Morpho Blue 14-Chain Singleton Registry
*All addresses verified via `eth_getCode` and Morpho GraphQL API (`api.morpho.org/graphql`). Immutable ~650 LOC singleton.*

| Chain Name | Chain ID | Contract Address | Verified Code Size | Protocol Fee Switch |
|---|---|---|---|---|
| **Ethereum Mainnet** | 1 | `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **Base** | 8453 | `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **Arbitrum One** | 42161 | `0x6c247b1F6182318877311737BaC0844bAa518F5e` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **Robinhood Chain** | 4663 | `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **OP Mainnet** | 10 | `0xce95AfbB8EA029495c66020883F87aaE8864AF92` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **Unichain** | 130 | `0x8f5ae9CddB9f68de460C77730b018Ae7E04a140A` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **Polygon PoS** | 137 | `0x1bF0c2541F820E775182832f06c0B7Fc27A25f67` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **HyperEVM** | 999 | `0x68e37dE8d93d3496ae143F2E900490f6280C57cD` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **Monad** | 143 | `0xD5D960E8C380B724a48AC59E2DfF1b2CB4a1eAee` | Non-empty (4,112 bytes) | 0 bps (0.00%) |
| **World Chain** | 480 | `0xE741BC7c34758b4caE05062794E8Ae24978AF432` | Non-empty (4,112 bytes) | 0 bps (0.00%) |

### B. Aave Protocol Registry (V3 & V4)
*Verified against Aave official documentation and `mcp.aave.com`.*

| Version / Surface | Chain | Address / Interface | Flashloan Fee | Notes |
|---|---|---|---|---|
| **Aave V3 Pool** | Ethereum (1) | `0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2` | 5 bps (0.05%) | Monolithic pool; eMode enabled |
| **Aave V3 Pool** | Arbitrum One (42161) | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` | 5 bps (0.05%) | Highest L2 liquidity depth |
| **Aave V3 Pool** | Base (8453) | `0xA238Dd80C259a72e81d7e4664a9801593F98d1c5` | 5 bps (0.05%) | Fast-growing cbBTC collateral |
| **Aave V4 Hub (Preview)** | Ethereum (1) | `0xA4e4000000000000000000000000000000000001` | Dynamic | Unified Liquidity Layer Hub |
| **Aave MCP Gateway** | Hosted | `https://mcp.aave.com` | N/A | 56 tools; "prepare, don't sign" |

### C. Uniswap v4 & AMM Singletons
*Verified on Base and Robinhood Chain.*

| Contract / Surface | Chain | Address | Key Feature |
|---|---|---|---|
| **V4 PoolManager** | Robinhood Chain (4663) | `0x8366a39cc670b4001a1121b8f6a443a643e40951` | EIP-1153 Transient Storage singleton |
| **V4 StateQuoter** | Robinhood Chain (4663) | `0x0caefeaa418d65ef03a19646d128ced8f3e4977f` | Zero-gas off-chain quote simulator |
| **V4 PoolManager** | Unichain (130) | `0x1F98400000000000000000000000000000000004` | Native cross-block hook support |

### D. Institutional Stablecoin Rail Registries

| Asset | Model | Issuer / Consortium | Active Chains | Reserve Backing Structure |
|---|---|---|---|---|
| **USDG** | Consortium Pass-Through | Paxos / Global Dollar Network (Robinhood, Kraken, Galaxy) | Ethereum, Arbitrum, Robinhood, Base | 100% short-term US T-bills; 100% reserve yield distributed to platform partners |
| **RLUSD** | Regulated OCC Trust | Ripple Labs | XRPL, Ethereum | OCC Federal Trust Bank reserve segregation; BNY Mellon custody; Fed master account access |
| **USDe** | Synthetic Basis Carry | Ethena Labs | Ethereum, Arbitrum, Base, Solana | Delta-neutral spot ETH + short ETH perpetual futures |
| **sUSDS** | Decentralized Savings | Sky (MakerDAO) | Ethereum Mainnet | Tokenized Treasuries, Maker stability fees; 5.50% native savings yield |

---

## 2. Flashloan Fee & Profitability Hurdle Comparison

*Hurdle Formula: $H = \text{Fee}_{\text{flash}} + \text{Fees}_{\text{swaps}} + \text{GasCost}$. Zero balance-sheet executions require Net Profit $> H$.*

| Protocol Venue | Flashloan Fee Rate | Fee on $1,000,000 Borrow | Reentrancy Guard Model | Capital Capacity Gate |
|---|---|---|---|---|
| **Morpho Blue** | **0.00% (0 bps)** | **$0.00** | Flash loan callback `onMorphoFlashLoan` | Capped by `token.balanceOf(singleton)` |
| **Uniswap v4** | **0.00% (0 bps)** | **$0.00** | Transient storage `unlock()` frame | Capped by total pool liquidity across all ticks |
| **Balancer v2/v3** | **0.00% (0 bps)** | **$0.00** | Vault callback `receiveFlashLoan` | Capped by Vault token reserves |
| **Fluid (Instadapp)** | Dynamic (0.01%–0.03%) | $100.00 – $300.00 | Internal liquidity reentrancy lock | Capped by unborrowed liquidity layer reserve |
| **Aave V3** | **0.05% (5 bps)** | **$500.00** | V3.8 reentrancy carve-out callback | Capped by Pool available cash balance |
| **XRPL XLS-84d (Proposed)**| **0.05% (5 bps)** | **$500.00** | `tfAllOrNothing` BatchV1_1 rollback | Capped by XLS-65 Single-Asset Vault reserves |

---

## 3. Sub-Block MEV & Latency Telemetry (Live Verification)

| Network | Block Time | Sub-Block Preconfirmation | MEV Mechanism | Rebalancing / Liquidation Strategy |
|---|---|---|---|---|
| **Arbitrum One** | ~250ms | Sequencer Fast Feed (<50ms) | Priority Gas Auction (PGA, 97% to DAO) | Stream Fast Feed over WebSocket; bid PGA tip on high-margin liquidations |
| **Base** | 2,000ms | Flashblocks (200ms sub-blocks) | Rollup-Boost builder auction | Subscribe to 200ms sub-block stream; submit via private RPC bundle |
| **Robinhood Chain**| 100ms | FIFO Orbit Nitro | Strict First-In First-Out (0 front-running) | Low-latency socket connection; zero priority tip required |
| **XRPL** | 3,400ms | Consensus Round (Ledger Close) | Canonical deterministic transaction ordering | Submit `BatchV1_1` transaction with `tfAllOrNothing` flag |

---

## 4. Incident Classification & Lessons Learned

| Incident / Date | Protocol Involved | Loss / Impact | Incident Class | Root Cause & Workspace Guard |
|---|---|---|---|---|
| **FlashLoopAdapter (Oct 2026)** | Third-party Aave integrator | ~$3.2M drained | **Periphery (Integrator)** | Forged Gnosis Safe `isModuleEnabled` check; contract accepted caller-chosen router and calldata. **Guard:** Never trust unvalidated execution callbacks. |
| **Resolv USR (Mar 2026)** | Morpho Vaults | Collateral stress | **Collateral (Asset Depeg)** | Sub-collateral depeg in high-LLTV vault. Zero Morpho Blue core contract failure. **Guard:** Limit exposure to unlisted or synthetic collateral. |
| **AlphaUSDC Delta V2 (Jun 2026)**| Morpho Vault | ~$18M bad debt | **Curator Failure** | Vault curator allocated funds to illiquid borrow market without verifying oracle depth. **Guard:** Rule #05 mandatory 48h curator timelock. |
| **Stylus Activation Pause (Arbitrum)**| Arbitrum One | Deployment failure | **Protocol Governance** | `ArbOwner.setWasmActivationGas = 2^64 - 1` set during security review. **Guard:** Preflight status check before dispatching deployments. |
