# Build opportunities for the current portfolio

The November 20 product-sync summary found eight local Git repositories and five missing checkout paths. Checkouts identify implementation targets. The connected HyperMove MCP was `flashloan.public.v3` with `execution:false`. It advertised Base and Arbitrum research, snapshot and quote, and marked Robinhood unsupported in those lanes. The prior local RLUSD tool is absent from the hosted catalog. Product proposals remain provisional. [Product mirror](../../../_brain/product-state.md) · [Network evidence](./01-network-evidence.md)

| Product | Local state | Scoped next build and evidence |
| --- | --- | --- |
| n-payment | Local | Reuse the Base Morpho read entry point for a market report. Check token decimals and report raw amounts and validated timestamps. Add a test payment only after the report works. |
| HyperMove | Local | Extend the existing research MCP response with Blue liquidity, Midnight maturity/depth, and freshness signals. Publish a capability only after route and environment fixtures pass. |
| OpenX | Local | Build a Base statement comparing one specific Blue market and one Midnight book. The output distinguishes available liquidity, borrow-side depth, maturity and eligibility. |
| OpenX-S | Missing | Reuse the evidence schema after the Stellar checkout is available. A Stellar implementation has its own asset and market registry. |
| Kinetic (signal) | Missing | Prototype calendar and stage alerts for XRPL Testnet reset, governance or Morpho maturity. Verify scoped expiry, source IDs and deduplication when the repo is available. |
| openx-rollover | Local | Compare read-only exits from a Base variable loan and a fixed-term market. Model maturity, exit cost and gap when withdrawable liquidity is insufficient. Keep actor-specific outcomes gated. |
| brain-skill | Missing | Add a dated market observation reader to the existing nim query→hydrate pattern after repository recovery. |
| openx-builder-skill | Missing | Create examples for Blue versus Midnight identifiers and rollover prerequisites. Compile against published SDK contracts after locating the checkout. |
| payment-skill | Local | Add market-report output fixtures with stale quotes, decimal mismatches and Robinhood raw versus multiplier-adjusted price bases. |
| agent-payment | Local | Add chain and issuer/contract receipt fields to a demand test for paid market reports. Verify replay behavior with sandbox inputs. |
| test-payment | Local | Use the Base Sepolia example to exercise HTTP payment retries against an identical idempotency key. |
| openx-deep-research-analyst | Missing | Design a source packet containing catalog delta, official product status and validated operation evidence for each in-scope network. |
| OverGuild Page | Local | Prepare a builder walkthrough comparing credit on Base and stock-token statements on Robinhood. Link the Squid contribution as an upstream example and submit public copy for review. |

## Pilot order

1. **Base read-only credit readiness.** Reuse the existing n-payment Blue reader for one exact market and integrate the response into OpenX/HyperMove. Add a separate Midnight adapter for maturity/order books. Acceptance is three deterministic comparisons that distinguish units, latest RPC block, indexed block, and availability. Confirm catalog entries with absent depth remain visibly limited. This is an existing-product upgrade.
2. **Robinhood stock-token statements.** Choose issuer-confirmed stock addresses and reconcile raw bid/ask, ERC-8056 multiplier and adjusted oracle price for normal, closed and action-adjusted sessions. Demonstrate the 19.29 USDG Blue sample as thin at its stated block, separately from chain-wide USDG.
3. **XRPL RLUSD and Arbitrum receipt evidence.** Preserve read-only XRPL fixtures before November 25. Continue the Squid quote/status work after authorized integrator access. Use Arbitrum’s current RPC behavior as the baseline and add an upcoming sync receipt fixture with a retraction scenario.
4. **Distribution.** If the first report gets operator feedback, test a paid Base USDC read with n-payment. The Arbitrum/RH cohort is a possible distribution path for a relevant pilot. Use documented eligibility and program terms before applying.

The handoff spec is `SPEC-2026-111920` in the local nim compiler. It keys exact source symbols and protects scope. The observed n-payment `MorphoBlueAdapter` declares Ethereum and Base, so Arbitrum and Robinhood REST evidence does not imply those adapters are already shipped.
