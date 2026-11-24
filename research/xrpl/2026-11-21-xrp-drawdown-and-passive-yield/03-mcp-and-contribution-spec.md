# XRPL contribution and MCP integration proposal

**Candidate feature** XRP holder scenario and liquidity report. **Status** Read-only contribution prepared for review. Local AS-SCP dependency spec `SPEC-2026-112101`. Product implementation and procedure adoption are pending owner review.

## Existing support and limits

| Surface | Verified input | Verified output or integration boundary |
| --- | --- | --- |
| Public Flashloan MCP, `xrpl_discover_arbitrage_routes` | Native XRP and exact issued RLUSD identifiers. Hypothetical balance was **10,000 XRP**. | `xrpl_routes` envelope, 4 directional edges, shared validated ledger and expiry. The internal cycle solver sampled 10% of the balance, or 1,000 XRP. Discovery ID `f1d35fb2-e2e3-4931-8222-091baf2810e7`. |
| Public Flashloan MCP, `xrpl_simulate_arbitrage_route` | The unchanged, then-current envelope from discovery. | `ESTIMATE_ONLY`, hypothetical funding, `atomicity_proven:false`, `execution:false`. Simulation ID `53e0a60c-1033-4157-853f-c4554d625fd9`. It replayed two negative estimates at that size. |
| Local HyperMove | Source symbols `XrplReader`, `quoteXrpl` and native simulation dispatch. | Account-backed discovery can read reserves and trust lines. Its separate native dry run supports unsigned `Payment` or `OfferCreate` at the RPC’s own simulation context. It reports applied false. Hypothetical funding cannot override a wallet balance for that mode. |
| Installed flashloan skill `d8fc9d5` | Pinned `flashloan-integration-v1.schema.json`, validated with the skill's installed AJV dependency. | The live response matched the `ExistingProofEnvelope` schema and failed the `Plan` schema. A bogus envelope kind failed. Direct runtime import failed because `@mysten/sui` is missing. A schema pass checks structure; it does not prove signature validity or a running integration. |
| Flare rates | Local private Finance adapter exists and its `upshiftReading` uses the correct custom share-price getter. | The public Flashloan MCP exposed no Finance or Flare capability in the sampled catalog. The historical private Finance read path has separate credentials and a rates digest. Today’s Flare result came from public provider docs and read-only chain RPC. [Prior Finance research](../../flare/2026-11-10-xrp-rates-via-finance-mcp/01-tool-request-and-verification.md) |

BatchV1_1 was enabled at the current RPC sample. Batch supports atomic inclusion only for supported transaction types within a single XRPL batch; the current reference excludes loan, broker and vault types. A prior local “zero-capital” study observed markets on Mainnet and sent a faucet-funded XRP payment on Testnet. This study kept its entire workflow read-only. [Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch) · [Prior receipt context](../../cross-product/2026-11-04-solo-builder-profit-without-capital/10-xrpl-live-zero-capital-execution-proof.md)

## Report input and output contract

- **Inputs** `network`, ledger identity, XRP amount in drops, issuer-qualified counterasset, time horizon, shock prices, valuation currency and explicitly selected benchmark. Optional position source follows consent and trust-line eligibility; start with hypothetical amounts.
- **Market data adapter** Reuse `XrplReader` for exact ledger acquisition and `quoteXrpl` for isolated venue estimates. Keep funded rows, LP balance/reserves, posted fee and quote costs distinct. Separate one-way size scenarios from cycle estimates.
- **Yield adapter** Read FXRP venue asset, on-chain block, base yield, incentives, term, actual exit structure and quote timestamp. The published APY is an assumption until its basis and timestamp are known. The installed local Finance surface already supports typed rate classes.
- **Scenario engine** Return start and end XRP units, stable units, USD-equivalent mark, holding benchmark, LP divergence benchmark, realized fees, estimated fees, incentives and separately funded hedge payout. An optional derivatives evidence packet must carry venue, instrument, currency, settlement reference, strike, expiry, contract size, premium and exposure.
- **Workflow result** Expose `observation`, `estimate`, `stale`, `unsupported` and `incomplete`. Keep market timestamps and issue/expiry fields exact. Staleness may prevent a current quote while preserving historical replay. Missing estimates remain unknown. Bind public evidence to its ledger hash and never relabel it as a verified executable plan.

