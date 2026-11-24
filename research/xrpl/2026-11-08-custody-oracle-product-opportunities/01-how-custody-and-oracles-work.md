# How custody and oracles work together on XRPL

## Two different signing authorities

There are usually two independent authorization problems. The **oracle publisher** authorizes updates to its Oracle object. The **treasury owner or custodian** authorizes movements of the treasury's assets. Sharing the word “signing” does not make them one trust domain.

```mermaid
flowchart LR
  S[External market data] --> P[Publisher backend]
  P --> PS[Publisher signing controls]
  PS --> O[OracleSet and Oracle object]
  O --> E[Evidence and price validation]
  B[XRPL account and issuer state] --> E
  E --> A[Application policy and approvals]
  A --> TS[Treasury custody signer]
  TS --> X[Authorized XRPL transaction]
  E --> R[Read-only reports and alerts]
```

The public-data product can stop at reporting. Moving into the signer path introduces a different integration and assurance burden.

## Custody mechanics

XRPL checks that transactions satisfy account authorization rules. Relevant mechanisms include master/regular keys and native multi-signing. A signer list defines weights and quorum; the ledger checks the submitted signatures against it. MPC instead distributes control over creating a signature outside the ledger. HSMs protect signing operations within hardware. MPC, HSMs and native multi-signing can be combined, but are not interchangeable guarantees. [Keys](https://xrpl.org/docs/concepts/accounts/cryptographic-keys); [multi-signing](https://xrpl.org/docs/concepts/accounts/multi-signing).

Operational custody also includes beneficiary checks, approval workflows, transaction construction, submission, validated-ledger confirmation, reconciliation and recovery. A vendor can enforce additional policy before signing. An offchain amount limit is only effective when the relevant signing path enforces it; another authorized key or bypass route can defeat an advisory dashboard.

Ripple's current custody page advertises policy-as-code, transaction logging, risk-screening integrations, multi-custody orchestration and tokenization. These are provider product descriptions, not an independently audited description of a customer's deployment. [Current features](https://ripple.com/products/custody/features/).

## Custody of tokens versus custody of underlying property

Holding a token key does not establish backing, solvency, redemption priority or legal title to an underlying security. Issued-token authorization, freeze, deep freeze, clawback and MPT controls depend on their actual settings and rules. Native XRP has no issued-token issuer exercising those controls. A custody vendor's inability to independently sign does not eliminate an asset issuer's separate powers. [Issuer freeze rules](https://xrpl.org/docs/concepts/tokens/fungible-tokens/freezes).

## Oracle mechanics

An Oracle object stores owner-published price-style observations. The owner updates it through OracleSet. The ledger validates transaction authorization and format, not the truth of an exchange quote or a custodian statement. Provider labels are arbitrary strings; a recognizable brand label is not proof that the brand operates the account.

Consumers must decode integer AssetPrice and Scale correctly, identify both assets, retain publisher LastUpdateTime and independently record receipt time. Oracle LastUpdateTime uses Unix seconds, while other XRPL objects can use the Ripple epoch. Existing pairs can remain without prices after a partial update; a missing value is not zero. [OracleSet](https://xrpl.org/docs/references/protocol/transactions/types/oracleset).

Aggregation through get_aggregate_price computes statistics over caller-selected publishers. Source count does not establish independent upstream data. A relative timestamp window does not establish absolute freshness: an old set can still be internally consistent. A single source's zero standard deviation is not corroboration. [Aggregation API](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/path-and-order-book-methods/get_aggregate_price).

## Where the two layers meet

Consider a proposed payment subject to a dollar exposure limit. A policy service needs the exact transaction, native asset amount and issuer, a suitable price quote, timestamps, publisher mapping and the applicable policy version. It computes exposure and decides whether it has enough evidence. A custody system then applies its authorization process and signs only according to its enforced policy.

If the requirement is instead an asset-denominated cap, such as a maximum quantity of a particular issued asset, an external dollar price may be unnecessary. The product should require oracle data only for decisions that actually depend on it.

An Oracle object does not itself initiate a payment or halt a custodian's signer. An application must connect the data to the authorization workflow. That connection should make unknown or outdated data visible rather than silently replacing it with a nominal stablecoin value.

## Evidence binding and timing

An approval should refer to the proposed transaction digest, account/network, exact asset identity and amount, destination, expiry, policy digest, observation references and ledger context. Recheck relevant conditions near signing and submission. Approval against an earlier transaction or signer configuration should not be reusable for a changed one.

A signed approval is evidence that an authorized service made a claim under a policy. It is not proof of economic correctness or a substitute for XRPL's transaction authorization. The signer integration, credential privileges and bypass paths must be tested before claiming enforcement.

## Three independent failure classes

1. Keys and policy fail: unauthorized movement can occur even with accurate prices.
2. Data fails: authorized actors can make poor decisions from stale or incorrectly mapped observations.
3. The asset or credit fails: correct signatures and prices cannot guarantee backing, redemption or borrower repayment.

The product opportunity is to expose and connect these boundaries without pretending one verification result covers all three.
