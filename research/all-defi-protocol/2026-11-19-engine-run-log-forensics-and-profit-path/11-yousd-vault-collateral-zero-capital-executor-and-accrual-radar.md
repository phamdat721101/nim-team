# 11 — yoUSD & Vault-Collateral Zero-Capital Liquidation Engine & Accrual Radar

**When:** 2026-11-19 ≈16:15Z, Base block #59,572,490. Follows [10 — yoUSD/USDC interest-driven liquidation](10-yousd-accrual-liquidation-check.md).
**Evidence:**
- On-chain Contract: `MorphoVaultLiquidationExecutor` deployed at [`0xf757d3e7657bd8d3bfdb6d62ea3d28aff6d0f572`](https://basescan.org/address/0xf757d3e7657bd8d3bfdb6d62ea3d28aff6d0f572) on Base Mainnet. Deploy Tx: `0xb3108969a04101bf99ba5cffd3e2c7ed770d1f1ffb9eb63b14c553e16099a973`.
- Anvil Fork Proof: [`scripts/test-fork-yousd-liquidation.ts`](../../../../scripts/test-fork-yousd-liquidation.ts) proving zero-capital liquidation with +1.366213 USDC profit captured and 0 lingering assets.
- Production Engine: [`scripts/unified-alpha-engine.ts`](../../../../scripts/unified-alpha-engine.ts) armed with 4,464 on-chain targets across Base & Arbitrum with 12.0s multicall refresh.

---

## 1. Context & Forensic Root Cause

In PRD [10](10-yousd-accrual-liquidation-check.md), on-chain investigation of the `yoUSD/USDC` Morpho Blue market (`0x1a3e69d0109bb1be42b80e11034bb6ee98fc466721f26845dc83b2aa8d979137`) revealed that:
1. Borrowers sit at tight health factors ($HF \in [1.0001, 1.0005]$) while borrow APR runs hot at 25.57%.
2. Stored market state omits unbooked interest; instantaneous debt compounds second-by-second via `borrowRateView`.
3. 42 small liquidations occurred in the market over the last 14 days, proving that when borrowers slip below $HF = 1.000$, liquidations execute and yield profitable bounties.
4. **Why the unified engine previously missed all of them:**
   - **Radar Skip:** The trigger radar classified `yoUSD` as `benchmarkAsset: 'OTHER'` and skipped it (`livePrice <= 0`).
   - **DEX Slippage Trap:** Normal liquidation executors attempt to dump seized collateral onto Uniswap or Aerodrome. For yield vaults like `yoUSD`, DEX pools are shallow: a $100k swap suffers a -3.95% discount, turning the +2.62% liquidation incentive into an instant net loss.
   - **Float Capital Blocker:** Operator wallet held only ~$1.06 USDC, unable to fund standard upfront debt repayment.

---

## 2. Technical Solution: Zero-Capital Vault Liquidation Architecture

### A. The Native Morpho Liquidation Callback
Morpho Blue executes liquidations with a unique atomic ordering:
1. Morpho transfers `seizedAssets` of `collateralToken` to `msg.sender` *first*.
2. If callback data is present, Morpho invokes `IMorphoLiquidateCallback(msg.sender).onMorphoLiquidate(repaidAssets, data)`.
3. Inside `onMorphoLiquidate`, the contract holds the seized vault shares in hand.
4. The contract calls `IERC4626(collateralToken).redeem(seizedShares, address(this), address(this))`.
5. The vault burns the shares and delivers underlying `USDC` at 100% of NAV (`convertToAssets`) with **0% slippage**.
6. Because the liquidation bonus is 2.62% (LIF = 1.0262), the USDC received exceeds `repaidAssets`.
7. The contract approves Morpho to pull `repaidAssets` of USDC.
8. Morpho pulls the debt repayment, and the contract sweeps the remaining 2.62% USDC profit directly to the operator!
9. **Zero capital float is required.** No external flashloan, no DEX swap, zero slippage.

```solidity
function onMorphoLiquidate(uint256 repaidAssets, bytes calldata data) external {
    if (msg.sender != address(morpho)) revert Unauthorized();
    CallbackData memory cb = abi.decode(data, (CallbackData));

    uint256 seizedShares = IERC20(cb.marketParams.collateralToken).balanceOf(address(this));
    IERC4626(cb.marketParams.collateralToken).redeem(seizedShares, address(this), address(this));

    uint256 loanBalance = IERC20(cb.marketParams.loanToken).balanceOf(address(this));
    if (loanBalance < repaidAssets + cb.minProfit) revert InsufficientProfit(loanBalance, repaidAssets + cb.minProfit);
    _safeApprove(cb.marketParams.loanToken, address(morpho), repaidAssets);
}
```

---

## 3. Empirical Verification & Mainnet Deployment

### A. Anvil Fork Replay Proof
Ran [`scripts/test-fork-yousd-liquidation.ts`](../../../../scripts/test-fork-yousd-liquidation.ts) against Base mainnet block 59,570,560:
- Target borrower: `0x88f301A50D4dc21a98B6b6fb4dbcAbdd82797379` ($156.91 debt, HF 1.000185).
- Advanced fork timestamp by +10 hours to simulate interest accrual without borrower repayment.
- Simulated and executed `liquidate()` with 0 initial capital.
- **Results:**
  - Net Profit Captured: **+1.366213 USDC** (transferred directly to operator).
  - Operator balance increased from 1.060558 USDC to 2.426771 USDC.
  - Gas used: 209,492 gas (~$0.01).
  - Executor lingering balance: 0 USDC, 0 yoUSD.

### B. Production Mainnet Contract Deployment
- Contract: `MorphoVaultLiquidationExecutor`
- Address: `0xf757d3e7657bd8d3bfdb6d62ea3d28aff6d0f572`
- Network: Base Mainnet (Chain ID 8453)
- Tx Hash: `0xb3108969a04101bf99ba5cffd3e2c7ed770d1f1ffb9eb63b14c553e16099a973`
- Gas Used: 618,694 gas (~$0.003).

### C. Unified Alpha Engine Radar & Multicall Upgrade
- Integrated `strikeBaseVaultLiquidation` into `scripts/unified-alpha-engine.ts`.
- Upgraded `refreshEvmTriggerRadar()` to use `publicClient.multicall` with chunks of 150 contracts:
  - Radar refresh duration reduced from **116.6s** to **12.0s** (10x acceleration).
  - Armed **4,464** real-time on-chain trigger thresholds (4,191 Base, 273 Arb).
  - Armed all 52 `yoUSD` borrowers with live `convertToAssets` rate ($1.071961) and continuous `accruedRatePerSec` interest drift modeling.
  - Sizing capped by `min(position, vaultBuffer / 1.03)` ensuring zero reliance on illiquid secondary DEX pools.

---

## 4. Generalization Across All Lending Markets

The zero-capital vault redemption pattern generalizes to all isolated lending markets where collateral is a yield vault:
1. **Target Markets:**
   - Base: `yoUSD/USDC`, `sUSDS/USDC`, `waEth/WETH`.
   - Arbitrum: `sUSDS/USDC`, `sDAI/USDC`.
   - Ethereum: MetaMorpho vaults, sUSDS, sDAI.
2. **Deterministic Preflight Gate:**
   - Every candidate liquidation runs through `simulateContract` before broadcast.
   - If a borrower repays interest or stays solvent, the simulation reverts silently with $0.00 gas spent.
   - The moment any borrower slips ($HF < 1.0000$), the strike executes atomically with zero upfront float.

## Locked sentence

*"By leveraging Morpho Blue's native post-seizure liquidation callback and direct ERC-4626 vault redemptions at 100% NAV, MorphoVaultLiquidationExecutor achieves zero-capital, zero-slippage liquidation execution on Base, proved via fork replay (+1.366 USDC net profit, 0 lingering debt) and armed across 52 yoUSD positions under a 12.0-second multicall radar."*
