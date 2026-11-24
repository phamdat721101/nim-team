# Build with the current portfolio

Start with a read-only market evidence report for OpenX and HyperMove. Attach source, market identifier, age, units, operation and maturity to each result. n-payment can test paid demand for these reports. Checkout status comes from the November 19 [product mirror](../../../_brain/product-state.md). All build rows are proposed.

| Product | Checkout | Experiment | Acceptance evidence |
|---|---|---|---|
| n-payment | Local | Base USDC x402 read-only market report. Design a separate native XRPL RLUSD receipt adapter. | Sandbox round-trip binds request, asset and chain. Duplicate requests settle once. |
| HyperMove | Local | Research MCP response filtered by network, market and operation. | Four-network replay distinguishes live, preview, planned, disabled and unknown. |
| OpenX | Local | Compare one Base USDC/PAXG Morpho market with an Aave stock market on the same statement. | Exact IDs, units, collateral eligibility and a stale-oracle example reconcile. |
| OpenX-S | Missing | Design schema reuse for Stellar-facing evidence after recovering repo visibility. | Stellar operation and integration independently confirmed. |
| Kinetic (signal) | Missing | Prototype amendment and receipt-rollout status notifications. | Dedupe, expiry and calendar alert fixture. Locate repo before wiring. |
| openx-rollover | Local | Preview same-chain credit rollover alternatives on Base or Arbitrum. | Replay rejects stale pricing, thin exit liquidity and unsupported collateral. Wallet signs separately. |
| brain-skill | Missing | Design a bounded query→hydrate fixture for timestamped market facts. | Fresh observations win over stale claims without losing citations. |
| openx-builder-skill | Missing | Draft examples for Base API stages, XRPL flags and Arbitrum receipts. | Locate each SDK and compile supported examples. |
| payment-skill | Local | Prototype quote-age and corporate-action accounting in the read-only position backtester. | Raw and adjusted balances reconcile across a split. |
| agent-payment | Local | Design chain-and-asset-qualified spend caps and receipts for paid reports. | Wrong asset/chain and cap breach rejected. |
| test-payment | Local | Add a tutorial plan for billed API retries in a test environment. | Duplicate request and rejection paths replay. |
| openx-deep-research-analyst | Missing | Design a directory-to-market proof input for research reports. | Official source and market observation required for capability claims. |
| OverGuild Page | Local | Draft an evidence-led integration case study. | Public copy verifies sources and receives publication approval. |

## Five experiments

| Priority | Product composition | Pilot evidence | Stop condition |
|---|---|---|---|
| 1 | OpenX + HyperMove + n-payment, a paid Base credit market readiness report | Five replay fixtures, ten sample reports, five operator interviews about willingness to pay | Buyers already retrieve equivalent market/eligibility proof with little extra work. |
| 2 | openx-rollover + payment-skill, Base and Arbitrum rollover comparison | Two market pairs with quote age, available withdrawal, simulation and reason codes | Oracle, market, implementation or liquidity checks fail. |
| 3 | OpenX + HyperMove, Robinhood stock token statements | Reconcile three assets across raw API, multipliers and oracle units with a closed-session example | Ambiguous units, issuer mapping or freshness. |
| 4 | OpenX + n-payment + HyperMove, XRPL RLUSD routes and vault statement fixtures | Preserve available public test fixtures before Nov 25. Replay and recapture after the reset. | Missing object or network proof for a requested phase. |
| 5 | HyperMove + prospective brain-skill + OverGuild, market change feed | A query retrieves the Arbitrum proposal update and prior capability states with citations | Contradictory or old records enter review-needed status. |

Pilot 1 is the first acceptance target. Reuse the [four-network capability contract](../../cross-product/2026-11-09-unified-finance-account-investigation/09-four-network-support-contract.md), [XRPL fixture study](../../xrpl/2026-11-13-daily-lending-contributions/README.md) and [intent business validation](../../cross-product/2026-11-18-cross-chain-intent-business/README.md). Pilot economics are unvalidated. No paid calls, trading, contract deployments or external outreach took place.
