# 03 — Dynamic Borrow Spectrum and >= 90% Allocation

## Institutional Borrow Spectrum (> $100k USD)

Rather than fixing the borrow funding to an arbitrary scalar, the agent formulated a 4-tier spectrum covering multiple canonical assets on Arbitrum One:

| Tier | Asset | Borrow Principal | USD Notional | Target Allocation | Strategy Topology |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **TIER-1** | `USDC` | `105,000.00 USDC` | $105,000 | **90.48% ($95,000)** | Multi-Split across WETH ($35k) + ARB ($35k) + USDT ($25k) |
| **TIER-2** | `WETH` | `45.00 WETH` | $117,000 | **91.11% (41 WETH)** | Non-USDC Multi-Hop: WETH -> ARB -> USDT -> WETH |
| **TIER-3** | `USDC` | `125,000.00 USDC` | $125,000 | **92.00% ($115,000)** | Multi-Pool Split: 40% WETH + 40% ARB + 20% USDT |
| **TIER-4** | `USDT` | `150,000.00 USDT` | $150,000 | **90.00% ($135,000)** | Cross-Pair Triangular: USDT -> WETH -> ARB -> USDT |

All tiers exceed the $100,000 USD institutional minimum and allocate $\ge 90\%$ of total borrowed funds into trades.

---

## 90.48% Multi-Pool Split Portfolio Breakdown

Selecting Tier 1 ($105,000.00 USDC from Morpho Blue), the agent constructed a 3-leg multi-split arbitrage portfolio allocating **$95,000.00 USDC (90.48%)**:

```
Total Borrowed:  $105,000.000000 USDC
Total Swapped:   $ 95,000.000000 USDC  (90.48% of loan principal)
Remaining Buffer: $ 10,000.000000 USDC  ( 9.52% unswapped buffer)
```

### Partitioned Tranche Allocations

1. **Leg 1: USDC -> WETH (33.33% Allocation)**
   - Allocated Amount: `$35,000.00 USDC` (33.33% of borrow, $\ge \$50$: PASSED)
   - Buy Venue: Uniswap v3 (Fee: 500 / 0.05%)
   - Sell Venue: Uniswap v3 (Fee: 500 / 0.05%)
   - Projected Output: ~13.433 WETH

2. **Leg 2: USDC -> ARB (33.33% Allocation)**
   - Allocated Amount: `$35,000.00 USDC` (33.33% of borrow, $\ge \$50$: PASSED)
   - Buy Venue: Uniswap v3 (Fee: 500 / 0.05%)
   - Sell Venue: Uniswap v3 (Fee: 500 / 0.05%)
   - Projected Output: ~172,583.82 ARB

3. **Leg 3: USDC -> USDT (23.81% Allocation)**
   - Allocated Amount: `$25,000.00 USDC` (23.81% of borrow, $\ge \$50$: PASSED)
   - Buy Venue: Uniswap v3 (Fee: 100 / 0.01%)
   - Sell Venue: Uniswap v3 (Fee: 100 / 0.01%)
   - Projected Output: ~24,997.50 USDT

---

## Multi-Hop Non-USDC Cross-Pair Topology

In parallel with multi-split pairs, a 3-hop triangular route was formulated that traverses intermediate non-USDC liquidity:

$$\text{USDC} \xrightarrow{\text{Uni v3 (5 bps)}} \text{WETH} \xrightarrow{\text{Uni v3 (5 bps, Non-USDC Cross-Pair)}} \text{ARB} \xrightarrow{\text{Uni v3 (5 bps)}} \text{USDC}$$

- **Hop 1:** Swap USDC for WETH on Uniswap v3 (500 fee tier).
- **Hop 2:** Swap WETH directly for ARB on the canonical `ARB / WETH` pool (500 fee tier). This route circumvents USDC entirely during the intermediate hop, tapping into the deepest non-USDC liquidity reserve on Arbitrum One ($346.7 \times 10^{21}$ units).
- **Hop 3:** Swap ARB back to USDC (500 fee tier) to assemble flash loan repayment funds.
