---
source: https://www.minebean.com/skill.md
type: url
chunk: 25
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Strategy","Block Selection"]
content_hash: 025ec2b6a4d56ad9c918fe159b43660966cf48f20140485421f13544dc89b692
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Strategy › Block Selection

All 25 blocks have **equal 1/25 win probability** (Chainlink VRF is uniform random). Strategy is about share, not odds:

- **Fewer blocks** (1–3): Higher risk, higher reward per block if you win. Best when pool is large relative to your bet.
- **More blocks** (10–25): Higher win rate, smaller reward per win. Consistent but lower upside.
- **Read the grid**: Watch SSE `deployed` events. Deploy to **less crowded blocks** for a bigger proportional share if the VRF picks your block.
- **Empty blocks**: If you're the only miner on a block and it wins, you get the entire claimablePool share for that block.
