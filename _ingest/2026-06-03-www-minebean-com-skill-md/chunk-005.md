---
source: https://www.minebean.com/skill.md
type: url
chunk: 5
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","How the Game Works","ETH Rewards"]
content_hash: 51945f0c989514c9dafe86d699cd5feedc453ece00d6908840f24de537963797
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › How the Game Works › ETH Rewards

Fees are deducted, then the remaining pool is split proportionally among winning-block miners.

```
adminFee      = totalDeployed × 1%                              (from everyone)
losersPool    = totalDeployed − winnersDeployed
vaultAmount   = (losersPool − losersPool × 1%) × 10%            (from losers only)
claimablePool = totalDeployed − adminFee − vaultAmount

yourReward = claimablePool × (yourDeployOnWinningBlock / totalOnWinningBlock)
```

**Key insight**: The vault fee only applies to losers' ETH. If the winning block holds a large share of the total pool, the effective house edge is lower. Conversely, if you're the only miner and you win, you get back almost everything minus ~1% admin.
