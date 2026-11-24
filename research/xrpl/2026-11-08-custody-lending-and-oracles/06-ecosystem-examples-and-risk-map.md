# Current ecosystem examples and risk map

This is a selected mechanism comparison, not a complete ecosystem census. Provider statements are labeled as such; no deposits, wallet connections or paid services were used.

| Example | Verified description | Boundary |
|---|---|---|
| Native XRPL primitives | Current docs define Vault/LoanBroker/Loan and Oracle; live node distinguishes activation | Native lending disabled; Oracle enabled at capture |
| Ripple Custody | Wallet and institutional custody software, MPC/HSM options, governance and orchestration | Vendor key-control claims do not eliminate token-issuer or borrower risk |
| Doppler | Current page describes XRP/RLUSD vault products, CeDeFi/onchain strategies, arbitrage/basis trading; 4 November post describes off-exchange settlement including Ceffu | Strategy/custody product description, not proof of native Loan objects; provider-reported operating model |
| Xaman Flare xApp | Wallet's February article describes XRPL signing linked to Flare Smart Accounts/FAssets and external functionality | XRPL signing does not make Flare execution native XRPL lending |
| XRPL EVM | Current docs identify a standalone Ethereum-compatible Cosmos-SDK chain | Contracts, bridges, wrapped assets and oracle security require separate verification |

Sources: [XRPL lending](https://xrpl.org/docs/concepts/tokens/lending-protocol), [Ripple](https://ripple.com/products/custody/), [Doppler](https://doppler.finance/), [Doppler OES](https://blog.doppler.finance/blog/risk-management-by-design-dopplers-approach-to-off-exchange-settlement), [Xaman](https://xaman.app/blog/flare), [XRPL EVM](https://docs.xrplevm.org/).

## Doppler demonstrates why withdrawal and custody details matter

The provider's page says withdrawals can be requested at any time but execute after a **7–8 day period**. The 4 November source describes assets held under a separate custody/settlement arrangement supporting trading at exchanges, with institutional controls and continuing market, operational and counterparty risk. This is a different system from a purely native vault redeeming available on-ledger assets.

Its initial webpage displayed zero-valued TVL/APY widgets. Those are not treated as measured zero TVL or a current yield quote: the source was a UI capture, not a verified data-API result. Its reserve, audit and safety claims are provider claims; no audit or reserve reconciliation was independently completed here.

## The risk does not disappear when moved between layers

| Layer | Key risk | Evidence needed |
|---|---|---|
| Token issuer | Backing, redemption, freeze and clawback | Issuer terms, configured flags, actual redemption behavior |
| Custody | Compromise, authorization errors, unavailable recovery | Architecture and recovery tests; key/policy ownership |
| Credit | Borrower loss and inadequate cover | Underwriting, debt state, legal terms, realized recoveries |
| Oracle | False, correlated, stale or incorrectly mapped data | Publisher identity, methodology, timestamp and source checks |
| Liquidity | Assets valued but unavailable to pay redemptions | Phase, AssetsAvailable, asset sale/redemption constraints |
| External execution | Bridge, contract, verifier or settlement failure | Exact chain, deployment, permissions, upgrade and recovery paths |

## Quality review and scope

Research findings use evidence classes rather than commercial product scores. No product sprint, weighted revenue pipeline, exclusivity claim or approved contribution procedure is proposed here. Applying a 15-frame startup score would not establish whether the technical explanation is correct.

Real concerns are activation drift, version-confused vault accounting, stale-data acceptance, incomplete custody/issuer authority mapping, and misclassifying an XRP-facing external product as native execution. Source captures and live observations address these within the stated scope. A complete legal or security assessment of any provider remains outside it.

Laguna's identity was unresolved during the initial blocked discovery. The user subsequently supplied @uselaguna, and the [account follow-up](08-laguna-identity-and-credit-model.md) establishes its announced stablecoin fixed-income/credit direction. Its exact implementation remains unverified. A missing search result is not evidence of nonexistence, and the official directory's default category view cannot establish comprehensive coverage.
