# Source excerpt for flashloan remediation design

Original document research/cross-product/2026-10-26-flashloan-skill-remediation-prd/01-PRD-flashloan-evidence-driven-execution-upgrade-2026-10-26.md; SHA-256 c67b4caab6d66d6441396dd575cf2f1823f9115005891d7dc41ec8e9af7e4d54.
Original lines 1 through 163 reproduced below; proposed JSON key bodies omitted from memory to preserve the secret boundary. This design is provisional and not an approved procedure.

# PRD: Flashloan evidence-driven execution upgrade

Document version: 1.0 · Date: 2026-10-26 · Target: `flashloan-agent-skill` in `openx/rollover-skill`.

**Status: detailed implementation specification; runtime changes are not implemented or production-admitted.** The revised research prompt is delivered with this spec. Its authorization does not approve a trading procedure, lower an operator risk floor or promise profitable trades. Existing source was audited read-only. Baseline target HEAD: `671e5d3610a687b36af4bbc0d9602cecda42e07d`; source hashes below supersede assumptions about that revision.

## Client outcome

An operator can run one supported workflow that reports either a reproducible executable candidate or a precise reason it could not decide. Every price, fee, size, split, simulation and P&L claim has typed input, state binding, units, provenance and a falsifiable acceptance check. A future authorized trade must repay the lender, meet the effective post-cost hurdle and reconcile receipts; an agent cannot satisfy a request by inventing values or bypassing guards.

Success is correctness and useful coverage, not a promised daily trade. A software improvement cannot create a market dislocation. Market scarcity, missing capabilities and an incomplete search must remain distinguishable.

## Audience

Primary segment: maintainers implementing the TypeScript/Rust/Solidity/Sui skill and its host adapters. Secondary segment: operators reviewing route decisions and agents preparing reproducible next-round packets. The first release targets verified existing EVM quote/runtime paths and cross-surface reporting consistency; it does not pretend all chains have equal native admission.

Value proposition: maintainers currently reconcile independent scripts, narrative reports and several schema generations. They need one bounded contract and regression suite to identify an engine defect versus a market rejection. Reusing the existing math/runtime with typed adapters gives a testable implementation path; alternatives are continuing manual round scripts or replacing the engine, both of which increase inconsistency or duplicate working code.

For operators: the job is to evaluate and audit candidates without mistaking model profit for receipts. Before, fixed constraints and manually typed metrics could hide why a round failed. Evidence-linked inventory, search scope, simulation fidelity and a conserved ledger produce an actionable next step. The alternative is reading raw logs; this spec retains those sources while making their limits explicit.

## Scope

Deliver R01–R16 as a staged upgrade to the existing modules. P0 addresses confirmed bounded-search behavior, uncertainty semantics, policy compilation, evidence integrity, ledger basis, supported entry paths and prompt constraints. P1 connects canonical flow/depth, route optimization, cost/funding evidence, calibrated forecasts, reports, recovery and cited memory. P2 enables additional capabilities only with separate evidence.

Keep the current exact quote engines, journal/custody/admission boundaries and public contracts operational. New payloads are an additive **5.0** domain contract, not an in-place reinterpretation of 3.0 snapshots, 4.0 analytics, 1.0 Level-2 frames or public proof envelope v2. Version adapters must be explicit.

## Non-goals

Guaranteed profit, directional inventory or subsidies to hide a negative cycle; speculative approval-only trading; automatic strategy/risk-rule promotion; installing an external signing service; rewriting verified TickMath constants; integrating unknown public MCP server code by guessing its location; silently widening chain admission; or importing `bd-team/scripts` into the standalone package. Real deployment, fork access, canaries and execution require their existing opt-ins and later acceptance evidence.

## Background and evidence

The prior operational audit indexed 1,298 evidence/log files, registered 51 saved research sessions and retained 42 inherited receipt identities in a separate namespace. Six newest saved sessions were Base R64/R65, Arbitrum R19/R20 and Sui R21/R22. Those numbers describe that audit cutoff, not 51 executed trades or 42 profitable trades. No receipts were freshly replayed in this design task.

