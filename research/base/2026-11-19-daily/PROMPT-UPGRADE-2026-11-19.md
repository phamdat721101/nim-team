# Proposed Base prompt upgrade

Canonical v1.10 → proposed v1.11. Supersedes the November 13 candidate where this document is more specific. Owner approval required.

- Refine Rules 8, 11 and 12. Read canonical new-head/log/receipt streams post-Denim. Record block-time units, observed head rate and separate safe/final states. Keep historical Flashblocks metrics under historical scope. [Denim](https://www.base.org/blog/denim)
- Require separate market, API, wallet and eligibility status. Retain Upshift preview, Morpho endpoint launch and live Aave v4 stock-hub evidence at different keys. [Base Earn](https://docs.base.org/sdks/base-earn/overview) · [Live Aave market](https://www.base.org/customers/aave)
- Query Base Markets, Morpho and stock analytics for operation-grade information; record exact market ID, supplier liquidity, borrow usage, oracle unit and capture age. [Base Markets](https://www.base.org/markets/lending) · [Aave](https://www.base.org/customers/aave)

**Proposed daily preflight.** What chain, source, API stage, observation timestamp and receipt state support each capability? Before approval replay a live-protocol/planned-API example and a stale price.

