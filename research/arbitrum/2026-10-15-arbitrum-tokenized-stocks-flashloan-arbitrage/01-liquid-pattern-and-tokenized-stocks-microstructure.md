# 01 — Level-2 Liquid Pattern & Fresh Tokenized Stocks Microstructure

## 1. Fresh Tokenized Equity Inventory on Arbitrum One

Strictly rotating into **fresh candidate assets** to isolate performance from prior round tokens (`rAAPL`, `rSPCX`, `rCRCL`, `rHOOD`), this session audits the expanding ecosystem of regulated and synthetic tokenized equities and institutional RWAs on **Arbitrum One**:

| Ticker | Asset Name | Underlying Corporation | Decimals | Token Contract Address | Primary DEX Venue |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **TSLAus** | UniSynth Tesla | Tesla, Inc. (NASDAQ: TSLA) | 6 | `0x8A3fCC052ad26FDd9F3Bf85D95220e3091Ea110f` | Uniswap v3 (1 bps pool) |
| **COIN.dw** | Wrapped Coinbase Stock | Coinbase Global, Inc. (NASDAQ: COIN) | 18 | `0x407274ABb9241Da0A1889c1b8Ec65359dd9d316d` | Dinari / Uniswap v3 (30 bps) |
| **USDM** | Mountain Protocol USD | US Short-Term Treasuries (RWA) | 18 | `0x59D9356E565Ab3A36dD77763Fc0d87fEaf85508C` | Uniswap v3 (1 bps pool) |
| **CRCLs** | Circle Pre-IPO Equity | Circle Internet Financial | 18 | `0xbe3195D042402BDCEBE857c73b7fe2C0976211e8` | Uniswap v4 / Camelot (25 bps) |

---

## 2. On-Chain Level-2 Concentrated Liquidity (CLMM) Telemetry

Ingested directly from the Arbitrum One Nitro sequencer at Block `#515021749`:

### A. TSLAus / USDC (1 Fee Tier = 0.01% / 1 bps)
- **Pool Contract**: `0x0855aF29a0b4D89c262d218514Bce9897450a4f7`
- **Fee Tier**: 100 (1 bps / 0.01%)
- **Active Tick**: `54665`
- **Concentrated Liquidity ($L$)**: `790,828,927,913,490` units
- **sqrtPriceX96**: `1,218,655,876,215,901,472,398,591,241`
- **Implied Spot Price**: **$236.5659 USDC per TSLA** (Matches Nasdaq real-world stock price)
- **Verified Pool Depth**: **~$278,316,975.00 USD** (Deepest institutional equity pool in DeFi)

### B. COIN.dw / USDC (3000 Fee Tier = 0.30% / 30 bps)
- **Pool Contract**: `0xd22a6d22796db1ce38235167560dfEB2812b2f8F`
- **Fee Tier**: 3000 (30 bps / 0.30%)
- **Issuer / Wrapper**: Dinari Global Securities (SEC-Registered Transfer Agent)
- **Verified Pool Depth**: ~$2,998.83 USD

### C. USDM / USDC (1 Fee Tier = 0.01% / 1 bps)
- **Pool Contract**: `0x07f4bB69a2ed595cc29AD46c7F47EE88d66ba1e0`
- **Fee Tier**: 100 (1 bps / 0.01%)
- **Underlying Collateral**: US Treasury Bills (yielding ~5.0% APY)
- **Peg Parity**: 1.0000 USDC / USDM

---

## 3. Microstructure Insights & Bottlenecks

1. **Ultra-Low 1-bps Friction on TSLAus**: Unlike volatile crypto assets that operate on 30 bps or 100 bps pools, `TSLAus` trades on a **1-bps (0.01%) fee tier**. This reduces the protocol round-trip fee hurdle from 60 bps to just **2 bps**, enabling dynamic arbitrage without heavy fee drag.
2. **Order Book Asymmetry**: The $278M liquidity in `TSLAus` is concentrated within an active tick band around tick 54665. Swapping within this tick suffers zero tick-crossing slippage, but attempting single-transaction full-principal swaps ($105k) exhausts the active tick, shifting execution price by 1.328 bps.
3. **Cross-Venue Dinari Dispersions**: Dinari tokens (`COIN.dw`, `amzn.d`, `tsla.d`) provide regulated SEC-compliant stock exposures, but feature fragmented liquidity between Uniswap v3 and Camelot v3, requiring dynamic tranche sizing to avoid tick exhaustion.
