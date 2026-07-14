# 05 — Technical comparison: XRPL vs Ethereum / Solana / Sui / Aptos / Cosmos-SDK / Bitcoin / Stellar

**Date:** 2026-06-12  ·  **Method:** primary-source XRPL (this session) + cross-chain knowledge synthesized from prior bd-team sessions (n-payment v0.22-0.25 + arb-loop + OpenLoop + Frax + Celo + NEAR + Stellar)  ·  **Purpose:** lock the technical-differentiation argument that powers Anchor 1-4 partner DMs and grant pitches

## The 11-row matrix

| # | Dimension | XRPL | Ethereum L1 | Solana | Sui | Aptos | Cosmos-SDK chain | Bitcoin | Stellar |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Consensus** | XRPL FBA (UNL-based, 80% threshold) | PoS via Casper FFG + LMD-GHOST | PoH + Tower BFT (PoS) | Mysticeti DAG (PoS) | DiemBFT v4 (PoS) | Tendermint BFT (PoS) | PoW (Nakamoto consensus) | Stellar Consensus Protocol (FBA, similar to XRPL) |
| 2 | **Time to finality** | 3-5 s (deterministic, no re-org) | ~12 min for "finalized" (12-15 s for "head") | 0.4-1 s (probabilistic) | 0.4-0.6 s (deterministic, sub-second) | 0.5 s (deterministic) | ~1-6 s (deterministic) | ~60 min (6 confirmations) | 5 s (deterministic) |
| 3 | **Throughput (real, not theoretical)** | ~1500 TPS realistic, 65 000 burst | ~25 TPS (L1 only) | ~3 000-4 000 real, 50 000+ peak | ~5 000-10 000 real | ~10 000+ peak | ~1 000 typical | ~7 TPS | ~1000 TPS |
| 4 | **Median tx fee** | $0.0002 | $0.05-$5 (L1) | $0.0001-$0.001 | $0.001 | $0.0005 | varies per chain | $1-$15 | $0.000005 |
| 5 | **Native programmability** | Typed transactions (no Turing-complete) — 50+ types | EVM (Solidity, Vyper) | Sealevel (Rust + C SBF) | Move | Move | CosmWasm (WASM) or native SDK modules | Bitcoin Script (constrained) | Soroban (WASM, Rust) |
| 6 | **Native fungible-token primitive** | **MPT (XLS-33) + Trustlines** — protocol-level, 0.2 XRP reserve | ERC-20 (contract) | SPL Token + Token-2022 (program-level) | Coin\<T> + Move (object-level) | Aptos FA + Coin (Move-level) | bank module (chain-level) — denoms | None (uses Omni / Counterparty layer) | SAC (Stellar Asset Contract) + classic assets |
| 7 | **Native compliance toggles (lock + clawback + KYC + supply cap)** | **Yes — MPT flags + Permissioned Domain (live)** | No native — needs ERC-3643 / Tokeny suite | Token-2022 extensions (Permanent Delegate + Confidential Transfer + Default Account State) | Move policy (case-by-case) | Move policy | Wasm contract case-by-case | No | SEP-8 + classic-asset clawback |
| 8 | **Native escrow** | **Yes — XLS-85 covers XRP + trustline + MPT** (live Nov 2025) | Contract-by-contract | SPL Token vault programs | Move-native object timeouts | Move-native | Wasm-contract-by-contract | No (timelock script) | Native claimable balances |
| 9 | **Native AMM** | **Yes — XLS-30d (constant-product) + XLS-547 (4 curves draft)** | Uniswap / Curve / Balancer / etc. (contracts) | Raydium / Orca / Phoenix (programs) | Cetus / Aftermath / DeepBook (Move modules) | PancakeSwap / Pontem | Osmosis (chain-specific) | None | SDEX (orderbook) — no native AMM but Soroban DEXes emerging |
| 10 | **Smart-contract risk surface** | **None at L1** (typed tx only); Hooks/EVM via sidechains | Massive (every contract is custom Solidity) | Significant (every program is custom Rust) | Smaller (Move type-safety) | Smaller (Move type-safety) | Significant for Wasm | None at L1 | Smaller (Soroban + classic assets compose) |
| 11 | **MEV exposure** | **Minimal** — federated consensus, no priority bidding, deterministic ledger close | Significant (priority gas auctions) | Significant (Jito tips + bundle leader auctions) | Reduced (Mysticeti + native batching) | Reduced (DiemBFT) | Varies | None | Minimal (no priority bidding) |

