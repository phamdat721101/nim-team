# Flashloan prompt, MCP and skill: evidence-driven upgrade specification

**Status:** design and implementation handoff, 2026-10-29. No runtime, prompt, deployed service or trading policy changed by this document. Proposed procedures and thresholds require owner approval. This specification is not proof of profitable trading, live admission, E2E completion, audit, or deployment.

**Outcome:** every user-selected or MCP-discovered candidate receives a traceable bounded evaluation or an explicit rejection; price-gap ranking, variable-size/split search, simulation and receipt accounting use a consistent state and approved policy. Research can end without a trade. No market outcome is guaranteed.

## 1. Source baseline and evidence discipline

Paths below are workspace-relative for their respective repositories. Record fresh `git status`, HEAD and file hashes at implementation time. Both repositories contained pre-existing user changes; do not reset, overwrite, or assume HEAD equals inspected working tree.

| Repository / source | Inspected identity | Evidence |
| --- | --- | --- |
| bd-team `prompt/flashloan-prompt.md` | SHA256 `2938639fc2f370ec70426ef7c46f3524e0f611317aa20b5721c323cbd9bc5d58` | Current v5 wording, policy and discovery contradictions. |
| hypermove-app, HEAD `f2defc64f2608e649ba8369b8bb41fcf3476b9f7` | Dirty working tree; `src/lib/mcp/flashloan/math.ts` SHA256 `83f153c6283ae875f271640d3bfbb9baebb38a5a5db5b752a66d6f8c83c6f6ed` | `solve`, `closedRoutes`, `quoteRoute` inspected. Equal allocations per route subset, 32 principal scales, route/reverse ordering, sequential shared state; bounded heuristic, not arbitrary weight search. |
| hypermove-app `src/lib/mcp/flashloan/movers.ts` | SHA256 `65be9fb31f33e9e3b9dbebb530afaba08287219188ed3dc47703e600315b0e6d` | `getTokenMovers`, `moverInputSchema`: bounded DexScreener discovery, default ≥10% absolute 24h change, $15k reported liquidity, ≥24h age, ≤10 returned/chain. Provider data is a lead. |
| openx/rollover-skill, HEAD `21bb0713d1eaea808160a0aa7ae2de62258677dc` | Dirty tree; `src/evm/pool-universe.ts` SHA256 `594457db7d120c18cd02d32cbb8891489b533509986201abd6c1dd730165341a` | `buildPoolUniverse`, `pairGaps` validate a bounded inventory against factory/pool state; optional cycle-edge retention. |
| Prior review | bd-team `openx-flashloan/daily-reports/2026-10-29/README.md` | Receipt/P&L discrepancies, Base R77 bounded search, historical tick map and approval limits. R77 discovered ONECOIN but its saved analysis used WETH/USDC pools; reason for exclusion is unknown. |

Symbol existence above was checked by source export search, not by AS-SCP AST compilation. Contract versions, deployed code, production configuration, provider policies, and actual live behavior were not verified. The separate public MCP and local skill have different schemas and authority; inspect capabilities and exact installed schemas at runtime. Previous optimization-loop defect was reproduced in an older revision; current `optimizeTradeSize` increments attempts before awaiting and bounds its loop, but regression coverage was not run in this design session.

## 2. Findings and ownership

