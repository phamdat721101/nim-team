# Ecosystem map: product, execution and trust boundaries

| Layer / example | Product being built | Execution / dependency | Openness established here |
|---|---|---|---|
| Native XRPL | Payments, trustline assets, order books, AMMs, tokenization | Native transaction engine; per-feature amendment state | Public core implementation and standards |
| Xaman / Xaman Swap | Wallet distribution, xApps, route selection, review/sign flow | Native swaps on XRPL; user signs | Public app source; custom dual license. Do not assume unrestricted commercial reuse |
| Ripple Mint | Institutional RLUSD issuance, redemption and reconciliation | Issuer/API/onboarding/fiat operations plus supported chains | Public documentation; no OSS backend verified |
| t54 x402-secure | SDK/proxy for payment context and risk checks | Facilitator, evidence binding and Trustline service | Apache-2.0 public repository; no full hosted-risk-stack publication established |
| t54 Claw Credit | Agent credit for paid services | Identity, spend behavior, repayment and provider underwriting | Public docs and SDK surface advertised; complete underwriting implementation not reviewed |
| MPT Generator / account configurator | Asset-issuance tooling and sample UI | Issuer settings, metadata, transaction construction and signatures | Publicly documented sample tooling; a generated token alone does not establish offchain asset backing |
| Native credit facilities | Vaults, loan brokers, first-loss cover, credentials and domains | LendingProtocol family and other amendment dependencies; underwriting | Public designs/tutorials; landing page still shows coming soon/open for voting |
| Flare XRPFi Yield / earnXRP | XRPL wallet entry into a yield strategy | XRPL signing; Flare/FAssets/Smart Accounts and Upshift execution | Cross-chain product, not native XRPL lending; full strategy source not reviewed |
| XRPL EVM Sidechain | Ethereum-compatible dApps, ERC-20s and Solidity products | Separate Cosmos-SDK-based standalone L1 with XRP gas | Separate software and network; not native XRPL execution |
| XRPL Commons | Education, skills, developer programs and contribution rewards | Community tooling and program operations | MIT developer-skill repository; GLOW has its own eligibility/curation |

Sources: [Xaman Swap](https://xaman.app/blog/swap), [Ripple Mint](https://ripple.com/insights/ripple-mint/), [t54](https://www.t54.ai/x402-secure), [MPT guide](https://xrpl.org/docs/use-cases/tokenization/creating-an-asset-backed-multi-purpose-token), [Credit guide](https://xrpl.org/docs/use-cases/defi/institutional-credit-facilities), [Flare integration](https://xaman.app/blog/flare), [EVM docs](https://docs.xrplevm.org/), [GLOW](https://glow.xrpl-commons.org/).

This is a curated architectural map, not an exhaustive protocol inventory or a ranking by users/TVL. Orchestra and Soil were not successfully inspected during the browser interruption and remain unreviewed in this session. Sologenic, Ondo, Archax and other ecosystem projects need separate primary-source work before making fresh architecture or adoption claims.
