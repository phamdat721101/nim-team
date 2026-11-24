# 08 — REA scenario capture and limits

On 2026-11-14, the REA `capture_process_scenario` tool observed a controlled Python 3 calculation of repeated full-balance Solana spot trades. REA evidence ID: `ev_42b2f2ff4a0d40107c03007c59b3337882e2747df39e95e46cdff1fc6679397c`. The process exited with code 0. This is evidence of **the calculator output**, not Fomo's execution or actual market returns.

For each round, `gross sale = 2 × (starting cash − buy fee)` and `ending cash = gross sale − sell fee`. The model applies [Fomo's published Solana fee schedule](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo) to both sides, assuming the same route each time. Starting cash is $9.99; each token exactly doubles at an executable sell price; all proceeds are reinvested; token tax, slippage and other costs are zero.

| Consecutive 2× wins | Lowest-fee route cash | Other route cash |
| ---: | ---: | ---: |
| 1 | $19.19 | $17.13 |
| 2 | $36.86 | $31.41 |
| 3 | $71.29 | $59.97 |
| 4 | $139.73 | $117.09 |
| 5 | $276.18 | $231.12 |
| 6 | $546.85 | $457.63 |
| 7 | **$1,082.78** | $906.12 |
| 8 | $2,143.96 | **$1,794.17** |

The result is sensitive to any losing round. A complete loss at any round makes further compounding impossible without a new deposit. Even a partial loss requires more wins or a larger subsequent multiple. No independence, win rate, or positive expected value was established. Fomo says its route can change between trades, so this fixed-route model is deliberately simplified. The model also assumes all sells are possible, although Fomo documents minimum sells, route failures, pulled liquidity, and token-level sale blocks. [Fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), [sell restrictions](https://help.fomo.family/en/articles/14728938-why-can-t-i-buy-or-sell-this-token).

REA was used on our controlled economic model. Fomo's [Terms](https://fomo.family/terms) restrict software reverse engineering and automated service-data extraction, so this research does not claim Fomo internal code, hidden routing behavior, or a private trading API. The public Discover page did not render in this headless browser session after an app fetch failed. Live quotes and actual trades therefore remain unknown.
