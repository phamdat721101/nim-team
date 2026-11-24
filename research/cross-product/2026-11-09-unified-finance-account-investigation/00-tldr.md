# One product: OpenX Finance across four networks

**Scope upgrade requested by the owner:** XRPL, Arbitrum One, Base and Robinhood Chain are the target networks. This replaces the earlier Base + Solana launch proposal. Solana and Sui remain comparison research, outside the current launch scope. Working name only; no trademark research or product implementation has been performed.

One account helps users understand assets and loans, compare supported actions, review exact costs, approve through their wallet and track the outcome. AI explains and translates intent; deterministic adapters validate actions. The same capability-aware API serves the app and MCP clients.

| Network | Product role | Honest support boundary |
|---|---|---|
| XRPL native | XRP/issued-asset portfolio, payments, issuer-aware RLUSD and native loan statements when enabled | Native transaction adapter. Current LendingProtocol activation and usable loan objects are not verified by this sweep. No native flashloan route established. |
| Arbitrum One | EVM lending reads and reviewed debt actions | Start with an admitted Aave market; extend Morpho only with a correct per-chain adapter and deployment evidence. |
| Base | EVM lending, canonical-block monitoring and prediction research | Retired Flashblocks assumptions must be removed. Limitless remains a separately qualified prediction venue. |
| Robinhood Chain | Token-policy-aware EVM portfolio and documented lending/RWA research | Mainnet 4663 is distinct from testnet 46630. Morpho documentation does not prove local SDK/service execution support. |

## What changes in the architecture

Three separately configured EVM networks share the adapter interface. Native XRPL has its own asset identifiers, reserve calculation, fee/expiry, signature, submission and validated-ledger reconciliation. An EVM chain ID or generic calldata field cannot represent native XRPL. Privy documents different transaction-support tiers for EVM and XRPL; exact network and wallet features still require validation. [Privy chain support](https://docs.privy.io/wallets/overview/chains)

## Important new XRPL evidence

The Loan object reference requires the LendingProtocol amendment; its current activation did not render. The Batch reference explicitly lists LoanPay, LoanSet and vault operations among currently disabled inner transactions. Therefore the product cannot promise a batched native loan repayment or EVM-style flashloan migration. Any native credit action needs independently verified activation, transaction support, ownership and a standalone approved payload. [Loan reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan); [Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch)

Local code review also found that `XrplWallet.sign()` can call `signAndSend` using a hardcoded testnet in its fallback. This is a source-code reuse blocker, not an observed user transaction. The upgrade requires a separate reviewed sign/submit boundary before production use.

## Onboarding and first release

Public-wallet preview → select a goal → connect an existing wallet or supported embedded account → review an action → approve → track. One user identity can associate multiple accounts, without merging ownership or spendable balances. XRPL onboarding must explain live reserves, issuer-specific assets/trust lines and destination tags when applicable.

All four networks appear in the account and capability registry. Enable reads and transaction preparation per operation only after verification; unsupported operations remain clearly labeled. Begin with Base/Arbitrum lending reads, Robinhood documented-market discovery and native XRPL portfolio/payment preparation. Admit XRPL loan statements and credit actions only when actual feature and loan-object evidence is available.

Flashloans remain optional same-chain operations on reviewed EVM routes. Prediction starts with Base venue research and watchlists visible from every user account; viewing an external-chain market is not native settlement on the user's selected network. Neither feature grants unattended wallet authority.

Customer demand, economics, liquidity, executable routes and production security remain unproven. See [four-network contract](09-four-network-support-contract.md), [architecture](04-architecture-and-capabilities.md) and [validation stages](05-mvp-and-validation.md).

Locked sentence: One account across XRPL, Arbitrum, Base and Robinhood; each operation stays native to its network and is enabled only at its verified capability level.
