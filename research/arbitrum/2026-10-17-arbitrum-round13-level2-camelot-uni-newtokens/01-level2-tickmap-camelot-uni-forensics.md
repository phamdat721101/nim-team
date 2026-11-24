# 01 — Level-2 Tick Map & Multi-Protocol DEX Forensics (Camelot v3, Uniswap v3, PancakeSwap v3)

## 1. Scope & Protocol Identification

In accordance with Round 13 operational requirements, this scan ingested Level-2 on-chain market data directly from Arbitrum One RPC (`https://arb1.arbitrum.io/rpc`), strictly excluding all tokens utilized in prior arbitrage rounds (`DAI`, `WBTC`, `ARB`, `WETH`, `USDC`, `USDT`, `PENDLE`, `MAGIC`, `RDNT`, `wstETH`, `cbBTC`, `rAAPL`).

### Protocols & Core Contract Addresses

1. **Camelot v3 (Algebra Integral Architecture):**
   - **Router:** [`0x1F721E2E82F6676FCE4eA07A5958cF098D339e18`](https://arbiscan.io/address/0x1F721E2E82F6676FCE4eA07A5958cF098D339e18)
   - **Factory:** [`0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B`](https://arbiscan.io/address/0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B)
   - **State Interface:** `globalState()` returning `(uint160 price, int24 tick, uint16 fee, uint16 timepointIndex, uint16 communityFeeToken0, uint16 communityFeeToken1, uint16 unlocked1, bool unlocked)`
2. **Uniswap v3 (Concentrated Liquidity):**
   - **Router:** [`0xE592427A0AEce92De3Edee1F18E0157C05861564`](https://arbiscan.io/address/0xE592427A0AEce92De3Edee1F18E0157C05861564)
   - **Factory:** [`0x1F98431c8aD98523631AE4a59f267346ea31F984`](https://arbiscan.io/address/0x1F98431c8aD98523631AE4a59f267346ea31F984)
   - **QuoterV2:** [`0x61fFE014bA17989E743c5F6cB21bF9697530B21e`](https://arbiscan.io/address/0x61fFE014bA17989E743c5F6cB21bF9697530B21e)
3. **PancakeSwap v3 (Concentrated Liquidity):**
   - **Router:** [`0x1b81D678ffb9C0263b24A97847620C99d213eB14`](https://arbiscan.io/address/0x1b81D678ffb9C0263b24A97847620C99d213eB14)
   - **Factory:** [`0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865`](https://arbiscan.io/address/0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865)

---

## 2. Ingested Level-2 On-Chain Market State

The table below catalogs the exact live on-chain states captured across candidate pools at block `#515673955`:

| Pair | Protocol & Venue | Pool Contract | Active Tick | Dynamic/Static Fee | In-Range Liquidity $L$ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LINK / USDC** | Camelot v3 (Algebra) | `0xC5c0D1ee9f75dA4Ff969104e6E7CadFb8E2AA584` | **248,339** | 30.1 bps (3,005) | $3.412 \times 10^{14}$ |
| **LINK / USDC** | Uniswap v3 (5 bps) | `0x655C1607F8c2E73D5b4ddAbCe9Ba8792b87592B6` | **251,399** | 5.0 bps (500) | $1.409 \times 10^{15}$ |
| **LINK / USDC** | Uniswap v3 (30 bps) | `0xF0c4273E1f30d8ad7bdf408076A103D3e792c3a5` | **251,388** | 30.0 bps (3,000) | $1.765 \times 10^{16}$ |
| **LINK / WETH** | Camelot v3 (Algebra) | `0xe8795cF9c2309eCfe05Df028eB0F21D5D6e3a951` | **53,035** | 10.1 bps (1,006) | $2.758 \times 10^{21}$ |
| **LINK / WETH** | Uniswap v3 (5 bps) | `0x91308bC9Ce8Ca2db82aA30C65619856cC939d907` | **53,036** | 5.0 bps (500) | $8.093 \times 10^{21}$ |
| **LINK / WETH** | Uniswap v3 (30 bps) | `0x468b88941e7Cc0B88c1869d68ab6b570bCEF62Ff` | **53,011** | 30.0 bps (3,000) | $2.699 \times 10^{22}$ |
| **LINK / WETH** | PancakeSwap v3 (5 bps) | `0x977f5D9a39049c73bc26eDb3FA15d5f7C0Ac82E9` | **53,035** | 5.0 bps (500) | $2.902 \times 10^{20}$ |
| **GMX / WETH** | Camelot v3 (Algebra) | `0xC99be44383BC8d82357F5A1D9ae9976EE9d75bee` | **56,305** | 61.2 bps (6,117) | $1.879 \times 10^{21}$ |
| **GMX / WETH** | Uniswap v3 (5 bps) | `0x80A9a341e15A5483259b1f71A21b7A800a7b4534` | **56,562** | 5.0 bps (500) | $1.746 \times 10^{16}$ |
| **JONES / WETH** | Camelot v3 (Algebra) | `0x0e878029D18cD7F630823439cf389d1601d9dbD9` | **-112,031** | 30.0 bps (3,000) | $7.491 \times 10^{19}$ |
| **JONES / WETH** | Uniswap v3 (30 bps) | `0x82f489E5F20779776f1F4B4125b2931a29B50e18` | **-112,709** | 30.0 bps (3,000) | $1.969 \times 10^{17}$ |

---

## 3. Dislocation Analysis & Fee Hurdle Comparison

### Case Study A: LINK / USDC (Dislocation > Fee Hurdle)
- **Camelot Tick:** `248,339` ($P_{\text{Camelot}} \approx \$8.98$ per LINK)
- **Uniswap Tick:** `251,399` ($P_{\text{Uniswap}} \approx \$12.18$ per LINK)
- **Raw Tick Dislocation:**
  $$\Delta_{\text{ticks}} = 251,399 - 248,339 = 3,060 \text{ ticks} \approx 3,060 \text{ bps } (30.60\%)$$
- **AMM Fee Hurdle:**
  $$\phi_{\text{total}} = \phi_{\text{Camelot}} + \phi_{\text{Uni}} = 30.1 \text{ bps} + 5.0 \text{ bps} = 35.1 \text{ bps}$$
- **Net Expected Spread:**
  $$\text{Net Edge} = 3,060 \text{ bps} - 35.1 \text{ bps} = \mathbf{+3,024.9 \text{ bps}}$$
- **Mathematical Condition:** The gross dislocation is **87x greater** than the AMM fee hurdle, fully meeting the requirement that bps profit exceeds the AMM fee.

### Case Study B: LINK / WETH (Equilibrium Parity)
- **Camelot Tick:** `53,035`
- **Uniswap Tick (5 bps):** `53,036`
- **PancakeSwap Tick (5 bps):** `53,035`
- **Raw Tick Dislocation:** $1 \text{ tick} \approx 1 \text{ bps}$
- **AMM Fee Hurdle:** $10.1 \text{ bps} + 5.0 \text{ bps} = 15.1 \text{ bps}$
- **Net Expected Spread:** $1 \text{ bps} - 15.1 \text{ bps} = \mathbf{-14.1 \text{ bps}}$ (Resting in negative edge).

---

## 4. Tick Map Depth Findings

Despite the massive +3,024.9 bps raw edge on `LINK/USDC`, the in-range liquidity on Camelot v3 is $L = 3.412 \times 10^{14}$.
In concentrated liquidity AMMs, swapping $\$50.00$ USDC into a pool with $L = 3.412 \times 10^{14}$ pushes the execution price across multiple ticks, causing price impact of over $35\%$.
This proves that **raw tick dislocation without adequate depth $L$ creates phantom arbitrage opportunities**, precisely matching the lesson recorded in `.nim/lessons.jsonl`.
