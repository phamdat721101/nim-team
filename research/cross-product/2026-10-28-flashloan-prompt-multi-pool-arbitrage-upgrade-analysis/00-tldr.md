# TL;DR — Flashloan Prompt Upgrade: 1-Token Multi-Pool Arbitrage Engine

| Dimension | Prompt v4 Bottleneck | Prompt v5 Upgraded Solution |
|---|---|---|
| **Arbitrage Scope** | Confined to 2 fixed pools on the **same DEX** (Uniswap v3 5 bp vs 30 bp). | **1-Token Multi-Pool Routing**: Borrow 1 asset (USDC), trade across multiple distinct venues (Aerodrome, Uniswap, PancakeSwap). |
| **Fee Barrier** | **40.13 bps** combined fee (35 bps DEX + 5 bps Aave). | **6.00 to 11.00 bps** combined fee (1 bp Aerodrome + 5 bp Uni + 0-5 bp flashloan). |
| **Operational Inputs** | Missing `borrow_asset` & `principal_cap` halts execution with **`INPUT_BLOCKED`**. | **Verified Environment Defaults**: Auto-binds native USDC/WETH, Aave/Balancer, and $25k-$100k tiered caps. |
| **Solver Integration** | Section 3 spot check halts on negative resting gap; never calls solver. | **Mandatory Route Solver**: Directly calls `flashloan_solve_dynamic_route_split` to compute multi-pool parallel allocations. |
| **Execution Simulation** | Never dry-runs atomic execution. | **Atomic REVM Dry-Run**: Calls `flashloan_simulate_atomic_revm` against deployed executors (Arbitrum `0x1df5...`, Base `0x63bd...`). |
| **"Force Trade" Directive** | Refused outright or halted under legacy $10 hurdle. | Translated into **Minimal Solvency Mode** ($>0 net profit covering loan repayment + gas). |