| ID | Component | Observed problem or verification gap | Priority |
| --- | --- | --- | --- |
| P01 | Prompt | `force trade` and default minimal-solvency language conflict with preservation of owner-approved floor; `max(1 wei, lender_fee + network_cost)` mixes unclear unit/basis and can double-count fees. | P0 |
| P02 | Prompt | `default_verified`, an asserted $25k approval and instruction not to halt on missing inputs can be confused with verified live authority; mode enum omits referenced execution state. | P0 |
| P03 | Prompt | `min_weight_bps: 1000` conflicts with zero branch floor; two distinct DEX protocols required even if same-protocol pools differ; 6–10 bp fee and 15–30 bp profitability statements overgeneralize. | P0 |
| P04 | Prompt/skill | v5 workspace prompt vs installed skill's v4 reference and v5.2 runtime: no single authoritative version/capability map. | P1 |
| P05 | MCP/agent | Movers are discovered but not required to reach route evaluation or a traceable exclusion. No evidence ONECOIN was evaluated in R77. | P0 |
| P06 | MCP solver | Equal split only for each subset; fixed 32 principal scales; finite budget and sequential permutations sampled, so no arbitrary-ratio or global optimum claim. | P0 |
| P07 | MCP / skill | Spot-gap screen ignores finite-size impact and costs unless amount-aware quote/simulation follows. Tick coverage, adapter and native fidelity must remain explicit. | P0 |
| P08 | Skill/reporting | Prior profits conflict; positive token sweep can contain operator prefund. Execution/reconciliation enforcement requires current-path tests; historical success ≠ net profit. | P0 |
| P09 | Skill / L2 | No demonstrated production end-to-end predictive precision/recall or latency. Approval is permission, not a trade; zero positive labels means recall undefined. | P1 |
| P10 | MCP/skill integration | Public proof/envelope, current published limits, cost assumptions and local adapter differ; no inferred Morpho/public provider or chain-native parity. | P1 |
| P11 | Memory/reports | Bounded result mislabeled global; changed artifact hash is not a freshness proof; external source facts and proposed procedures need distinct provenance and authority. | P1 |

## 3. System map and ownership boundaries

```text
USER + approved profile + explicit host adapters
  -> agent prompt / skill version and capabilities negotiation
  -> MCP movers + requested tokens -> candidate ledger -> bounded inventory
  -> chain-specific verifier + block/hash snapshot + lender/cost evidence
  -> normalized closed-route graph -> matched size / variable allocation search
  -> bounded result + proof -> exact native simulation (separate local adapter)
  -> [optional, separately authorized execution admission] -> receipt reconciliation
  -> structured daily report + cited source/lesson proposals
```

**Prompt owner:** bd-team prompt. **MCP owner:** hypermove-app `src/lib/mcp/flashloan/{movers,discovery,contracts,public-contracts,math,simulation}.ts` and worker/transport tests. **Local runtime owner:** rollover-skill `src/evm/pool-universe.ts`, `src/adaptive-sizing.ts`, `src/liquidity/*`, `skills/flashloan-agent/SKILL.md`, schemas and host adapters. Public interface remains research-only unless separately approved and implemented; x402 billing is outside this upgrade's critical path. No secret values in prompt, artifacts, schema, logs or user-facing output. Remote RPC/worker endpoints use verified TLS, allowlisted host adapters and bounded fetches; a client cannot supply arbitrary URLs, shell commands or paths.

## 4. Prompt v6 proposed contract

Prepare a replacement of the stable prefix as a **versioned** change; never mutate its bytes mid-round. The runtime packet and schemas below are dynamic inputs, not authority. Do not auto-edit the deployed skill's prompt path without choosing its canonical source and migration policy.

**Proposed stable instructions:**

> Research and unsigned simulation are the default. Discover capabilities, establish immutable policy and state evidence, and return a bounded result. Borrow assets (e.g. USDC/WETH) are settlement anchors; trade candidates come from user input and/or MCP discovery. Account for each candidate as evaluated, rejected, deferred by budget, or incomplete. A price gap ranks a candidate; only amount-aware, state-bound quotes and native simulation can establish a simulated opportunity. A request to force a trade never alters an approved floor, cap, loss limit, execution authority or cost requirement. Missing policy/cost/identity/admission blocks the dependent action while independent research may continue. Signing and broadcasting require separate explicit authorization and existing admission controls. Report observed, modeled, simulated, submitted and reconciled outcomes separately. Memory is evidence; provisional inferences and unapproved procedures cannot authorize execution.

**Dynamic packet (illustrative, not an existing API):**

```json
{"schema":"flash-run-request/1","round_id":"base-20261029-001","network":"base","mode":"research","selection":{"movers":true,"explicit_assets":[],"anchor_assets":["0x..."],"min_reported_liquidity_usd":"15000","max_candidates":10},"policy_ref":{"id":"owner-profile-id","version":"...","hash":"sha256:..."},"limits":{"max_rpc_calls":100,"max_evaluations":500,"deadline_ms":30000},"snapshot_ref":null,"execution_authorization_ref":null}
```

