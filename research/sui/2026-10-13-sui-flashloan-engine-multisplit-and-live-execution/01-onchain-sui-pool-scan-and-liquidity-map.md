# 01 — On-Chain Sui Pool Scan & Liquidity Map

## 1. Multi-Venue Discovery & Pool Topologies

To expand beyond SUI/USDC only, the scanner monitored liquidity depth, fee tiers, and price dislocations across five major Sui DEX venues:
1. **Cetus CLMM** (Concentrated Liquidity Market Maker)
2. **DeepBook v3** (Native Central Limit Order Book)
3. **Turbos Finance** (Concentrated Liquidity)
4. **Aftermath Finance** (Multi-Asset AMM)
5. **Bluefin** (CLMM & Perpetual Hub)

### Observed On-Chain Pool Metrics

| Venue | Asset Pair | Contract Object ID | Spot Price | Pool Liquidity (USD) | Fee Rate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cetus** | SUI / USDC | `0x413ddc5745aa6398e9da66c4843947e479f4bf63bade39ffc94c9197b433b332` | $1.0600 | $1,034,626 | 25 bps (0.25%) |
| **Cetus** | SUI / USDC (Alt Tier) | `0x1eab...` / Pool | $1.0630 | $3,957,294 | 25 bps (0.25%) |
| **DeepBook v3** | SUI / USDC | `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407` | $1.0605 | ~$2,100,000 | 5 bps taker / 0 bps maker |
| **Turbos** | SUI / USDC | `0x5eb2dfcdd1b15d2021328258f6d5ec081e9a0cdcfa9e13a0eaeb9b5f7505ca78` | $1.0585 | $164,188 | 30 bps (0.30%) |
| **Aftermath** | SUI / USDC | `0x...` | $1.0620 | $16,768,248 | 25 bps (0.25%) |
| **Bluefin** | SUI / USDC | `0x...` | $1.0610 | $747,684 | 25 bps (0.25%) |
| **Cetus** | SUI / suiUSDT | `0xb8a67c149fd1bc7f9aca1541c61e51ba13bdded64c273c278e50850ae3bff073` | $1.0640 | $71,216 | 25 bps (0.25%) |
| **Turbos** | SUI / USDT | `0x86ed41e9b4c6cce36de4970cfd4ae3e98d6281f13a1b16aa31fc73ec90079c3d` | $1.0580 | $16,170 | 30 bps (0.30%) |
| **DeepBook v3** | DEEP / SUI | `0x...` | $0.02136 | $233,283 | 5 bps |
| **Turbos** | WAL / SUI | `0x4f519b65c0e394b697d538ae3d6922c10f707a696208ea24cb3a69479aa24528` | $0.03758 | $59,302 | 30 bps |
| **Bluefin** | WAL / USDC | `0xa8479545ff8a71659a7a3b5a2149cab68c5468a67aab8b18f62e4b42623e341e` | $0.03761 | $138,395 | 20 bps |

---

## 2. Liquidity & Tick Distribution Observations

1. **SUI/USDC Concentration**:
   Over $24M in aggregate SUI/USDC liquidity is distributed across Cetus, Aftermath, and DeepBook v3.
   DeepBook v3 provides dense limit order book depth with zero slippage inside the spread, but requires an active CLOB matcher or taker order fill.
   Cetus concentrated liquidity clusters tightly within $\pm 0.5\%$ of current price ($1.060 to $1.063).

2. **Non-USDC Spreads & Illiquidity**:
   - `suiUSDT` has moderate liquidity ($71k on Cetus), but pools on Turbos ($16k) have wide tick gaps.
   - Secondary tokens (`DEEP`, `WAL`, `TURBOS`) have adequate liquidity for micro-funding ($50–$500), but trade at higher fee tiers (20–30 bps) on AMMs.
   - For triangular multi-hop execution (e.g. `USDC -> SUI -> DEEP -> USDC`), each hop accrues protocol fees:
     $$\text{Fee}_{\text{triangular}} = \text{Fee}_{\text{USDC/SUI}} + \text{Fee}_{\text{SUI/DEEP}} + \text{Fee}_{\text{DEEP/USDC}} \approx 25 + 5 + 30 = 60\text{ bps}$$
   - This 60 bps fee hurdle requires a significant multi-venue price dislocation to generate net positive returns.
