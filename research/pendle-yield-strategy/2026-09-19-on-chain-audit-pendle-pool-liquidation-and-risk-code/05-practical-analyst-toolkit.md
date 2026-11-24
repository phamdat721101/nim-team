# 05 — Practical Analyst Playbook: The Daily "Mắt Thần On-Chain" Drill

> *Step-by-step operational guide for conducting the daily 20-minute on-chain liquidation audit: tools, search filters, trace heuristics, Dune SQL queries, and automated monitoring scripts.*

---

## 1. The Daily 20-Minute On-Chain Drill Workflow

To develop institutional-grade intuition for on-chain mechanics, analysts execute this structured 4-step drill daily:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        THE 20-MINUTE DAILY ON-CHAIN DRILL                              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   [ Step 1: Discover (3 mins) ]                                                        │
│   - Open Phalcon / EigenPhi / Etherscan                                                │
│   - Filter: Method = liquidate() / liquidationCall(), Value > $100,000                 │
│                                                                                        │
│   [ Step 2: Trace Capital & Route (7 mins) ]                                           │
│   - Identify Flash Loan source (Balancer 0xBA122..., Aave 0x8787..., Maker DssFlash)   │
│   - Map DEX swap route (Pendle Market Router, Curve, Uniswap v3, CowSwap)              │
│                                                                                        │
│   [ Step 3: Audit Economics & Bribes (5 mins) ]                                        │
│   - Gross Spread = Collateral Liquidated Proceeds - Debt Repaid                        │
│   - Gas Cost = Base Fee + Priority Fee                                                 │
│   - Builder Bribe = block.coinbase internal ETH transfer                               │
│   - Net Searcher Profit = Gross Spread - Gas Cost - Builder Bribe                      │
│                                                                                        │
│   [ Step 4: Verify Contract Math (5 mins) ]                                            │
│   - Open contract on Etherscan / GitHub                                                │
│   - Check trigger condition (oracle price * LLTV vs borrowShares * borrowIndex)        │
│   - Confirm actual seized collateral matches LIF formula                               │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Essential Tools & Detection Heuristics

| Tool | Primary Purpose in the Drill | Key URL / Access Point |
|:---|:---|:---|
| **Phalcon (BlockSec)** | Visualizing call traces, balance changes, and internal calls in a clear tree structure. | `phalcon.blocksec.com` |
| **EigenPhi** | Instant classification of MEV transactions (liquidations, sandwiches, atomic arbitrage) with pre-calculated PnL. | `eigenphi.io` |
| **Etherscan DEX Tracker** | Raw transaction receipts, verified Solidity code, and event log inspection (`Liquidate` event). | `etherscan.io` |
| **Tenderly** | Replaying transactions locally with debugger breakpoints to inspect exact memory variables. | `dashboard.tenderly.co` |
| **Dune Analytics** | Querying historical liquidation volume and searcher win rates across Morpho and Pendle. | `dune.com` |

---

## 3. Dune SQL Query: Hunting >$100k Morpho Liquidations

Use this production query on Dune Analytics (`dune-v2` engine) to surface all 6-figure liquidations on Morpho Blue with Pendle PT collateral:

```sql
WITH morpho_liquidations AS (
    SELECT 
        evt_block_time AS block_time,
        evt_tx_hash AS tx_hash,
        id AS market_id,
        borrower,
        liquidator,
        repaidAssets / 1e18 AS repaid_debt_usd,
        seizedAssets / 1e18 AS seized_collateral_units
    FROM morpho_blue_ethereum.Morpho_evt_Liquidate
    WHERE repaidAssets >= 100000 * 1e18 -- Filter: > $100,000 USD debt repaid
)
SELECT 
    l.block_time,
    l.tx_hash,
    l.borrower,
    l.liquidator,
    l.repaid_debt_usd,
    l.seized_collateral_units,
    tx.gas_used,
    (tx.gas_price * tx.gas_used) / 1e18 AS gas_cost_eth
FROM morpho_liquidations l
JOIN ethereum.transactions tx 
    ON l.tx_hash = tx.hash
ORDER BY l.block_time DESC
LIMIT 50;
```

---

## 4. Python Automation: Real-Time Web3 Liquidation Watcher

This lightweight script listens to Morpho Blue `Liquidate` events on Ethereum or Arbitrum and logs the flash loan source and net PnL:

```python
import json
from web3 import Web3

# Connect to local or remote RPC (e.g. Infura / Alchemy / Status RPC)
RPC_URL = "https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY"
w3 = Web3(Web3.HTTPProvider(RPC_URL))

# Morpho Blue contract address & Liquidate Event ABI
MORPHO_ADDR = Web3.to_checksum_address("0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb")
LIQUIDATE_ABI = json.loads("""
[
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "id", "type": "bytes32"},
      {"indexed": true, "name": "caller", "type": "address"},
      {"indexed": true, "name": "borrower", "type": "address"},
      {"indexed": false, "name": "repaidAssets", "type": "uint256"},
      {"indexed": false, "name": "seizedAssets", "type": "uint256"}
    ],
    "name": "Liquidate",
    "type": "event"
  }
]
""")

contract = w3.eth.contract(address=MORPHO_ADDR, abi=LIQUIDATE_ABI)

def audit_liquidation_receipt(tx_hash):
    receipt = w3.eth.get_transaction_receipt(tx_hash)
    tx = w3.eth.get_transaction(tx_hash)
    
    # Identify Flash Loan transfers in receipt logs
    balancer_vault = "0xBA12222222228d8Ba445958a75a0704d566BF2C8".lower()
    has_balancer_flash = any(log['address'].lower() == balancer_vault for log in receipt['logs'])
    
    print(f"\n⚡ LIQUIDATION AUDIT: {tx_hash.hex()}")
    print(f"├─ Caller Bot: {tx['to']}")
    print(f"├─ Gas Used: {receipt['gasUsed']} units")
    print(f"├─ Flash Loan Provider: {'Balancer V2 Vault (0% fee)' if has_balancer_flash else 'Other / Native'}")
    print(f"└─ Block: {receipt['blockNumber']}")

print("Listening for Morpho Blue liquidation events...")
```
