# Build with Across across all 13 workspace products

Product presence was refreshed locally on 2026-11-22. Eight products had source checkouts and five were missing locally. The “available” label refers to checkout presence. These are proposed applications. [Workspace product inventory](../../../_brain/product-state.md)

| Product | Priority and availability | Across feature and proposed work | First acceptance test |
|---|---|---|---|
| **HyperMove** | P0 · available | Read-only MCP tool for route evidence and transfer receipts. Use v1 capabilities and status through a server-side adapter when access is available. | Read fixture states for a native-USDC route. Withhold verified delivery when the destination chain, token, recipient or amount mismatches. |
| **n-payment** | P0 · available | Share a typed USDC transfer receipt and quote observation for wallet funding. Keep the bridge transfer separate from the x402 or MPP purchase and its verification. | Match source deposit, destination proof and service invoice independently. Replay expiry and native-USDC versus USDC.e. |
| **test-payment** | P0 · available | Reference demo that shows route eligibility, an expiring offer, source submission and destination delivery. Replay a paid API invoice separately. | Fixtures cover success, pending, refund, stale quote and missing destination evidence. |
| **openx-rollover** | P1 · available | Add projected cross-chain transfer cost, output floor and time-to-delivery to a read-only rollover comparison. Explore EVM destination actions after route proof. | Compare a same-chain operation with a cross-chain case that includes wallet gas, transfer fees and delayed delivery. |
| **payment-skill** | P1 · available | Surface the n-payment receipt and quote-only preview through existing agent hosts. | A quote-only call returns expiry and route evidence without exposing credentials or producing a signing request. |
| **agent-payment** | P1 · available | Add a treasury funding preview for agent wallets, including required wallet operations and available refund paths. | Unpriced routes and unsupported operations produce typed results and leave wallet state unchanged. |
| **OpenX** | P1 · available | Distribute a route-health or transfer-receipt workflow and show its dated sources. | Listing and receipt export identify provider, timestamps and fallback state. |
| **OverGuild Page** | P1 · available | Teach the difference between a registry row, a price and delivery proof via a Base–Arbitrum lab using fixtures. | Learner can explain the outcome and distinguish native USDC from USDC.e. |
| **OpenX-S** | Watch · missing locally | The EVM receipt UI can be referenced as an external receipt. Keep Stellar-native settlement tied to separate Stellar evidence. | Require independently documented Stellar capability and verified native delivery before promoting an Across Stellar lane. |
| **Kinetic (signal)** | Watch · missing locally | Consider funding a supported EVM user wallet while Kinetic continues on its own chain. | Verify the exact chain and token tuple before treating any Somnia or other Kinetic deployment as supported. |
| **brain-skill** | Watch · missing locally | Ingest API, release and market evidence into a dated research index. | A newer snapshot supersedes only the exact metric, scope and methodology. |
| **openx-builder-skill** | Watch · missing locally | Package receipt and route replay fixtures as an OpenX builder example. | Compile schema and replay locally before any publication. |
| **openx-deep-research-analyst** | Watch · missing locally | Combine market observations, provider status and cited native receipts into a treasury review. | Every metric shows its scope, observation time and source. Missing data stays explicit. |

## First slice

**Customer job.** A wallet operator or agent-platform support team can answer whether a particular transfer can be priced and where the funds are, without opening multiple dashboards.

**Sequence.** Replay the Base 8453 → Arbitrum 42161 native-USDC case and compare it with the Arbitrum USDC.e row. Add an authenticated v1 capability and quote capture after an approved read-only credential is available. Reconcile a known historical or explicitly authorized execution using its own source and destination receipts. Keep destination delivery and provider settlement distinct.

**Receipt.** Store API generation, provider, rail, exact asset IDs, directions and integer amounts, limits, output floor, fees, expiry, provider state/reason, identifiers for source, destination and refund evidence, and observation time. Track destination finality independently and mark repayment or settlement unknown until verified.

**Acceptance.** Cover stale quotes, wrong token, wrong recipient, low output, duplicate/out-of-order webhook events, pending origin-funded transfers, refund, and provider-completed with missing destination evidence. Replay HTTP 401/429 as availability states. The initial slice does not sign or submit transfers. Evaluate native delivery proof before any treasury automation.

**Next after the first slice.** Compare net received, wallet gas, completion, time to delivery and recovery for Base → Arc USDC and a Robinhood USDG route across the rails that can actually quote them. Keep the $50M announcement out of UI constraints until a matching quote confirms the applicable limit. Evaluate a read-only EVM destination-action simulation only after those checks.

**Source anchors for the candidate spec.** HyperMove’s current checkout exports `getTool` for MCP tool lookup. n-payment exports `createPaidMcpServer` for serving paid MCP tools. These are existing extension points. The candidate Across tool, provider adapter and receipt schema are future work.
