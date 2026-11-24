# Proposed Robinhood Chain research prompt upgrade

Canonical `v1.09`. Candidate overlay `v1.10`, pending owner approval. Read the [prior candidate](../2026-11-20-daily/01-prompt-proposal.md) and use the [shared AutoResearch upgrade](../../all-defi-protocol/2026-11-21-daily/06-prompt-proposal.md).

- Key the instrument by chain, issuer contract, price-basis convention, session and timestamp. Add a split or distribution fixture and an out-of-session fixture.
- Probe public credit discovery with and without the listing filter. Require independently validated units and executable depth at the same market before promoting a supported action.
- Store receipt stage, provider, chain and exact observation time. Use an exact-block read if the market index reports a block ahead of the earlier RPC sample. [Morpho API](https://docs.morpho.org/api/) · [Network docs](https://docs.robinhood.com/chain/connecting/)
