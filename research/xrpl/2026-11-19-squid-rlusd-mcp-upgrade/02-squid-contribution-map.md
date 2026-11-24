# Squid and XRPL contribution map

## Public Squid repository inventory

GitHub’s paginated public organization listing returned **11 repositories** on November 19, 2026. I inspected each default-branch tree and compared relevant files, package metadata, or public issues for the main integration repositories. The table pins the Git references reviewed. Repository coverage is public organization-level. It does not include private code or discussions in member-only technical channels. [Squid GitHub organization](https://github.com/orgs/0xsquid/repositories)

| Repository | Reviewed revision | Practical role and contribution |
| --- | --- | --- |
| [examples](https://github.com/0xsquid/examples) | `8d15f99f6fbc` | **Primary.** Public TypeScript examples already cover native XRPL → Arbitrum XRP input, Base → XRPL RLUSD output and same-chain XRPL. Correct the XRPL status loop first. Add a separate quote-only RLUSD output comparison after verifying source units and status. Apache-2.0. |
| [squid-sdk](https://github.com/0xsquid/squid-sdk) | `dcefda0be887` on `main-v2` | Provides route/status transport and SDK metadata. Propose one cross-check of request-ID headers and typed errors after the raw API fixture is captured. npm listed `@0xsquid/sdk@2.13.1`, while this Git snapshot’s manifest says `2.13.0`. The old `api-sdk` URL resolves to this repository. Pin package and source revisions separately. |
| [squid-types](https://github.com/0xsquid/squid-types) | `e494859563bf` | **Second.** Compare the documented status parameters and values with the actual native XRPL response. Propose only the discrepancies supported by a fixture. npm listed `@0xsquid/squid-types@0.1.256`. |
| [widget-integrations](https://github.com/0xsquid/widget-integrations) | `80971498196b` | UI examples and partner integrations. A follow-up could show a wallet selecting native XRPL RLUSD and linking to order evidence. The MCP uses its existing API transport. |
| [assets](https://github.com/0xsquid/assets) | `e15f4a4ea955` | Contains native XRPL and XRPL EVM icons plus an issuer-qualified native RLUSD image. Useful when a visual asset is missing. The tree is image evidence; route eligibility comes from the quote API. Apache-2.0. |
| [audits](https://github.com/0xsquid/audits) | `ca3b87662517` | Historical smart-contract audit reports, including Router, Multicall, and Hub/Spoke. Pin scope when referencing a report. The reviewed index contains no native-XRPL RLUSD TEE flow report. Ask for current scope and reviewed components if needed. |
| [.github](https://github.com/0xsquid/.github) | `532942cf9534` | Organization profile and official channel links. The examples README’s V2 summary omits its XRPL samples. A small navigation change can make them easier to find. |
| [cosmos-contracts](https://github.com/0xsquid/cosmos-contracts) | `12febc638e89` | Cosmos packages and Osmosis router. No dependency for the native XRPL to Base/Ethereum read-only adapter. |
| [extension](https://github.com/0xsquid/extension) | `290c3336e626` | Older extension repository. Public tree has no matching XRPL intent integration files. |
| [doc.zk-evm](https://github.com/0xsquid/doc.zk-evm) | `d5ff2d2521a7` | Fork of zkEVM documentation, outside the proposed route and API changes. |
| [axelar-local-gmp-examples](https://github.com/0xsquid/axelar-local-gmp-examples) | `b0d6b2b33bb1` | Fork of Axelar local GMP examples. Useful historical context for message passing. Squid’s documented RFQ/TEE flow supplies the evidence for this integration. |

[Examples tree](https://github.com/0xsquid/examples/tree/8d15f99f6fbceea85cce43ca891bcdf841889d9e/V2) · [SDK manifest](https://github.com/0xsquid/squid-sdk/blob/dcefda0be8871cb3013bdcc04fd818b0f2a8ee5d/package.json) · [SDK on npm](https://www.npmjs.com/package/@0xsquid/sdk) · [Types on npm](https://www.npmjs.com/package/@0xsquid/squid-types) · [Audit scope](https://github.com/0xsquid/audits)

## First contribution to Squid

**Send a narrow examples issue and PR for status outcomes.** In the pinned native XRPL → Arbitrum API example, the terminal array includes `success`, `partial_success`, `needs_gas` and `not_found`. The function also exits when the 404 retry counter is exhausted. Both paths reach the unconditional line that prints “Swap fully confirmed on Squid API!” Meanwhile, `ongoing` has no total poll limit because only 404 increments its counter. The sample also omits the failure and refund labels exposed in the public types. These observations are from the source. They do not establish production routing behavior. [XRPL status loop](https://github.com/0xsquid/examples/blob/8d15f99f6fbceea85cce43ca891bcdf841889d9e/V2/api/xrplToArbitrumSwap/src/index.ts#L85-L125) · [Published status enum](https://github.com/0xsquid/squid-types/blob/e494859563bf31b1092b95b3666e634eb58580e7/src/status/index.ts)

A local fixture replay ran the pinned poll function in isolation with simulated status and no wallet or network. All six cases completed. The function printed confirmation for `success`, `partial_success`, `needs_gas`, `not_found`, and after 20 consecutive 404s. A sequence of 25 `ongoing` responses kept polling until the 26th response. This is reproducible evidence of example behavior.

| Proposed change | Deterministic proof |
| --- | --- |
| Print confirmation only for provider `success`. Report `needs_gas` and `partial_success` with distinct messages. | Queue each simulated result and check that only `success` prints confirmation. |
| Give polling an overall deadline and recognize documented failure and refund labels. | Repeated `ongoing` and 404 terminate at the same bounded deadline. Explicit refund and failure get separate outcomes. |
| Distinguish “Squid reports success” from an independent receipt check. | A fixture can supply success without a destination hash or valid transfer. The sample describes provider status only. |
| Update the README’s V2 index to link the existing XRPL examples. | Every XRPL sample link resolves at the reviewed revision. |

**Draft title** — XRPL API example reports confirmation after a non-success status

> The native XRPL example prints “Swap fully confirmed on Squid API!” after `partial_success`, `needs_gas`, `not_found`, and after its 404 retry budget runs out. Repeated `ongoing` is also unbounded. Could we make the poller return a structured outcome, give it a total deadline, and print confirmation only for `success`? I can add fixture tests and link the existing XRPL examples from the README.

Keep the second PR separate. Add an XRPL-issued RLUSD → Base USDC quote-only example with zero wallet credentials, decimal-to-wire guidance, request/quote ID handling and narrow types. An approved sanitized fixture should show canonical issuer, destination contract, fee units and stable response fields. Add an Ethereum variant only when the quote is confirmed. Use the fixtures to determine whether a `squid-types` or docs change is needed. The existing open types issue #188 concerns a **different** Chainflip deposit-address shape, so use it as background for how to report a docs/type mismatch. [Example issue list](https://github.com/0xsquid/examples/issues) · [Types issue #188](https://github.com/0xsquid/squid-types/issues/188)

## Official technical channels

| Surface | What to bring |
| --- | --- |
| [Squid integrator quickstart](https://docs.squidrouter.com/getting-started/integrator-quickstart) | Request an integration ID and expected quotas for a read-only MCP adapter. Ask for an authenticated fractional quote and a sanitized linked historical order, plus guidance on test environment, status lookup and refund evidence. |
| [Squid developer Discord](https://discord.gg/squidrouter) | Squid’s docs direct integration questions to its developers channel. Bring the pinned example, request ID from the missing-ID response, exact route tuple, and three narrow questions on amount encoding, quote ID extraction and status correlation. Public invite verified, channel history unreviewed. |
| [Squid GitHub](https://github.com/0xsquid) | Open the scoped poller issue in `examples` after checking duplicates. Use `squid-types` for a confirmed contract mismatch and `squid-sdk` for a reproducible client-specific problem. The reviewed organization listing showed Discussions disabled across its 11 repositories. |
| [Squid support](https://support.squidrouter.com/troubleshooting/an-intro-to-troubleshooting/when-to-contact-support) | Use the support ticket or support channel for an actual stalled transfer. Include public transaction links and request/quote IDs as appropriate. Share credentials and private details only with their intended secure system. |
| [Squid verified channels](https://support.squidrouter.com/getting-started/squid-channels-and-community/squid-verified-channels) | Use the official app and testnet entry points for UX verification. Telegram, X, and the blog provide updates; an integrator response and fixtures determine API behavior. |
| [Squid Scan](https://scan.squidrouter.com/) | Use the trace link supplied by the example as a debugging aid. Record both chain transaction hashes and verify independently with native RPC. |
| [XRPL developer community](https://xrpl.org/community) and [XRPL.js](https://js.xrpl.org/) | Bring provider-neutral XRPL edge cases and validate intent receipt examples with XRPL developers, including partial delivery, issuer qualification, tags and memos. |
| [XRPL Dev Portal](https://xrpl.org/resources/contribute-documentation) | Propose a provider-neutral code sample for validated issued-token payments. Demonstrate exact issuer and currency, decimal amounts, `meta.delivered_amount`, matching destination/tag and the limits of memo-based order correlation. |
| [XRPL Commons Learning Portal](https://learn.xrpl.org/get-involved/) | Share the fixture-backed walkthrough or workshop after maintainer feedback. Use a tutorial that can run without a funded wallet. |

[Squid docs reference to the developers channel](https://docs.squidrouter.com/widget-integration/add-a-widget/stake-widget/installing-the-widget) · [XRPL Dev Portal source](https://github.com/XRPLF/xrpl-dev-portal) · [XRPL partial payment docs](https://xrpl.org/docs/concepts/payment-types/partial-payments)

No issue, message, pull request or transaction was sent. The first PR scope can be reviewed from public source and fixture tests. The route sample depends on authenticated provider evidence.
