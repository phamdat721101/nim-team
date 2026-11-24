# Sources, method and open questions

## What was refreshed

All substantive external captures in this session were acquired on 8 November 2026 using **gstack headless mode**. Browser `feature`, `server_info`, `tx`, `ledger_entry` and `get_aggregate_price` operations were read-only. No wallet connection, seed, signature, transaction submission, Docker instance or native lending execution was used.

There are **14 archived acquisition files**, including multi-page documentation captures. The [immutable manifest](../../../_ingest/xrpl/2026-11-08-custody-lending-oracles/manifest.json) records SHA-256 hashes and byte counts. Article publication dates and acquisition time are separate.

| Capture | Source and scope |
|---|---|
| mainnet-rpc.json | `wss://xrplcluster.com`: feature and server state at capture |
| amendments-tracker.json | [XRPScan](https://api.xrpscan.com/api/v1/amendments): independent tracker |
| native-core.json | XRPL lending, vault, oracle, OracleSet, aggregate API, multisign and amendment references |
| native-details.json | Loan, LoanBroker, Vault, LoanSet, LoanManage, domains, keys, authorization and freezes |
| credit-overview.json | [Institutional credit](https://xrpl.org/docs/use-cases/defi/institutional-credit-facilities) |
| live-oracle-example.json | Documentation-linked historical transaction and a current validated Oracle object |
| live-aggregate-stale-example.json | Same-ledger query demonstrating relative time filtering |
| ripple-custody.json / custody-details.json | [Custody product](https://ripple.com/products/custody/), variants and dated custody article |
| doppler.json / doppler-settlement.json | [Provider](https://doppler.finance/) and its 4 November OES article |
| xaman-flare.json | [Wallet flow](https://xaman.app/blog/flare): signing versus execution |
| xrpl-evm.json | [Separate-chain documentation](https://docs.xrplevm.org/) |
| ecosystem-directory.json | [Official directory](https://xrpl.org/about/uses), default category-filtered view |

## Recall and tooling boundaries

Local knowledge query→hydrate supplied prior native lending definitions and dated activation evidence. Identifier-aware BM25 over agent-support and lessons logs surfaced the exact-citation lesson and the earlier custody/discovery omission. AS-SCP overview→graph→hydrate was attempted; the Markdown candidate had no traversable edges and no resolvable symbol range. Partial local reads supplied context, not fresh network facts.

The browser initially lacked its headless runtime. A custom browser path was found to apply to the headed launch path only. The user then explicitly required headless-only operation. The missing headless shell was installed with approval and the research proceeded in launched/headless mode; no headed browser was used for source acquisition. Earlier failed launch attempts were not source evidence.

Google returned a challenge and Brave returned a rate-limit/bot check. Those were not archived as factual project evidence, and challenge-page client identifiers were not copied into the research archive. Laguna was unresolved in that initial pass. A later [account follow-up](08-laguna-identity-and-credit-model.md), using the user-supplied @uselaguna identifier, resolves identity and archives dated account posts through explicit public-reader/mirror adapters. Implementation verification remains open; no claim of comprehensive protocol discovery is made.

## Important documentation limitations

- Amendment labels in asynchronously fetched docs show “Loading”; they are not activation checks. Direct mainnet feature and tracker captures supply state instead.
- General lending text retains an instant-interest default example while V1_1 text specifies cash-basis vaults. Use explicit version context.
- The LoanBroker cover-account note conflicts with other conceptual wording and its own pseudo-account field. Exact account flows need pinned source and node execution before production use.
- Native Oracle Provider strings are arbitrary, not authenticated brand identity.
- A single stale oracle sample is a real counterexample to relying only on relative aggregation freshness, not a statistical assessment of all publishers.
- Provider product pages do not independently establish reserve sufficiency, audit quality, assets under management, safety or recurring revenue.

## Open questions

1. Which publishers maintain current, independently attributable native Oracle feeds with usable service commitments and independent underlying sources?
2. How will exact mainnet activation and deployment versions change the native lending rollout?
3. What pinned core behavior resolves the identified documentation ambiguities?
4. Which external custody/credit arrangements have verifiable collateral control, liabilities and default-recovery evidence?
5. For the now-identified @uselaguna project, what legal entity, product terms, custody arrangement, oracle methodology and execution model support its announcements?

## Learning candidate for owner review

The reusable candidate is to keep **authorization, asset claim, credit obligation, data validity, data freshness and execution network** as separate evidence fields. In particular, a validated ledger and successful aggregate response do not imply timely market data. This remains a proposed learning; no canonical prompt, procedure, rule or application adapter was activated.

Generated session artifacts include [feature-snapshot.json](feature-snapshot.json) and [oracle-freshness-observation.json](oracle-freshness-observation.json). Verification checks source hashes, request/response linkage, calculations, citations, local links, index baselines and offline rendering. Those checks do not certify external providers or execute native lending.
