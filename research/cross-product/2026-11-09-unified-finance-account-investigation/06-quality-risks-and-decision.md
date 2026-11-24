# Decision quality and pre-mortem

Recommendation: validate the narrow consumer account concept. Do not approve a full production build on the evidence of this report alone. The 15-frame rubric is a judgment aid, not a measurement of product-market fit.

| Frame | Score | Evidence boundary |
|---|---:|---|
| F1 Cash flow | 1 | Recurring job and possible fee model; no paying customers |
| F2 Convergence | 2 | Wallet, lending and prediction primitives documented; no demand convergence proof |
| F3 Only-X | 0 | Jupiter/Phantom/DeFi Saver already cover major parts |
| F4 Leader/adopters | 0 | No product adopters |
| F5 Community authenticity | 1 | Existing builder distribution; product traction absent |
| F6 Reflexive loop | 1 | Action outcomes could improve reports; not operating |
| F7 Burden of proof | 0 | Core claims still need customer and runtime proof |
| F8 Optionality | 2 | Consumer account, B2B API, loan monitoring |
| F9 Structural forcing | 1 | Fragmentation is visible; no measured compelled adoption |
| F10 Convenience | 1 | Onboarding design is proposed; no 10x measurement |
| F11 Composability | 2 | Multiple documented building blocks with explicit boundaries |
| F12 Defensibility | 0 | No demonstrated data, distribution or operational moat |
| F13 Low float | N/A | No token proposed |
| F14 Distribution | 1 | Existing products/community are candidate channels, not growing cohorts |
| F15 Open source | 1 | Some existing components available; final product license undecided |

Total: **13/42 applicable points**; F13 excluded. This is below the workspace product greenlight threshold. The score is intentionally low because there is no product traction, proven moat or measured onboarding advantage. The appropriate next step is a narrow user/problem experiment, not a large execution sprint.

## Five real risks

Probabilities are illustrative planning judgments, not measured frequencies. Impact is 1–3.

| Risk | Assumed probability | Impact | Weighted score | Mitigation hypothesis |
|---|---:|---:|---:|---|
| Incorrect/missing native positions cause bad decisions | 40% | 3 | 1.20 | Coverage manifest, direct reconciliation, UNKNOWN rather than zero |
| Multi-chain submission/recovery complexity | 35% | 3 | 1.05 | One-chain actions first; explicit non-atomic saga later |
| Existing apps are sufficient and consumers will not pay | 60% | 3 | 1.80 | Observe real borrower tasks and test paid pilot before breadth |
| Provider/beta API changes break action preparation | 45% | 2 | 0.90 | Version contracts, captured payloads, per-capability circuit breaker |
| Prediction/automation distracts or confuses the core job | 50% | 2 | 1.00 | Research-only predictions and explicit permission/budget separation |

Illustrative total **5.95/15** supports strict scope limits; it does not justify an unqualified ship decision.

## Five apparent blockers that do not require a platform rewrite

- One app can hold separate wallet associations; it does not need one universal private key.
- A unified UI does not require identical contracts on the three EVM networks and native XRPL.
- Loan insight does not require deploying a new lending market.
- Read-only value does not require a gas token or a new funded wallet.
- A useful debt action does not require profitable arbitrage or a forecast that beats the market.

These are design observations, not evidence that security, eligibility or commercial work disappears.

## Five systemic issues

1. Solo-builder capacity: keep one admitted market per applicable EVM network plus native XRPL account support and use existing products.
2. User trust and support: transparent raw facts, reviewed approvals and recoverable action history.
3. Provider dependence: capability-specific fallback, exportable history and explicit unsupported states.
4. Incumbent response: validate a narrow debt-decision job rather than compete on an all-in-one feature list.
5. Venue/geographic restrictions: enforce actual provider and market eligibility before any trading capability; no assumed global access.

Locked sentence: The evidence supports a focused borrower-account experiment; commercial and execution claims remain provisional until real users and real transaction outcomes verify them.

## Scope upgrade decision

The owner selected XRPL, Arbitrum, Base and Robinhood. This changes network priority, not the evidence score: 13/42 remains unchanged because additional scope adds no customer traction or proven moat. Separate XRPL native credit/Batch constraints and the signer fallback blocker increase implementation work. Roll out capabilities progressively across all four network entries; do not describe planned operations as shipped.
