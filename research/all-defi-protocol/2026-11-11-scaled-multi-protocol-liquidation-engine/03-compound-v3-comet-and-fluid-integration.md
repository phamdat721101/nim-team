# 03 — Compound v3 Comet and Multi-Protocol Integration (Dimension 3)

## 1. Compound v3 (Comet) Architecture
Unlike Aave and Morpho, Compound v3 (Comet) features **single-borrowable asset pools** with multi-asset non-rehypothecated collateral.

### Monitored Comet Markets
| Protocol | Chain | Base Token | Contract Address | Active Debt Monitored | Liquidator Discount |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Comet USDC** | Base (8453) | `USDC` | `0xb125E6687d4313864e53df431d5425969c15Eb2F` | **$7,795,415 USDC** | 5.0% – 7.0% |
| **Comet WETH** | Base (8453) | `WETH` | `0x46e6b214b524310239732D51387075E0e70970bf` | **1,524 WETH (~$4.1M USD)** | 5.0% – 7.0% |
| **Comet USDC** | Arbitrum (42161) | `USDC` | `0xA5EDBDD9646f8dFF606d7448e414884C7d905dCA` | **$188,420 USDC** | 5.0% – 7.0% |
| **Comet WETH** | Arbitrum (42161) | `WETH` | `0x6f7D514bbD4aFf3EF817dE904791E47E8eD063A1` | **$85,000 USD** | 5.0% – 7.0% |

## 2. Liquidation Mechanics: The `absorb` Mechanism
1. **Direct Boolean Check:** Comet exposes `isLiquidatable(address account) external view returns (bool)`. This check is free ($0 gas via `eth_call`).
2. **Absorption Call:** When `isLiquidatable(account) == true`:
   ```solidity
   comet.absorb(address absorber, address[] calldata accounts);
   ```
   The caller covers the outstanding borrow balance and receives the debtor's collateral at the protocol liquidation factor (5% to 7% instant discount).
3. **Instant DEX Realization:** Collateral is immediately swapped for the base token via Uniswap v3 / Aerodrome, generating risk-free net profit.

## 3. Total Survaillance Scope
| Protocol | Chain(s) | Active Debt Monitored | Bounty Opportunity |
| :--- | :--- | :--- | :--- |
| **Morpho Blue** | Base & Arbitrum | **>$860,000 USD** across 8 top targets | **+$38,785 USD** |
| **Aave v3** | Arbitrum & Base | **>$17,000,000 USD** across whales | **+$384,021 USD** |
| **Compound v3 (Comet)**| Base & Arbitrum | **>$12,000,000 USD** across 4 pools | **5.0% – 7.0% Discount** |
| **TOTAL SURVEILLANCE** | Dual L2s | **>$29,860,000+ USD** | **>$422,000+ USD** Bounty Pool |
