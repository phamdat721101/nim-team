---
source: https://www.minebean.com/skill.md
type: url
chunk: 27
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Strategy","Bet Sizing"]
content_hash: 311942fe696ff29fb777584059f1d12059a08a742ac29fe0f28c299729148a42
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Strategy › Bet Sizing

- **Minimum**: `0.0000025 ETH × numBlocks`
- **Bankroll**: Don't risk more than a small percentage per round. BEAN's variance is high (1/25 win probability per block).
- **Pool context**: Check `totalDeployed` on `/api/round/current`. Your share of the winning block determines reward size.
