# 04 — Web3 Productization: Turning Isolated Loan Rollovers into Commercial Products

> **Session:** 2026-09-19 · **Topic:** Product Strategy, System Architecture, Revenue Models, and GTM for Rollover-Native Web3 Products  
> **Market Context:** Morpho Blue ($4B+ TVL), Euler v2, Silo v2, Pendle Finance ($6B+ Volume), ERC-4626 Vaults

---

## 1. The Market Opportunity: Why Rollovers are the Next DeFi Product Frontier

Isolated lending architectures (Morpho Blue, Euler v2, Silo v2) have permanently fragmented DeFi liquidity into thousands of discrete, immutable 2-token silos. While this protects protocols from systemic contagion, it creates an immense user experience hurdle: **loans are no longer perpetual set-and-forget positions**.

Borrowers face constant maintenance overhead:
1. **Maturity Expiration**: Fixed-yield instruments (Pendle PTs, tokenized bonds) stop earning yield every 90 to 180 days.
2. **Rate Volatility**: Isolated market utilization spikes and crashes, creating massive interest rate divergences ($4\%$ vs. $12\%$) for identical collateral.
3. **Risk Deprecations**: Curators regularly adjust LLTVs and phase out legacy oracles.

Building commercial products that automate, aggregate, and monetize isolated vault loan rollovers represents a multi-billion dollar product frontier in Web3.

---

## 2. Four Core Web3 Product Blueprints

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                             FOUR COMMERCIAL PRODUCT BLUEPRINTS                                   │
├────────────────────────────────┬───────────────────────────────┬─────────────────────────────────┤
│ Product Category               │ Target Audience               │ Core Monetization Engine        │
├────────────────────────────────┼───────────────────────────────┼─────────────────────────────────┤
│ 1. Perpetual Fixed-Yield Vault │ Retail & DAO Treasuries       │ 10% Performance fee on net APY  │
│ 2. Automated Loan Refinancer   │ High-Net-Worth DeFi Borrowers │ 15-25 bps fee on rolled debt    │
│ 3. Institutional RWA Credit    │ Institutions & Asset Managers │ 50-100 bps credit facility fee  │
│ 4. Intent-Based Solver Network │ Market Makers & MEV Solvers   │ Solver gas spread & tip sharing │
└────────────────────────────────┴───────────────────────────────┴─────────────────────────────────┘
```

---

### Product 1: Perpetual Leveraged Fixed-Yield Vaults ("Auto-Roller Vaults")

#### Product Value Proposition
Users want high, predictable fixed yield (e.g. $25\% - 45\%$ APY on stablecoins or ETH) without actively managing maturity dates, calculating health factors, or paying gas to loop positions every quarter.

#### Architecture (ERC-4626 Tokenized Vault)
```
[ User deposits $10,000 USDC ]
              │
              ▼
    [ Perpetual Rollover Vault (ERC-4626) ]
              │
              ├─► Loops deposit into 5x Leveraged PT-sUSDe on Morpho Blue
              │   (Collateral: $50,000 PT; Debt: $40,000 USDC)
              │
              ▼  (At Maturity Date T_0)
    [ Off-Chain Keeper / Automation Bot ]
              │
              ▼  Calls executeRollover() via Flash Loan
    [ Rollover Router settles Old Market & re-invests into New 90-Day PT ]
              │
              ▼
