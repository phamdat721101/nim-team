# 03 — Signal Detection and Verification Formulas

> **Context:** Architectural and quantitative breakdown of signal detection formulas, on-chain valuation math, and preflight verification gates across `flashloan-skill` (`~/.flashloan-agent/flashloan-skill`) and `bd-team/scripts`.

---

## 1. Executive Summary

This document formalizes the mathematical and on-chain mechanics used by `flashloan-skill` and the Arbitrum execution scripts to detect alpha opportunities across four protocols:
1. **Aave v3**: Borrower health factor deterioration ($HF \le 1.08 \implies \text{watch}, HF < 1.00 \implies \text{liquidatable}$).
2. **Morpho Blue**: Market-isolated borrow shares, oracle-based collateral valuation, and LLTV health factor calculations.
3. **Balancer v2**: Flash-liquidity pool registration and token allowlist validation.
4. **Uniswap v4**: Pool initialization tracking, hooklessness validation, and delta settlement tracking.

Additionally, this document specifies the verification simulation gates (DEX tick spread, quoter slippage, depth hurdles, and zero-loss revert protection) required before calldata can be submitted for execution.

---

## 2. Signal Detection Formulas

### A. Aave v3 Health Factor Detection
The scanner inspects on-chain lending health by watching `Borrow` events on the Aave v3 Pool contract (`0x794a61358D6845594F94dc1DB02A252b5b4814aD` on Arbitrum) to discover borrower addresses, then queries `getUserAccountData(borrower)`.

#### Mathematical Formulation
The health factor $HF$ is defined by:
$$HF = \frac{\sum (\text{Collateral}_i \times \text{LiquidationThreshold}_i)}{\sum \text{Debt}_j}$$

In the EVM implementation, `getUserAccountData` returns:
* `totalCollateralBase`: Total collateral value in base currency (USD, 8 decimals).
* `totalDebtBase`: Total debt value in base currency (USD, 8 decimals).
* `currentLiquidationThreshold`: Weighted liquidation threshold in basis points (e.g. 8,500 = 85%).
* `healthFactor`: Pre-calculated health factor scaled by $10^{18}$ (WAD).

```typescript
const [totalCollateralBase, totalDebtBase, availableBorrowsBase, currentLiquidationThreshold, ltv, healthFactorWad] = 
  await client.readContract({
    address: AAVE_POOL,
    abi: AAVE_ABI,
    functionName: 'getUserAccountData',
    args: [borrower]
  });

const healthFactor = Number((healthFactorWad * 1_000_000n) / 10n**18n) / 1_000_000;
```

#### Classification Rules
* **Exclusion**: $\text{totalDebtBase} = 0 \implies \text{skip}$ (no open borrow).
* **Warning / Radar**: $1.0000 \le HF \le 1.0800 \implies \text{status: 'validated'}$.
* **Actionable Liquidation**: $HF < 1.0000 \implies \text{status: 'actionable'}$.

---

### B. Morpho Blue Position Valuation & LLTV Math
Morpho Blue isolates risk into standalone markets identified by `marketId = keccak256(loanToken, collateralToken, oracle, irm, lltv)`.

#### Mathematical Formulation
1. **Borrow Shares to Assets Conversion**:
   $$\text{BorrowedAssets} = \frac{\text{borrowShares} \times \text{totalBorrowAssets}}{\text{totalBorrowShares}}$$
2. **Oracle Collateral Pricing**:
   $$\text{CollateralValue} = \frac{\text{collateral} \times P_{\text{oracle}}}{10^{36}}$$
   *(where $P_{\text{oracle}}$ is scaled to $10^{36 + \text{debtDecimals} - \text{collateralDecimals}}$).*
3. **Health Factor & Liquidation Condition**:
   A position is insolvent when:
   $$\text{BorrowedAssets} > \text{CollateralValue} \times \text{LLTV}$$
   $$HF = \frac{\text{CollateralValue} \times \text{LLTV}}{\text{BorrowedAssets}}$$

```typescript
const [params, market, position] = await Promise.all([
  client.readContract({ address: blue, abi: MORPHO_ABI, functionName: 'idToMarketParams', args: [marketId] }),
  client.readContract({ address: blue, abi: MORPHO_ABI, functionName: 'market', args: [marketId] }),
  client.readContract({ address: blue, abi: MORPHO_ABI, functionName: 'position', args: [marketId, borrower] })
]);

const oraclePrice = await client.readContract({ address: params.oracle, abi: ORACLE_ABI, functionName: 'price' });
const borrowedAssets = (position.borrowShares * market.totalBorrowAssets) / market.totalBorrowShares;
const collateralValue = (position.collateral * oraclePrice) / 10n**36n;
const healthFactor = borrowedAssets === 0n ? 0 : 
  Number((collateralValue * params.lltv * 1_000_000n) / borrowedAssets / 10n**18n) / 1_000_000;
```