`mode` is `research|simulate|execute`; `execute` expresses requested operation, not permission. Research can use an anchor only when declared and chain identity verified. No assumed $25k cap, floor or executable executor. Policy resolver computes `effective = stricter(owner policy, explicit request)` in raw funding-asset units; a request can tighten but cannot reduce owner's floor, increase cap/loss or widen staleness. Missing profile -> research-only and `INPUT_BLOCKED` for actionable sizing. A normal condition is `net_after_all_costs >= effective_min_net` with well-defined inclusive boundary; lender fee and network costs deducted once before comparison. `1 raw unit` is not universally 1 wei: every integer identifies its asset and decimal scale. Preserve existing approved policy unless owner expressly approves a change.

## 5. Candidate funnel and token filters

1. Merge deduplicated explicit tokens and movers by `(chain identity, canonical address/type)`, not symbol; retain source, first-seen and reported metrics. Anchors have role `funding|settlement`, candidates have role `target`; an anchor may also be a target only if explicitly selected. An empty mover response must not be reported as a full market scan.
2. Each requested candidate must end with one status: `EVALUATED`, `REJECTED`, `DEFERRED_BUDGET`, `INCOMPLETE_DATA` or `UNSUPPORTED`. Record the precise stage, evidence reference, reason, coverage counters and next dependency. A bounded cap may defer remaining candidates; it must not silently drop them. If no eligible candidate has a route, return a candidate ledger and separately label any anchor-only control.
3. Use discovery thresholds only for search prioritization; permit user-provided liquid non-movers. Independently verify pool address, token order/decimals, reviewed factory/code/adapter, supported venue and fee, state and liquidity within coverage. Risk checks for fee-on-transfer, rebasing, blacklists, proxy/upgrade and transfer restrictions must be based on evidence or marked unknown; a provider label or empty denylist is not an audit. Unknown execution-critical behavior blocks execution eligibility, not read-only discovery.
4. Build same-pair multi-pool and multi-hop closed cycles through verified edges; do not require distinct DEX brands. Preserve singleton edges needed for cycles; report rejected/unsupported edges and route completeness. A candidate is `EVALUATED` only when at least one eligible route including that candidate reaches an amount-aware evaluation, not merely because it was discovered.

## 6. Exact economics and variable allocation

For token0 A and token1 B, `P(B/A) = sqrtPriceX96² / 2^192 × 10^(decimalsA-decimalsB)` for V3; V2 uses decimal-adjusted reserves. Keep rational/integer arithmetic, orientation and asset identifiers. For buy/sell prices, `gap_bps = (P_sell/P_buy − 1) × 10000`. A fee-only threshold is a *necessary infinitesimal screen* under its assumptions, never sufficient net profit.

At same block/hash and input, quote actual route output with rounding and state transitions. Use `terminal = unused_principal + Σ ordered_branch_output`; `gross_after_repayment = terminal − principal − lender_fee`; `net = gross_after_repayment − external_network_and_other_costs`. Swap fees are included in quote output; do not deduct twice. Convert gas conservatively using pinned valuation and freshness; account for chain execution, L1 data, relay and token costs where applicable. Unknown costs -> research-only/inconclusive, not zero-cost trade approval. Comparison of direct, triangle and split uses same input, state, policy and cost model.

Search budget explicitly spans (a) principal sizes, (b) eligible route subsets, (c) allocation vectors including single-route 100% and unequal ratios, (d) execution orders when pools overlap. A deterministic bounded grid/refinement may start with 0/100, 100/0, 25/75, 50/50, 75/25 and then refine, but no fixed grid or economic threshold is mandated by this spec. Use integer base units and deterministic remainder allocation. Enforce existing policy bounds and cap from actual lender. For shared pools mutate state in actual branch order; aggregate swaps using real adapter semantics. Count each attempted evaluation before await, including errors; bounded deadline and cancellation. Return explored fractions/sizes, ordering, rejection reasons, input coverage and `global_optimum_proven=false` unless a separately verified proof covers the whole discrete domain. Never infer a good ratio from price gap alone.

## 7. Versioned data contracts

The following are **proposed** v1 schemas, not current MCP request schemas. Adopt via versioned, backwards-compatible adapters and strict validators, with exact current public limits discovered from capabilities. IDs and hashes are canonical bytes, amounts are unsigned base-10 integer strings; signed profit is a signed decimal integer string. Examples are illustrative and not executable addresses or proofs.

### 7.1 Candidate coverage

