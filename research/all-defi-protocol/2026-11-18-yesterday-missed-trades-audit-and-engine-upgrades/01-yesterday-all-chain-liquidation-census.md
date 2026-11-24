# 01 - Yesterday (2026-11-17) All-Chain Liquidation Census

## 1. Global On-Chain Liquidation Distribution
During the 24-hour UTC window of November 17, 2026 (`ts: 1794787200` to `ts: 1794873600`), exactly **68 liquidations** were executed on Morpho Blue across all supported chains:

```
[CHAIN DISTRIBUTION]
- Base Mainnet (Chain ID 8453):       21 liquidations (30.9%)
- Robinhood Chain (Chain ID 4663):    15 liquidations (22.1%)
- Hyperliquid EVM (Chain ID 999):     10 liquidations (14.7%)
- Ethereum Mainnet (Chain ID 1):       8 liquidations (11.8%)
- Monad Testnet (Chain ID 143):        8 liquidations (11.8%)
- World Chain (Chain ID 480):          5 liquidations (7.4%)
- Polygon PoS (Chain ID 137):          1 liquidation  (1.5%)
- Arbitrum One (Chain ID 42161):       0 liquidations (0.0%)
--------------------------------------------------------------
TOTAL ACROSS ALL CHAINS:              68 liquidations
```

---

## 2. Complete Base Mainnet (8453) Liquidation Ledger
All 21 transactions executed on Base Morpho Blue on November 17, 2026:

| Timestamp (UTC) | Collateral / Loan | Borrower | Repaid Debt (USD) | Liquidator | Transaction Hash | PnL Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **00:06:18** | `yoUSD/USDC` | `0xd7007Ce6...` | $9.88 | `0x715A3219...` | `0x637de9...` | Dust profit |
| **02:53:37** | `yoUSD/USDC` | `0x94E7CAB5...` | $6.33 | `0x5AC9bC14...` | `0x02f491...` | Dust profit |
| **05:24:10** | `yoUSD/USDC` | `0xC116728F...` | $0.07 | `0x84412469...` | `0x86d83e...` | Dust profit |
| **06:20:39** | `cbXRP/USDC` | `0xFA27c57D...` | $224.78 | `0xD4e96922...` | `0xf973bd...` | **-$12.10 LOSS (Gas: $34.58)** |
| **06:37:11** | `cbXRP/USDC` | `0x1c8D5Cf2...` | $250.00 | `0x0F458328...` | `0x8ac576...` | **-$15.53 LOSS (Gas: $40.53)** |
| **13:31:59** | `cbETH/USDC` | `0x0A48c245...` | $1.53 | `0x17ED5534...` | `0xbfae46...` | Micro-dust |
| **15:43:09** | `yoUSD/USDC` | `0x11dCA5C3...` | $0.00 | `0x84412469...` | `0x694c8a...` | Zero debt sweep |
| **16:18:10** | `yoUSD/USDC` | `0x1ccA4Bf6...` | $0.23 | `0x84412469...` | `0x9962af...` | Micro-dust |
| **16:45:03** | `yoUSD/USDC` | `0x5ce668b6...` | $10.31 | `0x5AC9bC14...` | `0xe41d11...` | Dust profit (+$0.46) |
| **16:47:14** | `yoUSD/USDC` | `0x725ab99A...` | $30.36 | `0x17ED5534...` | `0xf15385...` | +$1.36 profit |
| **17:08:39** | `yoUSD/USDC` | `0x108550d5...` | $0.02 | `0x84412469...` | `0xf3974f...` | Zero debt sweep |
| **17:27:17** | `WETH/USDC` | `0x1c8D5Cf2...` | $150.00 | `0xC3cb8636...` | `0xf02538...` | **+$2.77 net profit** |
| **17:37:40** | `yoUSD/USDC` | `0xB5BbbD06...` | **$841.63** | `0x5AC9bC14...` | `0x0c149e...` | **+$13.72 NET PROFIT** |
| **18:43:16** | `yoUSD/USDC` | `0x99917bCf...` | **$562.11** | `0x715A3219...` | `0xdabff5...` | **+$12.42 NET PROFIT** |
| **18:57:29** | `yoUSD/USDC` | `0x16909eca...` | $1.84 | `0x5AC9bC14...` | `0xa8a396...` | Micro-dust |
| **20:31:29** | `yoUSD/USDC` | `0x6580652c...` | $9.47 | `0x5AC9bC14...` | `0x671c01...` | Dust profit |
| **20:37:57** | `yoUSD/USDC` | `0x21ff50F3...` | $0.00 | `0x84412469...` | `0xbb20b4...` | Zero debt sweep |
| **20:40:13** | `yoUSD/USDC` | `0xd4F1D945...` | $0.00 | `0x84412469...` | `0x74cda0...` | Zero debt sweep |
| **20:51:15** | `yoUSD/USDC` | `0x719777cE...` | $10.31 | `0x5AC9bC14...` | `0xb292eb...` | Dust profit |
| **21:05:05** | `USR/USDC` | `0x2Ce60BD3...` | $0.00 | `0xD3461E7E...` | `0xdd239d...` | Zero debt sweep |
| **21:43:42** | `yoUSD/USDC` | `0x947F2cD2...` | $36.62 | `0x17ED5534...` | `0x121a0f...` | +$1.64 profit |

