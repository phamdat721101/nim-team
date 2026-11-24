# Use the available Flashloan MCP with XRPL lending research

| Operation on the connected public MCP | Verified use |
| --- | --- |
| flashloan_capabilities | Public v3 lists XRPL and reports execution disabled. The chain-capability array omitted a dedicated XRPL row, so discovery used the advertised tools. |
| xrpl_discover_arbitrage_routes | XRP and issuer-qualified RLUSD returned four market edges at validated ledger 108,497,661 with hypothetical balances. |
| xrpl_get_holder_report_v1 | The routed envelope produced separate 1,000 XRP exit estimates of 917.9219871713128 RLUSD from the AMM and 920.3468072600844 RLUSD from the funded order-book estimate. Network fees, issuer transfer costs and account eligibility were unavailable. |
| flashloan_rlusd_devtools_v1 | Verified an existing 89.460958635 RLUSD Payment at ledger 108,471,718 with scope xrpl_payment_only. Increasing the expected amount by one billionth returned RECEIPT_MISMATCH. |
| xrpl_simulate_arbitrage_route | Public unsigned Payment and OfferCreate support is documented by the November 21 probe. The public tool did not advertise a native LoanPay capability in this run. |

[Live request IDs and replay evidence](evidence/public-tooling.json) · [Previous public replay and exact input](../2026-11-21-xrpl-lending-mcp/05-xrpl-community-terminal-demo.md)

## Use the two sequences where they fit

1. **Liquidity or ordinary RLUSD receipt:** Call public capabilities. Use XRPL route discovery and pass the complete fresh envelope to the holder report. For a Payment receipt, bind the expected issuer, destination, amount and any tag to the intended invoice.
2. **Native lending:** Confirm the feature flags for the exact network. Use a validated borrower, loan, broker and vault view. The local authenticated Finance implementation registers finance_preview_xrpl_loan_pay_v1 and finance_verify_xrpl_loan_pay_v1 behind FINANCE_XRPL_LOAN_PAY_V1. The November 21 local Devnet probe simulated late and regular repayments with different outcomes and applied=false. Availability through a hosted authenticated endpoint still needs a deployment check.
3. **Lifecycle reporting:** The patch helps a reference ingester reflect default status from loan metadata. An eventual reset-era Devnet integration can compare each emitted status with its validated transaction. Ordinary RLUSD Payment verification establishes the separate settlement event.

[Hosted and authenticated coverage](../2026-11-21-xrpl-lending-mcp/04-hosted-agent-retest.md) · [Current Mainnet and Devnet evidence](evidence/networks.json)
