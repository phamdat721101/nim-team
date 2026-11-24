# Proposed Robinhood Chain prompt upgrade

Canonical v1.09 → proposed v1.10. Owner approval required.

- Replace legacy documentation assumptions with [network configuration](https://docs.robinhood.com/chain/connecting/), [stock data contract](https://docs.robinhood.com/chain/stock-token-apis/) and [issuer terms](https://docs.robinhood.com/chain/stock-tokens/). Bind 4663/46630 and stock family before reporting support.
- Refine Rules 4, 9 and 11. Distinguish documented base protocol, provider ordering evidence and L1 settlement model. Track 100 ms as documented positioning with independent observations when available.
- Refine Rules 1, 3 and 8. Require exact loan token, market, vault/flash capacity, outstanding borrowing and quote size. Distinguish USDG Earn distribution from underlying fees or active capacity.
- Add equity units and sessions. Normalize raw price and ERC-8056 adjusted prices once per series. Store session, asset tradability, tokenization window and stale-price bounds.

**Proposed daily preflight.** Are chain, issuer, UID, denominator, session, collateral and quote all independently keyed? Replay a split, a closed issuer window and a zero-borrow market before approval.

