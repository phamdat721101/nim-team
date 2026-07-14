---
source: https://www.minebean.com/skill.md
type: url
chunk: 23
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Contract Functions","AutoMiner - Automated Play"]
content_hash: 846abaec6027d69d5684a52ef03931f535854770ddf25fd084d080c2af51b090
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Contract Functions › AutoMiner - Automated Play

| Function | Payable | Description |
|----------|---------|-------------|
| `setConfig(uint8 strategyId, uint256 numRounds, uint8 numBlocks, uint32 blockMask)` | YES | Set up auto-mining with ETH deposit for N rounds. Fee: `max(flatFee, percentageFee)` per round. |
| `stop()` | No | Stop auto-mining and refund remaining rounds |

**Strategies:**
- `0` (Random): Executor picks `numBlocks` random blocks each round
- `1` (All): Deploy to all 25 blocks every round
- `2` (Select): You specify exact blocks via `blockMask` (uint32 bitmask, bits 0–24). E.g., blocks 0, 5, 10 → `(1<<0) | (1<<5) | (1<<10)` = `1057`

**Read:**

| Function | Returns |
|----------|---------|
| `configs(address)` | Full config struct (strategy, blocks, rounds, deposit, fees) |
| `getUserState(address)` | Config + progress + costPerRound + refundable |
| `getConfigProgress(address)` | `(active, numRounds, roundsExecuted, roundsRemaining, percentComplete)` |

---
