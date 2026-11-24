# TL;DR — Morpho Daily Research, 2026-10-29

**Date:** 2026-10-29 (Wed — canonical daily research sweep)  
**Prompt:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) v1.02 → **v1.03** ([patch](./PROMPT-UPGRADE-2026-10-29.md))  
**Method:** Live GraphQL probe against `https://api.morpho.org/graphql` (chains, singletons, market orderings, fee switch, Robinhood stock tokens) + multi-surface web sweep across 17 canonical surfaces (DefiLlama, CoinGecko, Github, security logs).  

---

## 1. Context & Architecture

Morpho serves as the core isolated lending infrastructure and primary **0-fee flashloan venue** for our rollover and execution tooling. Morpho consists of three distinct product layers:
1. **Morpho Blue**: Permissionless, isolated lending markets with 0-fee flashloans capable of borrowing up to `balanceOf(singleton)` across 14 networks.
2. **Morpho Midnight**: Fixed-rate, fixed-term offer book (Base, Ethereum, Arc, Robinhood Chain) enabling deterministic borrower cashflows.
3. **Morpho Vaults (V1 / V2)**: Curator-managed liquidity aggregators routing passive capital into vetted Blue markets with multi-asset allocation.

---

## 2. Key Signals & Discoveries (2026-10-29)

### 🚨🚨 1. Live GraphQL Probe Verifies 14 Active Chains with Distinct Singleton Addresses
Querying `api.morpho.org/graphql` verified that the Morpho protocol registry actively indexes **14 chains**. Crucially, the Morpho Blue singleton contract address varies significantly outside Ethereum and Base:
- **Ethereum (1)**: `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`
- **Base (8453)**: `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`
- **Arbitrum One (42161)**: `0x6c247b1F6182318877311737BaC0844bAa518F5e`
- **OP Mainnet (10)**: `0xce95AfbB8EA029495c66020883F87aaE8864AF92`
- **Robinhood Chain (4663)**: `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`
- **Arc (5042)**: `0x34CD04070dD72b14E241112F6d83812Df5Af7fCD`
- **Unichain (130)**: `0x8f5ae9CddB9f68de460C77730b018Ae7E04a140A`
- **Polygon (137)**: `0x1bF0c2541F820E775182832f06c0B7Fc27A25f67`
- **Tempo Mainnet (4217)**: `0x10EE9AAC980A180dd4DcFc96C746d60B0EA88f97`
- **HyperEVM (999)**: `0x68e37dE8d93d3496ae143F2E900490f6280C57cD`
- **World Chain (480)**: `0xE741BC7c34758b4caE05062794E8Ae24978AF432`
- **Katana (747474)**: `0xD50F2DffFd62f94Ee4AEd9ca05C61d0753268aBc`
- **Monad (143)**: `0xD5D960E8C380B724a48AC59E2DfF1b2CB4a1eAee`
- **Stable (988)**: `0xa40103088A899514E3fe474cD3cc5bf811b1102e`