```json
{"schema":"candidate-ledger/1","round_id":"base-001","chain_id":"eip155:8453","source_state":{"as_of":"2026-10-29T00:00:00Z","coverage":"BOUNDED","source_refs":["sha256:..."]},"items":[{"asset_id":"eip155:8453/erc20:0x...","role":"target","sources":["movers"],"reported_metrics":{"change_24h_pct":"12.1","liquidity_usd":"28000"},"outcome":"DEFERRED_BUDGET","stage":"snapshot","reason_code":"POOL_BUDGET_EXHAUSTED","route_ids":[],"evidence_refs":["sha256:..."]}],"counts":{"requested":1,"evaluated":0,"rejected":0,"deferred":1,"incomplete":0,"unsupported":0}}
```

Invariant: one terminal status per deduplicated candidate; counts sum to requested; raw discovery and exclusions remain accessible. Add explicit cost/identity/freshness and trace identifiers to every evidence reference. `EVALUATED` requires an actual evaluated route containing the target.

### 7.2 Snapshot, route and solver result

```json
{"schema":"route-search-result/1","round_id":"base-001","state":{"chain_id":"eip155:8453","block_number":"123","block_hash":"0x...","finality":"canonical","captured_at":"2026-10-29T00:00:00Z","expires_at":"2026-10-29T00:10:00Z","snapshot_hash":"sha256:...","registry_hash":"sha256:...","tick_coverage":[{"pool":"0x...","word_min":-79,"word_max":-77}]},"funding":{"asset":"eip155:8453/erc20:0x...","decimals":6,"lender":"0x...","capacity_raw":"1000000000","fee_num":"5","fee_den":"10000"},"policy_hash":"sha256:...","search":{"result":"INCONCLUSIVE","termination":"EVALUATION_BUDGET","attempted":500,"rejected_by_reason":{"TICK_HORIZON":3},"principal_domain_raw":["1","1000000000"],"allocation_grid_bps":[0,2500,5000,7500,10000],"global_optimum_proven":false},"best":null}
```

A best candidate, when present, contains `principal_raw`, `unused_raw`, ordered `branches[{route_id,amount_raw,weight_bps,hops[{pool,adapter,asset_in,asset_out,fee}]}]`, `terminal_raw`, `lender_fee_raw`, `network_cost_raw`, `other_cost_raw`, `net_raw`, `cost_evidence_refs` and `simulation_ref`. Weights are display-derived from raw amounts; conservation uses integers, never rounded basis points. Outcomes: `FEASIBLE` is model-qualified only; `NO_OPPORTUNITY` means exhausted declared tested grid and coverage, not universal impossibility; `INCONCLUSIVE` covers budget, missing quote/coverage or cost, with reason and best-found diagnostic; `INPUT_BLOCKED`/`COVERAGE_BLOCKED`/`POLICY_UNSUPPORTED`/`TOOL_ERROR` are separate. A signed proof is not native execution proof.

### 7.3 Native proof and receipt ledger

```json
{"schema":"execution-evidence/1","kind":"NATIVE_SIM|RECEIPT_RECONCILED","chain_id":"eip155:8453","round_id":"base-001","candidate_hash":"sha256:...","policy_hash":"sha256:...","block_hash":"0x...","executor":{"address":"0x...","runtime_hash":"0x...","abi_hash":"sha256:..."},"transaction":{"sender":"0x...","calldata_hash":"0x...","nonce":"0","tx_hash":null},"balances":{"opening_by_asset":{},"prefund_by_asset":{},"inflows_by_asset":{},"outflows_by_asset":{},"closing_by_asset":{}},"repayment":{"principal_raw":"0","lender_fee_raw":"0"},"costs":{"gas_native_raw":"0","l1_native_raw":"0","other":[]},"reconciliation":"UNKNOWN","net_by_asset":{},"native_result_ref":"sha256:..."}
```

Placeholders cannot pass production validators. A simulation requires raw result, exact calldata, sender, executor, state and policy match and real/fixture classification. Receipt accounting uses all relevant account/asset balance changes, prefund and transfers, principal repayment, gas and finality. Missing or unvalued assets/costs -> `UNKNOWN`, no USD profit or automatic next send. Idempotent attempt journal, nonce lock and pending reconciliation prevent duplicate economic sends.

## 8. Level 2 and reporting contract

