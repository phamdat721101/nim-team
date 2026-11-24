# Decision and next proof

**Extend `flashloan_rlusd_devtools_v1` with three proposed actions** for native XRPL RLUSD into Base and Ethereum. Use quote-only provider calls, status lookup, and a combined receipt check. Start with Base USDC, then test Ethereum USDC and the official RLUSD output on each chain. The initial release has no signing, transaction submission, or flashloan funding dependency. [Squid architecture](https://docs.squidrouter.com/additional-resources/architecture) · [Current MCP verification](../2026-11-19-rlusd-relayer-intent-business/06-developer-tool-verification.md)

| Question | Evidence on November 19 |
| --- | --- |
| Does Squid support the pattern? | Squid describes an off-chain RFQ, destination payment by the winning market maker, and TEE-verified release of funds on the source chain. It announced RLUSD across native XRPL, Base, Ethereum, Optimism and more. |
| Do the public examples show this route? | The examples establish the native XRPL chain ID, the RLUSD currency-plus-issuer identifier and XRPL-to-EVM status lookup. The observed outbound cross-chain example spends XRP. The RLUSD example receives RLUSD on XRPL. |
| Did an exact live quote work? | The fresh `quoteOnly` request returned HTTP 400 `UNAUTHORIZED` for missing `x-integrator-id`. There is no verified quote, order, or fill for the requested direction in this session. |
| What can the existing MCP reuse? | The public catalog, admission and strict response envelope, source and destination RPC adapters, canonical XRPL `delivered_amount` checks, and EVM receipt and finality checks. The existing DEX quote remains a destination benchmark. |

[Squid RLUSD launch](https://www.squidrouter.com/blog/squid-powers-ripple-USD-cross-chain) · [XRPL origin example](https://github.com/0xsquid/examples/blob/8d15f99f6fbceea85cce43ca891bcdf841889d9e/V2/api/xrplToArbitrumSwap/src/index.ts) · [Issuer-qualified RLUSD example](https://github.com/0xsquid/examples/blob/8d15f99f6fbceea85cce43ca891bcdf841889d9e/V2/api/baseToXrplSwap/src/index.ts) · [Read-only probe](./01-mcp-upgrade-spec.md#current-evidence)

**First upstream contribution.** Correct the XRPL sample’s status classification and poll deadline. It can end on a non-success state and print that the swap was fully confirmed. A separate contribution can add XRPL-issued RLUSD as input and publish sanitized quote and status fixtures after Squid confirms the format. [Contribution plan](./02-squid-contribution-map.md)

**Release criterion.** A real provider order must identify the exact issuer, chain, output contract and recipient and link an XRPL source payment with a finalized EVM transfer. Capture a quote and a provider-approved historical success fixture before considering a funded test.
