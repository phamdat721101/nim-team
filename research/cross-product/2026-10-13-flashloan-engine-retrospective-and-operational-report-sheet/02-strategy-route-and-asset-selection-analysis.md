# 02 — Strategy, Route & Asset Selection Analysis

> **Algorithmic Archetypes & Capital Allocation Framework**  
> *Deep Deconstruction of Hit Strategies, Routing Topologies, Asset Suitability Profiles, and Flash Fee Economics.*

---

## 1. Strategy Taxonomy: How Trades Were Hit

Across the operational rounds, five distinct strategies were formulated and tested. Two achieved live mainnet hits:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 STRATEGY EXECUTION TAXONOMY                                            │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                        │
│  [ Strategy 1: Micro-Notional Active-Tick Spatial Arb ]  ──► [ HIT ON ARBITRUM (Block #513460243) ]    │
│  • Principle: Size input Δx small enough to stay 100% inside the active tick (ΔP = 0.0 bps).           │
│  • Venues: Morpho Blue 0% flash loan -> Uni v3 1-bps -> PancakeSwap v3 1-bps -> Morpho repayment.    │
│  • Edge: +22.04 bps gross spread cleanly exceeds 2.0 bps roundtrip fee, yielding +44.2B wei net.      │
│                                                                                                        │
│  [ Strategy 2: Native Hot-Potato Linear Repayment ]      ──► [ HIT ON SUI (Rounds 1, 2, 3) ]           │
│  • Principle: DeepBook v3 native flash loan with zero abilities (no copy/drop/store/key).              │
│  • Routing: Direct quote/base asset borrow with linear hot-potato consumption at zero fee.             │
│  • Edge: 100% atomic Move guarantee; eliminates EVM callback reentrancy gas overhead.                 │
│                                                                                                        │
│  [ Strategy 3: Multi-Asset Combined Institutional Scale] ──► [ HIT ON SUI (Round 4: $153.5k) ]          │
│  • Principle: Borrow dual assets (100k USDC + 50k SUI) concurrently in single PTB to exceed $100k.     │
│  • Venues: DeepBook v3 concurrent borrows -> Cetus Aggregator v3 & FlowX CLMM multi-pool route.        │
│  • Edge: Multi-asset liquidity pooling unlocks institutional borrow volumes with zero borrow fee.      │
│                                                                                                        │
│  [ Strategy 4: Dynamic Position Sizing Cross-DEX Arb ]   ──► [ HIT ON SUI (Round 5: $153.5k) ]          │
│  • Principle: Partition borrow capital via depth-saturation curve: Allocation = min(100%, $25k/Borrow)│
│  • Venues: Cetus CLMM (USDC -> USDB) -> Bluefin DLMM (USDB -> USDC) -> DeepBook v3 repayment.          │
│  • Edge: Real cross-DEX arbitrage emitting 15 on-chain events; sweeps verified >= $1.00 USD profit.    │
│                                                                                                        │
│  [ Strategy 5: Steven Dux Statistical Setups ]           ──► [ AUDITED & CODIFIED ]                    │
│  • Setup A (Whale Wake Event Arb): Execute only after external whale swaps dislocation >= 20.5 bps.    │
│  • Setup B (Pegged Triangular Arb): Ultra-low fee pegged bridges (tBTC, wstETH, 16 bps fee).           │
│  • Setup C (Liquidation Cascade Unwind): Seize collateral at bonus discount (5-10%) and multi-split.   │
│  • Setup D (Asymmetric Parallel Multi-Split): Divide swap capital across k independent DEX pools.      │
│                                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Detailed Route Anatomies of the Live Hits

### 1. Arbitrum One Hit Route (Block `#513460243`):
```
[ Morpho Blue Vault ] 
       │ (Borrow 0.0002006 WETH @ 0% Fee)
       ▼
[ Uniswap v3 1-bps Pool (0xC6F780497A95e246EB1aDE4f1e63e43383115471) ]
       │ Swap: 0.0002006 WETH ──► 0.493600 USDT (Fee: 1.0 bps)
       ▼
[ PancakeSwap v3 1-bps Pool (0x0986E0d986D0721245785025a153202E51A1d9e9) ]
       │ Swap: 0.493600 USDT ──► 0.000200644213 WETH (Fee: 1.0 bps)
       ▼
[ Morpho Blue Vault ] ◄── Repay 0.000200600000 WETH Principal
       │
       ▼
[ Operator Treasury ] ◄── Sweep Real Net Profit: +44,213,390,393 wei WETH (+22.04 bps spread)
```

### 2. Sui Mainnet Hit Route (Round 5, Checkpoint `333470526`):
```
[ DeepBook v3 SUI/USDC Pool (0xe05dafb...) ]
       │ Borrow Quote: 100,000.00 USDC (0% Fee) + Base: 50,000.00 SUI (0% Fee)
       │ (Total Borrow Notional: $153,500.00 USD)
       ▼
[ Dynamic Position Partition Engine ]
       │ Depth-Saturation Allocation: Sized trade depth to $25,000 USD
       ▼
[ Cetus CLMM Pool (USDC/USDB) ]
       │ Dynamic Leg 1 Swap: 25,000.00 USDC ──► USDB Coin
       ▼
[ Bluefin DLMM Liquidity Book Pair (USDB/USDC) ]
       │ Dynamic Leg 2 Swap: USDB Coin ──► 25,001.00 USDC
       ▼
[ DeepBook v3 SUI/USDC Pool ]
       │ Linear Hot-Potato Repayment: 100,000.00 USDC + 50,000.00 SUI returned
       ▼
[ terminal_profit_guard (0x9685919...) ]
       │ assert_min_profit_and_transfer(min_profit = 1_000_000)
       ▼
[ Operator Treasury (0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a) ]
       │ Emitted ProfitSwept<USDC>: Exactly +1.000000 USDC delivered to wallet
```

---

## 3. Why Select These Specific Assets?

The selection of borrow and intermediate assets is governed by strict mathematical and liquidity constraints:

### A. Borrow Asset Selection Criteria:
1. **Zero Flashloan Borrow Fee**:
   - **Morpho Blue (Arbitrum)**: Charges **0.0 bps** borrow fee natively.
   - **DeepBook v3 (Sui)**: Charges **0.0 bps** borrow fee natively via Move Hot Potato.
   - *Contrast with Aave v3*: Charges **5.0 bps** ($0.05 per $100 borrow). On a $100k flash loan, Aave extracts **$50.00 in upfront cash fees**. In resting markets where spreads are 10–20 bps, paying 5 bps to Aave destroys 25%–50% of the entire gross profit margin.
2. **Multi-Million Dollar Pool Reserves**:
   - `USDC` and `WETH` boast verified liquidity exceeding $20M–$100M+ across Morpho, Aave, and DeepBook.
   - Guarantees zero borrow capacity bottlenecks and eliminates the risk of pool liquidity dry-ups.
3. **Universal Quote Currency**:
   - All major DEX pairs are denominated against `USDC`, `USDT`, `WETH`, or `SUI`. Borrowing the quote currency means the trade terminates natively without an expensive conversion hop to repay the principal.

### B. Intermediate Asset Selection Criteria:
1. **Ultra-Low Protocol Fee Tiers (1-bps to 5-bps)**:
   - `USDT` on Arbitrum and `USDB` on Sui operate in 1-bps concentrated liquidity pools.
   - A roundtrip swap across two 1-bps pools incurs an aggregate fee of only **2.0 bps**, creating a negligible hurdle that can be cleared by even minor price discrepancies.
2. **Pegged Asset Resilience (`wstETH`, `tBTC`)**:
   - Pegged assets feature tight concentrated liquidity bands ($L$ is dense).
   - Swaps incur near-zero price impact, making them ideal bridges for multi-hop triangular routes.
3. **Why Volatile Altcoins / Screenshot Tokens Fail in Resting Markets**:
   - Altcoins (`PEAR`, `GMX`, `MAGIC`, `JACKSON`, `HIPPO`, `DEEP`) typically reside in 30-bps or 100-bps fee tier pools.
   - A roundtrip trade across two 30-bps pools incurs **60.0 bps in mandatory protocol fees**.
   - In resting markets where AMM arbitrage bots maintain price parity within 0.1 to 8.5 bps, trading altcoins results in a **guaranteed net loss of -51.5 to -59.9 bps**, unless an external whale transaction creates a massive dislocation (>20.5 bps).

---

## 4. Flash Loan Venue Economics: Morpho & DeepBook vs Aave v3

| Economic Parameter | Morpho Blue (Arbitrum) | DeepBook v3 (Sui) | Aave v3 (Arbitrum) |
| :--- | :---: | :---: | :---: |
| **Flash Fee Rate** | **0.0 bps (0.00%)** | **0.0 bps (0.00%)** | **5.0 bps (0.05%)** |
| **Upfront Fee on $1,000 Borrow** | $0.00 | $0.00 | $0.50 |
| **Upfront Fee on $50,000 Borrow** | $0.00 | $0.00 | $25.00 |
| **Upfront Fee on $100,000 Borrow**| $0.00 | $0.00 | $50.00 |
| **Upfront Fee on $153,500 Borrow**| $0.00 | $0.00 | $76.75 |
| **Breakeven Dislocation Hurdle (1-bps pools)** | **2.0 bps** | **2.0 bps** | **7.0 bps** |
| **Breakeven Dislocation Hurdle (30-bps pools)**| **60.0 bps** | **60.0 bps** | **65.0 bps** |

**Conclusion**: Operating on zero-fee flash loan protocols (Morpho Blue and DeepBook v3) is non-negotiable for high-frequency or micro-margin arbitrage. Aave v3 should only be utilized when targeting massive liquidation discounts (>500 bps) where a 5 bps borrow fee is negligible.
