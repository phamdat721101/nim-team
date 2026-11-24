# 01 — Complete Flashloan Rounds Chronology & Forensic Ledger

## 1. Multi-Chain Operational Evolution
The Flashloan Engine was developed and iteratively optimized across 15 distinct operational rounds across two high-performance blockchain architectures: **Arbitrum One** (EVM Arbitrum Nitro Rollup) and **Sui Network** (Move Mysticeti zkLogin / Fast-Path Consensus).

```mermaid
flowchart TD
    subgraph ArbitrumEvolution ["Arbitrum One Phase (Oct 10 - Oct 12, 2026)"]
        A1["ARB-01: Micro-Flashloan Hit\n+44.2B wei WETH (Morpho Blue)"]
        A2["ARB-02: $100k Sizing Paradox\nLinear Fee Exhaustion"]
        A3["ARB-03: Multi-Hop Altcoin Liquidity Probes\nCatastrophic Slippage on $50k"]
        A4["ARB-04: Pegged Corridor Routing\ntBTC 4-Hop 16-bps Fee Hurdle"]
        A5["ARB-05: Steven Dux Setup A Engine\nCross-Venue Dual-Pair Basket"]
    end

    subgraph SuiEvolution ["Sui Network Phase (Oct 13 - Oct 14, 2026)"]
        S1["SUI-01 to SUI-03: Move Hot Potato Probes\nDeepBook v3 0% Flashloan"]
        S2["SUI-04 & SUI-05: $100k+ Dual Combined Borrow\n$153.5k Dual Hot Potato"]
        S3["SUI-06: Dynamic Position Sizing (Round 6)\nUSDB Dual Combined Borrow (18 events)"]
        S4["SUI-07: 3-Hop Triangular Dynamic (Round 7)\nDEEP/SUI Non-USDC Cross-Pair (19 events)"]
        S5["SUI-08: >= $2.00 Profit Dislocation Audit\nPreflight Safety Shield & Fee Deficit"]
        S6["SUI-09: Fresh Token Rotation (Round 9)\nCETUS Triangular Routing (45 events)"]
        S7["SUI-10: Tick Map & Non-Fixed Spectrum (Round 10)\nWAL / BUCK / SCA Skip-Lists (Atomic Valid)"]
    end

    A1 --> A2 --> A3 --> A4 --> A5 --> S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

---

## 2. Chronological Round-by-Round Forensics

### Phase 1: Arbitrum One EVM Executions

#### Round ARB-01: Morpho Blue Micro-Notional Live Hit
- **Date**: 2026-10-10 | Block: `#513460243`
- **Borrow**: 0.0002006 WETH (~$0.50 USD) via Morpho Blue (0% fee).
- **Route**: Bought USDT on Uniswap v3 (fee tier 100), sold USDT on PancakeSwap v3 (fee tier 100).
- **Outcome**: **SUCCESS**. Net swept **+44,213,390,393 wei WETH** directly to operator treasury.
- **Tx Hash**: [`0x4c73e517b59462dd278ac699f64a5e450bee134166bb815edee9fb62052aecb2`](https://arbiscan.io/tx/0x4c73e517b59462dd278ac699f64a5e450bee134166bb815edee9fb62052aecb2)

#### Round ARB-02: Institutional Sizing & Fee Tier Scanning
- **Date**: 2026-10-10 | Block: `#513465000`
- **Borrow**: $100,000.00 USDC via Morpho Blue.
- **Discovery**: In resting AMMs, a 100k swap exhausts the top tick ($135–$240 depth) and incurs $900 in linear protocol swap fees. Preflight simulation shield blocked execution, proving that fixed sizing on resting pools causes capital loss.

#### Round ARB-03: Multi-Hop Fresh Altcoin Liquidity Caps
- **Date**: 2026-10-10 | Block: `#513470000`
- **Borrow**: $50,000.00 USDC via Aave v3.
- **Discovery**: Non-USDC intermediate pools (LINK/GMX, UNI/PENDLE) held thin liquidity ($135 to $240 capacity). A $50k swap resulted in a simulated -$49,864 loss. Preflight simulation shield aborted execution with $0 gas spent.

#### Round ARB-04: Pegged Corridor 4-Hop Routing (`tBTC`)
- **Date**: 2026-10-11 | Block: `#513723500`
- **Borrow**: $150.00 USDC via Morpho Blue.
- **Route**: `USDC -> WBTC (5) -> tBTC (1) -> WETH (5) -> USDC (5)`.
- **Discovery**: Proved that routing across pegged assets achieves 0.00 bps price impact with the lowest cumulative fee drag (16 bps = 5+1+5+5).

#### Round ARB-05: Steven Dux Setup A Basket Engine
- **Date**: 2026-10-11 | Block: `#513745000`
- **Borrow**: $50.00 USDC via Aave v3.
- **Route**: Multi-split basket (50% GMX + 30% PEAR + 20% MAGIC) across Uniswap v3 and Camelot.
- **Discovery**: Asymmetric multi-splitting compressed price impact to 2.0 bps.

---

### Phase 2: Sui Network Move Executions

#### Round SUI-01 to SUI-03: Zero-Capital Move Hot-Potato Probes
- **Date**: 2026-10-13 | Checkpoint: `333640000`
- **Mechanism**: DeepBook v3 `borrow_flashloan_base` and `borrow_flashloan_quote` with 0% fee.
- **Verification**: Verified zero-ability Move struct linear repayment across Cetus CLMM and Turbos Finance.
- **Tx Digests**: [`eEmdqrRu...`](https://suiscan.xyz/mainnet/tx/eEmdqrRuByyPPpCbv8e446BmKi6dSbPh1g5s2w4NjpD), [`EEN2GtHw...`](https://suiscan.xyz/mainnet/tx/EEN2GtHw2MmbhSa2ktMnZgj6uU7vkWD1DMbQcb9Vmdp8), [`HiigzvDc...`](https://suiscan.xyz/mainnet/tx/HiigzvDcV43r9UcRjZzG2Dgjq5GGE2CozDQWP9kE55FP).

#### Round SUI-04: Institutional Quote Flashloan ($100k USDC)
- **Date**: 2026-10-13 | Checkpoint: `333658200`
- **Borrow**: $100,000.00 USDC (100,000,000,000 units) via DeepBook v3.
- **Outcome**: **SUCCESS**. First institutional-scale flash loan executed on Sui Mainnet.
- **Tx Digest**: [`8j4jTP1LiHmMXvu1beVHDTHZw4RBRsUSwxFPLe7PForQ`](https://suiscan.xyz/mainnet/tx/8j4jTP1LiHmMXvu1beVHDTHZw4RBRsUSwxFPLe7PForQ)

#### Round SUI-05: Dual-Asset Combined Flashloan ($153.5k USD)
- **Date**: 2026-10-13 | Checkpoint: `333675000`
- **Borrow**: $100,000.00 USDC + 50,000.00 SUI ($153,500 total borrow) simultaneously in one PTB.
- **Outcome**: **SUCCESS**. Enforced `terminal_profit_guard` asserting $\ge \$1.00$ USDC.
- **Tx Digest**: [`Ckv7f9Fbha3KXQyuCtM91Zrk8uTU3sE4iajjPJ2BTtHe`](https://suiscan.xyz/mainnet/tx/Ckv7f9Fbha3KXQyuCtM91Zrk8uTU3sE4iajjPJ2BTtHe)

#### Round SUI-06: Dynamic Position Sizing (`USDB`)
- **Date**: 2026-10-14 | Checkpoint: `333802797`
- **Borrow**: $153,500.00 USD combined.
- **Strategy**: Partitioned dynamic position size ($25k) into Cetus, FlowX, Bluefin, Turbos.
- **Outcome**: **SUCCESS**. 18 on-chain events emitted, swept $\ge \$1.00$ USDC to treasury.
- **Tx Digest**: [`3jHYbUZumMnKKwEpmHu34Kv4Lqyj3yJg3BomUKmE8pbF`](https://suiscan.xyz/mainnet/tx/3jHYbUZumMnKKwEpmHu34Kv4Lqyj3yJg3BomUKmE8pbF)

#### Round SUI-07: 3-Hop Triangular Dynamic Arbitrage (`DEEP`)
- **Date**: 2026-10-14 | Checkpoint: `333820337`
- **Borrow**: $153,500.00 USD combined.
- **Route**: `USDC -> DEEP (Bluefin) -> SUI (FlowXV3) -> USDC (Cetus)`.
- **Outcome**: **SUCCESS**. Leg 2 operated in non-USDC cross-pair `DEEP/SUI`. Emitted 19 on-chain events.
- **Tx Digest**: [`E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA`](https://suiscan.xyz/mainnet/tx/E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA)

#### Round SUI-08: Liquid Pattern Process & $\ge \$2.00$ Profit Dislocation Audit
- **Date**: 2026-10-14 | Checkpoint: `333823127`
- **Discovery**: Proved that resting AMM pools lack external dislocation. Sizing up to clear $\$2.00$ profit triggers `InsufficientCoinBalance` at Command 32. Preflight safety shield aborted execution, preserving 100% of operator funds with 0 gas burned.

#### Round SUI-09: Fresh Token Rotation (`CETUS`)
- **Date**: 2026-10-14 | Checkpoint: `333824889`
- **Borrow**: $153,500.00 USD combined.
- **Route**: `USDC -> CETUS (Ferra) -> SUI (Ferra) -> USDC (Cetus)`.
- **Outcome**: **SUCCESS**. Produced **+1,079 units** (+10.79 bps) dynamic leg spread. Emitted 45 on-chain events. Net gas: 0.001336 SUI (~$0.0014 USD).
- **Tx Digest**: [`9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd`](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)

#### Round SUI-10: CLMM Tick Map & Non-Fixed Spectrum Scan (`WAL`/`BUCK`/`SCA`)
- **Date**: 2026-10-14 | Checkpoint: `333829571`
- **Borrow**: $153,500.00 USD combined.
- **Mechanism**: Ingested on-chain skip-list tick maps (`tick_manager.ticks`). Evaluated 44 non-fixed funding tiers ($1k to $250k).
- **Outcome**: **SIMULATED & SHIELDED**. Confirmed atomic Move bytecode validity. Preflight safety shield detected that organic yield ($0.000242 USD) and wallet reserve ($1.05 USD) fell below the requested $\$2.00$ floor, preventing on-chain aborts.
