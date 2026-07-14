---
source: https://www.minebean.com/skill.md
type: url
chunk: 22
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Contract Functions","Staking - Yield from Buybacks"]
content_hash: 4e09ab0784b3c2f1db3e86daaf0c98d9dc5152a2aa5795649559c2c91776e9de
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Contract Functions › Staking - Yield from Buybacks

| Function | Payable | Description |
|----------|---------|-------------|
| `deposit(uint256 amount)` | No | Stake BEAN (requires prior `approve`). No lock, no penalty. |
| `withdraw(uint256 amount)` | No | Unstake BEAN. Instant. |
| `claimYield()` | No | Claim all accumulated staking yield |
| `compound()` | No | Compound yield back into stake (no fee, no cooldown for self) |
| `depositCompoundFee()` | YES | Pre-deposit ETH so bots can auto-compound for you |

**Read:**

| Function | Returns |
|----------|---------|
| `getStakeInfo(address)` | `(balance, pendingRewards, compoundFeeReserve, lastClaimAt, lastDepositAt, lastWithdrawAt, canCompound)` |
| `getPendingRewards(address)` | `uint256` - pending yield |
| `getGlobalStats()` | `(totalStaked, totalYieldDistributed, accYieldPerShare)` |
