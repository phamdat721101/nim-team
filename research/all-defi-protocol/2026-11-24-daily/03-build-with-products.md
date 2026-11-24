# Build with the current portfolio

The first pilot is a **read-only Base fixed-credit readiness report** for someone with a cbBTC-backed USDC position. Build one matching variable-to-fixed comparison at a named maturity. Show quoted scope, current observations, principal, conversion assumptions, fees, and the reason a requested amount may exceed available depth. The Base catalyst has greater depth evidence than the other fixed-rate markets sampled today. Treat customer demand and revenue as hypotheses. [Current market evidence](02-protocol-inventory.md) · [Product checkout snapshot](../../../_brain/product-state.md)

| Product | Build opportunity | Acceptance check |
| --- | --- | --- |
| n-payment | Bind a paid research report to verified Base USDC or native XRPL RLUSD settlement. Reuse Morpho Blue position reads for Base. | Exact chain and token or issuer, delivered amount, validated receipt, and idempotency agree. Reject a same-symbol asset. |
| HyperMove | Expose the fixed-credit comparison and stock-token statement as read-only MCP evidence. Add clear support states for each chain and feature. | A cited response flags an over-depth principal, a stale indexer, and a catalogue-only record individually. |
| OpenX | Package a recurring statement with Base Aave V4 current and proposed equity parameters and a Robinhood stock-token view. | A near-threshold position shows current health and an isolated proposed scenario. Only an executed configuration can change the active scenario. |
| openx-rollover | Extend the existing decision context with one Base Blue-to-Midnight comparison, exact terms and cash cost. Add an Arbitrum USDG monitoring row. | Use 100k and 200k USDC fixture requests for the same Dec 25 market. The latter exceeds the observed borrow-side cache. Require a fresh amount-specific quote before describing the former as available. |
| payment-skill | Package the report as a metered read-only recipe using existing receipt semantics. | Bind approved amount, asset and response digest in a sandbox fixture. |
| agent-payment | Expose paid report request status and the stable receipt identity to existing MCP clients. | Replay settles at most once, and a failed settlement exposes a reason. |
| test-payment | Add a fixture-backed Base Sepolia receipt and a dated XRPL fixture that can be reseeded after the reset. | The two receipt formats verify under their respective network identities. |
| OverGuild Page | Draft a builder exercise for issuer-aware XRPL receipts, the Devnet credit lifecycle and the Base readiness report. | An exercise run identifies the Devnet fixture epoch and distinguishes the three work products. |
| OpenX-S | Adapt the report schema to Stellar-specific token and ledger identities once the checkout is available. | Round-trip a Stellar issuer and ledger reference without collapsing it into an EVM asset. |
| Kinetic (signal) | Prototype a governance card for the Aave risk proposal, the Morpho vote from its direct Snapshot ID and Arbitrum rollout milestones. | Reject a forum comment whose proposal ID does not match the linked voting record. |
| brain-skill | Treat the dated protocol catalogue and exact-market records as searchable evidence. | Resolve query and hydrate for one pair, side and maturity, with its source timestamp and prior snapshot. |
| openx-builder-skill | Prepare a starter schema for a read-only research tool that preserves units, missing evidence and stage. | A catalogue row without a canonical market receives discovery status. |
| openx-deep-research-analyst | Compare two provider snapshots and flag new addresses, changed credit depth and governance mismatches. | A newly indexed token and an executed reserve change produce independent evidence states. |
| DeFi Workspace | Feed verified market observations into the existing read-only/simulation workspace as product context. | The existing Level 1 runtime stays simulation-only. A matched market evidence fixture is searchable without being counted as an execution. |

The product scan returned eight available and five missing checkouts in the 13-repository roster. The DeFi Workspace is an additional local surface. The missing rows above are design or fixture concepts and have checkout prerequisites. The compiled read-only evidence specification uses the verified `MorphoBlueAdapter.fetchPositionContext`, `PublicResearch.capabilities` and `getPositionDecisionContext` symbols. [Current DeFi Workspace walkthrough](../2026-11-22-ai-native-defi-workspace-spec/11-current-workspace-walkthrough.md)

## Five build experiments

1. **Base credit readiness.** Use one cbBTC-backed demonstration position and two amounts around the observed borrow depth. Record the term APR, current variable APY, day-count convention, remaining term and a common cost horizon. First success is a borrower being able to tell whether a comparison is actionable.
2. **Base equity parameter preview.** Use one existing equity-backed position and apply both observed and proposed risk factors in a read-only view. Verify that the applied configuration and the proposed migration scenario have independent IDs and timestamps.
3. **Robinhood equity statement.** Fit the same statement schema to a single issuer-confirmed equity contract. Exercise missing price, stale feed, closed session, and an effective corporate action. Keep Morpho market liquidity specific to the chosen market ID.
4. **XRPL stablecoin receipt and credit fixture.** Produce an issuer-aware RLUSD receipt from a validated payment. After the reset, recreate the native credit lifecycle in Devnet and stamp the evaluation with the new fixture epoch.
5. **Arbitrum monitoring.** Attach the sampled USDG liquidity to its exact block and token contract. Exercise admitted, provisional, included, safe and finalized receipt states using fixtures. The status payload records the operator’s rollout stage.

Start with the Base fixture, then reuse its source-age and identity fields for the other statements. Product concepts stay read-only until a separate implementation decision.
