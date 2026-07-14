---
source: https://www.minebean.com/skill.md
type: url
chunk: 3
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Data Model"]
content_hash: 1d9654510bae46d8163c8ce5a01bef6c7affa4f3e7b8bfc55762d6a7aaaa731b
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Data Model

| Constant             | Value                     | Note                                                    |
|----------------------|---------------------------|---------------------------------------------------------|
| ROUND_DURATION       | 60 seconds                | Based on `block.timestamp` (~2s blocks on Base)         |
| GRID_SIZE            | 25 (5×5)                  | Block IDs 0–24                                          |
| MIN_DEPLOY           | 0.0000025 ETH per block   | Minimum ETH per block in a deploy                       |
| MAX_SUPPLY           | 3,000,000 BEAN            | Hard cap - minting stops when exhausted                 |
| BEAN per round       | 1.1 BEAN                  | 1.0 miner reward + 0.1 beanpot accumulation             |
| BEANPOT_CHANCE       | 777                       | ~0.13% jackpot probability per eligible round           |
| ADMIN_FEE_BPS        | 100 (1%)                  | Deducted from total pool                                |
| VAULT_FEE_BPS        | 1000 (10%)                | Deducted from losers' pool only                         |
| ROASTING_FEE_BPS     | 1000 (10%)                | On mined BEAN claims only - roasted bonus is untaxed    |
| Deploys per round    | 1 per user                | Second deploy reverts `AlreadyDeployedThisRound`        |

---
