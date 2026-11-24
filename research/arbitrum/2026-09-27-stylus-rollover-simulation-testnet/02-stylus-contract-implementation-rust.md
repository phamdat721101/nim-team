# 02 — Stylus Rust Smart Contract Implementation

**Topic:** [`arbitrum`](../README.md)  
**Date:** 2026-09-27  
**Contract Package:** `stylus-rollover-simulator-guard`  
**Toolchain:** `stylus-sdk` v0.10.0, `alloy-primitives` 0.8, `alloy-sol-types` 0.8  

---

## 1. Cargo Manifest: `Cargo.toml`

```toml
[package]
name = "stylus-rollover-simulator-guard"
version = "1.0.0"
edition = "2021"
authors = ["OpenX / n-payment Core Team"]
description = "Monolithic Arbitrum Stylus WASM Smart Contract for Debt Rollover Simulation & Guarding"
license = "MIT"

[dependencies]
stylus-sdk = "0.10.0"
alloy-primitives = { version = "0.8", default-features = false }
alloy-sol-types = { version = "0.8", default-features = false }
mini-alloc = "0.4.2"

[dev-dependencies]
tokio = { version = "1.12.0", features = ["full"] }

[features]
export-abi = ["stylus-sdk/export-abi"]

[profile.release]
codegen-units = 1
opt-level = "z" # Optimize strictly for binary size to fit under 96 KB
panic = "abort"
strip = true
lto = true
```

---

## 2. Solidity Interfaces via `sol_interface!` (`src/interfaces.rs`)

Stylus provides the `sol_interface!` macro to generate type-safe bindings for external Solidity contracts (Aave v3, Balancer, Pendle, Dolomite) running on Arbitrum:

```rust
use alloy_primitives::{Address, U256};
use stylus_sdk::stylus_proc::sol_interface;

sol_interface! {
    interface IAavePool {
        function repay(address asset, uint256 amount, uint256 rate_mode, address on_behalf_of) external returns (uint256);
        function withdraw(address asset, uint256 amount, address to) external returns (uint256);
        function getUserAccountData(address user) external view returns (
            uint256 total_collateral_base,
            uint256 total_debt_base,
            uint256 available_borrows_base,
            uint256 current_liquidation_threshold,
            uint256 ltv,
            uint256 health_factor
        );
    }

    interface IBalancerVault {
        function flashLoan(
            address recipient,
            address[] memory tokens,
            uint256[] memory amounts,
            bytes memory user_data
        ) external;
    }

    interface IPendleRouter {
        function swapExactSyForPt(
            address receiver,
            address market,
            uint256 exact_sy_in,
            uint256 min_pt_out,
            uint256 guess_pt_out
        ) external returns (uint256 pt_out);
    }

    interface IDolomiteMargin {
        function deposit(address user, uint256 market_id, uint256 amount) external;
        function borrow(address user, uint256 market_id, uint256 amount) external;
    }
}
```

---

## 3. Pure WASM Rollover Simulation Engine (`src/simulator.rs`)

The simulation module models the exact math in native Rust registers:

