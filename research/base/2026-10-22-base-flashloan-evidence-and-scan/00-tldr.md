# Base flashloan round: research completed, trade not executed

At Base block **52940780**, captured **33 pools** and **5,527 initialized ticks**. Fresh candidate assets were **cbBTC, AERO, VIRTUAL, DEGEN**, excluding the previous round's ezETH, weETH, COMP and LINK. WETH and USDC were settlement hubs.

- Evaluated **134 route directions**, including **32 three-hop directions**, and **108 deeper-pool split trials**.
- Of **402 exact principal-grid route quotes**, **69 completed** and **333 exceeded captured coverage**. No sampled size was selected above the $10 hurdle.
- Best completed route grid result: **-$313.30** before network costs. Best completed split: **-$260.10** before network costs. Both used a $100,001 loan. These are conditional quotes, not executed losses.
- Execution is also blocked by the installed acceptance cap of **at most $100,000**, incompatible with the requested **more than $100,000**, and unestablished exact-route production admission.
- **No transaction submitted; no realized profit.** The wallet remained **0.002380254017374707 ETH** before and after the original scan.

[Detailed report](./01-scan-and-execution-report.md) · [Lessons and handoff](./02-lessons-and-handoff.md) · [Independent verification](./evidence/delivery-verification.json)
