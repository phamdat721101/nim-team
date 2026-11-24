# Across Protocol in five minutes

**Decision.** Start with a read-only Base → Arbitrum native-USDC transfer monitor for HyperMove, then reuse its receipt model in n-payment and test-payment. Public route and fee observations support a fixture. Production admission requires authenticated v1 capability and price evidence, plus a historical or specifically authorized destination receipt. [Evidence and handoff](03-evidence-and-memory-handoff.md)

## Three signals

| Signal | F2 convergence | F3 differentiation | F7 falsifiability |
|---|---|---|---|
| **Sharpened — v1 makes route eligibility, authorization, and transfer outcome explicit.** It replaces the legacy Swap API, suggested fees, and deposit status. | 2/3. Docs, API reference and migration align. | 1/3. Structured receipts can differentiate the workflow. | 2/3. An authenticated quote and receipt can test the integration. |
| **New — Nov 16 release split.** Contracts v5.1.0 is the stable package release. Solana V5 beta.5 is a prerelease with separate production cutover requirements. | 1/3. Both tags are visible, with deployment evidence to collect. | 0/3. Package changes alone establish no product differentiation. | 2/3. Tag/channel and deployment state can be tested independently. |
| **Sustained — stablecoin treasury corridors.** Arc USDC is listed in the live legacy registry, while Across has reported Paxos Transit support for large Robinhood transfers. | 2/3. Registry, docs and partner announcement align on the use case. | 1/3. Rail-specific receipts may help operators. | 2/3. Quote limits and delivered receipts define the test. |

**Daily F2 baseline.** Two actionable evidence changes from the prior cross-chain notes, namely the v1 integration contract and the stable/beta release split. The former supports a receipt fixture and the latter supports a version gate. Initial topic baseline, with no prior Across daily score. Evidence coverage is **B+** because the v1 route and a comparable bridge-volume series are still missing.

## Context, signals, impact and build

| Context | Signals | Impact | Build |
|---|---|---|---|
| Prior intent research separated funding, destination delivery and settlement. | The legacy registry returned 1,041 rows across 21 chain IDs. Across’s v1 docs distinguish selectable routes from offers. | Registry counts and fee estimates can seed fixtures. Wallet authorization and current eligibility still need authenticated results. | Capture one Base → Arbitrum v1 quote after access is approved. |
| Cross-chain recipients need outcome evidence. | v1 exposes terminal status, signed webhooks and route-specific refund policy. | Provider status can be reconciled against the native destination, with terminal outcome and finality tracked separately. | HyperMove read-only monitor, n-payment receipt schema and test-payment replay. |
| Treasury flows have different size and timing needs. | Arc uses USDC for gas. Across describes Paxos Transit for selected USDC ↔ USDG conversions on Robinhood. | Track amounts, fees, refund authority and delivery by rail. | Reuse the receipt for a second corridor once the first passes. |

Product ideas remain provisional. No revenue estimate was assigned. [All-product map](02-build-with-products.md)
