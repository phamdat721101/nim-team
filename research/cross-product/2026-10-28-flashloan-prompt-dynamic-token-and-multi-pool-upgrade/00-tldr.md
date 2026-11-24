# TL;DR — Flashloan Prompt Upgrade: Dynamic MCP Token Discovery & Multi-Pool Arbitrage

| Capability | Prompt v4 Limitation | Prompt v5 Upgraded Architecture |
|---|---|---|
| **Token Selection** | Hardcoded to static WETH/USDC pair; ignored all other tokens. | **Dynamic MCP Token Discovery**: Queries `flashloan_get_token_movers` to identify active 24h gainers/losers and high-volume tokens automatically. |
| **Pool Sourcing** | Confined to 2 pools on the **same DEX** (Uniswap v3 5 bp vs 30 bp). | **Multi-Venue Cross-DEX Clustering**: Discovers and clusters pools across Aerodrome, Uniswap, PancakeSwap, and Camelot. |
| **Fee Barrier** | **40.13 bps** combined fee toll; impossible to beat at rest. | **6.00 to 11.00 bps** combined fee toll; resting cross-venue spreads (15–30 bps) clear the hurdle easily. |
| **Execution Sizing** | Unspecified parameters halt execution with **`INPUT_BLOCKED`**. | **Verified Environment Defaults**: Pre-binds native USDC/WETH borrow anchors, Aave/Balancer lenders, and $25k-$100k tiered caps. |
| **Route Solver** | Section 3 spot screen terminates before solver is called. | **Mandatory Route Solver**: Feeds multi-pool snapshots directly into `flashloan_solve_dynamic_route_split` to compute parallel split weights. |
| **Execution Simulation** | Never dry-runs atomic execution. | **Atomic REVM Dry-Run**: Calls `flashloan_simulate_atomic_revm` against deployed executors (Arbitrum `0x1df5...`, Base `0x63bd...`). |
