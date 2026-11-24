# Build opportunities for the current portfolio

The November 21 product-sync read found eight local Git repositories and five missing checkout paths. Shipping status and external route coverage still require separate verification. The local n-payment `MorphoBlueAdapter` and HyperMove `PublicResearch` are the verified integration anchors for the first pilot. The local n-payment adapter declares Ethereum and Base support. The matrix proposes product changes. [Product snapshot](../../../_brain/product-state.md) · [November 20 product baseline](../2026-11-20-daily/03-build-with-products.md)

The connected HyperMove capability response, `flashloan.public.v3` request `60721cb4-ce12-4ef1-ae27-54a5387fc488`, advertised research, snapshot and quote on Base and Arbitrum. On Robinhood it advertised discovery and identity resolution, with the other three capabilities disabled. XRPL route discovery and simulation appeared as named operations. The response advertised no execution.

| Product | Checkout | Proposed build and first proof |
| --- | --- | --- |
| n-payment | Local | Implement a named read adapter for Base Midnight and keep it distinct from the existing Blue path. Verify market, chain, token units and cached side depth. Add issuer-qualified RLUSD receipt output behind the existing XRPL integration. |
| HyperMove | Local | Extend the read-only research surface with typed Blue/Midnight evidence and explicit supported-chain status. Test a stale book and an unsupported chain before publishing capability changes. |
| OpenX | Local | Present a comparison between one live Blue variable-rate position and an eligible fixed-term option. Surface fees, maturity and depth. Build a second view for raw versus adjusted stock-token prices. |
| OpenX-S | Missing | Reuse the evidence response shape for a Stellar sandbox fixture once its checkout returns. Verify Stellar asset and network identifiers locally. |
| Kinetic (signal) | Missing | Specify deduplicated alerts for amendments, maturity and feed changes keyed by network, market and observation time. Test alerts against replay of two daily snapshots after recovery. |
| openx-rollover | Local | Compare keep, refinance and wait with fixed maturity, repayment amount and current depth. Include a case where full refinance is unavailable. Use Tenor as a comparator. |
| brain-skill | Missing | Expose a dated market-memory query and hydrated sources to product agents after checkout recovery. Assert that a stale observation shows its age. |
| openx-builder-skill | Missing | Package examples for the documented Morpho REST Migration and stock-token price basis. Validate symbol dependencies when the checkout is present. |
| payment-skill | Local | Add read-only fixtures for six-decimal USDG, duplicate payment receipts and stock multiplier reconciliation. Include a closed-session stock fixture. |
| agent-payment | Local | Prototype a paid market-report receipt tied to price, report ID, chain and replay key. Test the same replay key twice in a sandbox. |
| test-payment | Local | Exercise the paid Base report on Sepolia or a deterministic facilitator fixture. Check that a retry gives the same entitlement. |
| openx-deep-research-analyst | Missing | Design a digest that emits catalog additions, activation evidence and newly actionable exact markets, using the complete snapshot as input. |
| OverGuild Page | Local | Draft a walkthrough using Base credit readiness and Robinhood price-basis reconciliation. Validate the walkthrough locally before public review. |

## Pilot sequence

1. **Base credit readiness.** Read an existing Blue position and a relevant Midnight book. Report fixed maturity, fees, indexed block, current cached depth and the read’s age. A user should understand why a listed market can still have insufficient usable depth. Include enough cost detail to compare the result with Tenor.
2. **Robinhood stock-token statements.** Start from one issuer-confirmed instrument. Reconcile raw REST and multiplier-adjusted feed values through closed-session and corporate-action fixtures. Use the BABA sample to demonstrate market-specific depth.
3. **XRPL settlement evidence.** Produce a ledger-anchored RLUSD receipt with issuer, exact amount, hash and validation state. Archive fixture inputs before Nov 25. Native lending is a separate future integration after activation and product availability evidence.
4. **Arbitrum receipts and USDG.** Ship a read-only USDG market profile first. Use fixture-driven receipt stages, with explicit provisional receipts and retractions, before enabling production provider-specific behavior.
5. **Paid distribution.** Once operators find the report useful, test the n-payment → HyperMove → OpenX paid-report path on Base. Use independent evidence for route eligibility and a replay-safe receipt. OverGuild and the Arbitrum/Robinhood cohort are candidate distribution channels.

The first pilot has a local AS-SCP dependency spec, `SPEC-2026-1121`. Read-only evidence is the acceptance target. Product action APIs and advertising stay gated by their own readiness and approval.
