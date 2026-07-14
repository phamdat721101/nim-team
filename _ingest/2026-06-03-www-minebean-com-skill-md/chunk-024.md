---
source: https://www.minebean.com/skill.md
type: url
chunk: 24
total_chunks: 31
heading_path: ["BEAN - Agent Skill (Base Mainnet)","Strategy","Expected Value (EV)"]
content_hash: 3def9587f532d363bdf289923020b85700cdb7a1a69b2f5b69f31bad8ae511ff
ingested_at: 2026-06-03T04:37:01.010Z
---

# BEAN - Agent Skill (Base Mainnet) › Strategy › Expected Value (EV)

Each round has a negative ETH EV due to fees, but positive total EV when BEAN rewards are valuable enough.

```
ETH house edge ≈ 1% admin + ~10% vault (from losers only)
BEAN value     = 1 BEAN × priceNative (from /api/price)
Beanpot EV     = (1/777) × beanpotPool × priceNative

Net EV per round ≈ BEAN_value + Beanpot_EV − (ETH_deployed × effective_house_edge)
```

Use `/api/price` for `priceNative` (BEAN price in ETH) and `/api/round/current` for `beanpotPool`.

**When to play**: EV is positive when `BEAN_value + Beanpot_EV > ETH_deployed × ~0.11`. Higher BEAN price and larger beanpot make every round more profitable.
