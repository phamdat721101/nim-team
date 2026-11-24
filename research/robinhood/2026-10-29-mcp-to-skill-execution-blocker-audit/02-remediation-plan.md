# Proposed remediation and acceptance evidence

This is a reviewable engineering proposal, not an approved procedure or authorization to deploy contracts, change budgets, or relax verification. Existing trade authorization remains recognized. Each implementation change needs focused verification; contract deployment and risk-policy changes remain separate decisions.

## Priority and dependencies

| Order | Work | Existing code to extend | Acceptance evidence |
|---|---|---|---|
| P0.1 | Resolve opaque v4 pool references to canonical manager + PoolKey | `pool-universe.ts`, `discovery.ts`, `sources.ts` | Real returned provider ID maps to chain-bound initialized pool; unknown key fails explicitly; no 32-byte ID cast to 20-byte address |
| P0.2 | Persist deployment-specific artifact provenance | `deployment.ts`, `cli.ts` | Historical three deployments verify after unrelated current rebuild; changed live code still fails; original artifact-file hashes retained |
| P0.3 | Compile prompt packet to a typed effective execution policy | `acceptance.ts`, `budget.ts`, existing evidence contracts | Profile/hash binding; exact cap/hurdle/impact/transport/mode forwarded; no silent $25k→$100k expansion; no lowering approved bounds |
| P0.4 | Separate per-route cost upper bound from chain gas reservation | `acceptance.ts`, `evm-fees.ts` | Fixed-state route economics use actual fee evidence; reservation remains conservative; fee and gas counted once |
| P0.5 | Establish supported execution domain | `clmm.ts`, `arbitrum.ts`, deployed source | Either verified ERC20-only routes using existing contract, or reviewed native-currency contract/codec support with separate deployment decision |
| P0.6 | Produce real admission bundle and acceptance inputs | `loadAdmissionEvidence`, `LiquidityRuntime` | Schema/math/exact simulation/canary evidence hashes bind chain, payload capability, executor, revision and state; owner review preserved |
| P1.1 | Connect split sizing to the portable executor if required | Existing split ABI and route sizing | Principal conservation across branches, branch balance accounting, shared-pool replay, actual-cost net improvement; use correct selector/receipt decoder |
| P1.2 | Measure exact-head window and end-to-end latency | Existing execution adapter | State-change rejection frequency and stage timing; no policy relaxation hidden in a retry |
| P1.3 | Correct bounded-search outcome reporting | Acceptance result projection | Incomplete/horizon-exhausted searches cannot become exhaustive no-opportunity claims |

P0.1–P0.4 can improve analysis without any live deployment. P0.5 determines whether current popular native markets are in scope. Admission cannot honestly substitute for missing protocol support.

## Option A: preserve deployed executor and restrict to ERC20 routes

Resolve candidate pools and connecting WETH/USDG edges; retain genuine ERC20 currencies; enforce static no-hook v4 restrictions; capture canonical ticks; verify lender support and executable round-trip economics. Reject native markets with an explicit reason. This is the smaller contract-change surface, but the existence of a profitable ERC20 route for FOBO/POTATCHI/Hood is unproven.

Do not replace native ETH with WETH in an existing key. Borrow the solved principal rather than imposing a deployment floor or a split merely because a portable executor exists.

## Option B: support native-ETH v4 routes

Treat this as a contract and execution-codec capability addition. A complete design must include authenticated native receipts, WETH unwrap/rewrap transitions, `address(this).balance` deltas separated from pre-existing ETH, payable v4 settlement of negative native deltas, positive native `take`, callback/state-machine invariants, exact repayment, and adversarial refund/reentrancy behavior. Quote, preparation, code pinning, calldata, simulation, and receipt decoders must agree on the same asset semantics.

Simply deleting zero-address checks would leave ERC20 `balanceOf`/transfer calls and settlement assumptions broken. The inherited portable executor would require the same reviewed base implementation. The v4 quoter's deliberate-revert behavior is not a settlement test.

## Required regression scenarios

1. Resolve a real opaque provider v4 ID and reject wrong chain/manager/key/hash or uninitialized state.
2. Preserve manager+poolId identity across multiple pools sharing the same manager; no address-only deduplication.
3. Native snapshot capture must never imply native execution admission; reject at a typed capability boundary until supported.
4. Native and WETH routes remain distinct through quote, principal, callback, repayment, gas valuation, and receipt P&L.
5. Deployment status uses pinned historical artifacts; current rebuild and metadata changes do not impersonate on-chain drift.
6. Effective policy deterministically controls principal, net hurdle, price impact, transport and search budget; unsupported fields are rejected.
7. Route cost is evidence-bound and distinct from spending reservation; actual costs exceeding reservation halt.
8. Admission fails on altered proof bytes, wrong capability/revision/block, missing review evidence, expiry, and unauthenticated producer claims.
9. Existing signer locks and unresolved receipts survive reruns; a new report directory cannot reset limits.
10. Split mode uses the split ABI and receipt event, conserves principal, and improves net economics versus matched-state single routes.
11. Repeated head changes remain reported as freshness failures, not absent profit or permission to send stale calldata.
12. Coverage exhaustion and non-exhaustive sampling return qualified results, with rejection reasons retained.

## Release evidence

Required artifacts: resolved pool registry; deployment-specific artifact manifest; effective approved policy; fresh canonical snapshots; lender capacity/fees; route-specific gas/valuation evidence; sizing ledger; exact unsigned payload; native simulation; reviewed admission bundle; readiness/budget/halt record; post-send receipt/finality/realized P&L.

These are evidence dependencies, not a requirement to create a separate new file for each item: reuse existing modules and formats. The [compiled dependency proposal](evidence/remediation-spec.json) validates existing TypeScript symbols; it does not implement or approve this plan.
