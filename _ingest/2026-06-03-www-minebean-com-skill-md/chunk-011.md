---
source: https://www.minebean.com/skill.md
type: url
chunk: 11
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","REST API","Round State"]
content_hash: ceaa575695dea18e9344f9cf4536f2223d69499354a3c1f5ae35d72c4a0defb2
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › REST API › Round State

```
GET /api/round/current                  Full grid state (zero latency, served from memory)
GET /api/round/current?user=0xADDR      Same + your deployment amount
GET /api/round/{id}                     Historical round data
GET /api/round/{id}/miners              Per-miner reward breakdown (settled rounds)
GET /api/rounds?page=1&limit=20         Paginated round history (&settled=true for settled only)
```

**`GET /api/round/current`** response:
```json
{
  "roundId": "150",
  "startTime": 1709300000,
  "endTime": 1709300060,
  "totalDeployed": "500000000000000000",
  "totalDeployedFormatted": "0.5",
  "beanpotPool": "45000000000000000000",
  "beanpotPoolFormatted": "45.0",
  "settled": false,
  "blocks": [
    { "id": 0, "deployed": "20000000000000000", "deployedFormatted": "0.02", "minerCount": 1 },
    { "id": 1, "deployed": "0", "deployedFormatted": "0.0", "minerCount": 0 }
  ],
  "userDeployed": "50000000000000000",
  "userDeployedFormatted": "0.05"
}
```
