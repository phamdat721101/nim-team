# 01 - Combined Strategy: Normal Tokens & Tokenized Assets

## 1. Architectural Rationale

Previous rounds focused on standalone crypto altcoins (e.g., ARB, GMX, MAGIC) or standalone tokenized equities (e.g., `rAAPL`, `bNVDA`). Both extremes suffer from specific limitations:
- **Altcoins**: Highly volatile but subject to elevated swap fees (30 to 100 bps) and predatory MEV frontrunning.
- **Isolated Tokenized Equities**: Tight fair-value pegging but shallow direct liquidity pools outside US market hours.

### The Hybrid Topology

Combining **Normal Tokens** (`WETH`, `USDC`, `ARB`) with **Tokenized Real-World / Yield Assets** (`wstETH`, `weETH`, `USDe`) merges the benefits of both worlds:

```
┌────────────────────────────────────────────────────────┐
│ NORMAL DEEP LIQUIDITY TOKENS (WETH / USDC)             │
│ • Institutional Flash Borrowing Facility (Morpho Blue) │
│ • Deep multi-million dollar liquidity hubs             │
│ • Zero borrowing fee (0 bps on Morpho Blue)           │
└───────────────────────────┬────────────────────────────┘
                            │ Multi-Hop Routing
                            ▼
┌────────────────────────────────────────────────────────┐
│ TOKENIZED ASSETS & RWAS (wstETH / weETH / USDe)        │
│ • Ultra-low fee tiers: 1 bps (0.01%) on Uniswap/Pancake│
│ • Intrinsic yield backing (Staking yield / US Treasury)│
│ • Structural cross-DEX pricing disparities (26 bps)    │
└────────────────────────────────────────────────────────┘
```

---

## 2. Fresh Tokenized Asset Inventory

All 16 prior-round assets were excluded. Round 5 integrated:

| Asset | Token Address | Type | Primary DEX Venues | Depth |
| :--- | :--- | :--- | :--- | :--- |
| **`wstETH`** | `0x5979D7b546E38E414F7E9822514be443A4800529` | Lido Wrapped Staked ETH | Uniswap v3, PancakeSwap v3, Camelot | > $930,000 |
| **`weETH`** | `0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe` | ether.fi Liquid Restaked Token | Uniswap v3, Camelot v3 | > $140,000 |
| **`USDe`** | `0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34` | Ethena Tokenized Dollar | Camelot v3, SushiSwap | > $550,000 |

### Advantages of `wstETH` over Traditional Tokenized Equities

1. **Native 1 bps Fee Tiers**:
   Uniswap v3 and PancakeSwap v3 deploy dedicated 1 bps (0.01%) fee tiers for `wstETH / WETH`. Standard equities trade on 5 bps to 30 bps tiers, multiplying the fee hurdle by 5x to 30x.
2. **Deep On-Chain Liquidity**:
   Unlike newly deployed tokenized stocks that have low on-chain active liquidity, `wstETH / WETH` holds hundreds of thousands of dollars in active tick liquidity on Arbitrum One, allowing meaningful dynamic tranche sizes without severe slippage.