Capture coherent canonical event ordering, block/hash/parent, receipt or log ID, direction, input and output, before/after sqrt price/tick, active L, bitmap words and initialized liquidityNet, coverage frontier and freshness. A static liquidity boundary is not an observed swap. Trigger bands are hypothetical and state/cost-specific; on an actual canonical trigger reacquire state, check reorg/finality and re-solve. Report polling/processing and inclusion latency distributions only with counts and timing definitions.

Approval events record owner, spender, asset, block, horizon, labeled action and attribution; distinguish permit/old approvals/private flows, censoring and baseline. A zero-positive sample gives undefined recall, not universal 0% predictive accuracy. Predictive use needs independently evaluated held-out evidence and owner-pinned policy; never authorize from approval alone. Daily sheet separates candidate funnel, exact route/hops/branch weights, policy and snapshot hashes, simulations, sent/confirmed/reverted transactions, full cash flows, net by asset, unknowns and comparison to previous round. No global P&L until deduplicated receipts and valuation evidence reconcile.

## 9. Implementation sequence and API changes

| Step | Owner / dependency | Change | Acceptance |
| --- | --- | --- | --- |
| 0 | Both repos | Inventory dirty tree, capability versions, source/deployment hashes; reproduce equal-split and mover omission with deterministic fixtures. | Repro captures actual current behavior; no assumptions about HEAD. |
| 1 | bd-team + skill | Draft v6 prompt and one canonical version/host-adapter map; preserve approved profile and research-only defaults. | Policy precedence tests, prompt contract and no silent default authorization. |
| 2 | HyperMove | Versioned candidate ledger and partial-coverage protocol, adapted to current `publicSchemas` proof envelope and advertised limits. | Every candidate receives a terminal status; old public clients remain compatible. |
| 3 | HyperMove | Extend `solve` with bounded variable weights, single-route controls, ordered shared-state simulation and truthful result metadata. | Unequal split fixture beats equal-only; budgets/deadlines never exceeded. |
| 4 | rollover-skill | Integrate candidate/route/evidence adapter, exact policy compilation, version selection and state binding through existing entrypoints. | No public-to-local signing shortcut; unsupported capability fails closed. |
| 5 | Both | Add chain-native simulation adapter, cost/funding evidence and reconciliation/report contract. | Identical calldata/state/policy hashes; fixture mode never execution proof. |
| 6 | Both | Test read-only end-to-end and failure recovery; independent review, security and canary plan. | All gates below pass before requesting owner approval for execution changes. |

Avoid new required runtime dependencies. New schemas and paths are proposed until validated against actual exports, schemas and deployment manifests. Preserve existing clients via explicit version negotiation and migration fixtures, never reserialize signed proofs or widen public limits without tests. Do not deploy or broadcast as part of verification.

## 10. Test matrix and E2E proof

E2E is **to be implemented and run** in target repos; none is claimed complete here. Each case records command, commit + dirty diff hash, fixture, timestamps, assertions, output artifact and secret-free structured marker. At least these five seam proofs support nim-deliver EDGE-01..05:

| ID | Scenario and required assertion |
| --- | --- |
| EDGE-01 Candidate coverage | MCP returns mover X and anchor WETH; X's two usable pools enter route evaluation or X receives an explicit reason. A bounded cap marks remaining candidates deferred, never evaluated. A non-mover explicitly requested token is retained. |
| EDGE-02 Allocation and economics | Deterministic integer fixture where a 25/75 split is strictly better than 50/50 and both singles; matched same state, amount and costs. Assert exact result and compare against independently enumerated fixture oracle. Shared-pool branch order changes output and is modeled. Zero/minor allocation, fee rounding and no-trade outcome covered. |
| EDGE-03 Policy/authority | Force-trade, malformed/default profile, absent valuation or unknown network cost cannot lower a valid owner floor or reach sign/send. User tightening works. Raw 6/18 decimal assets have correct threshold units and costs are counted once. |
| EDGE-04 Evidence/failure | Expired proof, wrong chain/block/code, tick horizon, partial RPC, reorg, timeout, all-rejected quotes and cancelled run produce bounded explicit `INCONCLUSIVE`/blocked output; no simulation/send. Changed hash alone does not certify freshness. Old v3 client contract remains compatible. |
| EDGE-05 Execution/reconciliation | Local fork or mock native adapter proves exact compiled payload binding and repayment; fixture marked non-executable. Lost submission response reconciles by nonce/attempt; prefund is excluded, no-swap classified correctly, gas/L1 and all assets included, unknown P&L halts. No mainnet send. |

