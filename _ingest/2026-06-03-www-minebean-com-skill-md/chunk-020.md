---
source: https://www.minebean.com/skill.md
type: url
chunk: 20
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Contract Functions","GridMining - Gameplay"]
content_hash: 63b9c427077e829bc30c0822f53b9d2f87e74df0aa81d825d3091c6eaea718cb
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Contract Functions › GridMining - Gameplay

**Write (state-changing):**

| Function | Payable | Description |
|----------|---------|-------------|
| `deploy(uint8[] calldata blockIds)` | YES | Deploy ETH to selected blocks (1–25). ETH split equally: `amountPerBlock = msg.value / blockIds.length` |
| `claimETH()` | No | Claim accumulated ETH rewards |
| `claimBEAN()` | No | Claim accumulated BEAN (10% fee on mined portion, roasted bonus untaxed) |

**Read (view):**

| Function | Returns |
|----------|---------|
| `getCurrentRoundInfo()` | `(roundId, startTime, endTime, totalDeployed, timeRemaining, isActive)` |
| `getTotalPendingRewards(address)` | `(pendingETH, unroastedBEAN, roastedBEAN, uncheckpointedRound)` |
| `getPendingBEAN(address)` | `(gross, fee, net)` |
| `getRoundDeployed(uint64 roundId)` | `uint256[25]` - ETH per block |
| `getMinerInfo(uint64 roundId, address)` | `(deployedMask, amountPerBlock, checkpointed)` |
| `beanpotPool()` | `uint256` - current beanpot value |
| `currentRoundId()` | `uint64` |
