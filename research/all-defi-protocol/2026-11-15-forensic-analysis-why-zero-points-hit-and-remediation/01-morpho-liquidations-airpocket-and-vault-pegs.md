# 01 — Morpho Blue Liquidations: Air Pocket Physics & The Vault-Peg Trap

## 1. The Core Protocol Invariant

In Morpho Blue, the liquidation health condition is strictly enforced at the smart contract level:

$$\text{Health Factor} = \frac{\text{Collateral Assets} \times \text{Oracle Price} \times \text{LLTV}}{\text{Borrowed Assets} \times 10^{36}}$$

If $\text{Health Factor} \ge 1.000000$, calling `liquidate()` triggers an immediate EVM revert:
```solidity
error PositionIsHealthy(); // 0xbf8b84d4
```

In `scripts/fast-multicall-evm-sentinel.ts`, lines 403–407 enforce this exact invariant:
```typescript
const exactCheck = computeExactMorphoHealth(...);
if (!exactCheck.isLiquidatable) {
  b.lastUpdatedHf = exactCheck.exactHf;
  baseSimCooldown.set(b.userAddress.toLowerCase(), Date.now() + 15000);
  continue;
}
```
Because the preflight simulation engine checks this condition, **it correctly prevents burning ETH on reverted transactions**. 

---

## 2. The `yoUSD / USDC` Stable-Vault Peg Trap

Throughout the entire 9-hour monitoring run, the sentinel repeatedly highlighted `yoUSD/USDC` as the closest loan:
- **14:42 UTC**: HF 1.000565 (5.6 bps buffer)
- **19:15 UTC**: HF 1.000492 (4.9 bps buffer)
- **23:51 UTC**: HF 1.000446 (4.5 bps buffer)

### Why Doesn't the 4.5 bps Buffer Drop Rapidly?
Direct inspection of the oracle contract (`0x77f59C5C09e7ABEF6991B456170930324FE36222`) reveals:
1. `yoUSD` (`0x0000000f2eB9...`) is an **ERC-4626 yield-bearing stablecoin vault token**.
2. Its oracle price is calculated from `convertToAssets(1e18)` = **$1.071461 USD**.
3. The oracle price **never drops**; it increases monotonically as underlying interest compounds.
4. The loan is USD-collateralized and USDC-borrowed. There is **zero spot price volatility**.
5. The only force causing HF to decrease is the delta between the borrow APR (e.g., 6.2%) and the vault yield (e.g., 5.1%):

$$\Delta \text{HF}_{\text{net}} \approx \frac{6.2\% - 5.1\%}{365} \approx 0.000301 \text{ HF / day}$$

To bridge the remaining $0.000446$ buffer to $1.000000$:
$$\text{Time Required} = \frac{0.000446}{0.000301} \approx 1.48 \text{ days} \ (\approx 35.5 \text{ hours})$$

**Key Finding**: Expecting `yoUSD/USDC` to liquidate minute-by-minute is a conceptual error. Stable-on-stable vault loans undergo continuous, microscopic interest erosion; they do not experience flash liquidations unless an underlying asset depegs.

---

## 3. The Post-Cascade "Air Pocket" on Volatile Collateral

Why did none of the volatile collateral markets (`cbXRP`, `cbBTC`, `cbETH`, `SOL`) hit?

### The Clearing Event
Between 21:23 and 02:02 UTC overnight, a major crypto market downturn occurred:
- 1,126 liquidations executed on Base Morpho.
- $23.5M of debt was repaid by liquidators.
- **Every single borrower with $HF < 1.0800$ was liquidated down to the 24h session low.**

### Surviving Borrower Strike Levels
As established in our live ladder audit, the remaining loans sit behind a protective "air pocket" defined by the session low:

| Market | Closest Monitored Borrower | Debt | Current HF | Spot Price Needed to Strike | Required Market Drop |
|---|---|---|---|---|---|
| **cbXRP / USDC** | `0x9e47D06cfc...` | $2,498 | 1.0996 | $0.8712 | **-9.06%** |
| **cbBTC / USDC** | `0x19280a82f3...` | $68,400 | 1.0548 | $62,010 | **-5.20%** |
| **WETH / USDC** | `0x64e724a1b0...` | $12,500 | 1.0706 | $1,712 | **-6.60%** |
| **SOL / USDC** | `0x32ba8199cd...` | $4,800 | 1.0811 | $67.36 | **-7.50%** |

### Sunday Consolidation
On Sunday, November 15:
- XRP consolidated strictly between $0.945 and $0.962 (a $\pm 1.2\%$ fluctuation).
- BTC traded between $65,100 and $65,800 (+5.2% above the $62,010 strike low).
- Because prices stayed safely inside the post-cascade air pocket, zero loans crossed the $HF < 1.0000$ threshold.
