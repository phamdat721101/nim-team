# How to onboard emerging protocols into current products

The [product mirror](../../../_brain/product-state.md) confirms n-payment, HyperMove, OpenX, openx-rollover, payment-skill, agent-payment, test-payment and OverGuild Page are present; five other listed products are missing. Presence does not prove protocol support.

| Stage | Product action | Required proof |
|---|---|---|
| Discovery | HyperMove/OpenX expose a read-only protocol/market tool; n-payment can meter access through an existing payment rail | Chain ID, verified contract, market/pool ID, source URL, timestamp, feature stage |
| Risk view | payment-skill/openx-rollover compare fee, borrow rate, LLTV, withdrawal queue, allowlist, hook permissions and token transfer behavior | Onchain reads and fresh exact-sized quotes; no extrapolation from headline APY/TVL |
| Candidate execution | Build an adapter only for a market with documented ABI, permissioning and active liquidity | Simulation, signed amount preview, current gas, post-transfer balances, receipt and failure path |
| Publication | OverGuild Page summarizes verified capability and limits | A source-bound claim; do not label preview/zero-TVL markets live |

**Priority implementation:** Fables pool/hook fee monitor on Robinhood; Nami contract/status discovery on Base/Robinhood; Bitty vault permission audit; PendleLoop Base borrow-rate and liquidation sensitivity view. DAMM is more suited to a curator/BD conversation after vault verification. Delta and Arcus remain safety-led research, not an execution recommendation.

**Approval boundary:** These are product ideas, not approved operating procedures. Canonical prompts/rules remain unchanged pending owner review.
