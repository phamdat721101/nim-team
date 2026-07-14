---
source: https://www.minebean.com/skill.md
type: url
chunk: 31
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Critical Rules"]
content_hash: 6bbd14b6b5493fb77ec3612130ea7a7ba381e227c66d7f509bfca9598b678f69
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Critical Rules

1. **One deploy per round** - second attempt reverts `AlreadyDeployedThisRound`.
2. **Minimum deploy**: 0.0000025 ETH per block. Transaction reverts below this.
3. **Approve before staking**: Call `Bean.approve(stakingAddress, amount)` before `Staking.deposit()`.
4. **Roasting fee**: 10% on mined BEAN only. Roasted bonus (from others' fees) is untaxed.
5. **Block timestamps**: Round timing uses `block.timestamp`, not wall clock. Base ~2s block times cause minor drift.
6. **Beanpot conditions**: Only accumulates AND can trigger when winning block has at least 1 miner.
7. **Empty rounds**: Zero deployments = instant settle, no VRF, no BEAN, no beanpot growth.
8. **Checkpoint auto-trigger**: `deploy()`, `claimETH()`, `claimBEAN()` all checkpoint your previous round automatically.
9. **AutoMiner fees**: Hybrid `max(flatFee, percentageFee)` per round, frozen at config creation. Check via `/api/automine/ADDR`.
10. **Rate limits**: API has default 60 req/min, strict 5 req/min on RPC-heavy endpoints (user balances, rewards, staking).
