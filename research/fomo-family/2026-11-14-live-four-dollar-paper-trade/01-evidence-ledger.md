# 01 — Evidence ledger

All times UTC on 2026-11-14. The quoted USD prices were observed through the approved headless browser on [GeckoTerminal's pool page](https://www.geckoterminal.com/solana/pools/2XhQqp1vDVxtaa21bPsekQF5gjts9euqRPSZ6Urs41qk). They are aggregator displays, not on-chain values or executable Fomo quotes.

| Evidence | First observation | Second observation | Authority and limit |
| --- | --- | --- | --- |
| Solana transaction | [8FDja…Hx9GE](https://explorer.solana.com/tx/8FDjaPGKhXRxYb875kEtLaYz97Auxq9Jr633GrnoWqAXaJ37J1CpqDtHFdRPXibmtHoWkZptZA9Boa3vWnHx9GE), slot 469,262,020, 08:32:31 UTC | [3gXGV…L8FEju](https://explorer.solana.com/tx/3gXGVyKtjPntCk48Cduj4u7XDCdUdD46BKCfcLEXXmHAeCNgRCPyrnrD3kdiypzBZPfiPwLLJ1HYngQMv3L8FEju), slot 469,262,712, 08:35:01 UTC | Solana Explorer showed Success and Finalized for both; neither transaction was ours |
| Pool SOL token-vault balance after transaction | 584.330908216 SOL | 590.46118682 SOL | Explorer token balance for owner `2XhQqp1vDVxtaa21bPsekQF5gjts9euqRPSZ6Urs41qk` |
| Pool FOOD token-vault balance after transaction | 51,869,599.249192 FOOD | 51,354,578.252559 FOOD | Same owner; FOOD mint `FTu55MyigXns96jz4nTCDDiTCjYJjyrHSceCgG9Upump` |
| Displayed FOOD USD price | $0.0008664 | $0.0008738 | GeckoTerminal observations near each on-chain time; price source and freshness differ from a Fomo quote |
| Displayed pool liquidity | About $89.6K | About $88.8K | GeckoTerminal estimate, not a guaranteed $500 executable exit |

The two vault-balance ratios imply a **+2.06% change in SOL per FOOD** between those exact transactions. That is not the same as USD return: SOL/USD can move, the pool has fees and other trades, and Fomo can choose another route. The paper PnL therefore uses the separately observed GeckoTerminal USD prices as a mark, with the difference explicitly unresolved.

Fomo's [fee page](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), checked during this session, says a $4 Solana order pays $0.10 on its lowest-fee route or a $0.95 minimum on other ordinary routes. Route availability changes per order. Fomo's [deposit guide](https://help.fomo.family/en/articles/14434419-depositing-with-crypto-usdc) says network-specific deposit minimums are shown in the app where applicable. The [Discover guide](https://help.fomo.family/en/articles/18098507-discover-on-the-fomo-web-app) says a chain-specific minimum can disable a buy. These constraints were not tested in a logged-in Fomo account.

**Verification boundary:** Visiting `https://fomo.family/discover` without a session redirected to the Fomo landing page. No actual $4 deposit, Fomo order, quote, fill, sale, token-tax check or withdrawal occurred. This is a public on-chain/market-data proxy, not a Fomo execution result. A single short window cannot establish win probability or future price direction.
