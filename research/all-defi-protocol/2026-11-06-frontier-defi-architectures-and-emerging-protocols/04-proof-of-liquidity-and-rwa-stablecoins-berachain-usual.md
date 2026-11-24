# 04 -- Proof of Liquidity & Sovereign RWA Stablecoins: Berachain and Usual Money

> **Session:** [`2026-11-06-frontier-defi-architectures-and-emerging-protocols`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  

---

## 1. Berachain: Proof of Liquidity (PoL) and the Tri-Token Economy

Berachain breaks the historical disconnect between Layer 1 network security and application-layer liquidity. In Proof of Stake (PoS), validators lock native capital (ETH, SOL), sequestering it away from DeFi pools and creating capital inefficiency. Berachain's **Proof of Liquidity (PoL)** directly binds consensus security to DEX and lending liquidity.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              BERACHAIN POL FLYWHEEL                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ The Tri-Token Model ]                                                               │
│  • BERA: Native gas token used for transaction fees                                    │
│  • BGT (Bera Governance Token): Non-transferable token earned exclusively by LPs       │
│  • HONEY: Over-collateralized decentralized stablecoin (unit of account)               │
│                                       │                                                │
│                                       ▼                                                │
│  [ Step 1: Users Provide Liquidity to Core dApps ]                                     │
│  • BEX (Native Balancer-style AMM)                                                     │
│  • BEND (Native CDP Lending Protocol)                                                 │
│  • BERPS (Native Perpetual Leverage Platform)                                         │
│                                       │                                                │
│                                       ▼                                                │
│  [ Step 2: LPs Stake LP Tokens in Reward Vaults to Earn BGT ]                         │
│  • BGT cannot be purchased on market; it is strictly earned through active liquidity   │
│  • BGT can be burned 1:1 for BERA (one-way ratchet)                                    │
│                                       │                                                │
│                                       ▼                                                │
│  [ Step 3: BGT Holders Delegate Voting Weight to Validators ]                          │
│  • Validators with high BGT delegation propose new blocks                              │
│  • Block proposers direct network BGT inflation to specific Reward Vaults ("Bribes")   │
│  • Protocols bribe validators to direct BGT emissions to their specific token pools    │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### A. The BGT Governance Monopoly
- **Non-Transferable Power:** BGT cannot be transferred or traded on DEXs. This prevents predatory capital from buying governance control. Voting power belongs strictly to the actors providing liquidity to Berachain.
- **The Bribe Marketplace:** Protocols building on Berachain deposit incentives ("bribes") into validator bribe contracts. Validators route their block emission allocation to reward vaults offering the highest yield per BGT vote, generating a sustainable, competitive yield layer for LPs.

### B. Boyco: Pre-Launch Liquidity Bootstrapping
To eliminate the classic cold-start liquidity problem, Berachain deployed **Boyco** (collaborating with Royco and Enso). Over $2 Billion in liquid staking tokens, tokenized BTC, and stablecoins were deposited into pre-launch vaults on Ethereum, committing capital to Berachain's native Reward Vaults from genesis block #0.

---

## 2. Usual Money: Decentralized Sovereign RWA Stablecoins (USD0 / USD0++)

Traditional stablecoin issuers (Tether, Circle) collect billions of dollars in interest on US Treasury reserves, keeping 100% of the yield as corporate profit while passing 0% to the users holding USDT or USDC. **Usual Money** disrupts this rent extraction by redistributing 100% of underlying Treasury yields and protocol governance directly to stablecoin holders.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                USUAL MONEY ARCHITECTURE                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ Real-World Asset (RWA) Collateral ]                                                 │
│  • Backed exclusively by very short-term US Treasury bills (BlackRock BUIDL, Ondo OUSG)│
│  • Bankruptcy-remote institutional custody (regulated fiduciary accounts)              │
│                                       │                                                │
│                                       ▼                                                │
│  [ USD0 (Liquid Stablecoin Unit) ]                                                     │
│  • Minted 1:1 against verified RWA collateral                                          │
│  • Fully pegged, non-rebasing transactional token                                      │
│                                       │                                                │
│                                       ▼                                                │
│  [ USD0++ (Liquid Staking Bond Variant) ]                                              │
│  • Users stake USD0 to mint USD0++ (4-year bond mechanism with secondary market liquidity)│
│  • Earns 100% of underlying Treasury yield paid out in USUAL governance tokens         │
│  • Early unbonding supported via secondary market liquidity pools without penalty      │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Strategic Implications for Cross-Chain Money Markets
- **Primacy of Yield-Bearing Collateral:** Protocols like Morpho Blue, Fluid, and Euler v2 are aggressively adopting `USD0` and `USD0++` as primary collateral. Borrowers can hold appreciating Treasury-backed yield while borrowing operational liquidity against it.
- **Counterparty Immunity:** Because USD0 is backed by verifiable on-chain institutional Treasury tokens (rather than commercial paper or opaque offshore bank accounts), it offers the highest solvency assurances for autonomous agent treasuries.

---

## 3. Builder Takeaways for Workspace Products

- **`n-payment` HONEY & USD0 Payment Rails:** Add native support for Berachain's HONEY and Usual's USD0. Provide merchant checkout endpoints allowing customers to pay with yield-bearing stablecoins while merchants receive instant settlement.
- **`HyperMove` Berachain Reward Vault Tooling:** Build an MCP tool allowing AI agents to query BGT bribe yields across BEX pools and automatically re-delegate BGT to the highest-yielding validator.
- **`openx-rollover` BEND & USD0 Debt Sentinel:** Monitor loans backed by USD0++ on Morpho and BEND. Calculate real-time yield accrual to offset borrowing costs dynamically.
