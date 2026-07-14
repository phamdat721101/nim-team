---
source: https://www.minebean.com/skill.md
type: url
chunk: 18
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","SSE Streams (Real-Time)","Global Events"]
content_hash: 5a6df32a4b4353e8e46c74e1be65555911b187c5324013cf3113f4f7645b652c
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › SSE Streams (Real-Time) › Global Events

**`deployed`** - Someone deployed. Full grid snapshot (no client-side decoding needed):
```json
{
  "type": "deployed",
  "data": {
    "roundId": "150", "user": "0x...", "totalAmount": "50000000000000000",
    "isAutoMine": false,
    "totalDeployed": "500000000000000000", "totalDeployedFormatted": "0.5",
    "userDeployed": "100000000000000000", "userDeployedFormatted": "0.1",
    "blocks": [
      { "id": 0, "deployed": "...", "deployedFormatted": "...", "minerCount": 2 }
    ]
  }
}
```

**`roundTransition`** - Round ended and new round begins:
```json
{
  "type": "roundTransition",
  "data": {
    "settled": {
      "roundId": "149", "winningBlock": 14, "topMiner": "0x...",
      "totalWinnings": "...", "topMinerReward": "...", "beanpotAmount": "0", "isSplit": false
    },
    "newRound": {
      "roundId": "150", "startTime": 1709300000, "endTime": 1709300060,
      "beanpotPool": "45000000000000000000", "beanpotPoolFormatted": "45.0"
    }
  }
}
```
`settled` is `null` for empty rounds (no deployments). `beanpotAmount` is `"0"` when the jackpot didn't trigger.

**`heartbeat`** - Every 30 seconds: `{ "timestamp": "..." }`
