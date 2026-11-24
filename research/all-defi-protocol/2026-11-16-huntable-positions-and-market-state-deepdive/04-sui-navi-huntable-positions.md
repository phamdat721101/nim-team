# 04 — Sui NAVI Protocol Huntable Positions Census

## 1. Live NAVI Borrower Architecture

The Sui sentinel daemon (`fast-sui-sentinel.ts`) continuously streams `BorrowEvent` objects from the NAVI money market on Sui Mainnet:

```text
Package ID: 0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb
Module: event
Type: BorrowEvent
```

By transitioning from post-mortem `LiquidationEvent` queries to live `BorrowEvent` indexing, the engine actively tracks borrowers who hold open, unliquidated loans.

---

## 2. Live Borrower Positions on Sui Mainnet

### Tier 1: Mid-Tier Priority Candidates ($200 to $2,500 Debt)
*Optimized for execution with modest SUI gas balances (< 1 SUI) without triggering priority fee bidding wars:*

| Borrower Address (Sui) | Collateral Asset | Borrowed Asset | Outstanding Debt ($ USD) | Current Health Factor | Buffer to Liq |
|---|---|---|---|---|---|
| `0x4ce6c20c7793e...` | vSUI | SUI | **$2,249.12** | **1.1292** | **1,292 bps** |
| `0x997e3d284988c...` | USDC | SUI | **$2,449.30** | **1.2452** | **2,452 bps** |
| `0x3986320606f12...` | SUI | USDC | **$1,610.45** | **1.3434** | **3,434 bps** |
| `0x68055df51a812...` | NAVX | SUI | **$676.80** | **1.5778** | **5,778 bps** |
| `0xc1c660c08d4b3...` | SUI | USDT | **$1,704.20** | **1.8205** | **8,205 bps** |

### Tier 2: Whale Radar ($5,000+ to $13.8M Debt)
*Monitored for macro cascade identification:*

| Borrower Address (Sui) | Collateral Asset | Borrowed Asset | Outstanding Debt ($ USD) | Current Health Factor | Buffer to Liq |
|---|---|---|---|---|---|
| `0x05118e69338b2...` | SUI | USDC | **$9,327.40** | **1.0404** | **404 bps (4.04%)** |
| `0xfc08ef20e21da...` | afSUI | SUI | **$48,465.10** | **1.0427** | **427 bps (4.27%)** |
| `0x606b19825e3fa...` | haSUI | SUI | **$5,025.00** | **1.0805** | **805 bps (8.05%)** |
| `0x5ee7b9f13049b...` | SUI | USDC | **$13,834,407.00** | **1.0791** | **791 bps (7.91%)** |
| `0x44389e623cd19...` | SUI | USDC | **$27,167.00** | **1.0651** | **651 bps (6.51%)** |

---

## 3. Immediate Hunting Insights for Sui

1. **The Closest Whale (`0x05118e...`) at HF 1.0404**:
   - Holds $9,327 USD of borrowed debt.
   - SUI collateral price only needs to drop **-3.88%** for this account to become liquidatable.
2. **Liquid Staking Loops (afSUI, haSUI, vSUI)**:
   - Account `0xfc08ef...` ($48.4k debt) loops `afSUI` against `SUI` at **HF 1.0427** (4.27% buffer).
   - Any depeg or validator commission adjustment on Aftermath Finance (`afSUI`) will immediately breach $HF = 1.0000$.
3. **Execution Edge**:
   - Unlike EVM liquidations which require flashloan smart contracts, Sui executions utilize **Programmable Transaction Blocks (PTBs)** where flashloans, debt repayment, collateral seizure, and Cetus/DeepBook swap occur atomically within a single client-signed transaction.
