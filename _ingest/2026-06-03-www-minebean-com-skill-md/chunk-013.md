---
source: https://www.minebean.com/skill.md
type: url
chunk: 13
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","REST API","User Data"]
content_hash: ffed81b94f368590562375b3b54ef7bf28ab5444faebb359f3d74a979e547b08
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › REST API › User Data

```
GET /api/user/{address}                 Balances + lifetime stats (roundsPlayed, wins, totalDeployed)
GET /api/user/{address}/rewards         Pending ETH + BEAN breakdown (unroasted/roasted/fee/net)
GET /api/user/{address}/history         Deploy/claim history (?type=deploy for PNL per round)
```

**`GET /api/user/{address}/rewards`** response:
```json
{
  "pendingETH": "50000000000000000",
  "pendingETHFormatted": "0.05",
  "pendingBEAN": {
    "unroasted": "1000000000000000000",
    "unroastedFormatted": "1.0",
    "roasted": "200000000000000000",
    "roastedFormatted": "0.2",
    "gross": "1200000000000000000",
    "grossFormatted": "1.2",
    "fee": "100000000000000000",
    "feeFormatted": "0.1",
    "net": "1100000000000000000",
    "netFormatted": "1.1"
  },
  "uncheckpointedRound": "0"
}
```
