# 02 — Agent Operational Report Sheet & Execution Protocol

> **Standard Operating Procedure (SOP) & Round Reporting Sheet**  
> *Autonomous Agent Telemetry Template for State Tracking, Protocol Verification, Sizing Sweeps, and Preflight Shield Auditing.*

---

## 1. Standard Operational Report Sheet (Template for Autonomous Agents)

*To be copied and populated by the autonomous agent at the conclusion of every execution round.*

```markdown
# Flashloan Execution Round Log — [ROUND_ID]

### Section 1: Execution Context & Network Telemetry
- **Round ID**: [e.g. ROUND-20261011-01]
- **Timestamp (UTC)**: [ISO 8601 Timestamp]
- **Arbitrum One Block Number**: [Block Number]
- **Operator Wallet**: [Address, e.g. 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a]
- **Initial Operator ETH Balance**: [Balance in ETH, e.g. 0.002742 ETH]
- **Nitro Base Gas Price**: [Gas Price in Gwei, e.g. 0.02 Gwei]
- **Executor Contract Target**: [Address, e.g. 0xb1aAc2079C52fd31e038Ec348505a0F55859D60f]

---

### Section 2: Lending Provider & Borrow Capital Status
- **Flashloan Provider**: [Aave v3 | Morpho Blue | Balancer v2]
- **Lending Pool Contract**: [Contract Address]
- **Borrow Asset**: [USDC | WETH | USDT] (Decimals: [6 | 18])
- **Verified Pool Liquidity**: [$XX,XXX,XXX.XX USD verified on-chain via balanceOf]
- **Flashloan Fee Rate**: [X.X bps] (e.g. 0.0 bps for Morpho Blue, 5.0 bps for Aave v3)
- **Minimum Profit Invariant Target**: [minProfit in micro-units, e.g. 1_000_000n = $1.00 USD]

---

### Section 3: Candidate Asset & Pool Status Verification
| Target Token | Token Address | DEX Venues | Fee Tiers (bps) | Spot Price ($) | Verified Pool Depth ($) | Pool Health Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [TOKEN_A] | [0x...] | [Uni v3, Camelot] | [500, 3000] | [$0.00] | [$XXX,XXX] | [HEALTHY / THIN / DUST] |
| [TOKEN_B] | [0x...] | [Camelot, Pancake] | [100, dynamic] | [$0.00] | [$XXX,XXX] | [HEALTHY / THIN / DUST] |

---

### Section 4: Route Topology & Fee Decomposition
- **Route Name**: [Descriptive Route Name]
- **Topology Type**: [PAIR_ARB | TRIANGULAR | 4_HOP_PEGGED | MULTI_SPLIT]
- **Leg Sequence**:
  - Leg 1: [TokenIn] -> [TokenOut] via [Venue] ([Fee Tier] bps)
  - Leg 2: [TokenIn] -> [TokenOut] via [Venue] ([Fee Tier] bps)
  - Leg 3: [TokenIn] -> [TokenOut] via [Venue] ([Fee Tier] bps)
- **Cumulative AMM Swap Fee**: [Sum of AMM fees in bps]
- **Flashloan Premium**: [Flashloan fee in bps]
- **Total Protocol Hurdle**: [Sum of all fees in bps] (e.g. 16.5 bps)

---

### Section 5: Continuous Dynamic Sizing Sweep (< 1.0% Price Impact Gate)
| Borrow Size ($) | Cumulative Fees ($) | Price Impact (bps) | Price Impact Pass? | Gross Output ($) | Net Profit / Loss ($) | Net Margin (bps) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $50 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $100 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $500 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $1,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $5,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $10,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |
| $50,000 | $[0.00] | [X.X bps] | [YES / NO] | $[0.00] | $[0.00] | [X.X bps] |

*Optimal Sizing Determination*: $[OPTIMAL_USD] (Achieving lowest slippage and maximum net margin).

---

### Section 6: Preflight Simulation Shield Audit
- **Simulation Function Called**: [`executeTriangularArbitrage` | `executeMultiSplitPairArbitrage`]
- **Simulation Calldata Parameters**:
  - `flashToken`: [Address]
  - `flashAmount`: [Raw BigInt]
  - `minProfit`: [Raw BigInt, e.g. 1000000n]
- **Simulation RPC Result**: [SUCCESS (Gas Estimate: XXX) | REVERT (InsufficientProfit)]
- **Preflight Shield Verdict**: [PROCEED_BROADCAST | ABORT_INSUFFICIENT_PROFIT]

---

### Section 7: Execution & Treasury Accounting
- **On-Chain Action Taken**: [BROADCASTED_LIVE | ABORTED_BY_SHIELD]
- **Transaction Hash**: [0x... or N/A]
- **Block Confirmed**: [#... or N/A]
- **Actual Gas Units Consumed**: [XXX or 0]
- **Net Realized Profit Swept**: [+$0.00 USD / +0 wei or $0.00]
- **Post-Round Operator ETH Balance**: [Balance in ETH]
- **Operator Capital Preserved**: [100% — Zero gas wasted on failed reverts]
```

---

## 2. Populated Reference Example (Round 12: Screenshot Tokens Audit)

