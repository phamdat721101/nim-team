# Evidence ledger and method

**Cutoff:** 7 November 2026. **Primary task:** explain the history, technical changes, economic changes, and present documented position of Chainlink and representative oracle designs.

## Research passes

The work was split into three bounded passes: historical milestones; technical mechanisms and alternative designs; current business/institutional claims. Browser acquisition used the gstack host. Local extraction used macOS PDFKit without Docker or new packages. The original 2017 and 2021 papers were downloaded through the browser from their own source origin after cross-origin fetches failed, then extracted locally. Their PDFs remain in ignored task storage; only extracted text is archived here to avoid adding binary files.

Local memory was queried before acquisition. Broad recall returned unrelated Arbitrum material and earlier XRPL notes; those were excluded as historical evidence. Identifier-aware BM25 was used for prior error lessons. AS-SCP overview and graph were attempted; a Markdown candidate had no traversable edges and could not hydrate to a symbol range. Local partial-file reads supplied only context; external sources supply substantive history. No absent graph result was interpreted as absent real-world evidence.

## Dated Chainlink publications

These dates are extracted from the article's visible publication header. They date the publication, not every later-edited sentence. This is especially important for CRE and SVR.

| Date | Publication | Archived capture |
|---|---|---|
| 2019-01-17 | [Town Crier and Chainlink: Enriching the Function of Blockchain Oracles](https://chain.link/blog/town-crier-and-chainlink) | verified-announcements.json |
| 2020-10-22 | [Chainlink VRF Now Live on Ethereum Mainnet](https://chain.link/blog/chainlink-vrf-now-live-on-ethereum-mainnet) | history-additions.json |
| 2021-02-24 | [Chainlink Achieves Major Scalability Upgrade With Launch of OCR](https://chain.link/blog/off-chain-reporting-live-on-mainnet) | verified-announcements.json |
| 2021-08-05 | [Chainlink Automation Is Now Live on Mainnet](https://chain.link/blog/chainlink-automation-is-now-live-on-mainnet) | history-additions.json |
| 2022-09-28 | [Introducing Chainlink Build](https://chain.link/blog/chainlink-build-program) | verified-announcements.json |
| 2022-12-06 | [Chainlink Staking v0.1 Early Access Is Now Live](https://chain.link/blog/chainlink-staking-early-access-now-live) | verified-announcements.json |
| 2023-06-21 | [Chainlink Economics 2.0: One-Year Update](https://chain.link/blog/chainlink-economics-2-0-one-year-update) | verified-announcements.json |
| 2023-07-17 | [CCIP Officially Launches on Mainnet](https://chain.link/blog/ccip-mainnet-early-access) | verified-announcements.json |
| 2023-09-15 | [Bringing Capital Markets Onchain With DTCC and Chainlink](https://chain.link/blog/dtcc-chainlink-collaboration-capital-markets) | verified-announcements.json |
| 2023-10-02 | [Chainlink Data Streams: Low-Latency Oracles for DeFi](https://chain.link/blog/data-streams-mainnet) | verified-announcements.json |
| 2023-11-28 | [Chainlink Staking v0.2 Is Now Live](https://chain.link/blog/chainlink-staking-v0-2-now-live) | verified-announcements.json |
| 2024-04-24 | [Announcing CCIP General Availability](https://chain.link/blog/ccip-general-availability) | verified-announcements.json |
| 2024-10-30 | [Introducing Chainlink Runtime Environment (CRE)](https://chain.link/blog/introducing-chainlink-runtime-environment) | verified-announcements.json |
| 2024-12-23 | [Introducing SVR: A Chainlink-Powered MEV Recapture Solution For DeFi](https://chain.link/blog/chainlink-smart-value-recapture-svr) | verified-announcements.json |
| 2024-12-30 | [Chainlink’s Leading Role in Capital Markets and DeFi - 2024 Highlights](https://chain.link/blog/chainlink-2024-highlights) | history-additions.json |
| 2025-01-24 | [Chainlink in 2025: The Final Stage of Blockchain Adoption Is Underway](https://chain.link/blog/chainlink-2025) | history-additions.json |
| 2025-08-07 | [Introducing the Chainlink Reserve: A Strategic LINK Token Reserve](https://chain.link/blog/chainlink-reserve-strategic-link-reserve) | verified-announcements.json |
| 2025-11-04 | [Chainlink Runtime Environment Now Live, Unlocking the Full Capabilities of Onchain Finance](https://chain.link/blog/chainlink-runtime-environment-now-live) | verified-announcements.json |
| 2026-09-30 | [Chainlink Fulcrum: Connecting Institutions to Onchain Financing](https://chain.link/blog/introducing-chainlink-fulcrum) | verified-announcements.json |
| 2026-10-26 | [Chainlink CustodySync: Connecting Institutional Capital to DeFi](https://chain.link/blog/introducing-chainlink-custodysync) | verified-announcements.json |
| 2026-10-29 | [Introducing Chainlink 24/7: Always-On Market Data for RWAs](https://chain.link/blog/introducing-chainlink-24-7) | verified-announcements.json |

Machine-readable companion: [timeline.json](timeline.json).

## Original papers and current documentation

| Source | What it establishes | Limit |
|---|---|---|
| [2017 original](https://research.chain.link/whitepaper-v1.pdf) | Authors; 4 September 2017 date; original architecture and goals | Proposed design, not implementation inventory |
| [2021 original](https://research.chain.link/Chainlink-Whitepaper-Next-Steps-in-the-Evolution-of-Decentralized-Oracle-Networks.pdf) | 15 April 2021 date; DON/hybrid contract vision | Broad roadmap does not prove simultaneous rollout |
| [Ethereum whitepaper](https://ethereum.org/en/whitepaper/) | Oracle-dependent use cases predate Chainlink | Not evidence of a specific oracle's deployment |
| [SIP-6](https://sips.synthetix.io/sips/sip-6/) | June 2019 update-ordering concern | Does not identify its oracle as Chainlink; mixed status text |
| [OCR](https://docs.chain.link/architecture-overview/off-chain-reporting) | Current description of report formation/verification | Deployment configuration remains service-specific |
| [SmartData](https://docs.chain.link/data-feeds/smartdata) | PoR, NAVLink, SmartAUM categories | Published data alone is not solvency or legal title |
| [CRE](https://docs.chain.link/cre) | Current workflow interface/capabilities | No claim all networks/capabilities are supported |
| [CCIP](https://docs.chain.link/ccip) | Current v2 docs and feature descriptions | Not a deployment-specific security audit |
| [Automation](https://docs.chain.link/chainlink-automation) | Explicit 2026 deprecation dates | Old examples remain visible below the warning |
| [Pyth](https://docs.pyth.network/pro/use-prices-on-blockchain) | Pro/Core interfaces and 26 August 2026 transition | Not a full early company history |
| [RedStone](https://docs.redstone.finance/docs/introduction) | Current three-layer offering | Adoption/performance counts are provider claims |
| [UMA](https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work) | Proposal, challenge, dispute mechanism | Parameters and product integrations vary |
| [Chronicle](https://chroniclelabs.org/) | Current financial verification offering | No independent audit of its headline metrics |
| [API3](https://docs.api3.org/oev/) | Current OEV methods and distribution model | Not a universal historical auction design |

## Retrieval failures and safeguards

- The old blog domain redirects to chain.link. The obsolete WordPress REST search endpoint returned a homepage with HTTP 200. That was not a successful search response.
- Google returned a challenge; other search attempts were unhelpful. Challenge pages containing client identifiers were not archived with research evidence.
- The guessed migrated 2019 mainnet article returned 404. Exact launch-day verification remains open; a missing page is not evidence that the launch did not occur.
- Direct Swift source access returned 403; the linked DTCC Smart NAV PDF returned 404. Pilot discussion therefore cites Chainlink accounts and is labeled provider-reported.
- Some navigation batches reported browser health/busy errors. Those were not interpreted as page contents. Direct browser commands and minimal text capture succeeded afterward.
- Press pages for CCIP 2.0 and the Polymarket expansion yielded headings/subtitles only. The captures support those limited statements, not hidden feature detail or audited volume.
- No independently audited service revenue, current oracle market share, incident census, or comprehensive competitor founding timeline was established.

## Evidence, inference, and changed state

Observation: a named source publishes a dated description or current capability. Inference: the causal growth model, integration advantage, and candidate contribution opportunities. Inferences remain provisional in memory. No procedure or rule was activated; owner approval is required before turning learning into operating policy.

Immutable source archive and content hashes: [manifest](../../../_ingest/oracle-protocols/2026-11-07-history/manifest.json). This source set is sufficient for the report's scoped claims, not a claim to exhaust every oracle protocol or every Chainlink release.