```rust
use alloy_primitives::{Address, U256};

pub struct RolloverSimulationOutput {
    pub can_execute: bool,
    pub pre_health_factor: U256,
    pub post_health_factor: U256,
    pub flash_loan_required_usd: U256,
    pub debt_repaid_usd: U256,
    pub collateral_extracted_usd: U256,
    pub pt_units_minted: U256,
    pub new_debt_drawn_usd: U256,
    pub net_equity_preserved_usd: U256,
    pub friction_drag_bps: U256,
}

pub fn simulate_rollover_logic(
    collateral_usd: U256,
    debt_usd: U256,
    current_ltv_bps: U256,
    target_hf_bps: U256,
    pt_discount_price_wad: U256,
    dolomite_lltv_bps: U256,
) -> RolloverSimulationOutput {
    let wad = U256::from(1_000_000_000_000_000_000u64); // 1e18
    let bps = U256::from(10_000u64);

    // 1. Calculate Initial Health Factor
    // HF = (Collateral * LiquidationThreshold) / Debt
    let pre_hf = (collateral_usd * current_ltv_bps * wad) / (debt_usd * bps);

    // 2. Flash Loan requirement = 100% of current debt
    let flash_loan_required = debt_usd;

    // 3. Extracted collateral value
    let collateral_extracted = collateral_usd;

    // 4. Calculate PT tokens acquired at discount
    // PT Units = Collateral / PT_Price
    let pt_units = (collateral_extracted * wad) / pt_discount_price_wad;

    // 5. Restructured Debt to achieve target HF
    // Target HF = (Collateral * LLTV) / New_Debt => New_Debt = (Collateral * LLTV) / Target_HF
    let target_hf_wad = (target_hf_bps * wad) / bps;
    let new_debt = (collateral_extracted * dolomite_lltv_bps * wad) / (target_hf_wad * bps);

    // 6. Post-execution Health Factor
    let post_hf = (collateral_extracted * dolomite_lltv_bps * wad) / (new_debt * bps);

    // 7. Equity preservation
    let initial_equity = if collateral_usd > debt_usd { collateral_usd - debt_usd } else { U256::ZERO };
    let post_equity = if collateral_extracted > new_debt { collateral_extracted - new_debt } else { U256::ZERO };
    let net_equity_preserved = post_equity;

    // 8. Friction Drag Ratio
    let gas_estimate_usd = U256::from(1u64); // ~$1.00 USD on Arbitrum Nitro
    let gross_yield_usd = if pt_units > collateral_extracted { pt_units - collateral_extracted } else { U256::ZERO };
    let drag_bps = if gross_yield_usd > U256::ZERO { (gas_estimate_usd * bps) / gross_yield_usd } else { U256::ZERO };

    let can_execute = pre_hf <= (U256::from(11500u64) * wad / bps) && post_hf >= (U256::from(12500u64) * wad / bps);

    RolloverSimulationOutput {
        can_execute,
        pre_health_factor: pre_hf,
        post_health_factor: post_hf,
        flash_loan_required_usd: flash_loan_required,
        debt_repaid_usd: debt_usd,
        collateral_extracted_usd: collateral_extracted,
        pt_units_minted: pt_units,
        new_debt_drawn_usd: new_debt,
        net_equity_preserved_usd: net_equity_preserved,
        friction_drag_bps: drag_bps,
    }
}
```

---

## 4. Main Contract Entry Point (`src/lib.rs`)

```rust
#![no_main]
extern crate alloc;

mod interfaces;
mod simulator;

use alloy_primitives::{Address, U256};
use stylus_sdk::{msg, prelude::*};
use interfaces::*;
use simulator::*;

#[global_allocator]
static ALLOC: mini_alloc::MiniAlloc = mini_alloc::MiniAlloc::INIT;

sol_storage! {
    #[entrypoint]
    pub struct RolloverSimulatorGuard {
        address owner;
        address aave_pool;
        address balancer_vault;
        address dolomite_margin;
        uint256 min_safe_hf_wad;
    }
}

#[public]
impl RolloverSimulatorGuard {
    pub fn init(
        &mut self,
        aave: Address,
        balancer: Address,
        dolomite: Address,
    ) -> Result<(), Vec<u8>> {
        self.owner.set(msg::sender());
        self.aave_pool.set(aave);
        self.balancer_vault.set(balancer);
        self.dolomite_margin.set(dolomite);
        self.min_safe_hf_wad.set(U256::from(1_250_000_000_000_000_000u64)); // 1.25e18
        Ok(())
    }

    /// @notice Read-only view simulation function callable off-chain or by keepers
    pub fn simulate_rollover(
        &self,
        borrower: Address,
        collateral_usd: U256,
        debt_usd: U256,
        current_ltv_bps: U256,
        pt_discount_wad: U256,
    ) -> Result<(bool, U256, U256, U256, U256), Vec<u8>> {
        let output = simulate_rollover_logic(
            collateral_usd,
            debt_usd,
            current_ltv_bps,
            U256::from(12800u64), // Target 1.28 HF
            pt_discount_wad,
            U256::from(8500u64),  // 85% Dolomite LTV
        );

        Ok((
            output.can_execute,
            output.pre_health_factor,
            output.post_health_factor,
            output.new_debt_drawn_usd,
            output.net_equity_preserved_usd,
        ))
    }

    /// @notice Invariant check: Enforces that a transaction strictly improved borrower safety
    pub fn assert_solvency_invariant(
        &self,
        pre_hf: U256,
        post_hf: U256,
    ) -> Result<bool, Vec<u8>> {
        let floor = self.min_safe_hf_wad.get();
        if post_hf < floor || post_hf <= pre_hf {
            return Err("INVARIANT_VIOLATION_HEALTH_FACTOR_DROPPED".into());
        }
        Ok(true)
    }
}
```
