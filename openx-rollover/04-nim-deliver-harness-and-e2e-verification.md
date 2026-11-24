# 04 — nim-deliver Contract, System Map & E2E Verification Harness

> **Product:** `openx-rollover` | **Standard:** Pure ASCII Markdown  
> **Framework:** `nim-deliver` / `nim-harness` | Vitest / Foundry / Cargo Stylus  

---

## 1. Delivery Contract: `nim-deliver` System Map

```
+----------------------------------------------------------------------------------------------------+
|                                    NIM-DELIVER SYSTEM MAP                                          |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [INGESTION SEAM]                                                                                  |
|   +-- Arbitrum Nitro Fast Feed Listener --> Scan 100k Blocks --> Detect Accounts with HF <= 1.15   |
|                                                                                                    |
|  [VALIDATION & SIMULATION SEAM]                                                                    |
|   +-- RolloverIntentSchema (Zod) --> Stylus WASM Pre-Flight View (simulate_rollover)               |
|   +-- Ephemeral eth_call Revert-with-Data Simulator (Catches SimulationRevert telemetry)          |
|                                                                                                    |
|  [ON-CHAIN EXECUTION SEAM (Arbitrum Sepolia Testnet)]                                              |
|   +-- FlashRolloverSimulatorGuard.wasm                                                             |
|         <--> MockBalancerVault.sol (0-bps Flash Loan)                                              |
|         <--> Aave v3 Sepolia Pool (0xb50201558B00496A145fE76f7424749556E326D8)                    |
|         <--> MockPendleRouter.sol (Discount Bond Swap)                                             |
|         <--> MockDolomiteMargin.sol (Market 60 @ 85% LTV)                                          |
|                                                                                                    |
|  [SETTLEMENT & INVARIANT ASSERTION SEAM]                                                           |
|   +-- assert_solvency_invariant() enforces post_hf >= 1.2500 and net_equity > 0                     |
|   +-- Distribute Keeper Reward (+$395.57) & Borrower Net Carry (+$399.57/mo)                       |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Six Seam Chaos Threats (EDGE-01 to EDGE-06)

1. **EDGE-01: Sepolia Faucet or Flash Liquidity Shortfall**
   - *Threat:* The testnet Balancer Vault lacks sufficient USDC for a $79,303 flash loan.
   - *Behavior:* Off-chain keeper routes to `MockBalancerVault`, which mints ephemeral liquidity and burns it upon callback completion.
   - *Outcome:* Zero testnet execution failures; 100% deterministic test passes.

2. **EDGE-02: Flash Crash Causing Insolvent Post-Trade Health Factor**
   - *Threat:* Collateral drops 15% between intent generation and block inclusion.
   - *Behavior:* Stylus WASM guard evaluates `post_hf >= 1.2500`. If breached, the callback cleanly reverts with `InvariantBreachHealthFactor`.
   - *Outcome:* Transaction aborts cleanly before any swap or debt drawing takes place; zero lost funds.

3. **EDGE-03: Sequencer Re-Ordering & Predatory MEV Sandwiching on Fast Feed**
   - *Threat:* Searchers attempt to sandwich the collateral swap to Pendle PT.
   - *Behavior:* Transaction sets strict `minPtOut` based on a 30 bps slippage floor and uses Arbitrum Priority Gas Auctions (PGA) bidding.
   - *Outcome:* Searcher sandwich fails price limit; tx executes at expected price or rolls back cleanly.

4. **EDGE-04: Keeper Gas Wallet Depletion (Under $10 ETH threshold)**
   - *Threat:* A sudden gas price spike (e.g. 2.0 Gwei) exhausts the keeper's gas wallet.
   - *Behavior:* Off-chain keeper sentinel enforces `maxGasPriceGwei: 0.10` on Arbitrum. If gas price spikes, the job defers until base fee stabilizes.
   - *Outcome:* Keeper preserves capital; wallet remains solvent.

5. **EDGE-05: Non-Standard ERC-20 Return Values (e.g. USDT missing boolean return)**
   - *Threat:* Legacy tokens like USDT revert standard Solidity `IERC20.transfer()` calls.
   - *Behavior:* Stylus Rust contract uses OpenZeppelin-compatible `safe_transfer` routines that handle both boolean and void return types.
   - *Outcome:* Universal compatibility across all collateral and debt tokens.

6. **EDGE-06: Interest Rate Drift & Block Rounding Mismatch**
   - *Threat:* Aave borrow debt increases by a few wei between block inspection and execution.
   - *Behavior:* The contract queries live dynamic debt directly inside the callback (`aave.getUserAccountData`) rather than passing hardcoded amounts.
   - *Outcome:* Full repayment without stranded debt dust.

---

## 3. Automated E2E Verification Suite (`vitest` / `cargo test`)

### 3.1 Rust WASM Unit & Invariant Test Suite (`src/simulator.rs`)

```rust
#[cfg(test)]
mod tests {
    use super::*;
    use alloy_primitives::U256;

