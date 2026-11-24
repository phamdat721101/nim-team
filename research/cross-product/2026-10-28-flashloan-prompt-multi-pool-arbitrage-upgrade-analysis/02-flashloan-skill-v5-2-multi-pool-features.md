# Flashloan Skill v5.2 Multi-Pool Features

The newly upgraded Flashloan Skill v5.2 provides all the building blocks required for multi-pool flashloan execution:

---

## 1. Multi-Venue Deployed Smart Contracts

The skill includes verified deployed executor contracts supporting multi-split flashloans:

| Network | Contract Name | Address | Function Selector |
|---|---|---|---|
| **Arbitrum One** | `PortableMultiSplitFlashExecutor` | `0x1df55df59413e823d2bbd926ee76c9a3fd63c478` | `0xec01ba1f` (`executeMultiSplit`) |
| **Base** | `BaseAerodromeV2Executor` | `0x63bdcea3ce513317b5b8694978908a1e3d3a4e87` | Multi-venue atomic swap |
| **Robinhood** | `RobinhoodSplitExecutor` | `0xba1bb00447cd75b941b14aecd09e37f9ab461e38` | Multi-venue split |
| **Sui** | `SuiProfitGuard` | `0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81` | Move PTB terminal guard |

---

## 2. Dynamic Route Split Solver (`flashloan_solve_dynamic_route_split`)

Computes parallel split allocations and multi-pool sizing from an inline tickmap snapshot:
```javascript
flashloan_solve_dynamic_route_split({
  borrow_asset: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913", // USDC
  snapshot: originalProvenSnapshot,
  policy: {
    max_principal: "50000000000",   // $50,000 max
    network_cost: "50000000000000", // Gas cost in wei
    min_profit: "1000000",          // $1.00 min profit
    max_routes: 3,                  // Split across up to 3 pools
    max_price_impact_bps: 100,      // Max 1% price impact
    min_deployment_bps: 2000,       // Minimum 20% deployment
    min_weight_bps: 1000            // Minimum 10% per parallel branch
  }
})
```

---

## 3. Atomic REVM Simulation (`flashloan_simulate_atomic_revm`)

Simulates the atomic execution in Rust-native EVM without broadcasting or spending real funds:
- Verifies exact bytecode execution of the deployed executor.
- Proves loan repayment solvency (reverts if proceeds < debt).
- Emits exact gas consumption and net dollar return.
