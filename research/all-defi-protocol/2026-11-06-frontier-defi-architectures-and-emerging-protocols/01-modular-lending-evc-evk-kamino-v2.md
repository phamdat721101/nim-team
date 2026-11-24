# 01 -- Modular Lending Architecture: Euler v2 (EVC + EVK) and Kamino Lend v2

> **Session:** [`2026-11-06-frontier-defi-architectures-and-emerging-protocols`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  

---

## 1. Euler v2: Deconstructing the Ethereum Vault Connector (EVC) & Euler Vault Kit (EVK)

Euler v2 represents one of the most mathematically elegant and modular architectures in modern DeFi. Instead of building another monolithic lending pool or copying Morpho Blue's single-pair constraint, Euler separates vault creation from cross-vault risk coordination.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              EULER V2 CORE ARCHITECTURE                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ The User / Agent Interface ]                                                        │
│  • Up to 256 virtual sub-accounts per single Ethereum address                          │
│  • Atomic multicalls & gasless batched execution                                       │
│                                       │                                                │
│                                       ▼                                                │
│  [ Ethereum Vault Connector (EVC) - Immutable Coordination Primitive ]                 │
│  • Universal Collateral Linking: Vault A recognizes shares of Vault B as collateral    │
│  • Global Account Solvency Status Queries (`isAccountStatusOk`)                        │
│  • Transient Flash Liquidity & Refinancing Frame                                      │
│                                       │                                                │
│                  ┌────────────────────┴────────────────────┐                           │
│                  ▼                                         ▼                           │
│  [ EVK Core Vaults (Institutional) ]     [ EVK Edge Vaults (Permissionless) ]          │
│  • Single underlying asset (ERC-4626)    • Exotic assets (LSTs, LRTs, RWA)             │
│  • Governed oracles & conservative LTV   • Custom interest rate curves & oracles       │
│  • Borrow logic built-in                 • Non-yielding escrow collateral containers   │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### A. The Euler Vault Kit (EVK)
The EVK is an open factory system that standardizes single-asset tokenized credit:
- **ERC-4626 Extension:** Each EVK vault natively implements ERC-4626 tokenized shares, adding borrowing functions (`borrow`, `repay`, `pullDebt`). Lenders receive standard ERC-4626 shares that can be transferred, used as collateral elsewhere, or held for yield.
- **Single-Asset Risk Isolation:** Every vault is dedicated to exactly one ERC-20 token. Bad debt incurred by a borrower in an exotic memecoin or illiquid LRT vault cannot touch depositors in the USDC Core Vault.
- **Permissionless Parameter Configuration:** Anyone can launch an EVK vault by declaring:
  - *Oracle Feed:* Multi-oracle routing (Chainlink, Pyth, RedStone, Chronicle, Uniswap TWAP).
  - *Interest Rate Model:* Kinked piecewise linear curves or dynamic PID utilization controllers.
  - *Borrowing Caps & LTV:* Configurable collateral factors and liquidation penalties.

### B. The Ethereum Vault Connector (EVC)
The EVC is the foundational, immutable ledger that coordinates composability across EVK vaults:
- **Cross-Vault Collateral Recognition:** A user supplies WETH to Vault A (earning supply interest) and links Vault A shares as valid collateral inside Vault B via the EVC, borrowing USDC from Vault B.
- **Controller Lock Enforcement:** When an account borrows from a vault, that vault becomes the account's active "controller." If the user attempts to withdraw or transfer collateral from Vault A, the EVC queries the controller vault (`VaultB.isAccountStatusOk(user)`). If the withdrawal would cause a shortfall, the transaction reverts atomically.
- **256 Virtual Sub-Accounts:** Every address has access to virtual sub-accounts (`address ^ salt`). An autonomous agent can run an aggressive 10x leveraged carry trade on sub-account 1 while keeping long-term treasury deposits safe on sub-account 0, without deploying separate smart contract wallets or spending extra gas on account creation.
- **Native Batched Refinancing:** The EVC supports native multicalls and transient flash liquidity, allowing agents to repay loans, swap collateral, and borrow from a cheaper lender in one single transaction frame without external flashloan adapters.

---

## 2. Kamino Lend v2: Modular Vault Infrastructure on Solana

On high-throughput Solana, Kamino Lend v2 introduces a two-tier architecture that mirrors institutional wealth management:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                             KAMINO LEND V2 (SOLANA)                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ Vault Layer (Automated Earn Vaults) ]                                               │
│  • Single-token deposits (e.g. USDC, SOL, JitoSOL)                                     │
│  • Appreciating share-price NAV mechanics (`kvUSDC`, `kvSOL`)                          │
│  • Continuous interest auto-compounding without harvest txs                            │
│  • Curated by risk managers (Steakhouse Financial, Re7 Labs, MEV Capital)             │
│                                       │                                                │
│                                       ▼                                                │
│  [ Market Layer (Isolated Lending Reserves) ]                                          │
│  • Isolated asset pairs with dedicated liquidation thresholds                          │
│  • Automated leverage & debt looping primitives                                        │
│  • Sub-second liquidation triggers executed via Jito MEV bundles                       │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### A. The Appreciating Share-Price NAV Model
Unlike legacy lending markets that mint a rebasing `aToken` or require periodic compounding transactions, Kamino v2 Earn Vaults operate on a pure Net Asset Value (NAV) share-price model:
$$\text{Share Price}_t = \frac{\text{Total Underlying Assets}_t}{\text{Total Vault Shares Issued}_t}$$
- When borrowers repay interest across the underlying reserves, $\text{Total Underlying Assets}$ increases while shares remain fixed.
- Depositors redeem shares at an ever-increasing exchange rate, eliminating taxable dividend events and saving Solana compute units.

### B. Curated Multi-Reserve Allocation
Vault curators dynamically route vault capital across Kamino's underlying isolated reserves based on utilization, risk models, and target yield. If an isolated reserve reaches its borrowing cap or displays oracle divergence, the curator algorithmically pulls capital back into conservative reserves within a single block.

---

## 3. Builder Takeaways for Workspace Products

- **`openx-rollover` Refinancing Module:** Integrate Euler v2 EVC multicall interfaces. When an Aave or Morpho loan approaches liquidation, use EVC's internal flash liquidity to repay and migrate debt to an Euler Core Vault in 1 atomic transaction.
- **`n-payment` Sub-Account Isolation:** Utilize EVC sub-accounts for autonomous agent payment sessions. Granting spending allowances on sub-account 42 guarantees that the agent's main treasury on sub-account 0 can never be drained, even if an API key is compromised.
- **`payment-skill` Kamino NAV Backtester:** Add a read-only backtester tracking `kvUSDC` share price appreciation vs Morpho Blue USDC lending APY to identify cross-ecosystem yield dislocations.
