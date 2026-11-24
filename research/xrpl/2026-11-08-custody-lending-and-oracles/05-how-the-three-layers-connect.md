# One complete lifecycle connecting custody, lending and external information

The following is a **provisional architecture example**, not a deployed product or currently executable native mainnet loan. Native vault/lending amendments were disabled at capture.

## Example: an institutional RLUSD credit pool

```mermaid
flowchart TD
  I[RLUSD issuer and reserve arrangements] --> D[Depositor holds issued tokens]
  C[Custody keys and approval policy] --> D
  D --> V[Single Asset Vault and share MPTs]
  K[Credential issuer and domain] --> V
  V --> B[Broker and borrower agree LoanSet]
  U[Offchain underwriting and legal terms] --> B
  B --> R[Borrower receives assets]
  R --> P[LoanPay and cash receipts]
  P --> V
  E[External observations and attestations] --> O[Oracle or reporting adapter]
  O --> M[Risk monitoring and approved decisions]
  M --> B
  M --> C
  V --> W[Eligible redemption under phase and liquidity rules]
```

## Step 1: establish the asset and custody model

Identify the exact issued asset and issuer, supported network, redemption terms and account permissions. Configure account/signing control, operating approvals and recovery. The depositor may have self-custody or use a service; the token issuer separately controls backing and any configured asset restrictions.

## Step 2: establish eligibility and lending authority

Trusted parties perform borrower underwriting and required account verification. Credentials can communicate defined eligibility, and a domain can gate access where supported. Neither proves profitability, solvency or legal compliance in every jurisdiction. The institution still needs a defensible underwriting and authority model. [Institutional credit overview](https://xrpl.org/docs/use-cases/defi/institutional-credit-facilities).

## Step 3: commit capital under the correct vault lifecycle

Depositors receive shares, not a promise that underlying assets stay freely withdrawable at every instant. Under V1_1's closed-ended lending model, subscription, investment and redemption phases determine permitted actions. AssetsAvailable is liquidity; AssetsTotal also includes amounts on loan under the relevant accounting model. [Vaults](https://xrpl.org/docs/concepts/tokens/single-asset-vaults).

## Step 4: originate and service credit

The broker and borrower agree terms and sign the loan-creation flow. The protocol records the obligation, transfers assets and applies payments according to its rules. The lender's yield comes from actual borrower performance after fees and losses, not from merely holding a vault token.

## Step 5: use external information for the correct decision

| Information | Example use | What it cannot establish alone |
|---|---|---|
| XRP/USD or relevant asset price | Portfolio exposure and risk reporting | Borrower repayment capacity or executable RLUSD liquidity |
| Issuer reserve information | Assess defined backing information | Full solvency, liabilities and priority of claims |
| Borrower financial statement | Credit review and covenant monitoring | Truth without source assessment and verification |
| Custodian balance/encumbrance report | Understand collateral control and availability | Legal enforceability or immediate sale proceeds |
| Credentials | Access gating under an accepted issuer/type | Universal regulatory approval |

Native Oracle price fields are one possible delivery route for price-style observations. Other information needs appropriate APIs, signed reports, documents or attestations. If monitoring suggests a problem, an authorized actor must still take the permitted action; no generic oracle automatically controls the loan or custodian.

## Step 6: handle stress explicitly

If a price falls, the native uncollateralized loan is not automatically liquidated by that fact. If a borrower misses payment, timing and grace-period rules govern default eligibility. If external collateral exists, its enforcement follows separate custody/legal arrangements. Cover can absorb only the configured amount; depositors remain exposed beyond recoveries.

If a data source becomes stale, distinguish unavailable information from zero price and from borrower default. Stop decisions that require a fresh observation rather than inventing one. Existing contractual repayment obligations do not disappear because an oracle API is unavailable.

## Illustrative economics, without a protocol simulation

Imagine a pool supplies 1,000,000 units and a borrower receives 600,000. Immediately available assets could be 400,000 before any fees or other adjustments, while the pool still has exposure to the outstanding loan. Promised future interest is not already cash under cash-basis recognition. If there is a loss, shareholder value depends on realized payments, actual cover applied, recoveries and fees. These round numbers explain the distinction; they are not an XRPL execution result or yield forecast.

## The practical authority question

For every arrow, identify who supplies the information, who can sign, who owns the asset, who can change policy, who bears loss and which legal agreement governs recovery. Without those answers, connecting an oracle to a lending dashboard is only a partial financial system.