#### Classification Rules
* **Warning / Radar**: $1.0000 \le HF \le 1.0500 \implies \text{status: 'validated'}$.
* **Actionable Liquidation**: $HF < 1.0000 \implies \text{status: 'actionable'}$.
* **Liquidation Incentive Factor (LIF)**:
  $$\text{LIF} = \min\left(1.15, \frac{1}{0.3 + 0.7 \times \text{LLTV}}\right)$$

---

### C. Balancer v2 Flash-Liquidity Validation
Balancer v2 provides zero-fee or ultra-low fee flash loans via its single Vault contract (`0xBA12222222228d8Ba445958a75a0704d566BF2C8`).

#### Mechanics
* Event: `PoolRegistered(bytes32 indexed poolId, address indexed poolAddress, uint8 specialization)`.
* Inspection: `getPoolTokens(poolId)` returns `(address[] tokens, uint256[] balances, uint256 lastChangeBlock)`.
* Condition:
  $$\text{tokens} \cap \text{assetAllowlist} \neq \emptyset \implies \text{status: 'validated'}$$

---

### D. Uniswap v4 Pool Initialization & Delta Accounting
Uniswap v4 isolates all pool states inside a singleton `PoolManager` contract.

#### Mechanics
* Event: `Initialize(bytes32 indexed id, address indexed currency0, address indexed currency1, uint24 fee, int24 tickSpacing, address hooks, uint160 sqrtPriceX96, int24 tick)`.
* Safety Constraint:
  $$\text{hooks} = \text{address}(0) \quad (\text{unless } \texttt{allowHooks} = \text{true})$$
  Only vanilla pools without untrusted external hooks are permitted for automated arbitrage.
* Status: `status: 'observed'`.

---

## 3. Verification & Sizing Formulas

### A. Spot Tick Spread vs. Quoter Slippage Reality
In concentrated liquidity AMMs (Uniswap v3, Camelot v3, PancakeSwap v3), spot prices derived from pool ticks:
$$P = 1.0001^{\text{tick}}$$
$$\text{Spread (bps)} = \frac{|P_A - P_B|}{\min(P_A, P_B)} \times 10,000$$

#### The Slippage Pitfall (Lesson `7f198124`)
A nominal spread of $+50\text{ bps}$ does **not** equal executable profit. The executable price depends on active tick liquidity $L$:
$$\Delta \sqrt{P} = \frac{\Delta y}{L} \quad \text{or} \quad \Delta \left(\frac{1}{\sqrt{P}}\right) = \frac{\Delta x}{L}$$
When pool depth $L$ is shallow ($<\$50$ in active range), even a $\$100$ swap moves the tick past the spread, causing on-chain execution to revert with `Too little received`.

#### Strict Verification Requirement
Every candidate route must query the on-chain Quoter contract (`IQuoterV2.quoteExactInputSingle`):
$$\text{NetProfitUSD} = \text{AmountOut}_{\text{Quoter}} \times P_{\text{token}} - \text{AmountIn} \times P_{\text{token}} - \text{GasCostUSD} - \text{FlashFeeUSD}$$
The candidate is discarded unless:
$$\text{NetProfitUSD} \ge \text{MinNetProfitUSD}$$

---

## 4. Liquidation Sizing Bounds

Unlike AMM circular swaps where sizing is optimized along a convex curve, lending liquidation size is bounded by protocol constants:

### 1. Close Factor Bound
* **Aave v3**: Default close factor is $50\%$. The liquidator may repay at most $50\%$ of the borrower's total debt in a single transaction (unless $HF < 0.95$, where close factor expands to $100\%$).
$$\text{MaxRepay}_{\text{Aave}} = \text{Debt} \times 0.50$$
* **Morpho Blue**: No partial close factor constraint; the liquidator can repay up to $100\%$ of the borrower's borrowed assets.

### 2. Collateral Capacity Bound
The liquidator cannot seize more collateral than the borrower holds:
$$\text{MaxSeizable} = \text{CollateralBalance} \times \text{LiquidationBonus}$$

### 3. Dynamic Optimal Borrow Formula
$$\text{BorrowSize} = \min\left(\text{Debt} \times \text{CloseFactor}, \frac{\text{Collateral} \times P_{\text{oracle}}}{\text{LIF}}, \text{DEXDepthCapacity}, \text{MaxBorrowTier}\right)$$

---

## 5. Locked Sentence

Signal detection requires continuous on-chain tracking of borrower debt and collateral health factors, but profitable execution strictly depends on bounding trade sizes by protocol close factors and validating net proceeds through exact Quoter simulations rather than raw spot tick spreads.
