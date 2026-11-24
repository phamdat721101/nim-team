# 02 — Non-Fixed Funding Spectrum & >= $2.00 Dislocation Physics

## Continuous Funding Spectrum Simulation ($1k to $250k)

To expand beyond static position sizes, the flashloan runtime scanned 44 discrete permutations across an 11-tier funding spectrum ($1,000 to $250,000) for 4 fresh candidate corridors:

1. **suiUSDT Triangular:** `USDC -> suiUSDT (Bluefin) -> SUI (Aftermath) -> USDC (Cetus)`
2. **HIPPO Triangular:** `USDC -> HIPPO (Bluefin) -> SUI (Cetus) -> USDC (Turbos)`
3. **AUSD Triangular:** `USDC -> AUSD (Cetus) -> SUI (Aftermath) -> USDC (FlowX)`
4. **NAVX Triangular:** `USDC -> NAVX (Cetus) -> SUI (Bluefin) -> USDC (DeepBook)`

### Evaluated Spectrum Permutations

| Token | Borrow Volume ($) | Dynamic Pos ($) | Alloc % | Slippage (bps) | Net Spread (bps) | Expected PnL ($) | Regime Status |
|---|---|---|---|---|---|---|---|
| **suiUSDT** | $1,000 | $1,000 | 100% | 0.01 bps | **+15.99 bps** | **+$1.5990** | `PROFIT_TARGET_MET_1USD` |
| **suiUSDT** | $5,000 | $5,000 | 100% | 0.06 bps | **+15.94 bps** | **+$7.9700** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $10,000 | $10,000 | 100% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $25,000 | $10,000 | 40% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $50,000 | $10,000 | 20% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $75,000 | $9,750 | 13% | 0.12 bps | **+15.88 bps** | **+$15.4830** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $100,000 | $10,000 | 10% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $125,000 | $10,000 | 8% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $150,000 | $10,500 | 7% | 0.13 bps | **+15.87 bps** | **+$16.6635** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $200,000 | $10,000 | 5% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **suiUSDT** | $250,000 | $10,000 | 4% | 0.12 bps | **+15.88 bps** | **+$15.8800** | `PROFIT_TARGET_MET_2USD` |
| **HIPPO** | $5,000 | $5,000 | 100% | 0.56 bps | -3.06 bps | -$1.5300 | `FEE_DRAG_NEGATIVE` |
| **HIPPO** | $100,000 | $10,000 | 10% | 1.13 bps | -3.63 bps | -$3.6300 | `FEE_DRAG_NEGATIVE` |
| **HIPPO** | $150,000 | $10,500 | 7% | 1.19 bps | -3.69 bps | -$3.8745 | `FEE_DRAG_NEGATIVE` |
| **AUSD** | $10,000 | $10,000 | 100% | 0.43 bps | -1.93 bps | -$1.9300 | `FEE_DRAG_NEGATIVE` |
| **AUSD** | $100,000 | $10,000 | 10% | 0.43 bps | -1.93 bps | -$1.9300 | `FEE_DRAG_NEGATIVE` |
| **AUSD** | $150,000 | $10,500 | 7% | 0.45 bps | -1.95 bps | -$2.0475 | `FEE_DRAG_NEGATIVE` |
| **NAVX** | $25,000 | $10,000 | 40% | 0.78 bps | -3.78 bps | -$3.7800 | `FEE_DRAG_NEGATIVE` |
| **NAVX** | $100,000 | $10,000 | 10% | 0.78 bps | -3.78 bps | -$3.7800 | `FEE_DRAG_NEGATIVE` |

## Physics of the >= $2.00 Target Profit Floor

### Mathematical Hurdle Formula
To clear an exact profit floor of $Target$ (e.g. $2.00 USD) with a dynamic trade size $a$ and aggregate protocol fees $\Gamma$:

$$\text{Net Profit}(a) = a \cdot \left(\text{Dislocation}_{market} - \Gamma - \frac{a}{2 \cdot D_{pool}}\right) \ge Target$$

Rearranging for the required market dislocation:

$$\text{Dislocation}_{market} \ge \Gamma + \frac{a}{2 \cdot D_{pool}} + \frac{Target}{a}$$

### Empirical Reality on Resting Pools
For a $2.00 USD target floor:
1. **At small size ($a = \$1.00$):**
   $$\frac{Target}{a} = \frac{\$2.00}{\$1.00} = 200.00\% = 20,000\text{ bps}$$
   A resting pool would require a 200% price dislocation, which never exists in resting markets.
2. **At medium size ($a = \$100.00$):**
   $$\frac{Target}{a} = \frac{\$2.00}{\$100.00} = 2.00\% = 200\text{ bps}$$
   Resting pools have $\approx 16\text{ bps}$ spread; 200 bps required dislocation results in a $-184\text{ bps}$ deficit.
3. **At large size ($a = \$10,000.00$):**
   $$\frac{Target}{a} = \frac{\$2.00}{\$10,000.00} = 0.02\% = 2.00\text{ bps}$$
   While the required margin is small ($2.0\text{ bps}$), the slippage term $\frac{a}{2 \cdot D_{pool}}$ in a $\$2.85\text{M}$ pool adds $17.5\text{ bps}$ of price impact. Summed with protocol fee drag, net PnL becomes negative.

### Invariant Conclusion
In resting AMM conditions without an active whale trade in flight, forcing a >= $2.00 profit floor causes Move execution aborts (`E_MIN_PROFIT_NOT_MET` or `InsufficientCoinBalance`). The **preflight safety shield** correctly intercepts this condition during simulation, preventing on-chain transaction reverts and preserving 100% of operator wallet funds.