For the MCP, propose a dedicated holder-report reader after the standalone fixture is reviewed. It should read market evidence from the existing XRPL endpoints, then calculate end-user scenarios in a separate stage. The installed skill can present the output through a new read-only adapter or an explicitly versioned sidecar. Keep both pinned v6 and integration v1 prefixes intact during the proof-of-concept. The skill’s existing EVM types and execution admission remain separate interfaces.

## Acceptance checks

| Case | Expected evidence |
| --- | --- |
| Issuer mismatch, XRP drops mismatch or mixed ledger | Reject the input and identify the mismatched field |
| Book depth exhausted or expired proof | Mark insufficient depth or stale; preserve size and observed time |
| 30-day −30% XRP and 4% APY | Token units rise 0.32%, model USD return is −29.77% before costs |
| 50/50 LP at −30% | Fee-free model returns −16.33% versus −15% for matched inventory |
| Two native cycle estimates | Show both negative amounts with hypothetical funding and estimate status |
| Reduced protective instrument size, expiry or missing venue charge | Report unhedged portion or unknown net proceeds |
| Supported public envelope passed to `Plan` | Contract validator rejects it |
| Flare vault reports no ERC-4626 standard totals | Read documented adapter methods, preserve the source errors and mark an APY unavailable without a second valid checkpoint |

## Upstream path

1. **XRPL Developer Portal or SDK example.** Present the offline fixture and verified Python replay as a self-contained example. Ask maintainers where to place an issuer-bound AMM and funded CLOB exit example. Add a second fixture with a partially funded offer, exhausted depth and a changed ledger. Use `amm_info`, `book_offers` and the existing LP-token tutorial as the reference surfaces. [Docs contribution guide](https://xrpl.org/resources/contribute-documentation) · [AMM RPC](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/path-and-order-book-methods/amm_info)
2. **Wallet integration.** Stage an OpenX position card and a HyperMove read-only scenario endpoint. n-payment should own issuer-bound XRP/RLUSD amounts and receipts. Keep portfolio tax lots, customer eligibility and reserves outside report calculations unless verified by the integrating wallet.
3. **Flare and future native lending.** Add an adapter for exact FXRP identity, redemption and actual withdrawal terms only after a second pinned observation and a scope review. Native credit can join the report after relevant amendments and an identified vault are active. The November 25 reset changes the persistence of XRPL test data. [XRPL reset](https://xrpl.org/blog/2026/testnet-devnet-reset)
4. **Distribution and evaluation.** Ask wallet maintainers to review two tasks with the fixture. A holder should identify which product keeps XRP units and which reduces USD exposure, then explain how fees change a sized exit. OverGuild can turn an accepted example into a builder walkthrough.

**Local submission draft.** “Could the docs include an issuer-aware example that values the proportional assets in an XRP/RLUSD LP position and estimates a sized exit at the same validated ledger? The attached offline fixture compares a funded order book with the AMM, displays trading fees separately from returns, and exercises a depth-exhaustion failure. It uses public read methods only.”

Current competing interfaces already show rates or portfolio statistics. The narrow contribution is a portable evidence and modeling example. The largest risks are price-source confusion, gross versus net yield conflation, mismatched ledgers, inaccessible hedge markets and stale exits. Address them with source timestamps, unit tests in the replay, expiry or missing-data statuses, UI disclaimers scoped to the displayed case, and a trader-size benchmark. Confirm account demand before expanding past the read-only example.
