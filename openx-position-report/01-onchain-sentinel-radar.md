---
schema_version: "2.1.0"
document_type: "onchain_sentinel_radar"
network: "arbitrum_one"
chain_id: 42161
pinned_block: 509254682
scan_range:
  from_block: 509154682
  to_block: 509254682
  depth_blocks: 100000
monitored_pools:
  aave_v3_pool: "0x794a61358D6845594F94dc1DB02A252b5b4814aD"
  aave_v3_data_provider: "0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654"
  dolomite_margin: "0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072"
candidate_count_hf_under_1_15: 4
target_account: "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d"
---

# 01 — On-Chain Sentinel Radar & Position Vulnerability Breakdown

This document details the real-time scanning methodology, the candidate account registry discovered across the last 100,000 blocks, and the mathematical mechanics of the debt fragmentation trap affecting target account [`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d).

---

## 1. Real-Time On-Chain Scanning Architecture

The Sentinel continuously ingests events (`Borrow`, `Repay`, `Supply`, `Withdraw`, `LiquidationCall`) via Multicall3 on Arbitrum One:

```
┌───────────────────────────────────────┐
│     Arbitrum Nitro Sequencer RPC      │
│          Block #509,254,682           │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│ Multicall3 Batch Ingestion (100k Blk) │
│ - Aave v3 getUserAccountData()        │
│ - Dolomite Margin getAccountWei()     │
└──────────────────┬────────────────────┘
                   │
                   ▼
┌───────────────────────────────────────┐
│ Sentinel Mathematical Risk Evaluator  │
│ - Composite Health Factor (HF)        │
│ - Liquidation Buffer (Delta P_liq)    │
│ - Time-to-Drift (TTL_drift)           │
└──────────────────┬────────────────────┘
                   │
          ┌────────┴────────┐
          ▼                 ▼
   ┌─────────────┐   ┌─────────────┐
   │ HF > 1.15   │   │ HF <= 1.15  │
   │ Safe Pool   │   │ High Risk   │
   └─────────────┘   └──────┬──────┘
                            │
                            ▼
                     Rank & Dispatch
```

### Risk Formulas

1. **Composite Health Factor ($HF$):**
   $$HF = \frac{\sum_{i} (\text{Collateral}_i \times P_i \times LT_i)}{\sum_{j} (\text{Debt}_j \times P_j)}$$

2. **Distance to Liquidation ($\Delta P_{\text{liq}}$):**
   $$\Delta P_{\text{liq}} = 1 - \frac{1}{HF}$$

3. **Time-to-Drift ($TTL_{\text{drift}}$):**
   $$TTL_{\text{drift}} = \frac{HF - 1.00}{\text{Borrow APY}_{\text{weighted}} + \sigma_{\text{asset}} \sqrt{\Delta t}}$$

---

## 2. High-Risk Candidate Registry ($HF \le 1.15$)

| Rank | Account Address | Protocol | Collateral (USD) | Debt (USD) | Live HF | Buffer ($\Delta P_{\text{liq}}$) | Risk Classification | Action Required |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **#1** | [`0x9f25248e8465...1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052) | Aave v3 | $46,601.12 | $37,060.29 | **`1.0227`** | **`2.22%`** | `IMMINENT_LIQUIDATION` | Emergency Flash Rollover |
| **#2** | [`0xC358F7803a0a...Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d) | Aave v3 | $99,872.79 | $79,303.48 | **`1.0566`** | **`5.36%`** | `CRITICAL_RISK` | Flash Unwind & Dolomite Carry |
| **#3** | [`0x76E4772d1743...44C2576aA`](https://arbiscan.io/address/0x76E4772d17437b3fFA7B241eD56644844C2576aA) | Dolomite | $99,330.70 | $75,000.00 | **`1.1257`** | **`11.17%`** | `MATURITY_DRIFT` | Epoch Extension Rollover |
| **#4** | [`0x2E4634304d58...1A442c1D`](https://arbiscan.io/address/0x2E4634304d58856D003545BADbfef5ec1A442c1D) | Aave v3 | $814,043.08 | $592,239.82 | **`1.1338`** | **`11.80%`** | `CRITICAL_RISK` | Whale Batch Refinancing |

---

## 3. Deep-Dive: Target Account Address 2 (`0xC358F780...`)

### Balance Sheet Snapshot

```json
{
  "target_address": "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d",
  "protocol": "aave_v3_arbitrum",
  "block_number": 509254682,
  "collateral": {
    "total_usd": 99872.79,
    "weighted_liquidation_threshold": 0.8378,
    "breakdown": [
      { "asset": "WETH", "amount": 35.5461, "oracle_price_usd": 2638.67, "value_usd": 93794.20 },
      { "asset": "USDC", "amount": 6078.59, "oracle_price_usd": 1.00, "value_usd": 6078.59 }
    ]
  },
  "debt": {
    "total_usd": 79303.48,
    "breakdown": [
      { "asset": "USDC", "amount": 63900.38, "value_usd": 63900.38, "share_pct": 80.58 },
      { "asset": "WETH", "amount": 4.3810, "value_usd": 11559.87, "share_pct": 14.58 },
      { "asset": "USDT", "amount": 3840.09, "value_usd": 3840.09, "share_pct": 4.84 }
    ]
  },
  "risk_metrics": {
    "initial_equity_usd": 20569.31,
    "health_factor": 1.0566,
    "distance_to_liquidation_pct": 5.36,
    "liquidation_penalty_lost_usd": 1982.59,
    "auction_slippage_lost_usd": 1586.07
  }
}
```

### The Debt Fragmentation Trap

Manual debt refinancing is structurally impossible for this borrower without external liquid capital:
1. **Multi-Asset Requirement:** The borrower owes three distinct tokens simultaneously. Repaying only one (e.g. USDC) leaves the position under-collateralized if ETH price drops.
2. **Reversion on Withdrawal:** Attempting to withdraw any collateral to sell for debt repayment immediately triggers:
   $$\text{revert } \text{HEALTH\_FACTOR\_LOWER\_THAN\_LIQUIDATION\_THRESHOLD}$$
3. **Imminent Harvest:** At only a `5.36%` price buffer, standard MEV searcher bots running liquidation daemons will seize 50% of the account upon the slightest volatility spike.
4. **The Solution:** An atomic Balancer V2 flash loan pays 100% of the debt permissionlessly, unlocks the collateral, and migrates the loan into a fixed-income carry structure in a single block.
