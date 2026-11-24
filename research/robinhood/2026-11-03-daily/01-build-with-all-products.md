# Robinhood Chain Build Brainstorm With All Workspace Products — 2026-11-03

> Cross-product strategic synthesis across all 13 workspace products documented in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified Robinhood Chain state, the Global Dollar Network (USDG) rollout, Morpho Blue $56M+ zero-fee credit, and Uniswap v4 singleton liquidity.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | Robinhood Chain Live Touchpoint | Concrete Build Move (2026-11-03) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | Orbit EVM, USDG Rails, x402 Facilitator | **Global Dollar Network USDG Rail**: Add native `@n-payment/usdg-adapter` routing retail micro-settlements over Robinhood Chain with zero gas overhead and partner yield sharing. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, Morpho 0-fee flash, Uniswap v4 | **USDG Flash-Refinance Tool**: Deploy `mcp_robinhood_morpho_flash_refinance` allowing AI treasury agents to borrow up to $50M USDG at 0% fee to rebalance yield positions. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Arbitrum, Fhenix, Robinhood Chain | **USDG Partner-Yield Statement Auditing**: Ingest APSD-L v2.1 statements tracking USDG partner yield disbursements from Paxos reserves. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Multi-chain DeFi carry, Orbit listener | **Robinhood USDG-Earn Carry Tracker**: Compare net returns between Robinhood Earn's curated Morpho USDG vaults and Arbitrum One Morpho/Fluid pools. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **Uniswap v4 Pool Introspection CLI**: Build `robinhood:v4:quote` CLI command querying `V4StateQuoter` (`0x0cae...`) for transient storage fee tiers. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server, x402 facilitator | **FIFO Sequencer Preflight Guard**: Assert FIFO inclusion order and 100ms latency limits before dispatching time-sensitive agent payment bundles. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Multi-chain payment verification | **0-Fee Morpho Flashloan Integration Test**: Build automated test harness simulating $10M USDG 0-fee flash borrow, Uniswap v4 swap, and repayment within single transaction. |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | APAC Developer Community | **Vietnamese Global Dollar & Orbit Guide**: Publish tutorial explaining the Global Dollar Network economics, Paxos yield distribution, and Uniswap v4 hook development. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | L2 & Orbit Arbitrage | **Uniswap v4 Hook Gas Boundary Gate**: Integrate Rule #06 gas limit assertions (<150k gas) into the flashloan route evaluator when touching pools with dynamic fee hooks. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Cross-chain execution | **Orbit vs Stellar Settlement Benchmark**: Benchmark Robinhood Chain 100ms FIFO settlement vs Stellar SEP-38 path payment latencies. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Prediction market cards | **Tokenized Equity Borrow Activation Card**: Deploy prediction cards tracking when active borrow on Robinhood Chain tokenized stocks (TSLA/NVDA) will cross $1M. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Gemini 3.5 ADK | **USDG Consortium Reserve Attestation Watchdog**: Automate weekly pulls of Paxos MAS reserve attestation reports verifying 100% US Treasury backing. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #07 Enforcer Strategy**: Deterministic verification gate checking Morpho Blue full repayment invariants (`balanceAfter >= principal + fee`) and $10 profit floors. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. openx-flashloan: 0-Fee Morpho Blue Multi-Split Flash Router
- **Context**: Morpho Blue on Robinhood Chain provides $56.2M USDG flash capacity with zero borrowing fee (0.00%).
- **Execution Architecture**:
  ```solidity
  // Morpho Blue zero-fee flash borrow callback
  function onMorphoFlashLoan(uint256 assets, bytes calldata data) external {
      require(msg.sender == MORPHO_BLUE_FACILITY, "Unauthorized lender");
      // Execute multi-split arbitrage across Uniswap v4 hookless pools
      uint256 received = _executeDynamicRoute(assets, data);
      require(received >= assets + MIN_PROFIT_HURDLE, "Hurdle not cleared");
      IERC20(USDG).transfer(MORPHO_BLUE_FACILITY, assets); // 0 fee repayment
  }
  ```

### 2.2. HyperMove: Uniswap v4 Transient Storage Quoter
- **Context**: Introspecting Uniswap v4 pools through `V4StateQuoter` (`0x0cae...`) leverages EIP-1153 transient storage, avoiding high gas overhead.
- **MCP Provider**:
  - Expose `mcp_robinhood_v4_quote_exact_input(poolKey, amountIn)` returning expected output, realized price, and dynamic hook fee bps.

### 2.3. n-payment: Global Dollar (USDG) Facilitator Integration
- **Context**: USDG aligns fintech platforms by returning reserve yield back to the platform holding the stablecoin.
- **Feature**:
  - Route agent payments in USDG on Robinhood Chain to capture platform yield sharing while providing gasless settlement for micro-transactions.