## Where XRPL is uniquely strong (the 5 architectural moats)

### 1. Federated consensus with deterministic finality

XRPL halts rather than forks. Combined with 3-5s ledger close, this means **no re-org risk for institutional FIs**. Once a tx lands in a validated ledger, it is final. The Stellar SCP shares this property; Ethereum, Solana, Cosmos all have probabilistic finality requiring confirmation depth.

For an FI auditor, the difference is "we waited for finality" vs "we waited for sufficient confirmation depth." XRPL audits cleanly into the first language; PoS chains generally don't.

### 2. Typed transactions (no L1 smart contracts)

Every tx is one of ~50 types defined in the protocol. There is **no surface area** for a contract bug to drain millions. The Tornado Cash / Curve / FRAX-on-Ethereum / Wormhole bridge / Ronin bridge / Nomad bridge / dYdX / Mango Markets / FTX-on-Solana hacks of 2022-2024 are categorically impossible against XRPL primitives — because XRPL primitives are protocol-level audited C++, not user-deployed code.

The trade-off: **less expressiveness**. This is the right trade for institutional finance and the wrong trade for general-purpose dApps. Hence sidechains (XRPL EVM via Axelar, Xahau Hooks).

### 3. Sub-cent fees with native fungible + non-fungible + escrow + AMM + vault primitives

The cost stack on XRPL for issuing, holding, transferring, escrowing, and trading tokens is roughly:

| Action | XRPL | Ethereum (Mainnet) |
|---|---|---|
| Mint a fungible token | $0.05 reserve + $0.0002 tx | $50-$200 deploy + $1-$5 mint |
| Hold a fungible token | $0.05 reserve | gas-free until transfer |
| Transfer a fungible token | $0.0002 | $0.50-$5 |
| Escrow a fungible token | $0.05 reserve + $0.0002 | $5-$20 (deploy escrow contract once + per-use) |
| Trade on built-in AMM | $0.0002 | $5-$50 swap |

XRPL is **100-1000× cheaper per unit operation** for the institutional-finance op set. For high-frequency micropayments (agentic AI calling thousands of paid tools per day), the XRPL economics are at least an order of magnitude better than even Solana, because XRPL has no "compute units" concept — fee is a flat per-tx number.

### 4. Cross-currency Payment in one tx (atomic multi-hop swap + send)

The XRPL `Payment` transaction with cross-currency paths is the killer primitive nobody else has packaged this cleanly. One signed tx:
- Source has XRP
- Destination wants RLUSD
- rippled finds a path via AMM/DEX/MPT pools
- Tx executes the full route atomically
- If path fails, tx fails (no partial-state corruption)

On Ethereum, the equivalent is "1inch / Uniswap router / 0x router via aggregator" — which means multiple contract calls, multiple gas costs, and the path discovery happens off-chain (vs on-chain rippled path-find).

### 5. Native primitives compose orthogonally (no contract-pair dependency hell)

On XRPL, MPT + Vault + AMM + Escrow + DEX + Oracle + DID + Permissioned Domain all compose **at the protocol level**. There is no notion of "this AMM contract supports only ERC-20 V1; you need to deploy a wrapper to use ERC-3643." Every primitive accepts any asset (XRP, trustline, MPT) by type.

On Ethereum, the practical reality is that ERC-3643 RWAs cannot trade on Uniswap V3 because Uniswap V3 has no compliance hook. The composability looks great in theory but breaks at the regulated-asset layer in practice.

## Where XRPL is uniquely weak (the 4 architectural debts)

### 1. No L1 smart contracts

If you want to deploy a custom AMM curve, a custom auction, a novel privacy primitive, an order-flow auctioneer, you cannot do it on L1. You go to XRPL EVM Sidechain (Solidity) or Xahau Hooks (small sandboxed C++). This is the right trade for finance ops and wrong for novel dApp builders.

### 2. UNL is semi-permissioned

Validator inclusion in the default UNL is curated (XRPLF + Coil + Bitso + community + universities + a few more). This is decentralized in the FBA sense (you can choose your own UNL) but practically most servers run the default UNL. Critics call this "centralized"; defenders call it "federated."

For our agentic-payment use case, this is a non-issue — every chain we sit on (Ethereum / Solana / Sui / Cosmos / Stellar) has effective validator centralization at some layer.

### 3. Smaller developer ecosystem outside Ripple

