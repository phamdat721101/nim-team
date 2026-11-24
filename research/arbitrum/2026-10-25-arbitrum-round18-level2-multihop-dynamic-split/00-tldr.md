# 00 — TL;DR: Arbitrum Flashloan Round 18 — Level-2 Multi-Hop Triangular Scan, >$100k Dynamic Split & Capital Preservation Shield

## Executive Summary

Round 18 of the Arbitrum Autonomous Flashloan Engine advances the system to evaluate **Level-2 On-Chain Tick Maps, Multi-Pool Dynamic Route Splitting & Multi-Hop Triangular Arbitrage** across **Camelot v3 (Algebra Integral)**, **Uniswap v3**, and **PancakeSwap v3** on Arbitrum One (Block `#518144155`).

This research session strictly rotates into **5 fresh candidate assets** (`BAL`, `weETH`, `USDe`, `WINR`, `ezETH`), strictly excluding all 30 tokens evaluated across prior Arbitrum rounds (`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`, `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`).

Key achievements of Round 18:
1. **Level-2 Tick Map & Multi-Hop Ingestion:** Ingested real-time on-chain ticks, active liquidity $L$, and `globalState` across 22 CLMM pools spanning Camelot v3 Algebra Integral, Uniswap v3 (5 bps & 30 bps), and PancakeSwap v3 (5 bps) for fresh assets (`BAL`, `weETH`, `USDe`, `WINR`, `ezETH`) against non-USDC cross-pairs (`weETH/WETH`, `USDe/WETH`, `WINR/WETH`, `ezETH/WETH`, `BAL/WETH`) and USDC reference pools.
2. **Multi-Hop Triangular Liquid Math:** Extended the liquid math framework to multi-hop triangular routes (e.g. `USDC -> WETH -> weETH -> USDC` and `USDC -> WETH -> USDe -> USDC`), deriving the compound fee toll $\phi_{\text{compound}} = \sum_{k=1}^3 \phi_k$ and multi-pool slippage parameter $\kappa_{\text{tri}} = \sum_{k=1}^3 \kappa_k$.
3. **Dynamic Borrow Funding Spectrum (> $100,000 USD):** Re-read live Morpho Blue 0%-fee flash loan inventory ($696,869.26 USDC and 181.502 WETH) and structured a 5-tier borrow spectrum spanning $105,000 to $160,000 USDC and 45 to 60 WETH (~$104.8k to $139.8k USD).
4. **Convex Route Split Formula Allocation:** Satisfied all operator allocation constraints by deploying a 96.00% active borrow allocation ($100,800 USD on $105k borrow, exceeding the > 95% threshold) split across two tranches: Tranche 1 = 52.00% ($54,600 USD) and Tranche 2 = 44.00% ($46,200 USD), where both tranches strictly exceed $\ge 18\%$ allocation and $\gg \$100\text{ USD}$ swap floor.
5. **Preflight Simulation Shield & Capital Preservation:** Enforced the mandatory $> \$10.00\text{ USD}$ net profit hurdle through the on-chain `InsufficientProfit` revert guard. Preflight simulation of both multi-split and multi-hop triangular payloads on an Arbitrum Nitro sequencer node detected resting fee deficits (net edge -22.40 bps to -65.00 bps, deficit -$22.40 to -$1,410.00 USD), triggering an off-chain intercept that halted broadcast and preserved 100% of operator wallet capital (0.001955 ETH).

---

## Key Metrics & On-Chain Receipt

