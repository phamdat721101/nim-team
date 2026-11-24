# Current stack, news and use cases

All mutable status below is a 2026-11-12 observation. Primary release sources describe software availability; node responses establish the sampled network's capability. A proposed standard does not establish deployment.

## Verified stack

| Layer | Current evidence | Builder implication |
| --- | --- | --- |
| Native consensus and execution | xrpld 3.4.1 from Mainnet, Testnet and Devnet; latest GitHub source release 3.4.1 | Native transaction types and ledger objects, rather than arbitrary Solidity execution on XRPL Mainnet |
| Read infrastructure | Latest [Clio release 2.8.0](https://github.com/XRPLF/clio/releases/tag/2.8.0); open RPC parity work | Record provider, API version, ledger identity and error codes; Clio is an API server, not a validator |
| TypeScript/JavaScript | npm latest xrpl 5.3.0; latest [xrpl.js release](https://github.com/XRPLF/xrpl.js/releases/tag/xrpl%405.3.0) adds LendingProtocolV1_1 support | Package support alone cannot activate lending; installed version and lockfile still matter |
| Python and Java | Active xrpl-py and xrpl4j queues, including codec boundary fixes | Use independent implementations to verify serialization and address fixtures; no latest package version claim made for these SDKs |
| Identity and permissions | Mainnet Credentials, PermissionedDomains and PermissionDelegationV1_1 enabled | Delegation scopes permission; amount budgets and native auto-expiry are not established by this activation |
| Payments, liquidity and escrow | Mainnet BatchV1_1, fixBatchV1_2, TokenEscrow and PriceOracle enabled | Combine supported operations only; token issuer settings and trustline consent remain prerequisites |
| Native credit | LendingProtocol, LendingProtocolV1_1 and SingleAssetVault disabled on Mainnet/Testnet, enabled on Devnet | Build a feature-gated Devnet lifecycle and statement example; do not advertise live Mainnet native credit |
| Confidential assets | ConfidentialTransfer and DynamicMPT disabled on Mainnet/Testnet, enabled on Devnet | Treat confidential credit/token experiments as Devnet/proposal work |
| Agent access | Official [AI tools page](https://xrpl.org/resources/dev-tools/ai-tools) lists Docs MCP, site MCP and developer skills; official [x402 guide](https://xrpl.org/docs/agents/agentic-payments-x402) describes T54's XRP/RLUSD flow | Reuse documented discovery and payment tools; MCP discovery is not wallet authorization or a settlement proof |
| EVM execution | [XRPL EVM documentation](https://docs.xrplevm.org/) describes an independent Cosmos SDK based L1 with Ethereum compatibility and XRP gas | Separate execution-chain IDs, wallets, contracts and bridge lifecycle from native XRPL; no fresh bridge solvency or live DeFi deployment audit performed |
| Wallet integration | XRPL-Labs/Xaman-App and XRPL-Labs/XUMM-SDK queues successfully read | Review existing destination-tag and subscription fixes; application and SDK licenses/boundaries require separate checks |

Native Batch's [current transaction reference](https://xrpl.org/docs/references/protocol/transactions/types/batch) lists loan and vault operations as disabled inner transactions. All-or-nothing is one execution mode, not a guarantee of debt rollover, issuer redemption, default recovery or cross-chain atomicity. This corrects overbroad composition language in the older daily prompt.

## Signals since the previous daily session

| Classification | Signal and date | Evidence | Consequence |
| --- | --- | --- | --- |
| NEW to this research pass | Nov 9 reset notice, still actionable today | [Official reset advisory](https://xrpl.org/blog/2026/testnet-devnet-reset) | Demo and fixture continuity needs a reset boundary; 13 days remain until scheduled date |
| REVERSAL of upstream branch direction | Nov 12 precision issue reopened; 5.x/6.x separation | [#3316 and maintainer comment](https://github.com/XRPLF/xrpl.js/issues/3316) and [revert PR #3587](https://github.com/XRPLF/xrpl.js/pull/3587) | Test released packages separately from main and proposed major changes |
| NEW implementation activity, unresolved | Vault conservation PR updated Nov 12 | [Issue #7690](https://github.com/XRPLF/rippled/issues/7690), [PR #8719](https://github.com/XRPLF/rippled/pull/8719) | Review boundary fixtures; PR is open/unmerged and gated by proposed fixCleanup3_6_0, not deployed protection |
| NEW docs coordination issue | Nov 11 CredentialCreate error mismatch | [Docs #4067](https://github.com/XRPLF/xrpl-dev-portal/issues/4067), [core PR #8716](https://github.com/XRPLF/rippled/pull/8716) | Describe current server behavior and future release behavior separately |
| SUSTAINED | Mainnet lending and vaults disabled, Devnet enabled | Fresh node feature responses | No activation forecast: tracker majority fields are null |
| SUSTAINED | Corporate custody and stablecoin payment themes | Ripple's Oct 21 custody article and Oct 14 Latin America survey | Consider orchestration and reconciliation products; vendor narrative and survey intention are not our customer demand |
| STALE/DROP | Prior RLUSD values, fixed countdowns and x402 cumulative counts | Older prompt has mixed observation dates and no fresh metric query result | Replace with this snapshot or unknown; do not infer growth from incomparable measurements |

The [custody article](https://ripple.com/insights/why-custody-is-the-foundation-of-digital-finance/) emphasizes governance and orchestration. This is vendor-published analysis drawing on a commissioned report. The [Latin America article](https://ripple.com/insights/stablecoins-in-latin-america-mexico-and-brazil/) reports a regional survey about payment intentions and build/partner preferences. Those support a research theme, not verified XRPL transaction activity or paying demand for our products.

## Trending use cases and feature fit

| Use case | Supporting XRPL primitives | Limits and next validation |
| --- | --- | --- |
| Agent-paid APIs and services | Native Payment, XRP/RLUSD, x402 receipt verification, delegation | Payment requirements are untrusted; bind recipient, asset, amount, network, challenge and receipt. SourceTag identifies the endpoint under the documented x402 convention, not payer identity |
| Stablecoin payroll and supplier payments | Issued assets, trustlines, native escrow, account-based receipts | Fresh recipients need consent and the correct trustline. [Discussion #677](https://github.com/XRPLF/XRPL-Standards/discussions/677) contains maintainer feedback and author-reported Testnet examples, not our replayed proof |
| Institutional credit reporting | Vault/LoanBroker/Loan objects, offchain underwriting, credentials and domains | Devnet only for sampled native credit features; model defaults, fees, repayment and cover explicitly |
| Treasury and custody orchestration | Delegation, external signer/policy controls, account history | No evidence of ledger-native amount budgets or automatic delegation expiry; proposal discussions remain proposals |
| Tokenized asset operations | MPTokensV1, Credentials, PermissionedDomains, PriceOracle | Legal claim, issuer administration, price freshness and liquidation liquidity are distinct dependencies |
| Liquidity routing and AMM operations | Native order books/AMMs, pathfinding, delivered amounts | SDK preflight parity work is open; observed price is not executable depth. Native flashloan callbacks were not verified |

These are qualitative themes supported by current implementation work, docs and discussions. This session does not rank them by transaction growth, revenue or user counts.
