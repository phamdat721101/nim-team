# 03 — Non-Fixed Borrow Spectrum & Multi-Hop Routing

## Non-Fixed Borrow Funding Spectrum (> $100,000 USD)

To evaluate multi-asset flexibility and prevent static capital sizing, Round 6 established a 4-tier funding spectrum:

| Tier ID | Flash Loan Asset | Borrow Principal | USD Equivalent | Route Topology |
|---|---|---|---|---|
| **TIER-1** | `USDC` | $105,000.00 USDC | **$105,000 USD** | Triangular 3-Hop: `USDC -> WBTC -> USDT -> USDC` |
| **TIER-2** | `WBTC` | 2.00000000 WBTC | **$134,000 USD** | Non-USDC Multi-Hop: `WBTC -> USDT -> WBTC` |
| **TIER-3** | `WBTC` | 2.50000000 WBTC | **$167,500 USD** | Cross-DEX Arbitrage: `WBTC -> USDT (Uni) -> WBTC (Pancake)` |
| **TIER-4** | `USDC` | $125,000.00 USDC | **$125,000 USD** | Multi-Split: `50% WBTC + 50% LINK` |

## Verification of Morpho Blue 0% Fee Liquidity

Querying the Morpho Blue contract (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) confirmed available flash loan liquidity:
- **USDC Balance**: `$1,652,269.62 USDC`
- **WBTC Balance**: `69.35194656 WBTC` (~$4,646,580 USD)
- **WETH Balance**: `181.84027810 WETH` (~$472,784 USD)

All assets incur strictly **0% flash loan fees** in Morpho Blue.
