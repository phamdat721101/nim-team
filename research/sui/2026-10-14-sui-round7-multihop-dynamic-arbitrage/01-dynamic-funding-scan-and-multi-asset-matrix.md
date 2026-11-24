# 01 — Dynamic Funding Scan & Multi-Asset Permutation Matrix

## 1. Non-Fixed Funding Spectrum & Sizing Formula

Rather than fixing trade amounts to rigid sizes, Round 7 evaluates a non-fixed continuous funding spectrum ranging from `$1,000 USD` to `$250,000 USD`. 

To prevent slippage from overwhelming resting market spreads, dynamic position sizing follows the depth-weighted saturation function:

$$\text{Allocation Pct}(B) = \min\left(100\%, \max\left(5\%, \left\lfloor\frac{\$25,000}{B} \times 100\right\rfloor\right)\right)$$

$$\text{Dynamic Trade Size}(B) = \frac{B \times \text{Allocation Pct}(B)}{100}$$

Where:
- $B$ is total flash loan borrowed funding principal in USD.
- $\$25,000$ represents the conservative CLMM tick horizon liquidity boundary.
- For borrows $\le \$25,000$, 100% of borrowed funds participate in the trade.
- For institutional borrows $\ge \$100,000$, capital is dynamically partitioned to preserve price impact under $1.5\text{ bps}$.

---

## 2. Expanded Multi-Asset Corridors Evaluated

Six cross-DEX multi-hop and multi-split topologies were modeled across expanded asset classes:

1. **`DYN-DEEP-TRIANGULAR` (3-Hop Triangular)**:  
   $\text{USDC} \rightarrow \text{DEEP (Bluefin)} \rightarrow \text{SUI (Cetus)} \rightarrow \text{USDC (FlowXV3)}$  
   *Key Feature:* Leg 2 operates entirely in the non-USDC cross-pair `DEEP/SUI`.
2. **`DYN-CETUS-TRIANGULAR` (4-Hop Cross-Pool)**:  
   $\text{USDC} \rightarrow \text{CETUS (Cetus)} \rightarrow \text{SUI (DeepBook)} \rightarrow \text{USDC (FlowX)}$  
   *Key Feature:* Deep altcoin rotation with Cetus AMM fee tier.
3. **`DYN-USDB-CROSSDEX` (Dual DLMM/CLMM)**:  
   $\text{USDC} \rightarrow \text{USDB (Ferra DLMM)} \rightarrow \text{USDC (Cetus CLMM)}$  
   *Key Feature:* Sub-5 bps stablecoin friction capture.
4. **`DYN-WAL-POLYGONAL` (Polygonal Multi-Pool)**:  
   $\text{USDC} \rightarrow \text{SUI (DeepBook)} \rightarrow \text{WAL (Bluefin)} \rightarrow \text{SUI (Cetus)} \rightarrow \text{USDC (FlowX)}$  
   *Key Feature:* Walrus Protocol token cross-pool liquidity.
5. **`DYN-SUI-DEEPBOOK-AMM` (Orderbook vs AMM)**:  
   $\text{USDC} \rightarrow \text{SUI (FlowX)} \rightarrow \text{USDC (DeepBook v3)}$  
   *Key Feature:* High-depth benchmark pair.
6. **`DYN-MULTIPOOL-SPLIT` (Convex Multi-Split)**:  
   $\text{USDC} \rightarrow \text{SUI (50\% FlowX + 50\% Cetus)} \rightarrow \text{USDC (DeepBook v3)}$  
   *Key Feature:* Parallel route splitting to halve single-pool price impact.

---

## 3. 66-Permutation Dynamic Scan Matrix

The table below details representative rows from the 66 evaluated funding permutations across the 6 routes:

| Route ID | Borrow Principal ($) | Dynamic Pos ($) | Alloc % | Slippage (bps) | Net Spread | Evaluation Status |
|---|---|---|---|---|---|---|
| `DYN-DEEP-TRIANGULAR` | $1,000 | $1,000 | 100% | 0.04 | +1.71 bps | `PROFITABLE_SUB_TARGET` |
| `DYN-DEEP-TRIANGULAR` | $10,000 | $10,000 | 100% | 0.36 | +1.39 bps | `PROFITABLE_TARGET_MET` |
| `DYN-DEEP-TRIANGULAR` | $50,000 | $25,000 | 50% | 0.89 | +0.86 bps | `PROFITABLE_TARGET_MET` |
| `DYN-DEEP-TRIANGULAR` | **$100,000** | **$25,000** | **25%** | **0.89** | **+0.86 bps** | **`PROFITABLE_TARGET_MET`** |
| `DYN-DEEP-TRIANGULAR` | **$150,000** | **$25,500** | **17%** | **0.91** | **+0.84 bps** | **`PROFITABLE_TARGET_MET`** |
| `DYN-CETUS-TRIANGULAR` | $5,000 | $5,000 | 100% | 0.23 | -3.73 bps | `FEE_DRAG` |
| `DYN-CETUS-TRIANGULAR` | $100,000 | $25,000 | 25% | 1.14 | -4.64 bps | `FEE_DRAG` |
| `DYN-CETUS-TRIANGULAR` | $150,000 | $25,500 | 17% | 1.17 | -4.67 bps | `FEE_DRAG` |
| `DYN-USDB-CROSSDEX` | $10,000 | $10,000 | 100% | 0.25 | -1.55 bps | `FEE_DRAG` |
| `DYN-USDB-CROSSDEX` | $100,000 | $25,000 | 25% | 0.63 | -1.93 bps | `FEE_DRAG` |
| `DYN-USDB-CROSSDEX` | $150,000 | $25,500 | 17% | 0.65 | -1.95 bps | `FEE_DRAG` |
| `DYN-WAL-POLYGONAL` | $25,000 | $25,000 | 100% | 2.33 | -4.83 bps | `FEE_DRAG` |
| `DYN-WAL-POLYGONAL` | $100,000 | $25,000 | 25% | 2.33 | -4.83 bps | `FEE_DRAG` |
| `DYN-WAL-POLYGONAL` | $200,000 | $26,000 | 13% | 2.42 | -4.92 bps | `FEE_DRAG` |
| `DYN-SUI-DEEPBOOK-AMM` | $50,000 | $25,000 | 50% | 0.22 | -2.72 bps | `FEE_DRAG` |
| `DYN-SUI-DEEPBOOK-AMM` | $100,000 | $25,000 | 25% | 0.22 | -2.72 bps | `FEE_DRAG` |
| `DYN-SUI-DEEPBOOK-AMM` | $250,000 | $25,000 | 10% | 0.22 | -2.72 bps | `FEE_DRAG` |
| `DYN-MULTIPOOL-SPLIT` | $75,000 | $24,750 | 33% | 0.19 | -1.69 bps | `FEE_DRAG` |
| `DYN-MULTIPOOL-SPLIT` | $100,000 | $25,000 | 25% | 0.19 | -1.69 bps | `FEE_DRAG` |
| `DYN-MULTIPOOL-SPLIT` | $150,000 | $25,500 | 17% | 0.20 | -1.70 bps | `FEE_DRAG` |