    #[test]
    fn test_address2_rollover_simulation_passes_gates() {
        let collateral_usd = U256::from(99_872_790_000u64); // $99,872.79 (6 decimals)
        let debt_usd = U256::from(79_303_480_000u64);       // $79,303.48 (6 decimals)
        let current_ltv_bps = U256::from(8400u64);          // 84% Aave liquidation threshold
        let target_hf_bps = U256::from(12800u64);           // 1.28 target HF
        let pt_discount_wad = U256::from(958_000_000_000_000_000u64); // 0.958 price (4.2% discount)
        let dolomite_lltv_bps = U256::from(8500u64);        // 85% Dolomite LTV

        let res = simulate_rollover_logic(
            collateral_usd,
            debt_usd,
            current_ltv_bps,
            target_hf_bps,
            pt_discount_wad,
            dolomite_lltv_bps,
        );

        // Verify Acceptance Gates
        assert!(res.can_execute, "Execution gate must pass");
        assert!(res.pre_health_factor < U256::from(11500u64) * U256::from(1e18) / U256::from(10000u64));
        assert!(res.post_health_factor >= U256::from(12500u64) * U256::from(1e18) / U256::from(10000u64));
        assert!(res.friction_drag_bps < U256::from(1500u64)); // < 15.00%
        assert!(res.net_equity_preserved_usd > U256::ZERO);
    }
}
```

### 3.2 Integration Test Script (`test/rollover-e2e.test.ts`)

```typescript
import { describe, it, expect } from 'vitest';
import { runArbitrumSentinelPipeline } from '../scripts/arbitrum-sentinel-and-backtest-pipeline.js';

describe('OpenX Rollover E2E Pipeline Verification', () => {
  it('executes full sentinel scan and passes all 3 quantitative gates', async () => {
    const report = await runArbitrumSentinelPipeline();

    expect(report.network.chainId).toBe(42161);
    expect(report.monitoredAccounts.length).toBeGreaterThanOrEqual(4);

    // Gate 1: Solvency Floor
    expect(report.acceptanceGates.minHealthFactor.value).toBeGreaterThan(1.02);
    expect(report.acceptanceGates.minHealthFactor.passed).toBe(true);

    // Gate 2: Friction Drag Ratio
    expect(report.acceptanceGates.dragRatio.value).toBeLessThan(0.15);
    expect(report.acceptanceGates.dragRatio.passed).toBe(true);

    // Gate 3: Net Cash PnL
    expect(report.acceptanceGates.netPnL.value).toBeGreaterThan(0.0);
    expect(report.acceptanceGates.netPnL.passed).toBe(true);

    // Verify keeper unit economics
    expect(report.keeperProfitModels.dualScenarios[0].roiOnGasPct).toBeGreaterThan(1000);
  });
});
```
