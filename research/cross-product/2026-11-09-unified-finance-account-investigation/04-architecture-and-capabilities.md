# Four-network account architecture

```mermaid
flowchart TD
 UI[OpenX Finance account] --> API[Shared account and action API]
 MCP[MCP with explicit scopes] --> API
 API --> CAP[Network operation capability registry]
 API --> PLAN[Deterministic plan and user review]
 PLAN --> EVM[Native EVM adapter family]
 EVM --> ARB[Arbitrum One config]
 EVM --> BASE[Base config]
 EVM --> RH[Robinhood config]
 PLAN --> XRP[Native XRPL adapter]
 ARB --> TRACK[Receipt and position reconciliation]
 BASE --> TRACK
 RH --> TRACK
 XRP --> LEDGER[Validated ledger and native metadata]
 LEDGER --> TRACK
```

## Shared product contract

Account identity, watchlists, explanations, action history and policy checks are shared. Wallet ownership, network identity, token/issuer identity, market data, fee estimation, simulation, signing, submission and finality remain adapter-specific. The registry keys capabilities by network + protocol/version + market/object + operation + wallet mode + observed state.

| Network | Identity | First account capability | Lending capability | Flash / prediction boundary |
|---|---|---|---|---|
| Native XRPL | Native account/issuer/object identity, not an EVM chain ID | XRP and issued assets, reserve-aware balance, reviewed payments | Loan statements and standalone credit operations only after amendment/object/permission checks | No verified native flashloan; Batch does not establish flash credit. No prediction venue admitted. |
| Arbitrum One | EVM mainnet 42161 | Portfolio and narrow Aave reads | Reviewed native EVM actions; Morpho needs chain-specific adapter/address evidence | Same-chain flash route only after admission; prediction research can reference external venues without implying settlement here. |
| Base | EVM mainnet 8453 | Portfolio, lending reads, canonical-block monitoring | Narrow Morpho/Aave market set after live verification | Same-chain flash route only after admission; Limitless research first. |
| Robinhood Chain | Documented EVM mainnet 4663 | Portfolio and documented market discovery | Morpho candidate; local research schema and connected service capability need expansion/verification | Do not infer flash, quote or submit support from discovery or partner lists. No prediction venue admitted. |

All rows describe proposed product scope. No fresh runtime probe certifies a live route. [Robinhood network documentation](https://docs.robinhood.com/chain/connecting/); [Arbitrum documentation](https://docs.arbitrum.io/); [Base migration guide](https://docs.base.org/upgrades/denim/migrate-from-flashblocks); [XRPL Loan reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan).

## Native XRPL adapter

Use typed native account, issued-currency/issuer and ledger-object identifiers rather than EVM address/market regexes. Preserve object presence and field semantics; a native loan statement must not be forced into an EVM collateral health-factor model. Read validated-ledger state with observation index/hash, amendment status, reserve obligations and issuer/trust-line prerequisites.

Prepare unsigned native transactions; obtain current fee and sequence/ticket/ledger-expiry data; perform native preflight/simulation only where supported. Signing returns an artifact without broadcasting. Submission uses the explicitly selected native network, and reconciliation checks validated-ledger outcome and transaction metadata. The inspected SDK sign-and-send testnet fallback is a reuse blocker until replaced or corrected in a separately authorized implementation.

The Loan object requires LendingProtocol. Its documentation does not prove current mainnet activation. The Batch reference lists LoanPay, LoanSet, LoanManage, LoanDelete and vault operations among disabled inner transactions. The proposed account therefore does not offer batched native loan repayment; verify standalone support independently. [Loan reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan); [Batch restrictions](https://xrpl.org/docs/references/protocol/transactions/types/batch).

## EVM adapters

Share interface code while pinning chain ID, provider, deployment addresses/bytecode, protocol version, market, asset, allowance and signing account separately for Arbitrum, Base and Robinhood. Existing n-payment Aave reads cover Arbitrum/Base at the source level; Morpho adapter reads cover Base in the inspected implementation; Robinhood is absent from the lending schema. These are specific implementation gaps, not reasons to conceal a network from the account.

On Base use canonical blocks after Denim and distinguish included/safe/finalized state. On Arbitrum retain chain-specific sequencing configuration and do not infer a deployed PGA/Stylus state from documentation. Robinhood mainnet/testnet, asset policies and supported provider methods require separate admission.

## Flashloan and cross-chain boundary

No universal cross-chain flash atomicity is established. EVM flash-assisted collateral swaps or debt actions must borrow and repay in one reviewed same-chain transaction with verified lender, permissions, capacity, full costs and postconditions. Native XRPL Batch is not a flashloan and is not an admitted loan/vault execution wrapper.

Cross-chain asset movement is a staged workflow with explicit fees, settlement wait, partial completion and recovery. A bridge transfer cannot satisfy an outstanding same-transaction flash repayment on another chain. Do not use a shared asset symbol or aggregate account balance as proof of immediately spendable liquidity.

## Prediction and AI

Keep Base/Limitless research and user-selected watchlists visible across the app. Eligibility, contract/collateral, units, fees, oracle/resolution and settlement chain belong to each venue. No automatic borrowing-to-wager route. A prediction probability is not a loan oracle or guaranteed hedge. Native XRPL, Arbitrum and Robinhood do not acquire prediction settlement merely by sharing the account UI.

AI extracts intent and explains evidence. Deterministic code validates assets, amounts, account authority, market state, cost and risk. A missing capability is UNKNOWN/unsupported, never converted into success by model reasoning.

## MCP and permissions

Keep `get_capabilities`, `get_portfolio`, `get_position`, `compare_actions`, `simulate_action`, `prepare_action`, `get_action_status` and opt-in watches. Require a network in every state-changing plan and preserve typed EVM versus native XRPL outputs. Wallet authorization remains a separate user decision. MCP connectivity or payment never grants signing authority.

Bind plan hash to user/account/network/market or object/assets/amounts/limits/expiry. Refresh mutable values near approval and submission. Return scope-specific unsupported states, typed errors and idempotent reconciliation. Never place seeds/private keys in MCP tools or model context. The first interface has no unrestricted broadcast/signing tool.

See [detailed support contract](09-four-network-support-contract.md) and [dependency-verified upgrade specification](../../../.nim/specs/SPEC-2026-11094.md). Product design is proposed; reusable procedures remain inactive.