```markdown
# Flashloan Execution Round Log — ROUND-20261011-12

### Section 1: Execution Context & Network Telemetry
- **Round ID**: ROUND-20261011-12
- **Timestamp (UTC)**: 2026-10-11T15:52:46Z
- **Arbitrum One Block Number**: 513739200
- **Operator Wallet**: 0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a
- **Initial Operator ETH Balance**: 0.002742 ETH
- **Nitro Base Gas Price**: 0.02 Gwei
- **Executor Contract Target**: 0xb1aAc2079C52fd31e038Ec348505a0F55859D60f

---

### Section 2: Lending Provider & Borrow Capital Status
- **Flashloan Provider**: Aave v3
- **Lending Pool Contract**: 0x794a61358D6845594F94dc1DB02A252b5b4814aD
- **Borrow Asset**: USDC (Decimals: 6)
- **Verified Pool Liquidity**: $20,435,668.69 USDC (in aArbUSDCn 0x724dc807b04555b71ed48a6896b6F41593b8C637)
- **Flashloan Fee Rate**: 5.0 bps ($0.05 per $100 borrow)
- **Minimum Profit Invariant Target**: 1_000_000n ($1.00 USD)

---

### Section 3: Candidate Asset & Pool Status Verification
| Target Token | Token Address | DEX Venues | Fee Tiers (bps) | Spot Price ($) | Verified Pool Depth ($) | Pool Health Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| PEAR | 0x3212dc0F8c834e4DE893532d27CC9B6001684DB0 | Camelot, Uni v3 | 3000, dynamic | $0.0294 | $1,264,000 | HEALTHY |
| GMX | 0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a | Uni v3, Camelot | 3000, dynamic | $8.3600 | $147,000 | HEALTHY |
| MAGIC | 0x539bdE0d7Dbd336b79148AA742883198BBF60342 | Uni v3, Camelot | 3000, dynamic | $0.1281 | $308,000 | HEALTHY |
| NST | 0x88a269df8fe7f53e590c561954c52fccc8ec0cfb | Uni v3 | 3000, 10000 | $1.6800 | $202,000 | HEALTHY |
| WINR | 0xd77b108d4f6cefaa0cae9506a934e825becca46e | Camelot, Uni v3 | dynamic, 10000 | $0.0026 | $113,000 | THIN (Slippage > 100 bps) |

---

### Section 4: Route Topology & Fee Decomposition
- **Route Name**: GMX Reverse Multi-Hop
- **Topology Type**: CROSS_VENUE_MULTI_HOP
- **Leg Sequence**:
  - Leg 1: USDC -> GMX via Uniswap v3 (3000 fee / 30 bps)
  - Leg 2: GMX -> WETH via Camelot v3 (dynamic fee ~23 bps)
  - Leg 3: WETH -> USDC via Uniswap v3 (500 fee / 5 bps)
- **Cumulative AMM Swap Fee**: 58.0 bps
- **Flashloan Premium**: 5.0 bps (Aave v3)
- **Total Protocol Hurdle**: 63.0 bps

---

### Section 5: Continuous Dynamic Sizing Sweep (< 1.0% Price Impact Gate)
| Borrow Size ($) | Cumulative Fees ($) | Price Impact (bps) | Price Impact Pass? | Gross Output ($) | Net Profit / Loss ($) | Net Margin (bps) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| $50 | $0.315 | 3.0 bps | YES (<100 bps) | $49.705 | -$0.320 | -63.1 bps |
| $100 | $0.630 | 5.0 bps | YES (<100 bps) | $99.390 | -$0.660 | -66.0 bps |
| $250 | $1.575 | 12.0 bps | YES (<100 bps) | $248.250 | -$1.875 | -75.0 bps |
| $500 | $3.150 | 25.0 bps | YES (<100 bps) | $495.750 | -$4.500 | -90.0 bps |
| $1,000 | $6.300 | 48.0 bps | YES (<100 bps) | $989.800 | -$10.700 | -107.0 bps |
| $5,000 | $31.500 | 240.0 bps | NO (>100 bps) | $4,850.000 | -$165.000 | -330.0 bps |

*Optimal Sizing Determination*: $50.00 USDC (Minimal price impact at 3.0 bps).

---

### Section 6: Preflight Simulation Shield Audit
- **Simulation Function Called**: `executeTriangularArbitrage`
- **Simulation Calldata Parameters**:
  - `flashToken`: 0xaf88d065e77c8cC2239327C5EDb3A432268e5831 (USDC)
  - `flashAmount`: 50_000_000n ($50.00 USDC)
  - `minProfit`: 1_000_000n ($1.00 USD)
- **Simulation RPC Result**: REVERT with message `InsufficientProfit`
- **Preflight Shield Verdict**: ABORT_INSUFFICIENT_PROFIT (Blocked sequencer broadcast)

---

### Section 7: Execution & Treasury Accounting
- **On-Chain Action Taken**: ABORTED_BY_SHIELD (Zero gas wasted)
- **Transaction Hash**: N/A (Shield avoided broadcast)
- **Block Confirmed**: N/A
- **Actual Gas Units Consumed**: 0 gas
- **Net Realized Profit Swept**: $0.00 (Protected from -$0.32 loss)
- **Post-Round Operator ETH Balance**: 0.002742 ETH (100% preserved)
- **Operator Capital Preserved**: 100%
```
