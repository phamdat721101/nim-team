# 01 — Fomo feed and on-chain evidence

Checked on 2026-11-14 through the approved headless browser. [Fomo's public memecoin page](https://fomo.family/crypto/memecoins) says its displayed rows use Fomo's market feed and provides a retrieval time distinct from individual trade times. It describes the table as covered meme-category assets, not every memecoin or guaranteed trade availability.

| Item | Observed evidence | Limit |
| --- | --- | --- |
| Token identity | Fomo row and Buy dialog named Dacity Coin, symbol Dacity, Solana network ID `1399811149`, token address `nxPqZ4F7ux8Vph5NFu25rEP6Kx9Gr1U6Fmj36Rjpump` | Name/ticker alone would be ambiguous; address is the matching key |
| First feed snapshot | Data retrieved 08:44 UTC; rounded price $0.00212; market cap $2.08M; volume $669.16K | Feed mark, not executable buy price; row said 24h change about +15.67%, which is backward-looking |
| Second feed snapshot | Data retrieved 08:47 UTC; rounded price $0.00213; market cap $2.09M; volume $669.15K | Feed mark, not executable sell price; display precision is limited |
| Chain confirmation | [Finalized Solana transaction](https://explorer.solana.com/tx/4aQLthhu4GXtCyjD6JGGf3wDGGcoqb1JC6drJg3TDP82adNc47aKnVC4FS65DVEhXJw2WspFra87C55wk9hyzHpz), slot 469,265,703, 08:45:43 UTC, includes the exact mint | A third party's transaction, not our trade and not evidence of Fomo routing |
| Public Buy dialog | Opening Dacity's Fomo Buy button showed token details and a sign-up prompt | No $4 order preview, fee breakdown, minimum-trade check, fill or sell quote without a signed-in account |

An external pool page for the exact mint showed active Dacity trades, but the pair was Dacity/TTWO and its price differed from Fomo's rounded feed mark. It was used only to find the [on-chain transaction](https://explorer.solana.com/tx/4aQLthhu4GXtCyjD6JGGf3wDGGcoqb1JC6drJg3TDP82adNc47aKnVC4FS65DVEhXJw2WspFra87C55wk9hyzHpz), **not** as the paper-trade price or a claim about Fomo's route. This prevents a same-ticker or different-pool quote from being silently substituted for Fomo data.

Fomo's [fee documentation](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo) gives route-dependent Solana fees, and its [deposit guide](https://help.fomo.family/en/articles/14434419-depositing-with-crypto-usdc) says network-specific deposit minimums appear in-app where applicable. The public feed does not settle either a $4 deposit or a $4 trade. Fomo's [quote/fill guide](https://help.fomo.family/en/articles/17832634-why-did-my-trade-fill-at-a-different-price-than-the-quote) explains why a feed price cannot establish sale proceeds.
