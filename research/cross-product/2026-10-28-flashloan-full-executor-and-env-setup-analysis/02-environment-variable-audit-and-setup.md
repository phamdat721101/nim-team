# 02 — Environment Variable Audit, Configuration & Validation

## 1. Environment Configuration Audit

The `flashloan-skill` configuration file is located at `~/.flashloan-agent/flashloan-skill/.env`. This file is the authoritative single source of truth for all 58 agent installations on the device.

### Variable Classification & Settings

#### A. Arbitrum Execution & Gas Feeds
- `ARBITRUM_RPC_URL=https://arb1.arbitrum.io/rpc`: Canonical RPC endpoint.
- `FLASH_EXECUTOR_ADDRESS=0x093e98a6e2e278426adc7161b61bb2132e0ad192`: DexPair executor binding.
- `MULTI_VENUE_EXECUTOR_ADDRESS=0x1df55df59413e823d2bbd926ee76c9a3fd63c478`: Upgraded from rollback address to latest `PortableMultiSplitFlashExecutor`.
- `NATIVE_USD_FEED=0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612`: Chainlink ETH/USD aggregator on Arbitrum.
- `SEQUENCER_UPTIME_FEED=0xFdB631F5EE196F0ed6FAa767959853A9F217697D`: Arbitrum L2 sequencer uptime feed (ensures zero execution during sequencer outages).
- `SEQUENCER_GRACE_SECONDS=3600`: 1-hour grace window following sequencer recovery.
- `NATIVE_USD_MAX_AGE_SECONDS=90000`: Maximum permitted staleness for ETH/USD oracle responses.

#### B. Risk Limits & Sizing Policy
- `BORROW_TIERS_USD=100000,200000,500000`: Configured 3-tier borrow spectrum ($100k, $200k, $500k).
- `MAX_GAS_USD=2000`: Maximum acceptable gas cost per transaction.
- `MAX_DAILY_LOSS_USD=10000`: Maximum daily loss circuit breaker.
- `MAX_PRICE_IMPACT_BPS=200`: Maximum allowable price impact (2.00%).
- `MIN_NET_PROFIT_USD=10`: Minimum net profit floor ($10.00).

#### C. Price-Gap Engine v5.2 & Dynamic Universe
- `UNIVERSE_PATH=.nim/universe/arbitrum.json`: Opt-in dynamic pool universe cache.
- `ASSET_POLICY_PATH=config/arbitrum-asset-policy.json`: Asset allowlist and price feed mappings.
- `MAX_PAIRS=16`: Maximum concurrent pairs scanned in universe ranking.
- `FLASHLOAN_EVIDENCE_HOST_FILE=config/arbitrum-price-gap.json`: Host manifest for price-gap evidence runs.
- `L2_HYPERLIQUID_URL=wss://api.hyperliquid.xyz/ws`: Real-time WebSocket market stream.

#### D. Multi-Chain RPCs
- `BASE_RPC_URL=https://mainnet.base.org`: Base mainnet RPC.
- `ROBINHOOD_RPC_URL=https://rpc.mainnet.chain.robinhood.com`: Robinhood Chain RPC.

#### E. Sui Network Parameters
- `SUI_NETWORK=mainnet`: Target network.
- `SUI_RPC_URL=https://fullnode.mainnet.sui.io/`: Fullnode gRPC endpoint.
- `SUI_EXECUTION_MODE=mainnet-canary`: Canary execution mode.
- `SUI_GUARD_PACKAGE_ID=0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81`: Active package.
- `SUI_GUARD_UPGRADE_CAP_ID=0x955767b0cdec5fcd5677616cbb375a77ac17e221d44cc879087a952e502d9950`: Package upgrade capability.
- `SUI_DEPLOYER_ADDRESS=0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`: Deployer account.

---

## 2. Verification Receipts

### Arbitrum / EVM Config Validation
```json
{
  "chainId": 42161,
  "executorConfigured": true,
  "walletConfigured": true,
  "risk": {
    "borrowTiersUsd": [
      100000,
      200000,
      500000
    ],
    "maxGasUsd": 2000,
    "maxDailyLossUsd": 10000,
    "maxPriceImpactBps": 200,
    "minNetProfitUsd": 10,
    "maxProposalBlockAge": 1,
    "rpcConcurrency": 4
  },
  "nativePrice": {
    "feed": "0x639fe6ab55c921f74e7fac1ee960c0b6293ba612",
    "maxAgeSeconds": 90000,
    "sequencerUptimeFeed": "0xfdb631f5ee196f0ed6faa767959853a9f217697d",
    "sequencerGraceSeconds": 3600
  },
  "warnings": []
}
```
*Result: 0 warnings, valid chainId 42161, executor configured, wallet configured, risk parameters and Chainlink feeds bound.*

### Sui Deployment Config Validation
```json
{
  "network": "mainnet",
  "rpcUrl": "https://fullnode.mainnet.sui.io/",
  "executionMode": "mainnet-canary",
  "guardPackageDir": "move/terminal-profit-guard",
  "gasBudgetMist": "100000000",
  "deployerAddress": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a",
  "expectedChainIdentifier": "4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S",
  "guardPackageId": "0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81",
  "guardUpgradeCapId": "0x955767b0cdec5fcd5677616cbb375a77ac17e221d44cc879087a952e502d9950"
}
```
*Result: 0 errors, active mainnet package bound, gas budget 100,000,000 MIST.*

### EVM Multi-Chain Profiles
```json
[
  {
    "chainId": 42161,
    "key": "arbitrum",
    "rpcEnv": "ARBITRUM_RPC_URL",
    "feeModel": "bundled",
    "wrappedNative": "0x82af49447d8a07e3bd95bd0d56f35241523fbab1"
  },
  {
    "chainId": 8453,
    "key": "base",
    "rpcEnv": "BASE_RPC_URL",
    "feeModel": "op-stack",
    "wrappedNative": "0x4200000000000000000000000000000000000006"
  },
  {
    "chainId": 4663,
    "key": "robinhood",
    "rpcEnv": "ROBINHOOD_RPC_URL",
    "feeModel": "bundled",
    "wrappedNative": "0x0bd7d308f8e1639fab988df18a8011f41eacad73"
  }
]
```
*Result: Arbitrum (42161), Base (8453), and Robinhood (4663) profiles registered.*
