# 01 — Deployed Executor Smart Contract Matrix & Architecture

## 1. Multi-Chain Executor Deployment Overview

The `flashloan-skill` operates a multi-tier executor smart contract architecture across 4 distinct blockchain ecosystems:
- **Arbitrum One (42161)**: Production L2 execution substrate with WASM performance, PGA gas bidding, and deep liquidity across Uniswap v3, Camelot, and PancakeSwap.
- **Base (8453)**: OP Stack rollup hosting Aerodrome Finance and Uniswap v3.
- **Robinhood Chain (4663)**: Arbitrum Orbit rollup hosting tokenized real-world assets (RWAs), equity dividend tokens, and permissioned settlement.
- **Sui Network (Mainnet)**: Move-based PTB (Programmable Transaction Block) execution using hot-potato flash loan primitives (Cetus, DeepBook, Turbos).

---

## 2. Detailed Contract Matrix

### A. Arbitrum One (Chain ID 42161)
1. **PortableMultiSplitFlashExecutor (Latest v5.2)**:
   - **Contract Address**: `0x1df55df59413e823d2bbd926ee76c9a3fd63c478`
   - **Runtime Code Hash**: `0xa86825585912690c2d008410bf9315f8691ee0ffcad92f6e390b774ab05d89bb`
   - **Deployment Tx**: `0xc6fcfadd9f7ec0b1ba86e7f40b22de539a66b5b7459d4782a549d17ce79865a7` (Block `519058877`)
   - **Owner**: `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`
   - **Split Function Selector**: `executeSplitArbitrage` (`0xec01ba1f`)
   - **Linear Function Selectors**: `executeArbitrage` (`0x3c29e3c6`), `executeLenderArbitrage` (`0xd88c7a76`)
   - **Capabilities**: Up to 8 concurrent branches; up to 6 hops per branch; Morpho Blue and Balancer v2 split flash loans; Aave v3 linear loans.
   - **Trust Roots**: 10 pinned code-hash roots (Aave v3 Provider, Morpho Blue, Balancer v2 Vault, Uniswap v2/v3/v4 factories, Algebra factory, Camelot router).
   - **Status**: `L1-finalized`; configured as `MULTI_VENUE_EXECUTOR_ADDRESS`.
2. **FlashExecutor (Legacy DexPair)**:
   - **Contract Address**: `0x093e98a6e2e278426adc7161b61bb2132e0ad192`
   - **ABI**: Distinct DexPair ABI (`executeDexPairArbitrage`).
   - **Status**: Active for legacy pair scans; configured as `FLASH_EXECUTOR_ADDRESS`.
3. **MultiVenueArbitrageExecutor v2 (Rollback Target)**:
   - **Contract Address**: `0x2502539753df1182f015378f32fbdef0ec9c9de2`
   - **Status**: Rollback address; superseded by `0x1df55df59413e823d2bbd926ee76c9a3fd63c478`.

### B. Base Mainnet (Chain ID 8453)
1. **BaseAeroArbitrageExecutor (Aero v2)**:
   - **Contract Address**: `0x63bdcea3ce513317b5b8694978908a1e3d3a4e87`
   - **Runtime Code Hash**: `0x35c84dac168a1fa190940fac287d2d544bda45afdc3132d8daad2ce0eff721d1`
   - **Status**: Fully verified; routes across Aerodrome Slipstream CLMM and Uniswap v3.
2. **PortableMultiSplitFlashExecutor**:
   - **Contract Address**: `0x0cd3a077aec94f51d32e8d55120cf90d5db7841c`
   - **Status**: Deployed and configured with Morpho Blue, Uniswap v4 PoolManager, and Aave v3.
3. **MultiVenueArbitrageExecutor**:
   - **Contract Address**: `0xa27873424e74037d93dcf05d3a40556d07c2cfa8`
4. **V4StateQuoter**:
   - **Contract Address**: `0x84f9615db5a1c6ac87acb686a3cb3fcb44ec1825`
5. **ImmutableArbitrageExecutor**:
   - **Contract Address**: `0x00cba652a1b4cf21063d443c5c1b0d495f477999`

### C. Robinhood Chain (Chain ID 4663)
1. **PortableMultiSplitFlashExecutor**:
   - **Contract Address**: `0xba1bb00447cd75b941b14aecd09e37f9ab461e38`
   - **Status**: Deployed and configured with Morpho Blue and Uniswap v4.
2. **MultiVenueArbitrageExecutor**:
   - **Contract Address**: `0xa27873424e74037d93dcf05d3a40556d07c2cfa8`
3. **V4StateQuoter**:
   - **Contract Address**: `0x0caefeaa418d65ef03a19646d128ced8f3e4977f`

### D. Sui Network (Mainnet)
1. **Terminal Profit Guard Package**:
   - **Package ID**: `0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81`
   - **UpgradeCap ID**: `0x955767b0cdec5fcd5677616cbb375a77ac17e221d44cc879087a952e502d9950`
   - **Deployer / Operator Address**: `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`
   - **Expected Chain Identifier**: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`
   - **Execution Mode**: `mainnet-canary` (hot-potato settlement via DeepBook V3 & Cetus).
