# Robinhood Chain Build Brainstorm With All Workspace Products — 2026-11-01

> Cross-product strategic analysis across all 13 workspace products in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified Robinhood Chain network state, Uniswap v4 singletons, Morpho Blue 0-fee flash loans, and Bitstamp RLUSD settlement.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | Robinhood Live Touchpoint | Concrete Build Move (2026-11-01) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | Robinhood Chain Orbit L2, EIP-3009, USDG | **Orbit L2 Fee Adapter**: Add chain ID `4663` configuration into `n-payment` with static `0.021 Gwei` gas pricing and USDG ERC-20 payment rails. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, Uniswap v4 Singleton Swaps | **Uniswap v4 Flash Swap Tool**: Implement `mcp_robinhood_v4_swap` utilizing EIP-1153 transient storage `unlock()` to swap between USDG, USDe, and RLUSD with zero intermediate token transfers. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Lending statement tracking, Bitstamp bridge | **Robinhood Carry Position Statement**: Generate canonical APSD-L v2.1 statements auditing USDG/USDe carry vaults, distinguishing stablecoin debt from $0 equity borrow. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Real-time DeFi borrow discovery | **Robinhood Morpho Sentinel**: Connect event listener to Morpho Blue (`0x9D53d5E...`) on Robinhood Chain to detect liquidation events in USDG carry vaults. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **Morpho Flash Capacity Tool**: Expose `robinhood:morpho:capacity` CLI command tracking available USDG flashloan liquidity ($54.98M) and 0 bps fee status. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server for agent payments | **RLUSD-Bitstamp Bridge Tool**: Expose `mcp_robinhood_rlusd_bridge` tool allowing agents to rebalance RLUSD between Robinhood Chain and Bitstamp institutional custody. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Multi-chain test reference dApp | **V4 Transient Storage Mock**: Add unit test simulating Uniswap v4 `unlock()` callback ensuring all net debits are settled before the lock releases. |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | Builder community portal (APAC) | **Uniswap v4 & Orbit Masterclass**: Publish Vietnamese technical tutorial on EIP-1153 transient storage, singleton architecture, and zero-fee flash loans on Robinhood Chain. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | Multi-hop DEX arbitrage & dynamic split | **Robinhood 0-Fee Flash Route Solver**: Wire Morpho Blue 0 bps USDG facility into the convex route split solver for atomic cross-venue arbitrage against Aero pools. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Cross-chain execution | **Robinhood-Stellar Asset Corridor**: Draft architectural spec mapping Robinhood tokenized equities to Stellar SEP-38 asset anchors. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Tokenized equity prediction cards | **Robinhood Equity Volume Cards**: Launch prediction cards on tokenized stock volume (NVDA, AAPL) exceeding $5B cumulative. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Rollup proposal watchdog analyst | **Robinhood Orbit Sequencer Monitor**: Real-time heartbeat checking sequencer block production and FIFO transaction inclusion latency. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #06 Uniswap v4 Enforcer**: Add deterministic validation verifying that Uniswap v4 dynamic fee hook gas limits do not exceed the 150k gas threshold. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. openx-flashloan: Morpho Blue 0-Fee Flash Loan Facility (Rule #01)
- **Facility Address**: `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`
- **Protocol Law**: Permanent 0 bps flashloan fee on USDG ($54.98M capacity).
- **Execution Invariant**:
  ```solidity
  function executeZeroFeeArbitrage(
      address token,
      uint256 amount,
      bytes calldata data
  ) external {
      // 1. Borrow from Morpho Blue with 0 fee
      IMorphoBlue(MORPHO_BLUE).flashLoan(token, amount, data);
      
      // 2. Callback asserts solvency repayment
      // balanceAfter >= amount (0 fee means exactly borrowed amount returned)
      require(netProfit >= PROFIT_HURDLE_FLOOR, "INSUFFICIENT_NET_PROFIT");
  }
  ```

### 2.2. HyperMove: Uniswap v4 EIP-1153 Transient Flash Accounting
- **Architecture**:
  - Call `IPoolManager.unlock(data)`.
  - Inside `unlockCallback()`, execute swaps across multiple currency pairs (USDG <-> USDe <-> RLUSD).
  - Incur zero intermediate token transfer gas overhead; pay or take only net deltas at lock termination.
