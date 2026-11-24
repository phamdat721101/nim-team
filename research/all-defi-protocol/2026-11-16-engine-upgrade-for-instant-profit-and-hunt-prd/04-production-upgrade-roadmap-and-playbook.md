# Production Upgrade Roadmap & Action Playbook

**Session:** `2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd`  
**Focus:** Implementation Steps, Verification Gates, and Operational Playbook  

---

## 1. Production Upgrade Roadmap

```mermaid
flowchart TD
    Step1["Step 1: Patch Sync Engine<br/>• Drop marketListed: true on Base & Arb<br/>• Filter borrowAssetsUsd >= $50<br/>• Ingest AERO/USDC ($11.2k debt)"] --> Step2["Step 2: Patch Fast Sentinel<br/>• Enable dynamic array reloading<br/>• Fix sync return summary log<br/>• Bitwise exact health math"]
    Step2 --> Step3["Step 3: Ingest Aave v3 Base<br/>• Add WETH/USDC ($15.4k at -1.9% ETH)<br/>• 5% bonus lane"]
    Step3 --> Step4["Step 4: Expand Sui NAVI Sentinel<br/>• Ingest suiETH ($182k, 15% bonus)<br/>• Ingest wBTC ($74k, 15% bonus)"]
    Step4 --> Step5["Step 5: Armed US Session Execution<br/>• Caffeinate host against sleep<br/>• Automated Nami DEX dispatcher"]
```

---

## 2. Immediate Code Modifications

### Patch 1: `scripts/sync-all-borrower-registries.ts`
1. Remove `marketListed: true` from Base and Arbitrum queries.
2. In the item iteration loop, verify that debt is significant (`Number(p.state.borrowAssetsUsd || 0) >= 50`).
3. Save and re-run the sync to pull in `AERO/USDC` and other unlisted alts.

### Patch 2: `scripts/fast-multicall-evm-sentinel.ts`
1. Re-declare `baseBorrowers`, `rhBorrowers`, `arbBorrowers`, and oracle sets as mutable (`let`).
2. Inside `syncBorrowerRegistry().then(res => { ... })`:
   - Re-fetch `borrowerRegistry.getAll()`.
   - Update `baseBorrowers`, `rhBorrowers`, and `arbBorrowers`.
   - Rebuild oracle address sets so newly added markets are queried on the next multicall cycle.
3. Fix the log line to read `res?.totalIndexed || 0`.

### Patch 3: DEX Arbitrage Dispatch Integration
In `scripts/fast-multicall-evm-sentinel.ts`, when `scanNamiBaseArbitrage` discovers `isExecutable === true` and `netProfitUsd > 1.50`, dispatch the flashloan execution multicall to `BaseFlashLoanLiquidationExecutor` (`0x17dc4f...`).

---

## 3. Operational Playbook for US Trading Session

### A. US Pre-Market and Cash Open (20:00–22:00 GMT+7 / 13:00–15:00 UTC)
1. **Ensure Host Uptime**:
   ```bash
   caffeinate -dimsu &
   ```
   Do not allow the laptop to enter sleep mode while US volatility is active.
2. **Monitor Nearest Target Triggers**:
   - **Base AERO/USDC**: Watch for AERO dipping from $0.98 towards $0.96 (-0.4% to -1.1%).
   - **Arbitrum WBTC/USDC**: Watch for BTC dipping from $65,220 towards $64,333 (-1.36%).
   - **Base Aave WETH/USDC**: Watch for ETH dipping from $1,784 towards $1,750 (-1.9%).
   - **Robinhood wsNET/USDG**: Continuous borrow APR drift monitoring (~115 hours).

### B. Peak Volume Window (02:00–10:00 GMT+7 / 19:00–03:00 UTC)
Historically produces **58% to 77% of all DeFi liquidation volume**.
- If BTC tests the cascade low ($62,010), the $18M Morpho cbBTC wall, $72k Aave cbBTC, and Arbitrum WBTC cluster will trigger in rapid sequence.
- Alt basket (`cbXRP`, `SOL`, `DOGE`, `LTC`, `ADA`, `ZEC`) will trigger at -3% to -5.5% drops, paying 12.7% bonuses.
- Sui NAVI `suiETH` ($182k) triggers at ETH -5.7% (15% bonus, 1 competitor).

---

## 4. Risk Controls & Capital Protection

- **Zero-Capital Guarantee**: Continue running all preflight simulation checks (`simulateContract` / `simulateTransaction`). Never broadcast un-simulated transactions.
- **Slippage Bounds**: Enforce max 100 bps slippage on all DEX liquidation collateral swaps.
- **Gas Spikes**: Discard any liquidation where `estimatedGasUsd > 0.50 * grossBonusUsd`.
