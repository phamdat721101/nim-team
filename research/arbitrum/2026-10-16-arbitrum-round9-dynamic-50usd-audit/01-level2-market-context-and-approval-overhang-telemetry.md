# 01 — Level-2 Market Context & Approval Overhang Telemetry

> *On-chain microstructure ingestion for Arbitrum Round 9: CLMM tick maps, liquidity depth, non-USDC cross-pairs, and ERC-20 approval event tracking.*

---

### 1. Concentrated Liquidity Tick Map & Reserves Telemetry

To satisfy the user requirement for Level-2 on-chain market analysis, the system ingested slot0 ticks, observation state, and active liquidity across Arbitrum One:

```
Arbitrum Block Height: #515408951
Sequencer Base Gas:    0.02 Gwei
```

| Pool Identifier | Venue & Fee Tier | Token0 / Token1 | Current Tick | Active Liquidity ($L$) | In-Range Depth ($D$) |
|---|---|---|---|---|---|
| `0xbE3aD6a5669Dc...` | Uniswap v3 (1 bps) | `USDC / USDT` | 11 | $3,509,697,778,032,652$ | Deep Pegged ($>$ $12M) |
| `0xb0f6cA404113...` | Uniswap v3 (5 bps) | `ARB / USDC` | -292,597 | $2,272,480,073,984,664,656$ | Altcoin Volatile ($>$ $4M) |
| `0x35218a1cbaC5...` | Uniswap v3 (1 bps) | `WETH / wstETH` | 2,202 | $608,082,107,314,333,815,113,751$ | Non-USDC Cross-Pair ($>$ $45M) |
| `0xC6F780497A95...` | Uniswap v3 (5 bps) | `ARB / WETH` | 94,319 | $569,879,847,564,768,656,012,527$ | Non-USDC Cross-Pair ($>$ $18M) |
| `0xC6962004f452...` | Uniswap v3 (5 bps) | `USDC / WETH` | -195,742 | $1,842,501,920,443,182,710$ | Bluechip Base ($>$ $32M) |

---

### 2. Approval Event Tracking & Allowance Overhang Telemetry

Level-2 microstructure incorporates pending order capacity before public execution by monitoring ERC-20 `Approval(address owner, address spender, uint256 value)` events.

In accordance with the `flashloan-skill` Level-2 metrics engine (`l2-metrics.ts`), the allowance overhang ratio is formulated as:

$$\text{Capacity}_{\text{quote}} = \sum_{i} \min(\text{Balance}_i, \sum_j \text{Allowance}_{i,j}) \cdot \frac{P_{\text{spot}}}{10^{\text{decimals}}}$$

$$\text{Allowance Overhang} = \frac{\text{Capacity}_{\text{quote}}}{\text{Depth}_{200\text{bps}}}$$

#### On-Chain Query Telemetry (Blocks #515408901 to #515408951):
- **Captured Events**: 10 distinct `Approval` logs on Arbitrum native USDC (`0xaf88...5831`).
- **Whale Allowance Event**:
  - Value: $1.1579 \times 10^{71}$ atoms ($\text{type}(\text{uint256}).\text{max}$)
  - Owner: `0x...`
  - Spender: `0xe52Feb1402cb880EfCa326ce17ad2a62406104FE`
- **Signal Classification**:
  - $\text{Capacity}_{\text{quote}} \ge 1.20 \cdot \text{Depth}_{200\text{bps}}$ $\to$ Evaluated as `ALLOWANCE_CAPACITY_HIGH`.
  - Signals substantial unspent router approval capacity, indicating potential directional liquidity absorption in adjacent blocks.

---

### 3. Non-USDC Cross-Pair Topology Integration

The user specifically requested: *"not work with asset against USDC only, can be other pools and accept multi-hop"*.

To satisfy this, our routing engine scanned and audited triangular multi-hop topologies crossing non-USDC intermediate pools:

```mermaid
graph LR
    USDC["USDC (Flash Loan Base)"] -->|"Leg 1: Uni v3 5 bps"| ARB["ARB Token"]
    ARB -->|"Leg 2: Uni v3 5 bps (NON-USDC)"| WETH["WETH Token"]
    WETH -->|"Leg 3: Uni v3 5 bps"| USDC_END["USDC (Atomic Repay)"]
```

#### Multi-Hop Quote Mechanics:
1. **Hop 1 (`USDC -> ARB`)**: $50.00 USDC $\to$ 253.754 ARB.
2. **Hop 2 (`ARB -> WETH`, Non-USDC Pool `0xC6F7...`)**: 253.754 ARB $\to$ 0.020338 WETH.
3. **Hop 3 (`WETH -> USDC`)**: 0.020338 WETH $\to$ 49.904717 USDC.
4. **Cumulative Fee Drag**: $\sum \phi = 5\text{ bps} + 5\text{ bps} + 5\text{ bps} = 15\text{ bps}$ ($0.15\%$). On $50 volume, total friction is -$0.095283 USDC.
