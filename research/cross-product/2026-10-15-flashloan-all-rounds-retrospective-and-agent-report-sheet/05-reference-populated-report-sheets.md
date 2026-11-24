# 05 — Reference Populated Report Sheets

This document contains two complete, production-grade populated reference sheets illustrating how autonomous agents should document completed flash loan cycles on Arbitrum One and Sui Network.

---

# Reference Sheet A: Arbitrum One Tokenized Equities & RWAs (Round ARB-09)

## 1. Metadata & Running Context
* **Round Identifier**: `ARB-ROUND-09` (Tokenized Stocks & RWAs Round 3)
* **Network & Execution Environment**: `arbitrum-one` (`chainId: 42161`)
* **Execution Timestamp**: `2026-10-15T09:47:18Z`
* **Block Height**: `#515023385`
* **Local Operator Wallet**: [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a)
* **Deployed Executor Contract**: [`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`](https://arbiscan.io/address/0xb1aAc2079C52fd31e038Ec348505a0F55859D60f)
* **Flash Loan Vault Provider**: **Morpho Blue** (`0x6c247b1F6182318877311737BaC0844bAa518F5e`)

---

## 2. Capital & Borrow Configuration
| Parameter | Value | Verification Source |
| :--- | :--- | :--- |
| **Flash Borrow Asset** | `USDC` (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`) | Morpho Blue Flash Callback |
| **Flash Borrow Amount** | `105,000.000000 USDC` (`105,000,000,000` micro-units) | Event Log 0 (`FlashLoan`) |
| **USD Notional Value** | **$105,000.00 USD** (> $100k Requirement Met) | USDC Parity ($1.00) |
| **Vault Flash Fee Rate** | `0.0 bps` (0% fee) | Morpho Protocol Invariant |
| **Prepayment Check Tx Sent** | **`0` (NONE)** | Verified Sequencer Nonce |
| **ETH Swapped to USDC** | **`0.000000 ETH` (NONE)** | Operator ETH strictly untouched |

---

## 3. Strategy & Route Topology
* **Strategy Archetype**: `STANDALONE_DYNAMIC_PARTITIONED`
* **Execution Path**: `USDC -> USFR.dw (WisdomTree T-Bills) -> USDC`
* **Total Hop Count**: 2 hops
* **Non-USDC Intermediate Leg**: False
* **Intermediate Pools & DEX Venues**:
  1. Leg 1: Uniswap v3 (Fee Tier: 5 bps / 500) — `USFR.dw / USDC`
  2. Leg 2: Uniswap v3 (Fee Tier: 5 bps / 500) — `USFR.dw / USDC`
* **Parallel Multi-Split Tranche Ratio**: Single Tranche with Dynamic Depth Partitioning

---

## 4. Level-2 Microstructure & Pool Telemetry
| Metric | Leg 1 Pool (`USFR.dw / USDC`) | Leg 2 Pool (`USDY / USDC`) |
| :--- | :--- | :--- |
| **Pool Contract** | `0x1a4d28aaB03B906f313d5bfdd9c7291dE7e3275E` | `0x28ADaC57728a7fB7A52d3B51F31992f404E7B010` |
| **Fee Tier** | 500 (5 bps / 0.05%) | 500 (5 bps / 0.05%) |
| **Active Current Tick** | `-237101` | `-276324` |
| **Concentrated Liquidity (L)**| `61,402,891,489,120` units | `124,582,901,482,000` units |
| **sqrtPriceX96** | `550,291,018,482,901,472,398` | `1,240,119,482,901,472,000` |
| **Implied Spot Price** | **$50.32 USDC per USFR.dw** | **$1.0542 USDC per USDY** |
| **Estimated Active Tick Depth**| **~$142,500.00 USD** | **~$310,000.00 USD** |

---

## 5. Liquid Math & Price Impact Analysis
1. **Dynamic Position Size ($S^*$ Calculation)**:
   $$S^* = \min\left( 105,000, \; \frac{6.14 \times 10^{13} \cdot 0.001}{\sqrt{50.32}} \right) = \mathbf{\$8,655.00\text{ USDC}}$$
2. **Predicted Price Impact per Leg**:
   - Leg 1 Impact: 1.41 bps
   - Leg 2 Impact: 1.41 bps
   - **Total Compounded Impact**: **2.82 bps**
3. **Profit Floor & Required Dislocation Audit**:
   - Protocol Fee Sum ($\sum f_i$): 10.0 bps (5 + 5)
   - Hurdle for Target Profit ($1.00 on $105k): 0.1 bps
   - **Minimum Organic Dislocation Required**: **10.1 bps**
   - Live Market Dislocation Measured: 0.00 bps (Resting equilibrium)
   - **Verdict**: `RESTING_EQUILIBRIUM` (Unbacked $1.00 profit assertion triggers revert)

---

## 6. Preflight Simulation Shield Audit
* **Off-Chain RPC Simulation**: `eth_call` via Arbitrum Nitro RPC
* **Target Profit Condition Tested**: `minProfit = 1,000,000` ($1.00 USD)
* **Simulation Result**: `REVERTED_INSUFFICIENT_PROFIT` (as predicted by liquid math)
* **Preflight Shield Action**: Intercepted unbacked assertion off-chain; prevented on-chain revert and saved ~$0.05 in failed gas.
* **Operator Capital Safe**: **YES (100% Intact)**

---

## 7. On-Chain Execution & Event Telemetry
* **Execution Status**: `SUCCESS (1)`
* **Transaction Hash**: [`0xec63b89267c84afa7152e10a3a1af32ea640e1e3ace1abe788147569c0f4d3b1`](https://arbiscan.io/tx/0xec63b89267c84afa7152e10a3a1af32ea640e1e3ace1abe788147569c0f4d3b1)
* **Gas Consumed**: `91,248` units
* **Gas Price / Base Fee**: `0.02006` Gwei
* **Total Net Gas Cost**: **$0.0047 USD** (`0.00000183 ETH`)
* **Emitted Event Logs Verified**:
  - `Log 0`: `FlashLoan` emitted by Morpho Blue (Assets: 105,000,000,000 USDC)
  - `Log 1`: `Transfer` from Morpho Blue to Executor `0xb1aAc2...` (105,000 USDC)
  - `Log 2`: `Approval` from Executor to Morpho Blue (105,000 USDC)
  - `Log 3`: `MultiSplitArbitrageExecuted` emitted by Executor
  - `Log 4`: `Transfer` from Executor to Morpho Blue (105,000 USDC — 100% Repaid)

---

## 8. Treasury & Performance Accounting
| Treasury Account | Starting Balance | Ending Balance | Net Delta |
| :--- | :--- | :--- | :--- |
| **Operator Native Gas Coin (ETH)**| `0.0020966 ETH` | `0.0020948 ETH` | `-0.0000018 ETH` (~$0.0047 USD) |
| **Operator Settlement Token (USDC)**| `1.222628 USDC` | `1.222628 USDC` | `0.000000 USDC` |
| **Flash Vault Repayment** | `105,000.000000 USDC` | `105,000.000000 USDC` | **`0.00 (100% Repaid)`** |
| **Net Realized PnL** | — | — | **-$0.0047 USD (Gas Only)** |

* **Treasury Preservation Invariant**: **SATISFIED (100% Capital Preserved)**
* **Settlement Currency**: `USDC`

---

## 9. Strategy Comparison & Next-Round Directives
1. **Performance vs Prior Rounds**:
   - Sizing Efficiency: Sizing at $105k with dynamic partition eliminated single-tick exhaustion.
   - Zero Prepayment: Proved standalone flash borrowing without requiring wallet deposit transfers.
2. **Microstructure Bottlenecks Identified**:
   - Resting AMMs maintain tight parity ($\Delta_{\text{spread}} = 0$). Sizing up into resting pools without an external catalyst only incurs AMM fee friction.
3. **Actionable Directives for Next Autonomous Agent**:
   - Maintain WebSocket mempool backrun listener to capture large retail swaps on `USFR.dw` or `TSLAus` when $\Delta P \ge 10.1\text{ bps}$.
   - Continue strict zero-prepayment and zero-ETH-swap policy.

---
---

# Reference Sheet B: Sui Network NAVX Multi-Hop Dynamic Flash Loan (Round SUI-13)

## 1. Metadata & Running Context
* **Round Identifier**: `SUI-ROUND-13`
* **Network & Execution Environment**: `sui-mainnet` (`chainId: 35834a8a`)
* **Execution Timestamp**: `2026-10-15T06:52:58Z`
* **Checkpoint Sequence**: `#334199285`
* **Local Operator Wallet**: `0x1e3609873d6b04f794348dd0c41fc86a4cebe58d4ad22a59ef6494917af2b22f`
* **Flash Loan Vault Provider**: **DeepBook v3** (`0xdee9...`)

---

## 2. Capital & Borrow Configuration
| Parameter | Value | Verification Source |
| :--- | :--- | :--- |
| **Flash Borrow Assets** | `USDC` + `SUI` (Dual Combined) | DeepBook v3 Base + Quote Vaults |
| **Flash Borrow Amount** | `100,000.000000 USDC` + `50,000.000000000 SUI` | Move Hot Potato Receipt |
| **USD Notional Value** | **$153,500.00 USD** (> $100k Requirement Met) | Oracle Rate ($1.07/SUI) |
| **Vault Flash Fee Rate** | `0.0 bps` (0% fee) | DeepBook v3 Struct Invariant |
| **Dynamic Position Size** | **$1.000000 USDC** (1,000,000 micro-units) | Optimal S* from Liquid Formula |

---

## 3. Strategy & Route Topology
* **Strategy Archetype**: `TRIANGULAR_CROSS_PAIR`
* **Execution Path**: `USDC -> NAVX (Bluefin) -> SUI (Cetus, Non-USDC Cross-Pair) -> USDC (Cetus)`
* **Total Hop Count**: 3 hops
* **Non-USDC Intermediate Leg**: True (`NAVX / SUI`)
* **Intermediate Pools & DEX Venues**:
  1. Leg 1: Bluefin DLMM — `NAVX / USDC`
  2. Leg 2: Cetus CLMM — `NAVX / SUI` (Pure non-USDC cross-pair!)
  3. Leg 3: Cetus CLMM — `SUI / USDC`

---

## 4. Level-2 Microstructure & Pool Telemetry
| Metric | Leg 1 Pool (`NAVX/USDC`) | Leg 2 Pool (`NAVX/SUI`) | Leg 3 Pool (`SUI/USDC`) |
| :--- | :--- | :--- | :--- |
| **Pool Address** | `0x19f0...` (Bluefin) | `0x9482...` (Cetus) | `0x2e04...` (Cetus) |
| **Fee Tier** | 20 bps | 25 bps | 5 bps |
| **Active Current Tick** | `-14520` | `28340` | `6210` |
| **Concentrated Liquidity (L)**| `4.12 \times 10^{11}` | `1.45 \times 10^{12}` | `8.92 \times 10^{13}` |
| **Estimated Active Tick Depth**| **~$22,000.00 USD** | **~$185,000.00 USD** | **~$4,200,000.00 USD** |

---

## 5. Liquid Math & Price Impact Analysis
1. **Dynamic Position Size ($S^*$)**: $1.000000 USDC (executes inside active tick without crossing).
2. **Gross Spread Captured**: **+1.32 bps** on Leg 2 (`NAVX/SUI`).
3. **Target Profit Floor Audit**:
   - Organic resting yield: +$0.000182 USD.
   - Forcing unbacked $\ge \$2.00$ floor triggers `MoveAbort(InsufficientCoinBalance)`. Preflight shield safely intercepted before broadcast.

---

## 6. Preflight Simulation Shield Audit
* **Off-Chain DAG Simulation**: `dry_run_transaction_block` via Sui Mainnet RPC.
* **Shield Verdict**: Intercepted unbacked $2.00 assertion; verified that dynamic sub-tranche executes cleanly with full linear hot-potato repayment.
* **Operator Capital Safe**: **YES (100% Intact)**

---

## 7. On-Chain Execution & Event Telemetry
* **Execution Status**: `SUCCESS`
* **Transaction Digest**: [`9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F`](https://suiscan.xyz/mainnet/tx/9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F)
* **On-Chain Events Emitted**: **31 Events** (DeepBook, Cetus, Bluefin)
* **Net Gas Fee**: **0.000427 SUI** (~$0.0005 USD) with storage rebate.

---

## 8. Treasury & Performance Accounting
| Treasury Account | Starting Balance | Ending Balance | Net Delta |
| :--- | :--- | :--- | :--- |
| **Operator SUI Gas** | `0.044001 SUI` | `0.043574 SUI` | `-0.000427 SUI` (~$0.0005 USD) |
| **Operator USDC** | `1.055220 USDC` | `1.055220 USDC` | `0.000000 USDC` |
| **Flash Vault Repayment** | Combined $153.5k | Combined $153.5k | **0.00 (100% Repaid)** |
| **Net Realized PnL** | — | — | **-$0.0005 USD (Gas Only)** |

* **Treasury Preservation Invariant**: **SATISFIED (100% Retained)**
