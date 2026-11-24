# 04 — Agent Operational Report Sheet & Execution Protocol

> **Standard Operating Procedure (SOP) & Round Reporting Sheet**  
> *Autonomous Agent Telemetry Template for State Tracking, Protocol Verification, Sizing Sweeps, Preflight Auditing, and Next-Round Adaptation.*

---

## 1. Operating Instructions for Autonomous Agents

To maintain 100% execution safety and rigorous telemetry across rounds:
1. **Never Broadcast Unsimulated Transactions**: Always execute `simulateContract` (EVM) or `devInspectTransactionBlock` (Sui) before signing. If the simulation reverts, abort immediately and record the shield interception.
2. **Verify Real Pool Reserves**: Never trust virtual `liquidity()` or tick-derived prices alone. Always verify real pool reserve balances via `balanceOf()` to avoid phantom liquidity traps.
3. **Populate Every Section**: The agent must populate Sections 1 through 9 at the conclusion of every execution cycle and save the artifact into the daily research session.

---

## 2. Standard Operational Report Sheet (Template)

```markdown
# Flashloan Execution Round Log — [ROUND_ID]

### Section 1: Execution Context & Network Telemetry
- **Round ID**: [e.g. ROUND-20261013-06]
- **Execution Timestamp (UTC)**: [ISO 8601 Timestamp, e.g. 2026-10-13T16:00:00Z]
- **Target Network**: [Arbitrum One (Chain ID 42161) | Sui Mainnet (Chain ID 4btiui...)]
- **Block / Checkpoint Number**: [Block Number or Checkpoint Sequence]
- **Operator Wallet**: [Address, e.g. 0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a]
- **Initial Operator Native Balance**: [e.g. 0.00324 ETH | 0.8964 SUI]
- **Network Base Gas Price**: [e.g. 0.02 Gwei (Arbitrum) | 1,000 MIST/gas unit (Sui)]
- **Executor / Guard Contract Target**: [e.g. 0xb1aAc2079... (Arb) | 0x9685919...::terminal_profit_guard (Sui)]

---

### Section 2: Lending Provider & Borrow Capital Status
- **Flashloan Provider**: [Morpho Blue | DeepBook v3 | Aave v3 | Balancer v2]
- **Lending Pool / Vault Identifier**: [Contract Address or Shared Object ID]
- **Borrow Asset(s)**: [USDC | WETH | USDT | SUI] (Decimals: [6 | 9 | 18])
- **Verified Vault Liquidity**: [$XX,XXX,XXX.XX USD verified on-chain via balanceOf]
- **Flashloan Fee Rate**: [0.0 bps (Morpho / DeepBook) | 5.0 bps (Aave v3)]
- **Target Minimum Profit Floor**: [e.g. 1_000_000 micro-units = $1.00 USD]

---

### Section 3: Candidate Asset & Pool Status Verification
| Target Token | Token Contract / Type | DEX Venues | Pool Fee Tier (bps) | Spot Price ($) | Verified Pool Depth ($) | Pool Health Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [TOKEN_A] | [0x... / type::...] | [Venue 1, Venue 2] | [1 bps / 5 bps / 30 bps] | [$0.00] | [$XXX,XXX] | [HEALTHY / THIN / DUST] |
| [TOKEN_B] | [0x... / type::...] | [Venue 1, Venue 2] | [1 bps / dynamic] | [$0.00] | [$XXX,XXX] | [HEALTHY / THIN / DUST] |
| [TOKEN_C] | [0x... / type::...] | [Venue 1, Venue 2] | [5 bps / 30 bps] | [$0.00] | [$XXX,XXX] | [HEALTHY / THIN / DUST] |

*Pool Health Classifications*:
- **HEALTHY**: Pool depth > $50,000 USD; active tick spread tight; tradeable with < 1.0% price impact.
- **THIN**: Pool depth $2,000 – $50,000 USD; requires micro-sizing or parallel multi-split.
- **DUST**: Pool depth < $2,000 USD; rejected by Preflight Shield to prevent tick crash.

---

### Section 4: Route Topology & Fee Decomposition
- **Route Name**: [e.g. DYN-USDB-CROSSDEX / TBTC-4HOP-PEGGED]
- **Topology Type**: [PAIR_ARB | TRIANGULAR | 4_HOP_PEGGED | PARALLEL_MULTI_SPLIT | DYNAMIC_PARTITION]
- **Leg Sequence**:
  - Leg 1: [TokenIn] -> [TokenOut] via [Venue] ([Fee Tier] bps)
  - Leg 2: [TokenIn] -> [TokenOut] via [Venue] ([Fee Tier] bps)
  - Leg 3: [TokenIn] -> [TokenOut] via [Venue] ([Fee Tier] bps)
- **Cumulative AMM Swap Fee**: [Sum of AMM swap fees in bps]
- **Flashloan Premium**: [Flash fee in bps]
- **Total Protocol Hurdle**: [Sum of all fees in bps] (e.g. 2.0 bps / 16.5 bps / 60.0 bps)

---

### Section 5: Continuous Dynamic Sizing Sweep (< 1.0% Price Impact Gate)
| Borrow Size ($) | Dynamic Pos ($) | Cumulative Fees ($) | Price Impact (bps) | Impact Pass? (<100 bps) | Gross Output ($) | Net Profit / Loss ($) | Net Margin (bps) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $50 | $50 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $100 | $100 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $500 | $500 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $1,000 | $1,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $5,000 | $5,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $25,000 | $25,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $50,000 | $[PARTITION] | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $100,000 | $[PARTITION] | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $153,500 | $[PARTITION] | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |

*Optimal Sizing Determination*: $[OPTIMAL_USD] (Calculated via closed-form formula: Δx* = min(Borrow, (Spread * L) / 20000)).

---

### Section 6: Strategy Comparison & Benchmarking
| Strategy Candidate | Routing Topology | Target Tokens | Total Hurdle (bps) | Expected Net Margin | Estimated Gas ($) | Risk Rating | Recommendation |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Strategy A (Micro-Tick Pair)** | 2-Hop Direct Pair | WETH / USDT | 2.0 bps | +20.0 bps | ~$0.19 | LOW | [DEPLOY / STANDBY] |
| **Strategy B (Pegged Bridge)** | 4-Hop Triangular | tBTC / WBTC / WETH | 16.0 bps | -12.1 bps | ~$0.32 | LOW | [STANDBY / DEPLOY] |
| **Strategy C (Parallel Split)** | 3-Way Parallel | GMX / PEAR / MAGIC | 58.0 bps | -63.1 bps | ~$0.35 | MEDIUM | [REVERT SHIELD] |
| **Strategy D (Dynamic CLMM)** | Dynamic Partition | USDC / USDB / SUI | 8.5 bps | **+10.0 bps** | ~$0.001 | LOW | **[DEPLOY NOW]** |

---

### Section 7: Preflight Simulation Shield & Revert Protection Audit
- **Simulation Calldata / PTB Structure**:
  - `borrowFunction`: [borrow_flashloan_quote / onMorphoFlashLoan]
  - `borrowAmount`: [Raw BigInt, e.g. 100_000_000_000n]
  - `minProfitEnforced`: [Raw BigInt, e.g. 1_000_000n]
- **RPC Simulation Verdict**: [SUCCESS (Gas: XXX) | REVERT (InsufficientProfit / MoveAbort code 2)]
- **Preflight Shield Decision**: [PROCEED_TO_BROADCAST | ABORT_EXECUTION_ZERO_LOSS]
- **Capital Loss Prevention**: [$0.00 lost | 100% funds protected from on-chain revert burn]

---

### Section 8: Execution & Treasury Accounting
- **On-Chain Action Taken**: [BROADCASTED_LIVE | ABORTED_BY_SHIELD]
- **Transaction Hash / Digest**: [0x... or SuiScan Digest or N/A]
- **Block / Checkpoint Confirmed**: [#... or N/A]
- **Actual Gas Consumed**: [XXX gas units | XXX MIST (~$0.0003 USD)]
- **Realized Profit Swept**: [+$X.XXXXXX USD delivered to treasury]
- **Post-Round Operator Balance**: [Updated Native & Token Balance]
- **Treasury Retention**: [100% Principal Returned to Pool; Surplus Retained in Wallet]

---

### Section 9: Pool Status Drift & Next-Round Adaptation Guidance
- **Observed Pool Drifts**: [e.g. USDB pool spread widened by +4.2 bps; Cetus liquidity increased by $120k]
- **Whale Swap Activity**: [Detected whale swap of $42k on Bluefin creating temporary +24 bps dislocation]
- **Next-Round Recommended Action**: [Execute Strategy D with dynamic partition of $28,000 on next block]
```
