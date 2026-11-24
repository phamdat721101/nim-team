# What to build with the existing products

All recommendations are provisional product hypotheses. The research establishes reusable components and concrete questions; it does not establish customer demand or production readiness.

| Proposed artifact | First user and job | Existing code to reuse | Acceptance evidence |
|---|---|---|---|
| **XRPL capability and payment-evidence report** | SDK/app developer deciding whether a wallet, asset or operation is usable | n-payment connection/payment/x402 surfaces; HyperMove public readiness and ledger-hash-pinned readers | Network, node build, ledger identity, exact feature state, issuer/currency identity, quote age and validated outcome appear separately; missing evidence remains UNKNOWN |
| **Native-versus-cross-chain position receipt** | XRPL wallet user or support team asking where a yield position executes | HyperMove reporting + OpenX task packaging + openx-rollover position UI | Distinguish signing network, execution network, operator, position proof and redemption stage; never infer atomicity across chains |
| **RLUSD business-operation reconciliation adapter** | Eligible institution integrating payment/treasury operations | n-payment payment references + OpenX report workflow | Preserve operation ID, webhook event ID and ledger transaction hash; deduplicate and reconcile lifecycle events; issuer/API onboarding verified separately |
| **SDK compatibility fixture pack and tutorial** | XRPL SDK consumers and maintainers | test-payment, n-payment and OverGuild | Pin current package version; exercise amount precision, hex validation, failure semantics and enabled/disabled features without live funds; proposal/example accepted by maintainer only after review |

The smallest starting slice is the read-only capability report plus a tutorial or fixture contribution. It can be evaluated without operating a lender or duplicating a wallet. A wider integrated product should wait for demand and compatibility evidence.

## All current product roles

| Product | Role in this direction | Local evidence |
|---|---|---|
| n-payment | Payment, issuer identity, facilitator and XRPL client surfaces | Available; 0.31.0 |
| HyperMove | Public readiness, ledger-bound discovery and unsigned simulation/reporting | Available; 0.1.0 |
| OpenX | Package an evidence-backed research task/report | Available; deployment health unverified |
| openx-rollover | Position timeline and proposed-versus-observed state UI | Available; source integration still to be designed |
| payment-skill | Read-only user-facing report command | Available; 2.1.0 |
| agent-payment | Carry explicit authorization and chain/asset scope through agent tools | Available; 3.0.0 |
| test-payment | Compatibility fixtures and reference flow | Available; 1.0.0 |
| OverGuild Page | Tutorial, demo and contributor onboarding distribution | Available; 0.0.0 |
| OpenX-S | Comparative Stellar rail; no native XRPL implementation claim | Missing locally |
| Kinetic | Optional evidence-backed signal presentation | Missing locally |
| brain-skill | Proposed cited-ingestion role | Missing locally |
| openx-builder-skill | Proposed capability-aware scaffolding role | Missing locally |
| openx-deep-research-analyst | Proposed research composition | Missing locally |

No revenue uplift, daily profit, grant probability or implementation duration is estimated from this research. Customer discovery and a bounded code design are required before making those estimates.
