# 28 — Lane A (Wrapper / Pod / LST / FX Multi-Tier & 3-Hop Arbitrage) & Lane B (Uniswap v4 + Multi-DEX Split Routing) Live Integration

**Date:** 2026-11-24  
**Scope:** End-to-end engineering analysis and live runtime wiring of **Lane A (Wrapper / Pod / LST / FX Multi-Tier & 3-Hop Triangular Arbitrage)** into [dex-arbitrage-scanner.ts](file:///Users/phamdat/biz-team/bd-team/scripts/lib/dex-arbitrage-scanner.ts) and **Lane B (Uniswap v4 `PoolManager` + Multi-DEX Split Routing & Registry Expansion)** into [uniswapx-filler-service.ts](file:///Users/phamdat/biz-team/bd-team/scripts/lib/uniswapx-filler-service.ts) and [evm_canonical_tokens.json](file:///Users/phamdat/biz-team/bd-team/defi-workspace/config/registries/evm_canonical_tokens.json), followed by process reset on [unified-alpha-engine.ts](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts).

---

## 1. On-Chain Calldata & Event Forensics Driving Lane A & Lane B

Before modifying the engine, we decoded the exact event logs and router calls of the two highest-alpha non-liquidation $0-capital transactions observed on Base today (2026-11-24):

### 1.1 Base Tx `0xc709aa959ece1809f47f34caed6b488dff94d6eebc0d1fe9290db5710d1b2f09` (Lane A Blueprint)
- **Executor Contract:** `0x276dfc4f8816c5a37b4b7eb69e2365c0861c3978` (triggered by EOA `0xec53907c...` using a 0%-fee `70.11 USDC` flashloan).
- **Decoded 19-Log Execution Sequence:**
  1. Borrowed `70.111270 USDC` (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`) via Uniswap v3 flash / callback.
  2. Swapped `USDC -> WETH` (`0.032993 WETH`) on Uniswap v3 `WETH/USDC 500` (`0xd0b53D9277642d899DF5C87A3966A349A798F224`).
  3. Swapped `WETH -> PEAS` (`191.508 PEAS`, `0x02f92800f57bcd74066f5709f1daa1a4302df875`) on Uniswap v3 `PEAS/WETH 10000` (`0x2d7e531e6daa3c5eca8f95faad81e0b69e55db1b`).
  4. Swapped `PEAS -> pfUSDC-207` (`70.892784 pfUSDC-207`, `0xc5a8d866ce5d6390b22d8b6f32a1f52536ec0c05`) on Uniswap v3 pool `0x82b4cfab3998fa25546bfbd5ae34ce69e014e132`.
  5. Unwrapped `70.892784 pfUSDC-207` (`Burn` + ERC-4626 `pfUSDC -> USDC` withdrawal), receiving `70.566475 USDC`, repaying `70.146326 USDC`, and retaining **`+$0.420149 USDC` (`+60 bps`)** with `$0` starting capital.
- **Architectural Mapping to Our Deployed `BaseFlashLoanLiquidationExecutor` (`0x68c850bb0d8dc5be5584aca725dfaca00d7f384a`):**
  - Our deployed `BaseFlashLoanLiquidationExecutor.sol` (`executeTriangularArbitrage(TriangularParams)`) natively accepts an arbitrary-length `TriangularHop[] hops` array across `DexVenue.UNISWAP_V3` (`0`) and `DexVenue.AERODROME` (`1`).
  - Previously, `DexArbitrageScanner` hardcoded a 2-hop `[buyHop, sellHop]` structure and only scanned 3 pairs on Base (`WETH/USDC`, `cbBTC/WETH`, `AERO/USDC`) with a minimum ladder size of `$500 USDC` / `0.5 WETH`.

### 1.2 Base Tx `0xf6d399bf2d77a8be0b8c00f15b387833368d8bc04c85625e17ea46d538439445` (Lane B Blueprint)
- **Executor Contract:** `0xabc1e7a3...` (triggered by non-quoter EOA `0x3293f29e...` on Base PriorityOrderReactor `0x000000001Ec5656dcdB24D90DFa42742738De729`).
- **Decoded 21-Log Execution Sequence:**
  1. Reactor pulled `11,260,309,572,193,037,717,125 VVV` (`0xacfe6019ed1a7dc6f7b508c02d1b04ec88cc21bf`) from the swapper into `0xabc1e7a3...`.
  2. `0xabc1e7a3...` called **multi-DEX split aggregation** (routing through Concentrated Liquidity pool `0xe9eed359...` AND **Base Uniswap v4 `PoolManager` `0x498581fF718922c3f8e6A244956aF099B2652b2b`** across two v4 hooks/pool IDs `0x02a0d361...` and `0x96d4b53a...`).
  3. Delivered `17,842.067794 USDC` to the swapper and swept **`+$34.621350 USDC`** (`34,621,350` raw) net profit to `0xabc1e7a3...` with `$0` starting capital.
- **Architectural Mapping to Our Deployed `UniswapXFlashFiller` (`0x5c45ae28a8c0884e750ab047de35ee9db230d709` on Base, `0x43d458254f671ba0fd1e426f116d03e180f71882` on Arbitrum):**
  - `UniswapXFlashFiller.executeOrderNativeCallback` approves `swapRouter` and executes `(bool success, ) = params.swapRouter.call(params.swapData)`.
  - Why did our previous single-aggregator `fetchAggregatorSwapCandidate` miss Uniswap v4 split routes?
    1. When querying ParaSwap v6.2 without `excludeDEXS`, ParaSwap frequently returned off-chain RFQ market makers (`elfomo`, `lunarbase`, `AugustusRFQ`) that enforce `msg.sender == tx.origin` or require EOA-bound signatures, causing `executeOrderNativeCallback` simulations to revert.
    2. It only returned a **single** aggregator candidate instead of racing multiple contract-compatible Uniswap v4 + CL split aggregators concurrently.

---

## 2. Lane A & Lane B Upgrades Applied

### 2.1 Lane A Upgrades in [dex-arbitrage-scanner.ts](file:///Users/phamdat/biz-team/bd-team/scripts/lib/dex-arbitrage-scanner.ts)
1. **Arbitrary N-Hop Triangular Support (`DexArbHop[]`):**
   - Added `hops?: DexArbHop[]` to `DexArbOpportunity` and updated both `executeBaseOpportunity` and `executeArbOpportunity` so 3-hop triangular cycles scale `hops[0].amountIn = flashAmount` (with `amountIn: 0n` on subsequent hops so the contract consumes 100% of the intermediate output balance) while enforcing `minProfit: minProfitRaw` (`$0.05 USD` floor) inside Stage 4 EVM simulation.
2. **Five New Live Base Wrapper / LST / FX / Pod Pools Wired into `scanBase`:**
   - **`cbETH/WETH` (`100` vs `500` fee tiers):** `0xa9dafa443a02fbc907cb0093276b3e6f4ef02a46` (`liq = 3.63e22`) vs `0x10648ba41b8565907cfa1496765fa4d95390aa0d` (`liq = 2.78e20`), `6.0 bps` fee friction.
   - **`wstETH/WETH` (`100` vs `500` fee tiers):** `0x20e068d76f9e90b90604500b84c7e19dcb923e7e` (`liq = 8.92e20`) vs `0x6f4482cbf7b43599078fcb012732e20480015644` (`liq = 1.12e19`), `6.0 bps` fee friction.
   - **`EURC/USDC` (`100` vs `500` fee tiers) + 3-Hop `USDC -> WETH -> EURC -> USDC` Triangular Cycle:** `0x6a1c74e023fe2619516f89408e9d8c541e4e3eef` vs `0x7279c08a36333e12c3fc81747963264c100d66fb` + `0x260441e9574c0633c70c5cff3a47d75dc9bc3e22`.
   - **`VIRTUAL/WETH` (`500` vs `3000` fee tiers & Aerodrome Volatile):** `0x9c087eb773291e50cf6c6a90ef0f4500e349b903` vs `0x1d4dab3f27c7f656b6323c1d6ef713b48a8f72f1` vs `0x21594b992f68495dd28d605834b58889d0a727c7`.
   - **Peapods `PEAS/WETH` (`10000` vs Aerodrome Volatile):** `0x2d7e531e6daa3c5eca8f95faad81e0b69e55db1b` vs `0x3117409cdf836ea057ca5356369ce36fcef67950`.
3. **Granular Lower Tiers on Flashloan Size Ladder:**
   - Expanded `getFlashSizeLadder` to `[100000, 25000, 5000, 1500, 500, 150, 50]` USDC/USDT and `[50, 15, 5, 1.5, 0.5, 0.15, 0.05]` WETH so shallow-liquidity wrapper/LST/Pod pools can pass Stage 4 EVM simulation without excessive price impact.

### 2.2 Lane B Upgrades in [uniswapx-filler-service.ts](file:///Users/phamdat/biz-team/bd-team/scripts/lib/uniswapx-filler-service.ts) & [evm_canonical_tokens.json](file:///Users/phamdat/biz-team/bd-team/defi-workspace/config/registries/evm_canonical_tokens.json)
1. **Concurrent Multi-Aggregator Uniswap v4 + CL Split Routing (`fetchAggregatorSwapCandidates`):**
   - **`aggregator-openocean-v4-univ4-split` (`0x6352a56caadC4F1E25CD6c75970Fa768A3304e64`):** Single-step HTTP 200 quote+calldata endpoint on Base (`8453`) and Arbitrum (`42161`) routing across Uniswap v4 `PoolManager` (`0x498581ff...` / `0x360e68fa...`), Aerodrome Slipstream CL, Uniswap v3, Camelot v3, and PancakeSwap v3.
   - **`aggregator-paraswap-v6.2-onchain-univ4` (`0x6a000f20005980200259b80c5102003040001068`):** Explicitly excludes off-chain PMM/RFQ market makers (`excludeDEXS=elfomo,lunarbase,AugustusRFQ,ParaSwapPool,ParaSwapLimitOrders,Hashflow,Bebop,SwaapV2,Native,Dexalot`) so ParaSwap builds 100% contract-compatible on-chain Uniswap v4 + Slipstream + UniV3 split routes.
   - **`aggregator-odos-v2`:** Retained as third concurrent aggregator candidate.
2. **Base Wrapper / FX 2-Hop Hub Expansion (`cbETH` & `EURC`):**
   - Added `uni-v3-2hop-cbETH-{100-500,500-100,500-500}` and `uni-v3-2hop-EURC-{100-500,500-100,500-3000}` into `buildSwapCandidates` (replicating the exact 2-hop wrapper routing used by non-quoter `0x832fe8ac...` in tx `0xa1da7fbd...`).
3. **Canonical Token Registry Expansion ([evm_canonical_tokens.json](file:///Users/phamdat/biz-team/bd-team/defi-workspace/config/registries/evm_canonical_tokens.json)):**
   - Added verified on-chain entries for Base `USDT`, `DAI`, `EURC`, `VVV`, `VIRTUAL`, `GIZA`, `BRETT`, `PEAS`, and Arbitrum `DAI`, `USDC.e`, `wstETH` so Stage 1 (`decode.ts`) admits these active order pairs into Stage 2–5 evaluation instead of dropping them with `S1:REGISTRY_UNKNOWN_TOKEN`.
