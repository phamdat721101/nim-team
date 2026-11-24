# 02 — Delivery plan and verification

These are proposed requirements and acceptance criteria, not verified completed work or owner-approved operating procedures. Dependency arrows specify implementation order; estimates await baseline measurements.

| Phase | Dependency | Deliverable and acceptance evidence |
| --- | --- | --- |
| 0. Inventory | None | Pin commits, dirty state, runtime versions, deployment versions, schemas, existing worker tests, current public capability response, provider contracts and installed dependencies. Diff current source against the local documentation; record unknowns without exposing secrets. |
| 1. Research contract | 0 | Per-chain capability matrix, allowlisted assets/lenders and freshness thresholds; Base/Arbitrum block-pinned sources and XRPL validated-ledger inputs; strict bounded request/result schemas; checked native simulation fidelity. Missing capabilities fail closed. |
| 2. Payment prototype | 0 | Select facilitator and supported chain/token using its live documentation and testnet. Native MCP x402 v2 challenge, retry and settlement with a real compatible client. Publish billing/refund terms and keep init/discovery free. Prove payment cannot buy signing authority. |
| 3. Durable integration | 1 + 2 | Bind verified payer/quote/job, implement idempotency and access control, payment and job transition ledger, reconciliation, rate/size/time/concurrency limits, cancellation and artifact retention. Gateway-to-worker authentication and TLS for remote dependencies. |
| 4. Skill | 1 + 3 | Installable versioned skill with explicit host adapters, stable prompt prefix, spending caps before signing, schema and artifact validation, polling, error handling and user-facing evidence. Test fresh install with each advertised host and a payment-capable client. |
| 5. EVM execution candidate | 1 + 4 + owner decision | Separate opt-in execution interface and signer custody design, chain-specific contract/adapter pin, callback restrictions, min-profit after full costs, deadline, exact state-bound simulation, nonce and budget lock, re-simulation, receipt reconciliation, independent audit and canary. Remains disabled until all pass. |
| 6. XRPL flash-loan feasibility | 1 + a named provider | Document actual lender and transaction semantics, amendment status, enforceable atomic repayment, multi-party signatures, dry run and validated-ledger receipt. If no provider, retain research-only and explicitly advertise unsupported. |
| 7. Public launch | 3 + 4 | Monitoring, billing dashboard and reconciliation, abuse limits, incident owner, rollback, runbook, versioned docs, client examples and support contacts. Security and legal review appropriate to actual jurisdiction, custody and business model. No automatic publishing or money movement from this research. |

## Verification matrix

- **Protocol:** MCP initialization and free discovery; spec-conformant paid tool challenge; success, rejection, expired signature, unsupported scheme/network/asset, wrong payee/amount, timeout and cross-client interoperability. Test both MCP and HTTP transport paths separately if both are offered.
- **Concurrency/accounting:** same key/same input returns same job; same key/different input rejects; same authorization concurrently submitted, replay, lost response, crash at each payment/job transition, facilitator timeout after settlement, chain reorg/finality and refund/credit handling. Establish at-most-once admission and reconcile ambiguous settlement; do not claim global exactly-once.
- **Security:** request size and budget exhaustion, malformed nested schemas, SSRF through user-supplied URLs, artifact traversal/ownership, tenant isolation, payment challenge substitution, pre-sign max-per-call and cumulative spend enforcement, secret redaction, signer separation, rate limiting, DNS/TLS checks and worker compromise boundaries.
- **EVM correctness:** fork tests using real lender callbacks and current code; wrong callback, insufficient repayment, debt-mode rejection, fee change, unsupported token, revoked allowance, pool lock, reentrancy, MEV/slippage, gas/chain fee, stale block and incomplete ticks. Compare exact deployed executor behavior with chain-native simulator and separate reference, documenting differences. Test both networks independently.
- **XRPL correctness:** native assets and issuers, decimal rounding, reserves, unfunded offers, frozen/unauthorized trust lines, changing ledger, amendment disabled, excluded Batch types, inner failures despite outer success, and fee/finality metadata. No native loan acceptance until a provider's complete borrow/use/repay path has been demonstrated.
- **Reliability:** queue saturation, duplicate execution, stale or unavailable RPC, indexer mismatch, worker restart, bounded subprocess kill, artifact expiry/recovery and facilitator outage. Test observable statuses, alerts, and no leakage of payment signatures or keys.
- **Product:** deterministic documentation examples, accessibility of prices and limits, no guaranteed profit, settlement and research network clearly distinguished, reproducible negative/no-op results, and actual measured latency and costs.

## Four-state matrix

| Context | Signals | Impact | Build |
| --- | --- | --- | --- |
| Existing research infrastructure | Local documentation says research-only, `can_execute=false` | High reuse, not proof of production readiness | Inventory and run current tests first |
| x402 MCP | Official transport has per-tool metadata flow | Payment integration must match client transport | Implement and test request binding and accounting |
| EVM flash loans | Aave/Morpho document callbacks and repayment | Viable candidate on compatible deployments | Verify provider, liquidity, executor and native costs per chain |
| Native XRPL | Batch has modes and disables Loan/Vault types | Route analysis does not establish flash borrowing | Mark unsupported until provider and flow are proven |

## Unresolved dependencies and risks

Exact addresses, deployment hashes, current liquidity, live facilitator support, MCP version compatibility, the existing public endpoint's payment implementation, and actual host tests were not independently verified. The gstack browser could not start because the installed Chromium executable was missing; primary documentation was accessed with web search. Current source references may change: pin package versions, standards revisions and contract deployments during implementation. The local payment-adapter memory flags a historical pre-sign cap issue; confirm current code and dependency versions before using it. No new rule or procedure is activated by this research.
