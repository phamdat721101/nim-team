---
source: https://www.minebean.com/skill.md
type: url
chunk: 7
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","How the Game Works","Beanpot (Jackpot)"]
content_hash: dae22e224409b98544edc5aa5ea05ce50694c7a5c36248c1d482e1289c17b14c
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › How the Game Works › Beanpot (Jackpot)

- **Accumulates** 0.1 BEAN per round (only when the winning block has miners).
- **Trigger**: `VRF_word_2 % 777 == 0` (~0.13% per eligible round). Must have existing pool > 0.
- **Payout**: Entire accumulated pool split proportionally among winning-block miners. Pool resets. This round's 0.1 BEAN starts a fresh pool.
- **No hit**: 0.1 BEAN added to existing pool. Pool grows over time.
- Beanpot value visible via API (`beanpotPool` field) and on-chain (`GridMining.beanpotPool()`).
