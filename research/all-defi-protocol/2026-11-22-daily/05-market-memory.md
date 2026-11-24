# Market-memory delta for November 22 UTC

This run records dated observations. The underlying markets, software releases and deployment stages can change between reads. Dated statements are accompanied by a reproducible source in the ledger.

1. **Directory scope.** On November 22, the DefiLlama directory had 9088 global IDs and 1816 relevant unique IDs, unchanged in scope from November 21. [Catalogue](https://api.llama.fi/protocols)
2. **XRPL issuer and feature state.** On November 22, the validated XRPL issuer read at ledger 108496666 reported 768222453.8215158 RLUSD obligations. Native LendingProtocol, LendingProtocolV1_1 and SingleAssetVault were disabled in the feature response. [Gateway method](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/account-methods/gateway_balances) · [Known amendments](https://xrpl.org/resources/known-amendments)
3. **Base fixed-term depth.** On November 22, Morpho returned 330 active listed Midnight markets on Base. Positive cached lend and borrow depth appeared in 148 and 6 rows respectively. The selected Dec 25 USDC market had cached borrow depth of 152858.660984 USDC. [Base markets](https://api.morpho.org/v0/midnight/markets?chain_ids=8453&active_only=true&listed=true&limit=1000)
4. **Exact USDG samples.** On November 22, indexed Blue liquidity was 12054469.070002 USDG for the selected Arbitrum syrupUSDG market at block 526512679 and 19.289944 USDG for the selected Robinhood BABA market at block 120621895. Each indexed block and loan-token decimals were checked independently. [Morpho API semantics](https://docs.morpho.org/api/blue/get-market-liquidity/)
5. **Rollout evidence.** On November 22, the Base console reported a Base Reth archive snapshot with a November 22 date. Arbitrum's published sync-receipt change required unreleased Nitro 3.14.x. Morpho MIP 136 described registry listing conditional on security review and fixes. [Base console](https://chain.base.org/) · [Arbitrum notice](https://docs.arbitrum.io/notices/transaction-submission-changes-notice) · [Morpho MIP](https://forum.morpho.org/t/mip-136-list-midnightadapter-in-morpho-registry/2472)

**Provisional build inference.** Base is the first fit for a credit-readiness report. Compare funding depth, risk parameters and maturity before deciding whether a candidate market can meet the requested size.

**Candidate reusable learning.** When two current sources appear to disagree, preserve chain or issuer identity, source time, indexed or validated state anchor, measurement definition and feature stage before deciding whether the observation reverses prior state. An indexed block just ahead of a sampled RPC head can be rechecked by exact height.

[Primary capture manifest](evidence/source-manifest.json) · [Evidence projection](evidence/market-observations.json) · [November 21 memory](../2026-11-21-daily/05-market-memory.md)