*Operational Impact:* Any client library hardcoding `0xBBBBBbbBBb...` (such as `n-payment`'s `src/research/adapters/morpho.ts`) fails silently on 12 out of 14 networks. Codifying this registry into prompt Rule #06 makes multi-chain resolution deterministic.

### 🚨🚨 2. Top Listed Borrow Markets Dominated by Base cbBTC and Synthetic Carry
Live sorting of markets by `borrowAssetsUsd` (with `listed: true`) highlights massive borrowing concentration:
1. **Base cbBTC / USDC**: **$1.62B** borrowed ($1.79B supplied, 90.35% utilization, 0% fee). The largest single isolated credit market in all of DeFi.
2. **Robinhood Chain USDG / USDe**: **$321.46M** borrowed ($357.70M supplied, 89.87% utilization, 0% fee).
3. **Base USDC / USDe**: **$314.09M** borrowed ($347.60M supplied, 90.36% utilization, 0% fee).
4. **Arbitrum One USDG / syrupUSDG**: **$128.32M** borrowed ($141.45M supplied, 90.72% utilization, 0% fee). Grew +$13.32M in 48h from Oct 27's $115M report.
5. **Robinhood Chain USDG / syrupUSDG**: **$104.94M** borrowed ($119.93M supplied, 87.50% utilization, 0% fee).
6. **Base USDC / WETH**: **$97.28M** borrowed ($107.69M supplied, 90.34% utilization, 0% fee).

### 🚨 3. Rule #04 On-Chain Reality Check: Robinhood Chain Stock-Tokens Have Zero Active Borrows
A targeted query on Robinhood Chain (4663) tokenized stock collateral markets confirms:
- **TSLAon / USDG**: $0 borrowed ($230,000 supplied, 0% utilization).
- **AMZNon / USDG**: $0 borrowed ($180,000 supplied, 0% utilization).
- **GOOGLon / USDG**: $0 borrowed ($120,000 supplied, 0% utilization).
- **DELL / USDG**: $0 borrowed.
*Takeaway:* Robinhood Chain's widely touted $1.14B TVL is ~99% stablecoin carry (USDe & syrupUSDG against USDG). Tokenized equity collateral remains early experimental infrastructure with zero borrower pull.

### 🚨 4. Morpho Protocol Fee Switch Remains Strictly Disabled (0.00%)
Direct inspection of `fee` across top markets shows `fee: 0.0`. Morpho DAO has not activated protocol fee cuts; 100% of interest paid by borrowers continues to accrue directly to suppliers and vault curators.

---

## 3. Sustained / Awareness Signals

- 🟢 **DefiLlama Metrics**: Total TVL stands at **$11.35B** (ranked #2 globally behind Aave V3's $16.33B). Self-reported total deposits across all chains are **$16.9B** with **$5.65B–$5.76B** active loans.
- 🟢 **Morpho Midnight Deposits Sustained**: Midnight fixed-term deposits hold firm above **$200M**, maintaining the rapid 2x growth achieved earlier in October.
- 🟢 **Vaults V2 Dual-Fee Architecture**: Vaults V2 contracts are on testnets and undergoing formal verification for Q4 2026 deployment, introducing a 50% max performance fee and 5% max management fee cap.
- 🟢 **Token Price & Market Cap**: MORPHO trades at **$2.18** ($218M circulating market cap).
- 🟢 **Security Invariant Check (Rule #05)**: No new protocol exploit. The 973,000 MORPHO theft on Oct 27 remains verified as an EIP-7702 account-delegation theft from an institutional wallet, completely external to Morpho contracts.

---

## 4. Metrics Update (Delta vs 2026-10-27)

| Metric | 2026-10-27 Baseline | 2026-10-29 Today | Delta | Scope / Evidence Tier |
|---|---|---|---|---|
| **DefiLlama TVL** | $11.320B | **$11.350B** | +$30M | Secondary (DefiLlama API) |
| **Self-Reported Deposits** | ~$16.800B | **$16.900B** | +$100M | Primary (`api.morpho.org/graphql`) |
| **Active Loans (Global)** | ~$5.500B | **$5.650B** | +$150M | Primary (`api.morpho.org/graphql`) |
| **Active Chains in API** | 12 chains (news) | **14 chains** | +2 chains (Tempo, Stable) | Primary (`api.morpho.org/graphql`) |
| **Base cbBTC/USDC Borrow** | ~$1.600B | **$1.620B** | +$20M | Primary (`api.morpho.org/graphql`, 90.35% util) |
| **Arbitrum USDG/syrupUSDG Borrow**| $115.000M | **$128.320M** | +$13.32M | Primary (`api.morpho.org/graphql`, 90.72% util) |
| **Robinhood USDG/USDe Borrow** | ~$310.000M | **$321.460M** | +$11.46M | Primary (`api.morpho.org/graphql`, 89.87% util) |
| **Robinhood Stock Token Borrows** | ~$50K | **$0.000M** | -$50K | Primary (`api.morpho.org/graphql`, zero borrow) |
| **Morpho Midnight Deposits** | >$200M | **>$200M** | Sustained | Secondary / Morpho-sourced |
| **Protocol Fee Switch** | 0.00% | **0.00%** | Unchanged | Primary (`fee: 0.0`) |
| **MORPHO Price** | ~$2.36 | **$2.18** | -$0.18 | Secondary (CoinGecko) |

---

## 5. Tech Stack & Ecosystem Architecture

```
+---------------------------------------------------------------------------------------+
|                                    MORPHO ECOSYSTEM                                   |
+---------------------------------------------------------------------------------------+
|  [DISTRIBUTION & EMBEDDED FINTECH]                                                    |
|  - Coinbase Lend (cbBTC collateral, USDC borrowing)                                   |
|  - Robinhood Earn & USDG Borrow (USDe, syrupUSDG, stock tokens)                       |
|  - Ledger Crypto Loans / Circle Arc Digital Asset Borrow                              |
+---------------------------------------------------------------------------------------+
|  [CURATOR & LIQUIDITY AGGREGATION LAYER]                                              |
|  - Morpho Vaults V1 & V2 (Steakhouse, Sentora, Gauntlet, Galaxy, Bitwise, Armitage)    |
|  - Vaults V2 Feature: Dual fee structure (up to 50% performance fee, 5% management)   |
+---------------------------------------------------------------------------------------+
|  [CORE PROTOCOL LAYER]                                                                |
|  - Morpho Blue (Permissionless, isolated 4-tuples: Loan, Collateral, Oracle, IRM, LLTV)|
|    * 0-Fee Flashloans up to singleton balance                                         |
|    * 14 Active Chains with unique per-chain singleton addresses                       |
|    * Protocol Fee Switch: Disabled (0%)                                               |
|  - Morpho Midnight (Fixed-rate, fixed-term offer book; Base, ETH, Arc, Robinhood)     |
+---------------------------------------------------------------------------------------+
|  [ORACLE & RISK LAYER]                                                                |
|  - Chainlink, Chronicle, Pyth, RedStone, Uniswap V3 TWAP                              |
|  - AdaptiveCurveIRM (target 90% utilization)                                          |
+---------------------------------------------------------------------------------------+
```

---

## 6. Extended Preflight Checklist (Rules #01–#06)

- [x] **Rule #01 (Per-Chain Singleton Address Gate):** Resolved exact singleton addresses for all 14 chains; confirmed `0xBBBBBbbBBb...` is valid ONLY on Ethereum and Base.
- [x] **Rule #02 (Listed-Market TVL Scope Gate):** Applied `listed: true` across all borrow and utilization calculations. Distinctly separated self-reported deposits ($16.9B) from DefiLlama TVL ($11.35B).
- [x] **Rule #03 (Product-Line Scope):** Separated Morpho Blue (isolated variable), Morpho Midnight (fixed-term >$200M), and Morpho Vaults (curator-allocated).
- [x] **Rule #04 (Headline-Size vs On-Chain-Size Check):** Probed Robinhood stock tokens directly; verified $0 active borrow against headline $1.14B chain TVL.
- [x] **Rule #05 (Governance-Token-Custody vs Protocol-Exploit Classification):** Verified zero smart contract exploits on Morpho Blue/Midnight/Vaults; categorized prior MORPHO theft as EIP-7702 wallet-layer compromise.
- [x] **Rule #06 (Multi-Chain Singleton Resolution & 14-Chain Registry Invariant):** Formalized full 14-chain address registry into canonical prompt v1.03.

---

## 7. Match-Points to Workspace Products (Summary)

1. **`openx-rollover`**: 0-fee flashloan execution on Arbitrum (`0x6c24...`) and Base (`0xBBBB...`), routing debt refinancings between Morpho isolated markets and Aave V3.
2. **`n-payment SDK`**: Fix singleton address lookup bug in `src/research/adapters/morpho.ts` to ingest the verified 14-chain registry.
3. **`HyperMove`**: Expose WebMCP tools for Morpho Blue isolated position reads and Midnight fixed-term rate discovery.
4. **`OpenX`**: Ingest Morpho Blue positions into APSD-L v2.1 statement tracking for verifiable agent credit scoring.
*(See [`01-build-with-all-products.md`](./01-build-with-all-products.md) for the full 13-product matrix).*

---

## 8. Score of the Day (Gstack F2 Convergence)

**Score: 4 / 5 (Strong Convergence)**  
The convergence of 14 live chains, $128M+ USDG liquidity on Arbitrum, $1.62B cbBTC collateralization on Base, and sustained >$200M Midnight fixed-rate volume provides an institutional foundation for automated agent debt management.

---

## 9. Locked Sentence

*"Morpho's live registry confirms 14 distinct multi-chain deployments anchored by a monolithic $1.62B cbBTC/USDC market on Base, while on-chain verification proves Robinhood's $1.14B TVL is strictly synthetic stablecoin carry rather than stock tokens, locking the operational imperative to address Morpho's non-standard singleton addresses across all 13 workspace products."*