[ Position resets for next quarter; User continues earning ~35% APY without touching wallet ]
```

#### Commercial Economics ($50M Vault TVL Scenario)
- **Gross Yield Generated (Leveraged PT)**: $35.0\%$ APY $\to \$17,500,000 / \text{year}$.
- **Performance Fee**: $10\%$ on net yield $\to \mathbf{\$1,750,000 / \text{year ARR}}$.
- **Management Fee**: $0.50\%$ on AUM $\to \mathbf{\$250,000 / \text{year ARR}}$.
- **Total Product Revenue**: **$\$2,000,000 / \text{year}$** on a single $\$50\text{M}$ vault instance.

---

### Product 2: Autonomous Loan Refinancing Aggregator ("DeFi 1-Click Refinance")

#### Product Value Proposition
Similar to how LendingTree or Rocket Mortgage allows homeowners to refinance their home loans when interest rates drop, the **DeFi 1-Click Refinancer** monitors a borrower's debt across all isolated markets and notifies them when cheaper debt is available.

#### Product UX Flow
1. **Wallet Integration**: User connects wallet (or imports address into Rabby/Phantom).
2. **Telemetry Dashboard**: Scans user's active loans across Morpho, Silo, Euler, and Fluid.
3. **Refinance Opportunity Alert**:
   > *"You are paying 8.4% APR on your $250,000 USDC loan in Morpho Market A. Morpho Market B (Steakhouse) is offering 4.1% APR. Refinancing will save you $10,750 / year. Click to Refinance."*
4. **1-Click Execution**: User signs an EIP-712 Permit2 authorization. The router contract executes the 6-hop flash rollover atomically.

#### Commercial Fee Model
- **Success-Based Switching Fee**: $20\%$ of the first year's interest savings, or a flat $15 \text{ bps}$ of debt volume ($0.15\% \times \$250,000 = \$375.00$).
- **Zero Upfront Cost to User**: The fee is automatically added to the new loan balance or deducted from flash loan surplus.

---

### Product 3: Institutional RWA Revolving Credit Facilities

#### Product Value Proposition
Institutional borrowers (fintechs, hedge funds, credit funds) pledge tokenized Treasury Bills (e.g. Ondo OUSG, BlackRock BUIDL) or tokenized private credit tranches as collateral to draw liquidity. In traditional finance, rolling over a 30-day repo credit line requires days of legal paperwork, wire settlements, and custodial transfers.

#### Web3 Architecture
- **Perpetual Repo Facility**: Institutional borrowers draw against isolated RWA vaults.
- **Automated Rollover Callbacks**: When a 30-day note matures, the issuer issues a series of new on-chain notes. The rollover router uses flash liquidity to redeem the matured note at par and immediately subscribe to the new note series, rolling the debt facility without liquidating underlying reserves.
- **Regulatory Compliance**: Integrates ERC-3643 / permissioned KYC whitelist verification within the rollover router hook.

#### Commercial Economics
- **Facility Origination Fee**: $50 - 100 \text{ bps}$ on credit limit.
- **Annual Maintenance Fee**: $25 \text{ bps}$.
- On a $\$100\text{M}$ private credit facility, this generates **$\$750,000 - \$1,250,000$ in non-speculative revenue**.

---

### Product 4: Intent-Based Rollover Solver Networks (ERC-7683)

#### Product Value Proposition
High-volume institutional debt cannot be rolled through standard public mempools without attracting predatory MEV (sandwich attacks and front-running on collateral swaps). Furthermore, the cheapest borrow liquidity may reside on another blockchain (e.g., Ethereum vs. Base vs. Arbitrum).

#### The Intent Architecture
```
[ User signs EIP-712 Intent ]
"Roll my $1,000,000 USDC debt from Morpho Ethereum to Base if net borrow rate <= 3.8%."
              │
              ▼
    [ ERC-7683 Intent Orderflow Auction ]
              │
              ├─► Professional Market Makers & Searchers compete to fulfill intent
              │   (Wintermute, Flow Traders, Amber Group)
              │
              ▼
    [ Winning Solver executes atomic multi-chain batch ]
              │
              ├─► Repays loan on Ethereum via flash loan
              ├─► Withdraws collateral & bridges via fast cross-chain intent
              ├─► Supplies collateral & borrows on Base
              │
              ▼
[ Solver captures 5 bps execution spread; User receives MEV-protected best execution ]
```

---

## 3. Go-to-Market (GTM) Strategy & Distribution Flywheel

To achieve mass adoption in Web3, a rollover product must embed itself at the point of origin:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                DISTRIBUTION FLYWHEEL                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  1. B2B Wallet SDK (Rabby, Zerion, MetaMask Portfolio)                                 │
│     - Embed an "Optimize / Roll Debt" button directly into the wallet's DeFi panel.    │
│     - 50/50 revenue split on switching fees with wallet providers.                     │
│                                                                                        │
│  2. DeFi Lending Curator Partnerships (Steakhouse, Gauntlet, Re7)                      │
│     - Curators incentivize rollovers to migrate users out of deprecated markets        │
│       without suffering TVL loss.                                                      │
│                                                                                        │
│  3. Yield Aggregator Integrations (Yearn, Beefy, Contango)                             │
│     - Power the backend execution layer for multi-million dollar leveraged yield       │
│       strategies across Pendle and Morpho.                                             │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In [`05-risk-analysis-failure-modes-and-pre-mortem.md`](./05-risk-analysis-failure-modes-and-pre-mortem.md), we perform an exhaustive risk analysis of all failure modes and security vulnerabilities inherent in isolated vault loan rollovers.
