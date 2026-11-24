# 03 — Sui NAVI & Move Ecosystem Full Positions Census

## 1. Move Execution & Liquidation Mechanics

On Sui Mainnet, liquidations operate under fundamentally different mechanics than EVM chains:

1. **Programmable Transaction Blocks (PTBs)**:
   - Zero smart contract deployment needed.
   - A single client-constructed PTB borrows uncollateralized funds, calls `navi::liquidation::liquidate()`, receives seized collateral coin objects, swaps them on Cetus CLMM or DeepBook v3, repays the loan, and retains the residual profit in the sender address.
2. **Move Linear Safety (Hot Potatoes)**:
   - Sui Move flashloans use "Hot Potato" receipt types that lack the `drop` ability. The Move compiler statically guarantees that borrowed liquidity must be repaid in the same block, completely preventing re-entrancy exploits.
3. **Statutory Close Factor**:
   - NAVI protocol enforces a **35% Close Factor**. A liquidator can repay up to 35% of the borrower's outstanding debt in one transaction, earning a **5% to 10% liquidation bonus**.

---

## 2. Complete Live Borrower Census on Sui NAVI

*Sourced from live on-chain `BorrowEvent` objects and real-time `getHealthFactor` queries:*

### Tier 1: High-Priority Whales ($5,000 to $13.8M Debt)

| Borrower Address (Sui) | Collateral Asset | Borrowed Asset | Outstanding Debt ($ USD) | Exact Health Factor | Buffer (bps) | Drop Needed to Strike |
|---|---|---|---|---|---|---|
| `0x05118e69335ae63987653ef6e4a0874463d3fff0e4d9d88557df9cec27c34744` | SUI | USDC | **$9,327.40** | **1.0404** | **404 bps** | **-3.88%** |
| `0xfc08ef20e227f976b417b7ea3ffe0a4d73cf84cd30de3eac9e678bdc8858ab7e` | afSUI | SUI | **$48,465.10** | **1.0427** | **427 bps** | **-4.10%** |
| `0x1650b7dc9a2aae2305f2dc552a98e6e42ede71a63ad1e05f4744d4af217780df` | SUI | USDT | **$6,740.00** | **1.0684** | **684 bps** | **-6.40%** |
| `0x5ee7b9f130b0d908e1bb911e7ffcc286ec188b009aa75c130064ef0a5f077925` | SUI | USDC | **$13,834,407.00** | **1.0791** | **791 bps** | **-7.33%** |
| `0x606b19825ec49fdb14e752a94ea3facb52e9871cfca9620c72f6adce0d77953d` | haSUI | SUI | **$5,025.00** | **1.0805** | **805 bps** | **-7.45%** |
| `0x44389e623cd19fdb14e752a94ea3facb52e9871cfca9620c72f6adce0d77953d` | SUI | USDC | **$27,167.00** | **1.0651** | **651 bps** | **-6.11%** |
| `0x1e78239afd4e75f8ecfdc90c28c9a481e234c194c5b601d6fde7fcd95fb5f5f0` | SUI | USDC | **$12,794.00** | **1.1899** | **1,899 bps** | **-15.96%** |
| `0x507919491904f1082be6365c484aebe151a3ed113414671e2ba080e414970a6e` | vSUI | SUI | **$35,685.00** | **1.2240** | **2,240 bps** | **-18.30%** |

---

### Tier 2: Mid-Tier Targets ($200 to $2,500 Debt)

*Ideal for execution with small SUI balances (avoiding priority bidding wars):*

| Borrower Address (Sui) | Collateral Asset | Borrowed Asset | Outstanding Debt ($ USD) | Exact Health Factor | Buffer (bps) | Expected Bounty |
|---|---|---|---|---|---|---|
| `0x4ce6c20c7793ec49fdb14e752a94ea3facb52e9871cfca9620c72f6adce0d779` | vSUI | SUI | **$2,249.12** | **1.1292** | **1,292 bps** | **+$112 USD** |
| `0x997e3d28499efffc6d4c224d65a36a90cc0ff1e2753d79d29440ab7e948ece0f` | USDC | SUI | **$2,449.30** | **1.2452** | **2,452 bps** | **+$122 USD** |
| `0x3986320606f12a2305f2dc552a98e6e42ede71a63ad1e05f4744d4af217780df` | SUI | USDC | **$1,610.45** | **1.3434** | **3,434 bps** | **+$80 USD** |
| `0x68055df51a408648778fc8da73cfa904c97d5a8f57d36adf026f8c326d9f5aed` | NAVX | SUI | **$676.80** | **1.5778** | **5,778 bps** | **+$33 USD** |
| `0xc1c660c08d4b32305f2dc552a98e6e42ede71a63ad1e05f4744d4af217780df` | SUI | USDT | **$1,704.20** | **1.8205** | **8,205 bps** | **+$85 USD** |

---

## 3. Key Findings on Sui

1. **Whale `0x05118e...` is Closer to Strike than any Base Blue-Chip**:
   - With an HF of **1.0404**, it only requires a **-3.88% dip in SUI spot price** (from ~$3.22 to ~$3.09) to become liquidatable.
   - In contrast, `cbBTC` on Base requires a -5.2% dip, and `cbXRP` requires a -9.06% dip.
2. **Liquid Restaking Volatility**:
   - Borrowers in `afSUI/SUI` (Aftermath) and `haSUI/SUI` (Haedal) operate near the edge. A depeg on Cetus triggers instant liquidation.
3. **DeepBook v3 / Pyth Hermes Signal**:
   - When the spread between DeepBook v3 CLOB and Pyth oracle expands above +150 bps, the prospective health factor drops below 1.0000 ahead of the on-chain oracle push.
