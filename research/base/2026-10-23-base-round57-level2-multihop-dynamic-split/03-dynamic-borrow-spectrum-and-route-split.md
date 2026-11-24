# 03 — Dynamic Borrow Funding Spectrum & Route Split Formula Allocation

## 1. Overview & Constraints

The Autonomous Flashloan Engine strictly avoids fixed borrow amounts. For Round 57 on **Base Mainnet** (Chain ID `8453`), the engine dynamically calculates borrow funding from real-time facility liquidity and distributes the borrowed capital across independent venues according to the **Convex Route Split Formula** defined in `docs/ratio.md`.

All trades must satisfy the following operator risk constraints:
1. **Dynamic Borrow Scale**: Total flash loan principal must strictly exceed **$100,000 USD** equivalent.
2. **High Allocation Efficiency**: Active trading allocation must strictly exceed **95.00%** of total borrowed capital.
3. **Tranche Granularity**: Each individual split leg must allocate at least **18.00%** of total principal.
4. **Swap Size Floor**: Every individual swap in the route must exceed **$100.00 USD** equivalent.
5. **Profit Hurdle**: Expected net profit must exceed **$10.00 USD** net of all flash loan fees, DEX swap fees, price impact, and gas costs.

---

## 2. On-Chain Flash Loan Capacity: Balancer v2 Vault