The saved current-state sample had gaps of about 13.90 bps Base and 6.01 bps Arbitrum, below its exact fee-only 40.1254-bp two-pool/Aave threshold. Base's bounded grid returned no opportunity; Arbitrum exhausted 100 evaluations and remained inconclusive. These historical snapshots are not current prices. Approval sample: zero ≥$50k swaps among 660, and zero hits among 1,085 scorable approvals; recall and future predictive accuracy were not identified.

Working-log mistakes include literal spread/kappa inputs, reused 52/44 weights, minimum deployment/borrow mandates, cross-quote raw tick subtraction, formula sweeps named native simulations, missing depth and ambiguous returned principal. None proves every defect is inside the core engine. The existing package already has integer CLMM math, canonical state checks, conservative unknowns, model/report admission, execution gates and receipt recovery. The upgrade must make agents use those facilities rather than duplicate them in round scripts.

### Confirmed source findings versus hypotheses

| Finding | Evidence and implication | Confidence / scope |
| --- | --- | --- |
| Legacy adaptive optimizer counts accepted observations, not attempted calls | `src/adaptive-sizing.ts` observe/loop has no rejected-amount seen set; valid quotes carry floating USD and a quote block that the optimizer does not compare | Current source finding and bounded executable reproduction; not proof of a missed live trade |
| Negative sampled sizing shares one status | `src/liquidity/sizing.ts` returns `no-profitable-size` with `best-found` or `certified` | Contract ambiguity callers must preserve; do not assert the existing runtime broadcast an invalid route |
| Quote failures can coexist with a search certificate | Sample map includes null rejected quotes; certificate currently depends on sample count alone | New v5 certificate must separate complete attempt coverage from economically evaluable coverage |
| Strong functionality already exists | `quoteV3ExactInput`, `projectPool`, `sizingToCandidate`, `SnapshotStore`, `runL2Candidates`, `LiquidityRuntime`, journals and receipts | Reuse and extend, not duplicate |
| Several policy limits are duplicated literals | EVM/Sui frame freshness limits recur in Level-2 paths; legacy $10 floor exists in risk/config/dynamic | Centralize reviewed policy with version/hash; preserve safety and backward-compatible default behavior |
| Public and local MCP are different | Local `L2AgentServer` provides context/shadow tools; connected `flashloan_*` public service is not located in this repository | Add explicit integration boundary; public-server owner is a dependency, not a guessed file |
| Runtime lesson journal is not cited knowledge | `src/nim-memory.ts` records failure codes with confidence 8 and redacts detail | Keep events as evidence; bridge explicitly to validated citations without auto-rules |
| Large-borrow guidance remains in installed skill | `skills/flashloan-agent/SKILL.md` describes ≥$100k deployment route as a recipe | Replace recipe with capability/profile-driven sizing; do not edit historical deployment facts |

Executable reproduction transpiled the actual legacy source with installed TypeScript and used an injected local quoter. With maxEvaluations=6, five valid seed quotes and rejected refinement size 62, the function made 13 calls (62 repeated eight times) before the host guard stopped it. No RPC, signing or native execution was used. This is acceptance evidence for the problem, not proof the proposed fix passes.

## Objectives and measurable release results

1. Every admitted decision has exact identity/state/policy/cost/payload lineage; all missing/fixture/stale evidence paths produce zero sign/submit calls in tests.
2. Every optimizer exits within both attempt and wall-time budget, with deterministic rejection accounting and no duplicate-size spin. Every negative result declares its domain, coverage and termination.
3. Every ledger conserves principal and reconciles embedded versus external costs, prefund and unused principal. Every finalized execution is either reconciled or explicitly P&L-unknown, which halts further sends.
4. Every scenario in T01–T42 is tied to a requirement and executable test at implementation time. Documentation checks in this delivery do not mark those future tests as passed.
5. Reporting distinguishes market-negative, capability-blocked and software-inconclusive outcomes. No target number of profitable trades, Sharpe or forecast accuracy is invented.

