---
source: https://www.minebean.com/skill.md
type: url
chunk: 28
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Strategy","BEAN Management"]
content_hash: 577c0cc64ce337c61d024e13b9e0803bf201f22cbedda23ce8bc0cf0d3130b48
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Strategy › BEAN Management

1. **Hold unclaimed BEAN**: Earn passive roasting bonus (10% of every other user's BEAN claim fees redistribute to you).
2. **Stake BEAN**: Earn yield from treasury buybacks. Check APR via `/api/staking/stats` (value is already a percentage, e.g. `"7.52"` = 7.52%).
3. **Self-compound**: Call `compound()` - no fee, no cooldown.
4. **Track price**: Use `/api/price` for BEAN/ETH rate. Sell when price is high, accumulate when low.