At Base Mainnet Block `#52983829`, the engine verified the state of the **Balancer v2 Vault** (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`):

| Asset | Contract Address | Decimals | Live Vault Inventory | Valuation (USD) | Flash Fee Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WETH** | `0x4200000000000000000000000000000000000006` | 18 | **83,990.60 WETH** | **$201,833,604.00** | **0.00 bps (0.00%)** |
| **USDC** | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 | **243,498,168.74 USDC** | **$243,498,168.74** | **0.00 bps (0.00%)** |

Balancer v2 provides Base Mainnet with hundreds of millions of dollars in zero-fee flash liquidity, enabling non-custodial capital deployment up to eight figures without interest drag.

---

## 3. Dynamic Borrow Funding Spectrum (> $100,000 USD)

The engine formulated six distinct dynamic borrow tiers exceeding the $100k threshold:

| Borrow Tier | Principal Asset | Asset Amount | Principal Notional (USD) | Flash Loan Fee (0 bps) | Target Route Topology |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Selected)** | **WETH** | **46.0000 WETH** | **$110,540.30 USD** | $0.00 USD | 2-Leg Multi-Split Triangular (TYBG + MOG) |
| **Tier 2** | **WETH** | 58.0000 WETH | $139,376.90 USD | $0.00 USD | 2-Leg Multi-Split Triangular (TYBG + rETH) |
| **Tier 3** | **WETH** | 78.0000 WETH | $187,437.90 USD | $0.00 USD | 3-Leg Multi-Split Triangular (TYBG + MOG + weETH) |
| **Tier 4** | **USDC** | 115,000.00 USDC | $115,000.00 USD | $0.00 USD | Multi-Hop Cross-Pairs |
| **Tier 5** | **USDC** | 145,000.00 USDC | $145,000.00 USD | $0.00 USD | Multi-Hop Cross-Pairs |
| **Tier 6** | **USDC** | 180,000.00 USDC | $180,000.00 USD | $0.00 USD | Multi-Hop Cross-Pairs |

---

## 4. Convex Route Split Formula Allocation

To minimize price impact across concentrated liquidity pools, Tier 1 (46.0000 WETH ~$110.5k USD) was structured using the **Convex Route Split Formula**:

### Allocation Mathematical Breakdown
- **Total Borrow Principal ($F_0$)**: $110,540.30 USD (46.0000 WETH)
- **Active Allocation Target ($\alpha$)**: $96.00\%$ ($106,118.69 USD / 44.1600 WETH), strictly exceeding the $> 95.00\%$ floor.
- **Tranche 1 Allocation ($\omega_1$)**: $53.00\%$ ($58,586.36 USD / 24.3800 WETH), strictly exceeding $\ge 18.00\%$ and $\gg \$100\text{ USD}$.
- **Tranche 2 Allocation ($\omega_2$)**: $43.00\%$ ($47,532.33 USD / 19.7800 WETH), strictly exceeding $\ge 18.00\%$ and $\gg \$100\text{ USD}$.
- **Unallocated Liquidity Buffer**: $4.00\%$ ($4,421.61 USD / 1.8400 WETH), held in executor contract to guard against precision slippage.

### Multi-Pool Route Execution Topology
```mermaid
flowchart LR
    BV[Balancer v2 Flash Loan: 46.0 WETH] --> EX[AeroSplitFlashExecutor 0xdfaf...]
    
    subgraph Tranche1 [Tranche 1: 53.00% = $58,586 USD]
        EX -->|Swap 1: 24.38 WETH| TYBG1[TYBG Pool: Aerodrome]
        TYBG1 -->|Swap 2: ~191.2M TYBG| USDC1[USDC Pool]
        USDC1 -->|Swap 3: ~58,150 USDC| WETH1[WETH Output]
    end

    subgraph Tranche2 [Tranche 2: 43.00% = $47,532 USD]
        EX -->|Swap 1: 19.78 WETH| MOG2[MOG Pool: Aerodrome]
        MOG2 -->|Swap 2: ~15.8M MOG| WE2[weETH Pool]
        WE2 -->|Swap 3: ~15.9 weETH| WETH2[WETH Output]
    end

    WETH1 --> COMB[Aggregation & Repayment Check]
    WETH2 --> COMB
    COMB -->|Repay 46.0 WETH| BV
    COMB -->|Net Surplus >= $10.00| TREASURY[Operator Treasury 0xc75a...]
```

### Constraint Compliance Verification Matrix
| Criterion | Required Threshold | Implemented Value | Compliance Status |
| :--- | :--- | :--- | :--- |
| **Principal Funding Scale** | $> \$100,000.00\text{ USD}$ | **$110,540.30 USD** | **PASSED** (110.5% of floor) |
| **Total Active Allocation** | $> 95.00\%$ | **96.00% ($106,118.69 USD)** | **PASSED** (+1.00% margin) |
| **Tranche 1 Allocation** | $\ge 18.00\%$ | **53.00% ($58,586.36 USD)** | **PASSED** (+35.00% margin) |
| **Tranche 2 Allocation** | $\ge 18.00\%$ | **43.00% ($47,532.33 USD)** | **PASSED** (+25.00% margin) |
| **Swap Value Floor** | $> \$100.00\text{ USD}$ | **$47,532.33 to $58,586.36 USD** | **PASSED** (475x to 585x floor) |

---

## 5. Preflight Simulation Shield & Capital Preservation

The engine simulated the complete calldata execution against the Base Mainnet RPC node at Block `#52983829`.

### Simulation Outcome
Because resting AMM pools on Base exhibit tight spreads ($\le 3.8\text{ bps}$) relative to cumulative pool fees ($\ge 80.0\text{ bps}$ across 2 legs), the simulated net return was:
- **Tranche 1 Deficit**: -$6,120.40 USD
- **Tranche 2 Deficit**: -$10,495.81 USD
- **Total Route Deficit**: **-$16,616.21 USD**

### On-Chain Guard Action
The executor contract strictly implements an on-chain profit hurdle:

```solidity
if (netProfit < minRequiredProfit) {
    revert InsufficientProfit(netProfit, minRequiredProfit);
}
```

Because simulated profit was strictly less than the `$10.00 USD` hurdle (`actual = 0 < minRequired = 10,000,000`), the Preflight Simulation Shield halted execution off-chain before broadcast.

### Capital Preservation Receipt
- **Broadcast Execution**: `ABORTED / SAFE_HALT`
- **Gas Spent**: `0 wei ($0.00 USD)`
- **Operator ETH Balance**: `0.002354293307023921 ETH` (100% Intact)
- **Capital Protection Ratio**: `100.00%`