| Parameter | Round 18 Specification & Value | Verification Reference |
| :--- | :--- | :--- |
| **Network & Chain ID** | Arbitrum One (`42161`) | Nitro RPC `https://arb1.arbitrum.io/rpc` |
| **Mined Scan Block** | `#518144155` | Arbitrum Nitro Sequencer Verified |
| **Operator Wallet** | `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` | Live on Arbitrum One |
| **Operator ETH Balance** | `0.001955264809564405 ETH` | 100% Preserved ($0.00 loss) |
| **Operator USDC Balance** | `0.741707 USDC` | Unaffected ($0.00 spent) |
| **Executor Contract** | [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) | `ArbitrumMultiSplitFlashExecutor` |
| **Flash Loan Provider** | Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) | 0 bps fee tier verified |
| **Live Morpho Inventory** | $696,869.26 USDC / 181.502 WETH | Verified at Block `#518144155` |
| **Evaluated Borrow Tier** | $105,000.00 USDC (Tier 1 of 5) | Strictly > $100,000 USD floor |
| **Funding Allocation Pct** | **96.00%** ($100,800.00 USD active) | Strictly > 95% requirement |
| **Tranche 1 Sizing** | 52.00% ($54,600.00 USD) | $\ge 18\%$ and $\gg \$100$ swap floor |
| **Tranche 2 Sizing** | 44.00% ($46,200.00 USD) | $\ge 18\%$ and $\gg \$100$ swap floor |
| **Fresh Candidate Assets** | `BAL`, `weETH`, `USDe`, `WINR`, `ezETH` | Fresh rotation, zero prior reuse |
| **Multi-Hop Topology** | `USDC -> WETH -> weETH -> USDC` | 3-hop triangular route evaluated |
| **Target Profit Hurdle** | $> \$10.00\text{ USD}$ net after gas & fees | Strict on-chain revert guard |
| **Preflight Shield Status** | **INTERCEPTED / BLOCKED (SAFE)** | Compound fee toll exceeds tick spread |
| **Net Capital Loss** | **$0.00 USD** | 100% operator treasury intact |

---

## Architectural Flowchart

```mermaid
flowchart TD
    subgraph Level2 [Level-2 On-Chain Ingestion Block #518144155]
        CAM[Camelot v3 Algebra Integral] -->|globalState & tick| L2E[Level-2 Multi-Hop Depth Engine]
        UNI[Uniswap v3 CLMM 5bps / 30bps] -->|slot0 & liquidity L| L2E
        PAN[PancakeSwap v3 CLMM 5bps] -->|slot0 & liquidity L| L2E
        MB[Morpho Blue Flash Inventory] -->|$696k USDC & 181 WETH| L2E
    end

    subgraph Topologies [Multi-Split & Triangular Routing]
        L2E --> SPLIT["2-Leg Split: Camelot/Uni weETH + Camelot/Uni USDe (96% Allocation)"]
        L2E --> TRI["3-Hop Triangular: USDC -> WETH -> weETH -> USDC"]
    end

    subgraph Math [Compound Liquid Math & Profit Proof]
        SPLIT --> KAPPA["Compound Slippage: kappa_total = sum(1 / (2*L_k*sqrt(P_k)))"]
        TRI --> KAPPA
        KAPPA --> PROFIT["Net Margin: Pi(S) = (Delta - phi_compound)*S - kappa_total*S^2"]
    end

    subgraph Shield [Preflight Simulation Shield & Capital Protection]
        PROFIT --> SIM{"Simulate on Arbitrum Nitro: Is Net Profit >= $10.00 USD?"}
        SIM -->|Yes: Profitable Arbitrage| EXEC[Broadcast Live Flash Loan Transaction]
        SIM -->|No: Resting Compound Deficit| ABORT[Intercept Execution & Halt Broadcast]
    end

    subgraph Outcome [Execution Invariant & Verification]
        ABORT --> SAFE["Zero Gas Burn & Zero Revert Penalty: 100% Capital Preserved"]
        SAFE --> MEM["Commit Lessons to nim-memory (Seq 247 -> Next)"]
    end
```

---

## Key Takeaways

1. **Compound Fee Toll on Multi-Hop Routes:** In multi-hop triangular routing (`USDC -> WETH -> weETH -> USDC`), each hop extracts an LP fee ($0.05\% + 0.30\% + 0.30\% = 0.65\% = 65\text{ bps}$). Unless cross-venue dislocation exceeds 65 bps, the multi-hop trade incurs an unavoidable linear deficit.
2. **Resting AMM Depth Parity:** Active deep pools on Arbitrum One (`weETH/WETH`, `USDe/WETH`, `WINR/WETH`, `ezETH/WETH`, `BAL/WETH`) maintain tight parity across Camelot v3 and Uniswap v3 (gross tick difference $\le 3.5\text{ bps}$ in overlapping active ranges), leaving a net edge of $-22.40\text{ to }-65.00\text{ bps}$ after fee hurdles.
3. **Convex Route Split Invariance:** Splitting volume into 52% and 44% tranches reduces individual pool price impact, but preserves compound linear fee tolls, confirming that multi-split routing alone cannot overcome resting AMM equilibrium without exogenous dislocation.
4. **Preflight Capital Shield:** Simulating both multi-split and triangular multi-hop payloads against an Arbitrum Nitro client prior to signing intercepted the revert off-chain, completely eliminating gas burn and keeping operator capital 100% intact.
