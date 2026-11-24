# 04 — Standardized Agent Operational Report Sheet Template

## Template Instructions for Autonomous Agents
When executing a new flash loan operational round, an autonomous agent must instantiate and populate this 9-section report document under the appropriate session directory. Every field marked with `{{ ... }}` must be replaced with factual, on-chain verified data.

---

```markdown
# Flashloan Operational Report Sheet: Round {{ROUND_ID}}

## 1. Metadata & Running Context
* **Round Identifier**: `{{ROUND_ID}}` (e.g., `ARB-ROUND-04` or `SUI-ROUND-14`)
* **Network & Execution Environment**: `{{CHAIN}}` (`chainId: {{CHAIN_ID}}`)
* **Execution Timestamp**: `{{TIMESTAMP_ISO}}` (UTC)
* **Block Height / Checkpoint**: `{{BLOCK_OR_CHECKPOINT}}`
* **Local Operator Wallet**: `{{OPERATOR_WALLET_ADDRESS}}`
* **Deployed Executor Contract**: `{{EXECUTOR_CONTRACT_ADDRESS}}`
* **Flash Loan Vault Provider**: `{{FLASH_PROVIDER_NAME}}` (`{{FLASH_PROVIDER_ADDRESS}}`)

---

## 2. Capital & Borrow Configuration
| Parameter | Value | Verification Source |
| :--- | :--- | :--- |
| **Flash Borrow Asset** | `{{BORROW_ASSET_SYMBOL}}` (`{{BORROW_ASSET_ADDRESS}}`) | Vault Lending Engine |
| **Flash Borrow Amount** | `{{BORROW_AMOUNT_FORMATTED}}` (`{{BORROW_AMOUNT_UNITS}}` units) | Flashloan Event Log |
| **USD Notional Value** | **${{BORROW_NOTIONAL_USD}} USD** (Must be > $100k) | Spot Oracle / Settlement Rate |
| **Vault Flash Fee Rate** | `{{FLASH_FEE_BPS}}` bps (0.0 bps for Morpho / DeepBook) | Vault Contract Parameter |
| **Prepayment Check Tx Sent** | **{{PREPAYMENT_TX_COUNT}} (Must be 0)** | Sequencer Nonce Inspection |
| **ETH Swapped to USDC** | **{{ETH_SWAPPED_AMOUNT}} ETH (Must be 0.000000)** | Balance Delta Accounting |

---

## 3. Strategy & Route Topology
* **Strategy Archetype**: `{{STRATEGY_TYPE}}` (e.g., `TRIANGULAR_CROSS_PAIR`, `MULTI_SPLIT_PARALLEL`, `PURE_LST_CROSS`, `DYNAMIC_PARTITIONED`)
* **Execution Path**: `{{ROUTE_TOPOLOGY_STRING}}` (e.g., `USDC -> Token A -> Token B -> USDC`)
* **Total Hop Count**: `{{HOP_COUNT}}` hops
* **Non-USDC Intermediate Leg**: `{{HAS_NON_USDC_INTERMEDIATE_LEG}}` (True/False)
* **Intermediate Pools & DEX Venues**:
  1. Leg 1: `{{LEG_1_VENUE}}` (Fee Tier: `{{LEG_1_FEE_BPS}}` bps) — `{{LEG_1_PAIR}}`
  2. Leg 2: `{{LEG_2_VENUE}}` (Fee Tier: `{{LEG_2_FEE_BPS}}` bps) — `{{LEG_2_PAIR}}`
  3. Leg 3: `{{LEG_3_VENUE}}` (Fee Tier: `{{LEG_3_FEE_BPS}}` bps) — `{{LEG_3_PAIR}}`
* **Parallel Multi-Split Tranche Ratio**: `{{MULTI_SPLIT_RATIO}}` (e.g., `50% Pool A / 50% Pool B` or `Single Tranche`)

---

## 4. Level-2 Microstructure & Pool Telemetry
| Metric | Leg 1 Pool | Leg 2 Pool | Leg 3 Pool |
| :--- | :--- | :--- | :--- |
| **Pool Contract** | `{{POOL_1_ADDR}}` | `{{POOL_2_ADDR}}` | `{{POOL_3_ADDR}}` |
| **Fee Tier** | `{{FEE_1}}` bps | `{{FEE_2}}` bps | `{{FEE_3}}` bps |
| **Active Current Tick** | `{{TICK_1}}` | `{{TICK_2}}` | `{{TICK_3}}` |
| **Concentrated Liquidity (L)**| `{{L_1}}` units | `{{L_2}}` units | `{{L_3}}` units |
| **sqrtPriceX96 / Price Ratio**| `{{SQRT_1}}` | `{{SQRT_2}}` | `{{SQRT_3}}` |
| **Implied Spot Price** | `{{PRICE_1}}` | `{{PRICE_2}}` | `{{PRICE_3}}` |
| **Estimated Active Tick Depth**| **${{DEPTH_1_USD}} USD** | **${{DEPTH_2_USD}} USD** | **${{DEPTH_3_USD}} USD** |

---

## 5. Liquid Math & Price Impact Analysis
1. **Dynamic Position Size ($S^*$ Calculation)**:
   $$S^* = \min\left( \Delta x_{\text{max}}, \; \frac{L \cdot \text{MaxAllowableSlippage}}{\sqrt{P(t)}} \right) = \mathbf{{{OPTIMAL_DYNAMIC_SIZE_FORMATTED}}}$$
2. **Predicted Price Impact per Leg**:
   - Leg 1 Impact: `{{LEG_1_IMPACT_BPS}}` bps
   - Leg 2 Impact: `{{LEG_2_IMPACT_BPS}}` bps
   - Leg 3 Impact: `{{LEG_3_IMPACT_BPS}}` bps
   - **Total Compounded Impact**: **`{{TOTAL_COMPOUNDED_IMPACT_BPS}}` bps**
3. **Profit Floor & Required Dislocation Audit**:
   $$\text{Required Dislocation } \Delta_{\text{spread}} \ge \frac{\text{TargetProfit}}{\Delta x} + \sum f_i + \text{Slippage}(\Delta x)$$
   - Protocol Fee Sum ($\sum f_i$): `{{FEE_SUM_BPS}}` bps
   - Hurdle for Target Profit (`{{TARGET_PROFIT_FORMATTED}}`): `{{PROFIT_HURDLE_BPS}}` bps
   - **Minimum Organic Dislocation Required**: **`{{REQUIRED_DISLOCATION_BPS}}` bps**
   - Live Market Dislocation Measured: `{{LIVE_DISLOCATION_BPS}}` bps
   - **Verdict**: `{{DISLOCATION_STATUS}}` (`DISLOCATED_PROFITABLE` or `RESTING_EQUILIBRIUM`)

---

## 6. Preflight Simulation Shield Audit
* **Off-Chain RPC Simulation**: `{{RPC_SIMULATION_TOOL}}` (`eth_call` / `dry_run_transaction_block`)
* **Target Profit Condition Tested**: `{{TARGET_PROFIT_CONDITION}}` (e.g., `minProfit = $1.00 USD`)
* **Simulation Result**: `{{SIMULATION_OUTCOME}}` (`SUCCESS` or `REVERTED_INSUFFICIENT_PROFIT`)
* **Preflight Shield Action**:
  - `{{PREFLIGHT_SHIELD_VERDICT}}` (e.g., *Intercepted unbacked assertion; prevented on-chain revert and saved operator gas* OR *Passed; confirmed positive profit*)
* **Operator Capital Safe**: **YES (100% Intact)**

---

## 7. On-Chain Execution & Event Telemetry
* **Execution Status**: `{{EXECUTION_STATUS}}` (`SUCCESS (1)` or `SIMULATION_ONLY`)
* **Transaction Hash / Digest**: [`{{TX_HASH_OR_DIGEST}}`]({{EXPLORER_URL}})
* **Gas Consumed**: `{{GAS_UNITS_USED}}` units
* **Gas Price / Base Fee**: `{{GAS_PRICE_GWEI}}` Gwei
* **Total Net Gas Cost**: **${{NET_GAS_USD}} USD** (`{{NET_GAS_NATIVE}}` native coin)
* **Emitted Event Logs Verified**:
  - `Log 0`: `{{EVENT_0_DESCRIPTION}}`
  - `Log 1`: `{{EVENT_1_DESCRIPTION}}`
  - `Log 2`: `{{EVENT_2_DESCRIPTION}}`
  - `Log 3`: `{{EVENT_3_DESCRIPTION}}`
  - `Log 4`: `{{EVENT_4_DESCRIPTION}}`

---

## 8. Treasury & Performance Accounting
| Treasury Account | Starting Balance | Ending Balance | Net Delta |
| :--- | :--- | :--- | :--- |
| **Operator Native Gas Coin** | `{{START_GAS_BALANCE}}` | `{{END_GAS_BALANCE}}` | `-{{GAS_SPENT_FORMATTED}}` |
| **Operator Settlement Token**| `{{START_SETTLE_BALANCE}}` | `{{END_SETTLE_BALANCE}}` | `+{{PROFIT_SWEPT_FORMATTED}}` |
| **Flash Vault Repayment** | `{{BORROWED_AMOUNT}}` | `{{REPAID_AMOUNT}}` | **`0.00 (100% Repaid)`** |
| **Net Realized PnL** | — | — | **${{NET_REALIZED_PNL_USD}} USD** |

* **Treasury Preservation Invariant**: **SATISFIED (Zero capital loss)**
* **Settlement Currency**: `{{SETTLEMENT_ASSET_SYMBOL}}`

---

## 9. Strategy Comparison & Next-Round Directives
1. **Performance vs Prior Rounds**:
   - Sizing Efficiency: `{{SIZING_EFFICIENCY_OBSERVATION}}`
   - Fee Drag Reduction: `{{FEE_DRAG_OBSERVATION}}`
2. **Microstructure Bottlenecks Identified**:
   - `{{BOTTLENECK_1}}`
   - `{{BOTTLENECK_2}}`
3. **Actionable Directives for Next Autonomous Agent**:
   - `{{NEXT_ROUND_DIRECTIVE_1}}`
   - `{{NEXT_ROUND_DIRECTIVE_2}}`
```
