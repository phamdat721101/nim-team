# Native lending: the complete documented lifecycle

**Status:** design and API explanation; the relevant native amendments were disabled on mainnet at this session's fresh capture.

## What is being lent

XRPL's documented Lending Protocol provides **fixed-term, uncollateralized onchain loans**, funded from Single Asset Vaults. Borrower assessment and risk management happen offchain. The implementation explicitly excludes automatic onchain collateral and liquidation management. A separate provider can add collateral arrangements, but that is an additional system. [Lending concept](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## The objects and participants

| Participant or object | Responsibility |
|---|---|
| Depositor | Supplies one supported underlying asset and receives proportional vault shares |
| Vault owner | Configures the vault, permissions, share-transfer policy and lifecycle |
| Vault / pseudo-account | Tracks assets and shares and holds assets under protocol rules |
| Loan broker / LoanBroker | Defines the lending instance, debt constraints, fees and first-loss parameters; manages credit |
| Borrower | Agrees terms, receives funds and pays according to the schedule |
| Loan | Stores the specific debt, payment state and agreed terms |
| Credential issuer / domain | Supplies account eligibility evidence for features configured to require it |

The Vault entry and share issuance are separate. Total shares come from the share MPT issuance's `OutstandingAmount`; they are not a freely assumed field in the Vault itself. [Vault reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/vault).

## 1. Configure a vault and eligibility

A vault holds one asset type: XRP, one trust-line token, or one MPT. A private vault uses a Permissioned Domain to restrict deposit eligibility. A domain accepts specified credential issuer/type pairs; possession of at least one accepted, valid credential grants access where the feature checks it. A domain does not itself perform KYC or evaluate a balance sheet. The credential issuer remains trusted for that assessment. [Domains](https://xrpl.org/docs/concepts/tokens/decentralized-exchange/permissioned-domains).

Expired credentials do not by themselves confiscate existing shares. The vault documentation preserves redemption rights with respect to credential expiry, but redemption is still subject to lifecycle phase, asset availability and issuer controls. Do not interpret the phrase “can redeem” as an unconditional immediate cash-out guarantee.

## 2. Apply the correct vault version

Current V1_1 documentation introduces **closed-ended lending vaults**:

1. **Subscription:** deposits and withdrawals are permitted.
2. **Investment:** capital is committed; deposits and withdrawals are blocked, and loans may be originated.
3. **Redemption:** new loans stop and depositors can redeem proceeds under the protocol's conditions.

The scheduled transition dates are set at creation and cannot be changed afterward. Under V1_1, new loans must have their final scheduled payment at least **60 seconds before RedemptionDate**. That aligns the schedule but cannot guarantee a borrower actually pays on time. [Vault design](https://xrpl.org/docs/concepts/tokens/single-asset-vaults); [LoanSet](https://xrpl.org/docs/references/protocol/transactions/types/loanset).

Accounting also changes. New V1_1 vaults use **cash-basis interest recognition**: unpaid scheduled interest is not marked up as received income at origination. Older instant-recognition vaults retain that model. `LEVersion`, vault kind and the actual amendment history matter when interpreting state.

## 3. Deposit and receive shares

`VaultDeposit` exchanges assets for shares. Shares are MPTs issued by the vault's pseudo-account, with precision and integer-rounding rules. Share transferability is configurable, not universal. Private-vault and underlying-asset restrictions can also affect recipients.

Share ownership exposes the depositor to the vault's loans and losses. The vault does not produce yield simply because assets are inside it. Yield must come from the connected activity, such as interest actually paid by borrowers. [Vaults](https://xrpl.org/docs/concepts/tokens/single-asset-vaults).

## 4. Configure the broker and first-loss cover

`LoanBrokerSet` establishes the lending configuration. Relevant fields include `DebtTotal`, `DebtMaximum`, `CoverAvailable`, `CoverRateMinimum` and `CoverRateLiquidation`.

First-loss cover is optional/configurable and finite. Available cover, required minimum cover and the amount applied to one default are different values. The documentation describes the liquidation rate as a fraction of minimum required cover, not a promise that all deposited cover will pay every default. If cover falls below its required level, new loans and broker fee handling are restricted by protocol rules. [Lending risk management](https://xrpl.org/docs/concepts/tokens/lending-protocol); [LoanBroker reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loanbroker).

Do not turn `CoverAvailable` into an “insured principal” number. A useful credit statement must show the configured rates, aggregate debt, cover availability, actual loss and remaining depositor exposure.

## 5. Underwrite offchain and agree terms onchain

The broker evaluates borrower finances, identity, cash flows and any legal collateral arrangement outside the native primitive. The borrower and broker agree principal, annualized rate, payment count, payment interval, grace period and fees.

`LoanSet` is a bilateral agreement requiring both parties' authorization under its signing rules. It creates a Loan and disburses principal subject to vault liquidity, debt limits, cover requirements and version-specific conditions. Its signing flow is not interchangeable with an arbitrary ordinary transaction signature; current references describe role-specific counterparty signing requirements. [LoanSet](https://xrpl.org/docs/references/protocol/transactions/types/loanset).

## 6. Process payments and recognize income

`LoanPay` processes payments according to amount, timing and flags. Principal, interest and fees are separate components. Overpayments and full early repayment have different rules; simply sending extra assets is not a guarantee every extra unit reduces debt. Late-payment treatment also differs.

In a cash-basis vault, actual received interest can increase shareholder value. The broker may receive fees under the agreed rules. An application must reconstruct the real state and transaction metadata rather than estimating the whole loan with a single APY multiplication. [Payment processing](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## 7. Impair or default a troubled loan

An impairment records expected loss in the protocol's accounting. It is not the same as a realized recovery. `LoanManage` is broker-owner initiated and supports impairment, unimpairment and default actions under timing/permission checks.

After a due payment and grace-period conditions are met, a permitted default action applies configured cover and recognizes loss. **There is no documented native oracle health-factor trigger or automatic liquidation of the borrower's unrelated wallet holdings.** [LoanManage](https://xrpl.org/docs/references/protocol/transactions/types/loanmanage).

Any recovery against offchain collateral, external custody or a legal borrower must follow the separate arrangement. A court claim, collateral-agent instruction and onchain default flag are different events.

## 8. Wind down and redeem

Depositors redeem according to the vault's phase, available assets, share rights and issuer restrictions. Loan maturity and the vault's scheduled redemption date do not guarantee full cash recovery. Default or delayed repayment can leave losses or liquidity shortfalls.

Track `AssetsAvailable` separately from `AssetsTotal`: assets on loan contribute to the latter under its accounting rules but are not all immediately spendable vault cash. `LossUnrealized` and exact rounding affect share interpretation. [Vault reference](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/vault).

## Data-quality limits

The current concept pages and references are not perfectly uniform. The general lending concept retains an instant-interest numerical example, while V1_1 vault/reference text specifies cash-basis behavior. The LoanBroker note also describes cover-account placement differently from the lending concept and its own Account field. This report does not silently choose an undocumented implementation resolution; a production integration needs pinned core source and full node lifecycle tests.

Earlier local work also identified default-valued Loan fields that can be absent from responses. Missing from a complete object under a verified format is different from missing because the response is partial. No native lending lifecycle was executed in this research.
