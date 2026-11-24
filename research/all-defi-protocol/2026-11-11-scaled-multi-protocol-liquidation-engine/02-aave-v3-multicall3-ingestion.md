# 02 — Aave v3 Multicall3 Full-Book Ingestion (Dimension 2)

## 1. Multicall3 Optimization
Instead of sequential HTTP roundtrips that introduce 200–500 ms latency per target, the engine deploys `Multicall3.aggregate3` (`0xcA11bde05977b3631167028862bE2a173976CA11`) to batch `getUserAccountData` across all monitored whale borrowers in a single 40–80 ms call.

## 2. Ingested Aave v3 Targets
| Chain | Target Borrower | Collateral Asset | Debt Asset | Collat Value (USD) | Debt Value (USD) | HF | Distance to Trigger | Est. Net Bounty |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Arbitrum One** | `0x3Ee505bA316879d246a8fD2b3d7eE63b51B44FAB` | `weETH` ($18.25M) | `WETH` ($16.90M) | $18,254,998 USD | $16,913,849 USD | **`1.02533`** | ⚡ **2.5328%** | **+$380,242 USD** |
| **Arbitrum One** | `0x270d1C8C0f13fF925f710dFf38BF806BDbb4e6B2` | `USDC` ($76.8k) | `WETH` (21.3 WETH) | $76,842 USD | $58,393 USD | **`1.18447`** | ⚡ 18.4475% | **+$1,314 USD** |
| **Arbitrum One** | `0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d` | `WETH` ($36.9k) | `USDC` ($29.1k) | $36,915 USD | $29,093 USD | **`1.06497`** | ⚡ 6.4975% | **+$655 USD** |
| **Arbitrum One** | `0xD2a10433ace3BCE3C36921dE3caFf4e47A412762` | `USDC` ($6.2k) | `WETH` ($4.5k) | $6,206 USD | $4,485 USD | **`1.07951`** | ⚡ 7.9513% | **+$101 USD** |
| **Base Mainnet** | `0x10c53e75fE7A7E6bF58a9e68B6a30Fcc7D4e6e2c` | `wstETH` ($39.2k) | `WETH` ($37.9k) | $39,228 USD | $37,976 USD | **`1.00079`** | ⚡ **0.0794%** | **+$1,709 USD** |

**Combined Aave v3 Bounty Pool:** **`+$384,021.00 USD`** across monitored targets.

## 3. Flash Execution Flow
1. **Borrow:** Flash-borrow up to 50% of the debtor's variable debt (Close Factor = 50%) via Balancer v2 or Morpho Blue at 0% fee.
2. **Execute Liquidation:** Call `AavePool.liquidationCall(collateralAsset, debtAsset, user, debtToCover, receiveAToken=false)`.
3. **Collateral Bonus:** Receive seized collateral at a **5.00% liquidation bonus** (e.g. weETH or wstETH).
4. **Instant DEX Swap:** Route seized collateral to debt asset on Uniswap v3 / Camelot at 5 bps / 500 fee tier.
5. **Repay & Harvest:** Repay flashloan principal in full; sweep the remaining 4.5% net profit into Treasury.