XRPL has ~10× fewer developers than Ethereum and ~3× fewer than Solana. xrpl.js exists but has fewer downloads, fewer Stack Overflow questions, fewer Reddit posts. This is the **gap our 2026-06-11 Tequ-playbook session is designed to close** in Vietnamese-language space, and where MPT-anchored npm tooling (this session's Anchor 1) is the cleanest contribution.

### 4. Limited DeFi-native primitives compared to Ethereum

XRPL has no native lending until XLS-13 Lending Protocol activates (currently in voting). No native perps. No native options. No native vaults beyond the single-asset XLS-65.

That said: **for the regulated-asset / RWA / paid-MCP / agentic-payment subset**, XRPL has more native primitives than any other chain. Specialization, not breadth.

## The decision matrix (when to use which chain)

| Use case | Best chain | Why |
|---|---|---|
| Agentic micropayments (paid tools, MCP) | **XRPL** + EVM-side fallback | sub-cent fees + MPT metadata + atomic cross-currency + MPT-as-asset for XLS-x402 |
| RWA tokenization (T-bills, real-estate, credit) | **XRPL MPT** | native compliance + immutable metadata + 100× cheaper per issuance |
| Stablecoin issuance | XRPL MPT (institutional) or Ethereum (DeFi composability) | trade-off: compliance vs DeFi reach |
| Custom AMM curves | Ethereum + Sui + Solana | no L1 smart contracts on XRPL until EVM Sidechain |
| Privacy-preserving compute | Sui (Seal/MemWal/Walrus) + Fhenix (CoFHE) + Solana Token-2022 Confidential Transfer + XRPL XLS-96 (in dev) | depends on threat model — TEE vs FHE vs ZK |
| High-throughput consumer dApp | Solana + Sui | sub-second finality + low fee + EVM tooling on Sui via Aptos / OPos / etc. |
| Sovereign / app-specific chain | Cosmos-SDK + Initia | sovereignty + IBC |
| Maximally trustless settlement | Bitcoin + Ethereum | longest history of decentralization |
| Cross-currency FX rails | XRPL + Stellar | both have native multi-asset DEX + cross-currency payments |
| Loop-based AI marketplace (per-iter settlement) | Sui (OpenLoop) + Arbitrum (arb-loop) | sub-cent gas + atomic per-iter receipts; XRPL works as pay-rail not as compute layer |

## What this comparison says about our portfolio

Looking at our 6 products:

| Product | Best chain (per matrix) | Currently shipping on |
|---|---|---|
| **n-payment** (multichain agentic payment SDK) | wherever the user/agent already is | 27 chains × 14 protocols (correct) |
| **OpenX** (cognitive memory + brain marketplace) | Sui + Fhenix EVM | Sui + Fhenix (correct) |
| **OpenLoop** (loop-as-product) | Sui | Sui (correct) |
| **arb-loop** (loop-as-product on EVM) | Arbitrum + Fhenix | Arbitrum + Fhenix (correct in v0.0 simple) |
| **Kinetic** (prediction-card agent) | Somnia (validator-consensus AI) | Somnia (correct) |
| **bd-team** (this) | n/a | local + GitHub |

**Validation:** every product is shipping on the technically-best chain for its use case. **Surprise: n-payment is correctly multichain because the agentic-payment use-case needs to meet the user where they are.** The MPT-on-XRPL anchor we add in this session is the **best chain for agentic-payment-on-RWA**, which is the next frontier.

## The locked technical-differentiation sentence

> *XRPL is the only L1 in production that delivers federated-consensus deterministic finality (3-5s, no re-org), sub-cent fees ($0.0002), protocol-native fungible tokens with on-chain compliance (MPT XLS-33 with lock + clawback + KYC + supply cap + immutable metadata), native escrow on those tokens (XLS-85), native AMM on those tokens (XLS-30d/547), atomic cross-currency payments in one tx (rippled path-find), and zero L1 smart-contract risk — all without paying validators, without burning energy, and without slashing. Ethereum has compliance via ERC-3643 contracts but pays $0.50-$5 per transfer. Solana has fast finality but a $700M-of-2024-hacked smart-contract risk surface. Sui has Move type-safety but no protocol-level compliance toggles. Stellar has FBA but no MPT-equivalent. Bitcoin has the strongest decentralization but no native fungible-token primitive at all. The structural moat XRPL holds — protocol-native institutional finance — is exactly the surface n-payment + OpenX + OpenLoop + arb-loop + Kinetic + bd-team's XRPL anchor monetize when an AI agent settles a paid-MCP call against a T-bill MPT for $0.001.*