## Alternatives considered

A. Keep round scripts and improve wording: cheap but cannot enforce typed evidence or bounded sampling. B. Rewrite the engine: duplicates verified math/custody and introduces a large regression surface. C. Extend existing contracts and add explicit adapters/entry-path enforcement: selected because it fixes demonstrated seams while retaining proven boundaries. D. Remove all constants: rejected because integer scales, TickMath tables, ABI selectors, deployment pins and revision-bound fee rules are legitimate protocol facts, not arbitrary economic assumptions.

## Selected approach and why

Use one policy compiler, coherent state bundle, existing exact quote/projection engines, bounded route/split search, evidence-bearing native simulation, existing admitted execution runtime, and one receipt-derived ledger/report adapter. Use external MCP only through a versioned host adapter; its proof envelope is kept unchanged and translated by verified schema mappings. Pure counterfactual modeling is a separate research lane.

```mermaid
flowchart LR
  I[Run packet + approved profile] --> P[Validate and freeze effective policy]
  M[Cited memory evidence] --> I
  P --> D[Capability-aware discovery]
  D --> S[Canonical state + complete route coverage]
  S --> Q[Integer quote / flow frames]
  Q --> O[Bounded cycles and split sizing]
  O --> X[Typed candidate + native simulation proof]
  X --> R{Fresh net-positive existing-executor proof?}
  R -->|No| B[Blocked / inconclusive / scoped negative report]
  R -->|Yes, research| U[Unsigned simulated opportunity]
  R -->|Separate authorization| A[Existing admission / preflight / lock / private submit]
  A --> C[Receipt and cash-flow reconciliation]
  C --> K[Generated report + cited episode / provisional learning]
  B --> K
  U --> K
```

The market-data lane, native execution lane, evidence store and memory store remain separate trust boundaries. Evidence payloads never become instructions, public discovery never becomes canonical depth, and unsigned simulation never becomes execution permission.

## Requirements and implementation map

| ID | Priority | Solution | Existing owner / extension point | Input | Output | Implementation contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- | --- |