---

## 3. Complete Robinhood Chain (4663) Liquidation Ledger
All 15 transactions executed on Robinhood Morpho Blue on November 17, 2026:

| Timestamp (UTC) | Pair | Borrower | Repaid Debt (USD) | Liquidator | Tx Hash | Economics |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **06:48:40** | `wsNET/USDG` | `0x0EEf3dE9...` | $1.54 | `0x5AC9bC14...` | `0xa076df...` | +$0.19 gross / $0 gas |
| **06:54:39** | `wsNET/USDG` | `0x0EEf3dE9...` | $1.48 | `0x4C01960A...` | `0xdcc734...` | +$0.18 gross / $0 gas |
| **07:00:34** | `wsNET/USDG` | `0x0EEf3dE9...` | $1.41 | `0x4C01960A...` | `0x899102...` | +$0.18 gross / $0 gas |
| **07:08:12** | `wsNET/USDG` | `0x0EEf3dE9...` | $0.42 | `0x475b99d9...` | `0xc64dc0...` | +$0.05 gross / $0 gas |
| **08:49:04** | `wsNET/USDG` | `0x0EEf3dE9...` | $0.63 | `0x4C01960A...` | `0x1e47af...` | +$0.08 gross / $0 gas |
| **09:01:25** | `wsNET/USDG` | `0x0EEf3dE9...` | $0.63 | `0x4C01960A...` | `0x5565a0...` | +$0.08 gross / $0 gas |
| **09:04:54** | `wsNET/USDG` | `0x0EEf3dE9...` | $0.81 | `0x5AC9bC14...` | `0xa97ae5...` | +$0.10 gross / $0 gas |
| **09:19:18** | `wsNET/USDG` | `0x0EEf3dE9...` | $0.87 | `0x5AC9bC14...` | `0xe75589...` | +$0.11 gross / $0 gas |
| **12:09:25** | `sbUSDG/USDG` | `0x0EEf3dE9...` | $0.49 | `0x029B1d5c...` | `0x3732a4...` | +$0.02 gross / $0 gas |
| **12:25:18** | `sbUSDG/USDG` | `0x0EEf3dE9...` | $0.01 | `0x029B1d5c...` | `0xf7fb1e...` | +$0.00 gross / $0 gas |
| **12:27:57** | `sbUSDG/USDG` | `0x0EEf3dE9...` | $0.00 | `0x029B1d5c...` | `0x789fd8...` | Zero sweep |
| **12:32:41** | `sbUSDG/USDG` | `0x0EEf3dE9...` | $0.00 | `0x029B1d5c...` | `0xfe4efd...` | Zero sweep |
| **12:54:00** | `sbUSDG/USDG` | `0x0EEf3dE9...` | $0.12 | `0x029B1d5c...` | `0x70478d...` | +$0.01 gross / $0 gas |
| **15:33:39** | `SNDK/USDG` | `0x5E062432...` | $3.51 | `0xB95590B7...` | `0xf38abd...` | +$0.43 gross / $0 gas |
| **16:47:47** | `sbUSDG/USDG` | `0x0EEf3dE9...` | $0.03 | `0x029B1d5c...` | `0x6159ad...` | +$0.00 gross / $0 gas |

*Key Takeaway:* All Robinhood activity consisted of micro-dust repayments under $3.51. Our system correctly ignored these via the `$10.00` minimum debt threshold.