Additional tests: both price orientations and 18/6 decimals; independently verified CLMM boundary vectors; candidate token fee/rebase/restriction unknown; snapshot size/word ceilings; maximum allocations and CPU/bytes; solver monotonic budgets under rejected/throwing/hanging quoter; native vs reference simulation parity with chain-specific limitations; duplicate/replayed/stale artifacts; 0 qualifying approval events and undefined recall; host install and prompt version mismatch; deterministic report regeneration; missing credentials and remote TLS rejection without printing secrets. Measure end-to-end performance against a documented baseline and upper bounds; no latency target invented here.

## 11. nim-deliver / harness delivery contract

**Environment:** Node/TypeScript and Rust versions from target lockfiles; pinned SDKs and RPC/mock endpoints; feature flags default off for new behavior; no new mandatory production service. Secrets referenced by key name only in target-specific environment contracts; verify bindings without reading values. Maintain request/response proof size, concurrent job and time budgets. Run targeted unit/type checks, integration fixtures, deterministic fork tests and no-key subprocess E2E in both target repos with existing `nim-skill run --enforce --logcompact` and strict schema checks. `harness.knowledge` captures host episodes where configured; prompt prefix stability is not evidence of provider cache hits.

Use `nim-skill deliver map --feature <id> --type feature`, fill its system-map metadata and test commands, then `deliver chaos` and `deliver verify`; each EDGE-01..05 needs executable local proof and structured seam log. A named target-repo delivery profile must define an environment contract, approval reference and tests before `deliver check --phase pre`; post check requires independent deployment/usage evidence. This document supplies the map and acceptance design but has not run target code, generated a target-repo map, passed those gates, or obtained approval. No owner-approved procedure is created by memory ingestion.

## 12. Gstack review and disposition

Applied the workspace 15-frame rubric as an **evidence review**, not a claim of product-market fit. F1 cash 0, F2 convergence 0, F3 uniqueness 0, F4 adopters 0, F5 authenticity N/A, F6 feedback 1, F7 burden of proof 0, F8 options 1, F9 forcing 0, F10 convenience 0, F11 composability 1, F12 defensibility 0, F13 token economics N/A, F14 distribution 0, F15 OSS 0 (license not checked). **3/39 applicable points**, provisional, no verified commercial claims. No ≥5-point verified upgrade delta or ≥40/45 product ship gate established. This is a technical remediation proposal; the low score means no claim of business ship-readiness, not a reason to weaken financial controls.

**Five real risks (unquantified; probabilities not evidenced):** R1 policy downgrade → immutable approved-policy compiler and negative tests; R2 false positive quote/coverage → exact bounded native-parity tests; R3 duplicated send → durable nonce/attempt reconciliation; R4 biased candidate funnel → complete outcome ledger; R5 false profit → independent multi-asset reconciliation. No numeric probability/impact score is invented.

**Five paper tigers (dismiss only with the stated evidence):** P1 no trade on a round is expected when economics fail; P2 different hashes are not required when declared reuse is genuine; P3 a low-fee venue alone is not sufficient; P4 a 100% single branch is valid; P5 old research receipts are useful even if not current authority. None removes execution risk.

**Five elephants:** E1 operator is a single point of failure → independent reviewer; E2 no reliable economic edge → matched benchmarks and no profitability promise; E3 limited/partial data → disclosure and provider failover; E4 x402 or third-party terms change → keep billing outside critical safety path; E5 jurisdiction/custody concerns → review before public execution service. No review substitutes for an audit or owner approval.

## 13. Completion and handoff

Release only when candidate coverage, policy, unequal-split comparison, exact state/cost evidence, receipt accounting, version compatibility and EDGE-01..05 have machine-verifiable artifacts, independent review and owner approval appropriate to actual execution scope. Ingest source evidence, propose cited lessons and validate/commit grounded observations; keep hypothetical optimization benefits provisional and procedures unapproved. Future agents retrieve via bounded query → hydrate plus identifier-aware BM25, inspect cited source hashes, and record which lesson was applied. Handoff only new state and unresolved blockers.