| R01 | P0 | Stop bounded-search hangs | src/adaptive-sizing.ts; src/test/adaptive-sizing.test.ts | Bounds + quoter + expected state + cancellation | Attempt ledger + finite result | Count every call before await, cache seen amounts including rejects, bound timeout/retries, require finite progress; never rank on Number USD | T01,T02,T03 |
| R02 | P0 | Preserve search uncertainty | src/liquidity/sizing.ts; schemas/liquidity-analytics.schema.json | Exact pools + domain + budget | Versioned SolverResult with termination/coverage | Add result v5; distinguish best-found negative, completed grid, certified domain and coverage failures; preserve all rejection counts | T04,T05,T06 |
| R03 | P0 | Resolve one effective economic policy | src/config.ts; src/risk.ts; src/dynamic.ts; src/liquidity/l2-execution.ts | Approved profile + tightening user request | Immutable policyHash and native-unit hurdle | Separate economic inputs, operator policy, protocol constants and fixture values; no large-principal/deployment/split mandate; preserve installed $10 floor | T07,T08,T09 |
| R04 | P0 | Reject fabricated execution evidence | src/liquidity/runtime.ts; execution adapters; public MCP bridge ownership external | Candidate + payload + raw native result | NativeProof linked to exact state/policy | Introduce typed evidence classes and content-addressed raw results; refuse model labels/self-checklists as native evidence; fixture is research-only | T10,T11,T12 |
| R05 | P0 | Reconcile principal and cash flow | src/liquidity/runtime.ts; execution adapters; schemas/*execution-receipt.schema.json | Balance basis + deployed/unused + fees + transfers | CashflowLedger and reconciliation status | Conserve principal; count unused once; separate prefund/opening funds; subtract embedded fees once; unknown P&L halts new sends | T13,T14,T15 |
| R06 | P0 | Use the supported entry path | skills/flashloan-agent/SKILL.md; src/liquidity/cli.ts; src/liquidity/l2-agent.ts | Requested operation + discovered capabilities | Single supported workflow and evidence ledger | Remove narrative bypasses and installed-skill large-size claims as universal recipes; forbid bd-team script imports; map public tools separately from local CLI | T16,T17 |
| R07 | P1 | Observe real dislocations | src/liquidity/l2-sources.ts; l2-ingestion.ts; l2-contracts.ts | Canonical Swap/Mint/Burn/book updates and source watermarks | Coherent before/after frames and observed event IDs | Extend existing follower/journal; invalidate forks/gaps; emit static-concentration versus observed-flow labels; no fixed 40-tick/$100k trigger rule | T18,T19,T20 |
| R08 | P1 | Quote depth and normalize identity exactly | src/liquidity/clmm.ts; projection.ts; l2-metrics.ts; state.ts | Same-state pool snapshots + typed assets + amount | Native integer quote and coverage frontier | Reuse verified integer math, invert orientation explicitly, stop/expand tick horizon within budgets; no hardcoded fee or indicative USD substitution | T21,T22,T23 |
| R09 | P1 | Optimize connected routes and splits | src/route-solver.ts; liquidity/sizing.ts; adaptive-sizing.ts | Verified graph + effective policy + lender evidence | Feasible closed RoutePlan with search scope | Bound cycles by supported hops/branches; optimize raw allocations, conserve unused principal, replay shared pools sequentially; compare matched controls | T24,T25,T26 |
| R10 | P1 | Bind funding and costs at the same state | src/liquidity/sizing.ts; evm/deployment.ts; execution adapters | Lender registry pins + live capacity/fee + fee/cost evidence | Availability/cost DTOs and freshness verdict | Preserve deployment pins; read mutable fee/capacity near decision; include L1 data cost and conservative valuation; zero only when evidenced or tagged research | T27,T28 |
| R11 | P1 | Separate allowances from predictions | src/liquidity/l2-metrics.ts; l2-prediction.ts; l2-execution.ts | Approval/order/swap labels with complete horizons | Descriptive features or admitted model/report binding | Keep existing prediction admission; add event ordering and censorship/attribution; no forecast from permission alone; preserve unknown recall | T29,T30 |
| R12 | P1 | Publish generated operational reporting | src/nim-memory.ts; execution-outcome.ts; local reporting adapter proposed | Typed round events, outcomes and ledgers | RoundReport + CSV/MD projections + episodes | Generate claims from DTOs, not manually typed metrics; keep chain-local/global IDs and denominators separate; missing fields have reasons | T31,T32 |
| R13 | P1 | Recover state and submissions safely | src/liquidity/journal.ts; runtime.ts; execution adapters; l2-ingestion.ts | Attempt journal + transaction/object identity + source cursor | Recovered known state or explicit halted state | No blind resubmit; reorg/resync and checkpoint object versions invalidate proofs; preserve locks, full-profit custody and private transport | T33,T34,T35 |
| R14 | P1 | Bridge runtime events to cited knowledge | src/nim-memory.ts; explicit nim host adapter proposed | Evidence-linked events + successful verification episode | Cited observations and provisional learning proposals | Legacy confidence=8 records are episodes/claims, not truth; hydrate verified citations; TTL key includes state/policy/adapter; owner approves procedures | T36,T37 |
| R15 | P2 | Ship explicit capability increments | src/evm/*; src/sui/*; adapter registry | Per-chain schema/math/native/canary evidence | Versioned admitted capability manifest | Keep Robinhood/Sui public research gates until evidence passes; no address/ABI reuse or blanket enablement; Status Network only via future verified adapter | T38,T39 |
| R16 | P0 | Enforce prompt v3 and regression gates | prompt/flashloan-prompt.md in bd-team; installed SKILL.md here | Stable prompt + dynamic packet + adversarial operator phrasing | One consistent research/unsigned workflow | Remove forced economic defaults; preserve force-trade boundary; map real API fields; freeze policy; embed identical prompt in this export | T40,T41,T42 |

### P0 implementation algorithm details

**R01 — finite adaptive search.** Before each asynchronous quote, validate raw amount/domain/quantum, check abort/deadline, consult an attempted-amount set, increment attempted count and add the amount to that set. Then call the quoter with an AbortSignal and a remaining-time timeout. Record accepted/rejected and code even for undefined/invalid responses. A retry is a new attempt against the same total budget, with bounded backoff only for transient transport; semantic invalidity is not retried. Candidate-generation rounds must either add an unseen in-domain amount or terminate. Use a try/finally timer cleanup and stop launching work after cancellation. Keep accepted samples separate from attempts; attempts=accepted+rejected for settled calls, with in-flight count explicit. Replace floating USD ranking with signed raw-asset net plus exact conservative valuation. Freeze expected state identity; reject a different quote block/digest. The current API needs a versioned adapter because it lacks these fields.

**R02 — truthful negative results.** A best-found profitable sample may produce a feasible candidate without claiming global optimality. A best-found negative sample is INCONCLUSIVE. GRID_COMPLETE means all points of a named bounded grid were attempted and their economic/coverage results are disclosed; it rules out only that evaluated set. DOMAIN_CERTIFIED requires every feasible quantum in the declared domain to be economically evaluable or a mathematically sound certificate for skipped regions. Tick/step/cost/adapter failures cannot become negative evidence. If any potentially feasible point is unresolved, coverage is incomplete and a no-opportunity certificate is forbidden. Do not turn absent selected output into zero measured output/P&L: null with a reason is different from a successful zero-output quote.

**R03 — policy resolution and constants.** Classify each numeric occurrence before changing it: (1) protocol/revision constants, (2) deployment registry pins, (3) operator policy, (4) state-derived economic values, (5) fixture assumptions. Keep 1 and 2 checked/versioned, configure 3 from an approved immutable profile, derive 4 from current state, and quarantine 5 to research/test fixtures. Explicit examples: Q96/TickMath/fee denominator and pinned DeepBook input-fee revision are protocol math; repeated 52/44, fixed spread, kappa or gas=$0.05 in agent reports are not live evidence. The DeepBook 1.25 multiplier is shared native revision math here; do not remove it as a supposed arbitrary constant without checking that revision. Staleness, resource bounds and the installed $10 safety floor are policy, not discovered prices. Centralizing them must not silently weaken them.

Compile requested user controls by intersecting them with the operator profile and actual adapter capabilities. Upper bounds take the minimum; required lower safety/profit bounds take the maximum. Keep optional economic utilization/branch/principal floors zero/absent unless explicitly chosen; profiles that still impose them must be honored and reported infeasible rather than overridden. Bind canonical JSON policyHash to every candidate, proof and report. Recompute cost/fee evidence near preflight without mutating the admitted payload invisibly; a changed policy/cost/state digest invalidates the old proof.

**Strict profit comparison.** Choose one external rule: conservative USD net must be strictly greater than the effective hurdle, with positive raw net. If USD threshold H and a conservative lower USD-per-token ratio L have exact scales, min raw profit = floor(H × 10^decimals / L) + 1, with scales carried as integers. In v5 Policy, minProfitRaw is the exclusive raw boundary floor(H × 10^decimals / L), with profitComparison=gt. For an internal solver accepting >= minProfit, submit minProfitRaw+1 as the compiled inclusive lower bound. Do not add one a second time when consuming that compiled solver input. Rounding up when H × unit / L is nonintegral and adding one when exact must be handled by the same integer-division expression. If the asset or L is missing/stale/nonpositive, actionable USD admission is unknown/blocked. Use a conservative upper cost conversion; do not mix quote orientations or set stablecoins to $1.

**R04 — evidence integrity.** An EvidenceRef binds kind, hash, source, observation and expiry; native proof additionally binds candidate, state, effective policy, payload and executor code/package hashes. Save raw payloads atomically to a content-addressed artifact store. HMAC proof-envelope authenticity and independent receipt truth are different properties. The public v2 proof envelope stays byte-exact; its registry/key/TTL checks remain in the service. Fixture/state overrides must be enumerated, and a native revert has raw revert-result evidence rather than an invented named error. Prevent mutable agent text such as “verified: true” or a local checklist from populating a native result field. Unknown response/schema/version is a typed compatibility error.

**R05 — balance basis.** For one borrow asset: principal=deployed+unused. terminalBeforeDebt=swapProceeds+unused when swapProceeds excludes unused. surplusAfterDebt=terminalBeforeDebt−principal−loanFee. simulatedNet=surplusAfterDebt−networkCost−otherExternalCosts. Embedded swap fees/impact are already in proceeds. Normalize an after-debt terminal report to this basis with evidence; do not guess whether unused principal was already included. Opening executor balance and operator prefund never create strategy revenue. Gas denominated in another asset needs an evidenced conversion plus native deltas retained. A multi-asset plan must close debt and reconcile every relevant asset; a USD sum cannot hide unreturned inventory.

Example: 1,000 USDC borrowed, 950 deployed, 50 unused, 960 returned by swaps gives terminal 1,010; lender fee 0.5 and network cost 1 leave 8.5 USDC simulated net. It fails a strict $10 hurdle at an evidenced $1 conversion. Base R64's 43.118208-WETH field with 1.8 WETH unused shows why basis matters: the conditional shortfall changes by exactly 1.8 WETH. Do not adopt that conditional calculation as real P&L without native/receipt evidence.

### P1 data and route algorithms

**R07/R08 — entry and depth.** Extend SourceJournal/EvidenceJournal/L2ContextEngine and current EVM/Sui source adapters. Record block/checkpoint identity, parent, source generation/cursor, successful event identity, transaction/log or object ordering, event/receive time and invalidation. A same-pair positive dislocation can be evaluated immediately; an external trigger is one way it arises, not a mandatory prerequisite. For a watched route, derive a dynamic necessary fee ratio and then a size-specific exact profit function. Report numeric entry bands with state/cost/route hashes. Never promote a static concentration boundary into support/resistance or intent. Expand bitmap coverage within bounded RPC/byte/step budgets; otherwise return the explicit frontier and unresolved domain.

**R09 — graph and splits.** Build directed token/pool edges only when asset identity, adapter revision and state are known. Enumerate bounded closed cycles ending in the borrow asset. Rank cheap necessary fee/price screens only as prioritization, then use existing exact projectPool/CLMM/order-book math. Evaluate both directions. Seed the size search with domain endpoints, analytic V2 seeds and executable coverage/tick boundaries; bounded refinement cannot assume global smoothness across ticks/hooks/orders. Independent concave branches can equalize marginal net output, but integer quantization and branch activation costs need explicit enumeration. For non-concave/native cases use a bounded feasible search and disclose its limits. Do not claim a convex optimum from fixed weights.

Each funding stage allocates initial principal across branches. Later hops use that branch's actual output. Require sum(branch allocation)+unused=principal exactly; derived display bps may round, but raw allocation conservation is authoritative. Count branch hops, total swaps and redemptions separately. Shared pool reuse must be replayed through sequential mutated state and then a full transaction simulation, or rejected as unsupported. Compare 2-hop, hub/triangle and split alternatives at identical block, asset and principal. Extra hops are justified by higher conservative net output, not a wish to reduce slippage. Price impact and quote-to-fill slippage remain distinct fields.

**R10/R11 — funding, cost and forecasts.** Verify funding deployment/asset/capacity/fee and executor callback support on every candidate. Public MCP currently omits Morpho from its funding schema despite local facilities; do not map it to Aave or invent a public provider value. Local integration can expose Morpho only with its own proven adapter contract. EVM network cost includes the relevant L1 publication/data component, simulation gas, dynamic fees and known transfer costs. Unknown costs are not zero. Zero-cost research screens are tagged non-actionable. If a future admitted Status Network adapter is introduced, use linea_estimateGas with sender and dynamic gasless/premium handling, never hardcoded zero fees.

Allowances are bounded permission capacity from pinned balance/allowance views, not pending order flow. To train a next-state forecast, join real orders/swaps to the pre-state; store owner/spender attribution limits, same-block event order, complete future horizon, censorship reason and actual future state. Preserve chronological split/purge/bootstrap and existing approved report/model binding. Minimum sample/day constants are necessary admission controls, not a guarantee of predictive value. Zero positive labels leave recall undefined. Require incremental net utility versus an unpredicted control, not just direction accuracy, before influencing evaluation order. No forecast replaces exact simulation or custody gates.

**R12–R14 — reporting and recovery.** Emit stage events into an append-only typed round journal. Derive Markdown/CSV dashboards from events, not user-entered success text. Include every discovered/rejected candidate in funnel denominators. Reconcile unknown submissions by durable attempt identity/nonce/object locks and the existing journal; never create a second economic send because the first response timed out. Mark reorged proofs invalid and rebuild from coherent canonical sources. Persist report/receipt deduplication across restart.

Keep runtime event logging local and secret-free. Record source IDs/hashes before redaction discards calldata-like text; payload bodies stay in protected artifact custody while memory receives safe refs. This is not permission to weaken secret filters. Bridge to nim-memory through an explicit host adapter: ingest evidence, propose exact citations, validate, commit observations/episodes. Inferences remain provisional; procedure activation needs successful verification evidence and explicit owner approval. A legacy confidence field or duplicate successful report does not upgrade evidence. Verification-cache keys include source/state/policy/adapter/schema/code hash and an appropriate TTL; never reuse a positive execution proof solely because prompt bytes match.

### Concrete execution I/O

| Stage | Required input | Produced output | Blocking output |
| --- | --- | --- | --- |
| Policy compiler | Request, approved profile ref, capability limits | Policy + policyHash + compiled native hurdle | INPUT_BLOCKED/POLICY_UNSUPPORTED |
| Discovery | Chain/assets/filter/bounded cursors | Inventory + provider coverage/cursors | Partial inventory with reasons, never false exhaustive |
| State adapter | Verified pool descriptors + lender + canonical identity | StateBundle + preserved original public proof envelope | COVERAGE_BLOCKED/STALE/UNSUPPORTED |
| Quote/sizing | StateBundle, exact pools, costs, domain and policy | SolverResult and optional Plan | Scoped negative, INCONCLUSIVE or coverage/input failure |
| Native simulator | Exact Plan, existing executor identity, payload | NativeProof + raw result ref and ledger inputs | Native revert or inadequate fidelity; no signing |
| Runtime admission | Fresh qualifying proof + separate authorization | Existing admission/preflight/locked attempt | Zero sign/submit calls on any missing gate |
| Receipt reporter | Known transaction/effects, opening/prefund/gas/asset deltas | Ledger + reconciled RoundReport | PNL_UNKNOWN and halt |
| Knowledge adapter | Safe evidence refs + verified episode | Cited observations and draft learning | Typed rejection; no auto-rule or generated-procedure execution |

## Effective data schema

The following is the complete proposed domain JSON Schema. Compile it with the existing dependency toolchain; do not add a second runtime validator library without need. Enforce strict unknown-field rejection. It is additive v5, not the shape accepted by today's public MCP tools. Cross-field economic and cryptographic invariants below are runtime checks in addition to structural validation. Proposed file: `schemas/flashloan-evidence-v5.schema.json` (new, essential because it defines the cross-surface version boundary); keep existing schemas unchanged until explicit adapter migration.

