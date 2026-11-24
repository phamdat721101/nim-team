# Proposed AutoResearch prompt upgrade

Proposed overlay to canonical All DeFi Protocol `v1.05`. It follows the November 19 candidate and remains pending owner approval. The topic prompts in the four network folders define network-specific evidence requirements.

1. Start from the canonical prompt hash and a recorded prior observation. State the intended UTC capture window. Read the whole supported discovery slice using fixed public HTTPS endpoints. Store raw JSON hash and projection hash.
2. Compare persistent tracker IDs across snapshots. Emit added, removed, renamed and tag-only changes. Use per-endpoint aliases to canonicalize native XRPL safely, and keep XRPL EVM separate. A global listing date is a discovery event.
3. Run exact-market checks only where they change a product choice. For Morpho Blue, read market metadata and liquidity and use the indexed block to verify asset decimals. For Midnight, store active/listed filters, cursor completion, maturity and each side’s depth separately. Where the result is zero, retain the query semantics.
4. For each operator release or forum update, record the published version/date, actual deployment stage and provider evidence. Keep ecosystem announcements and investor activities in their own evidence fields.
5. Write named gaps, check current product support at the relevant entry point, and carry only changed facts into memory. Reusable operating rules and adoption of this overlay remain pending owner approval.

| Source family | Primary surfaces |
| --- | --- |
| Protocol directory and market size | [DefiLlama Protocols](https://api.llama.fi/protocols), [Chain TVL](https://api.llama.fi/v2/chains), [Stablecoin supply](https://stablecoins.llama.fi/stablecoinchains) |
| Credit | [Morpho API networks](https://docs.morpho.org/api/), [GraphQL to REST migration](https://docs.morpho.org/developers/api/migrate-from-graphql/), [Midnight discovery](https://docs.morpho.org/api/midnight/markets/list-markets/), [Base Earn availability](https://docs.base.org/sdks/base-earn/overview) |
| Network feature rollout | [XRPL amendments](https://xrpl.org/resources/known-amendments), [Base Developer Console](https://chain.base.org/), [Robinhood Stock Token APIs](https://docs.robinhood.com/chain/stock-token-apis/), [Arbitrum transaction submission changes](https://docs.arbitrum.io/notices/transaction-submission-changes-notice) |

Previous candidate [November 19](../2026-11-19-daily/PROMPT-UPGRADE-2026-11-19.md). Current implementation examples are documented in the [protocol inventory](./02-protocol-inventory.md).
