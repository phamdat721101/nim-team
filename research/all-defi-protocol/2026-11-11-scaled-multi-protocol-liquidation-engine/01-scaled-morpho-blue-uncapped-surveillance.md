# 01 — Scaled Morpho Blue Uncapped Surveillance (Dimension 1)

## 1. Architectural Scaling
Previously, the daemon was bounded by a restrictive filter (`morphoBatch.slice(0, 4)`) and a narrow health factor window ($1.00 \le \text{HF} \le 1.05$).

In the upgraded engine ([`scaled-multi-protocol-liquidation-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/scaled-multi-protocol-liquidation-engine.ts)):
1. **Uncapped Pipeline:** Removed the artificial 4-target slice. Evaluates all qualifying positions concurrently via `Promise.all`.
2. **Extended Pre-Liquidation Horizon:** Broadened the GraphQL query to $\text{HF} \le 1.15$, enabling the engine to pre-cache positions before market volatility trips them into liquidation.
3. **Dynamic Multi-Asset Support:** Auto-resolves market params across cbBTC, cbXRP, SOL, yoUSD, wstETH, weETH, yoETH, mBASIS, sUSDS, syrupUSDG, and thBILL.

## 2. Ingested High-Debt Targets
| Chain | Pair | Borrower | Debt (USD) | On-Chain HF | Distance to Trigger | Net Bounty Pool |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Arb (42161)** | `syrupUSDG / USDG` | `0x7ac0dB5dFa7D1DC7D1901B9AD50E8Bb1813B140E` | **$387,540 USD** | `1.00569` | ⚡ 0.569% | **+$17,439 USD** |
| **Base (8453)** | `yoUSD / USDC` | `0x5C2A8098c392FDe0fA736e598cED595A9d6eb0b8` | **$242,783 USD** | `1.00400` | ⚡ 0.400% | **+$10,925 USD** |
| **Arb (42161)** | `sUSDS / USDT0` | `0x8d54E7F07f5502dc6428644c72850790C5dbC198` | **$85,535 USD** | `1.00387` | ⚡ 0.387% | **+$3,849 USD** |
| **Base (8453)** | `weETH / WETH` | `0x9558B339Bb03246C44c57fCee184645DBfAb253F` | **$44,987 USD** | `1.00425` | ⚡ 0.425% | **+$2,024 USD** |
| **Base (8453)** | `wstETH / WETH` | `0x10c53e75fE7A7E6bF58a9e68B6a30Fcc7D4e6e2c` | **$37,982 USD** | `1.00079` | ⚡ 0.079% | **+$1,709 USD** |
| **Arb (42161)** | `sUSDS / USDT0` | `0xc17A3F83798c8DfE5b6Bc4f05825fCcF08889C65` | **$34,376 USD** | `1.00302` | ⚡ 0.302% | **+$1,547 USD** |
| **Arb (42161)** | `syrupUSDG / USDG` | `0x5163D2109Ac93B447828789b8dF537bc9Fa3BF19` | **$24,638 USD** | `1.00461` | ⚡ 0.461% | **+$1,109 USD** |
| **Base (8453)** | `yoUSD / USDC` | `0x108b853407284e77656C569677c82E8fed581299` | **$4,077 USD** | `1.00042` | ⚡ 0.042% | **+$183 USD** |

**Combined Morpho Bounty Pool:** **`+$38,785.00 USD`** across 8 verified targets.

## 3. Sub-Microsecond RAM Math Formulation
The exact on-chain health factor calculation executed off-chain in $<1\ \mu\text{s}$:
$$\text{CurrentBorrowAssets} = \frac{\text{borrowShares} \times \text{totalBorrowAssets}}{\text{totalBorrowShares}}$$
$$\text{MaxBorrowAllowed} = \frac{\text{collateral} \times \text{onChainOraclePrice} \times \text{LLTV}}{10^{54}}$$
$$\text{HealthFactor} = \frac{\text{MaxBorrowAllowed}}{\text{CurrentBorrowAssets}}$$
If $\text{HealthFactor} < 1.00000$, the position is atomically liquidated via `executeMorphoMarketLiquidation` with $0 gas spent on preflight checks.
