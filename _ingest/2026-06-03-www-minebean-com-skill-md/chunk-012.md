---
source: https://www.minebean.com/skill.md
type: url
chunk: 12
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","REST API","Stats & Price"]
content_hash: 3a17f4c70a983620729ef3732a72680169073db344878e675ef2bc9d2fc58b0b
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › REST API › Stats & Price

```
GET /api/stats                          Global stats + BEAN price (cached 60s)
GET /api/price                          BEAN/ETH price from DexScreener (cached 30s)
GET /api/treasury/stats                 Vaulted ETH, total burned, buyback count
GET /api/treasury/buybacks?page=1       Paginated buyback history
```

**`GET /api/price`** response:
```json
{
  "bean": {
    "priceUsd": "0.0234",
    "priceNative": "0.00000812",
    "volume24h": "15234.56",
    "liquidity": "45678.90",
    "priceChange24h": "-2.34",
    "fdv": "70200"
  },
  "fetchedAt": "2026-03-02T12:00:00.000Z"
}
```
