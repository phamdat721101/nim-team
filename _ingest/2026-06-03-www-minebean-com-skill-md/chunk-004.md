---
source: https://www.minebean.com/skill.md
type: url
chunk: 4
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","How the Game Works","Round Lifecycle"]
content_hash: 0492f96a4051146b028da463307920d8d219410bd2706b9c38d00a41a1c16043
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › How the Game Works › Round Lifecycle

```
GameStarted → 60s timer (block.timestamp) → reset() → Chainlink VRF → RoundSettled → next GameStarted
```

1. A round starts. You have ~60 seconds to deploy.
2. Call `deploy(blockIds)` with ETH - it's split equally across your chosen blocks.
3. After the timer expires, `reset()` is called (automated by the backend).
4. Chainlink VRF returns 3 random words:
   - **Word 0**: Winning block (`% 25`, uniform random - no block has better odds)
   - **Word 1**: Split/single BEAN winner (`% 2`) + weighted random seed
   - **Word 2**: Beanpot trigger (`% 777`)
5. Round settles. Winners are all miners who deployed to the winning block.
6. Next round starts immediately.

**Empty rounds** (zero deployments): settle instantly, no VRF, no BEAN minted, no beanpot growth.

**No-winner rounds** (deployments exist but nobody deployed to the winning block): all ETH goes to admin fee + treasury vault. No BEAN minted. Beanpot does NOT grow.
