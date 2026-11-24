# 11 — Independent engineering review: findings, verification, amendments

**Reviewer:** Codex outside voice (`gpt-6-astra`, read-only sandbox), run against the hypermove-app working tree at `f2defc6`. Prompt: the files 01–08 package. It did not see my conclusions.
**Verdict:** `FINDINGS`: 24 findings, 22 High and 2 Medium. Raw output is in the scratchpad (`codex-eng-review.md`).

**My verification.** I re-checked these claims directly in the code, and every one held:

| Finding | Code | What I saw |
|---|---|---|
| #1 | `transport.ts:12-13` | `budget.rpc()` is charged per request; timeout = `min(timeoutMs, budget.remainingMs())` |
| #6 | `contracts.ts`, `evm.ts`, `simulation.ts` | No `morpho` anywhere |
| #9 | `math.ts:160` | `profit = out − principal − fee − network_cost` |
| #9 | `simulation.ts:31` | `minProfit = min_profit + network_cost` |
| #12 | `tests/flashloan-math.test.ts:21` | Expects 2 directed routes |
| #15 | `transport.ts:95` | `boundedEvmLogs` requires `address` |

I accepted the rest on the reviewer's file:line evidence. Nothing was rejected.

**This file amends 01–08.** Where they conflict, **this file wins**. Each PRD file carries a pointer here.

## A. Discovery (PRD-A) amendments

| # | Finding | Amendment |
|---|---|---|
| 1 | The A1 separate signal can't escape the budget. Hash mismatch is currently also labelled `CANONICALITY_UNVERIFIED`. `pool-resolution.ts:130` has the same wipe. | **A1′:** `RoundBudget.reserveFinalize({calls:2, ms:2500})` carves out a **child budget** that `JsonClient` honours (a new optional `budgetOverride` on the `rpc()` call) and that still forwards parent cancellation. Outcomes are distinguished:<br>• `BLOCK_REORG` (hash mismatch) → wipe;<br>• `FINALIZE_HEADER_MISSING`, `FINALIZE_TIMEOUT`, `FINALIZE_TRANSPORT` → keep the pools' state and return PARTIAL.<br>**The same fix applies to `pool-resolution.ts:130`** (WR-02). |
| 2 | D2's causal chain is unproven. Batches count once, retries count again, and networks run sequentially in one round. | **A0 (new, first):** count `http_attempts`, `logical_subcalls`, `retries` and `ms` per phase and per network into `coverage.budget_ledger`. Ship it, then capture live Arbitrum and Base ledgers **before** tuning. **A2′:** split the per-network budget (`round / networks`, rolling over unused). |
| 3 | The ≤ 2.2 calls/pool target is unrealistic, and `EvmReader.batch` throws if any member fails. | **A2″:** add `EvmReader.batchSettled()`, which returns a per-subcall `{ok, words}\|{ok:false, reason}` mapped to each pool. Batch unique-token metadata once per round. The target becomes **measured**: set from the A0 ledger, with no fixed 2.2. |
| 4 | Factory membership is not runtime integrity. | **A5′:** replace the code-hash pin with a **CREATE2 derivation proof**: `pool == create2(deployer, salt(t0,t1,fee\|spacing), init_code_hash)`. The deployer and init code hash come from a reviewed **factory template**. This proves the pool runs reviewed bytecode, even with immutables. S1 gains `{deployer, init_code_hash, salt_args, chain_id, adapter_version}`. A pool without a derivation proof is **discoverable only**. |
| 5 | `quotePool` support differs by fork. | **Capability matrix**, enforced in `math.ts`. Sizing is allowed only on rows marked `exact` (see below). |
| 6 | A4 config does not make lenders or venues executable. Morpho is absent, there is no Pancake callback, and Balancer fees must be read on-chain. | **A8 (new):** a separate `FLASHLOAN_DEPLOYMENTS` sizing template list (with adapter version). The Morpho lender goes into the ingest enum, `compilePlan` provider mapping, and the `ResearchExecutor.sol` `onMorphoFlashLoan` callback. Add the `pancakeV3SwapCallback` and `algebraSwapCallback` executor callbacks. Read the Balancer fee on-chain, never from config. Exclude V3-flash lenders from routes that swap through the lender pool. Foundry tests go in `contract-tests/`. |
| 23 | A6 and A7 are in the wrong files and miss JSON-RPC errors. | Retarget to `movers-v2.ts:31-53`. Adapt on `RPC_METHOD_FAILED` range errors as well as `RPC_REJECTED`. Keep the existing 200-block pages and drop the 50k scan. Diagnostics are carried through `sourceResultSchema.extend({reason_detail})`. |

### Capability matrix (exact sizing allowed only where marked)

| Family / version | State | Quote | Condition |
|---|---|---|---|
| Uniswap V3 | ✔ | **exact** | Existing; QuoterV2 parity |
| Pancake V3 | ✔ | **exact after parity** | Parity fixture vs Pancake QuoterV2 at ≥ 3 pools × 5 sizes; executor callback |
| Slipstream (`getPoolSpacing`) | ✔ | **exact after parity** | Plus the sizing verifier uses the spacing lookup |
| Algebra v1 (Camelot) | ✔ | **estimate** | Dynamic fee is not modelled; `INCONCLUSIVE` unless the fee is unchanged across the window |
| V2 fixed-fee (Sushi) | ✔ | **exact** | `fee_pips` from the template |
| V2 dynamic-fee (DeltaSwap) | ✔ | none | Discovery only |
| V4, no hook, static fee | ✔ | **exact** | Existing |
| V4 with hooks or dynamic fee | ✔ | none | `simulation_only` |

## B. Universe (PRD-B) amendments

| # | Finding | Amendment |
|---|---|---|
| 12 | Deduping by pool set kills directions. | `cycle_id = hash(funding_asset, ordered directed hops)`, so both directions are kept. B-T1 expects **2 cycles per triangle per funding asset**. Add an explicit `max_nodes_visited` enumeration budget. `fee_floor_bps` is renamed `fee_floor_bps_approx`. |
| 13 | Inventory has no ticks, S2 can't feed a solver, and V4 subscriptions need the manager address. | **Hydration stage:** load ticks for the top-K pools by reported liquidity within a bounded budget, with `depth_coverage` per pool. S2 adds `ticks[]`, `word_bounds`, `adapter_version` and `quote_capability` (from the matrix). The subscription identity is `{emitter: pool \| manager, pool_id?}`. `include_research` is read as discovery-only and is never sized. |
| 21 | Cache identity is incomplete. | **One normalised cache key**:<br>`sha256(op, network, full discovery registry incl. seeds and weights, deployments version, code version, all result-affecting inputs)`<br>Atomic dedupe through a unique index on `(cache_key)` for QUEUED/RUNNING jobs. Bounded enqueue on public misses. |

## C. Ground truth (PRD-C) amendments

| # | Finding | Amendment |
|---|---|---|
| 14 | Swap-delta sums ≠ bot earnings. | **Two tiers:**<br>• `swap_surplus_candidate`: the current method, labelled as such;<br>• `verified_realized`: beneficiary balance reconciliation over ERC-20 `Transfer` logs plus native value, for `tx.from` and `tx.to`, net of flash-loan fee events.<br>Ranking and gates use **verified** only. The monotonic-V4 claim is removed. |
| 15 | No chain-wide topic scanner and no emitter authentication. | New `boundedTopicLogs()` in `transport.ts`:<br>• topic filter, no address;<br>• adaptive block halving on overflow or range errors;<br>• a completeness ledger;<br>• a canonical block-hash check per page.<br>**Emitter authentication:** a Swap log counts only if its emitter has a factory or CREATE2 proof, cached per pool. Others go to `unauthenticated_emitters`. |
| 16 | V4 resolution is request-scoped and duplicated. | A persistent **Initialize index** (Postgres) keyed by `(chain_id, manager, pool_id)`, canonicality-checked, filled incrementally. `inventory-v3.ts` and `pool-resolution.ts` both use it. This is the WR-01 consolidation. |
| 17 | E can't replay from C's artifact, archive is needed for C and E, and the worker timeout is too short. | C persists a **complete ordered event dataset** for the window: every Swap, Sync, Mint and Burn, plus fee-change events on authenticated emitters, keyed `(block, tx_index, log_index)`. An **archive capability probe** runs at job start (historical `eth_call` at `to−1000`); if it fails, the job returns INCONCLUSIVE. Per-op worker timeouts: GT 300 s, replay 600 s. |

## D. Cycle quote (PRD-D) amendments

| # | Finding | Amendment |
|---|---|---|
| 7 | Event scalars ≠ full state; no Swap decoders. | **Versioned decoders** with ABI and topic per family: UniV3, Pancake V3 (extra protocol-fee fields), Algebra v1 (field order verified by a fixture), V2 Sync, V4 Swap and ModifyLiquidity. Rules map into `Pool.liquidity`, tick and price. Mint and Burn update tick `liquidity_net`. A fee-change event falls back to the `estimate` tier. Only full rule coverage earns `EXACT_EVENT_STATE`. |
| 8 | Mixed-time state. | **Semantics:** `base_block = B−1` end-state (archive). Replay **all** decoded logs on cycle pools with `(tx_index, log_index) ≤ cutoff`, where cutoff is the end of the trigger tx. Each receipt's `blockHash` must equal the canonical hash of B. Applying an old receipt to `latest` state is rejected. |
| 9 | Gas counted twice or three times. | Solver net already subtracts `network_cost` = gas. **Decision rule:** `outcome = PROFITABLE iff net_raw ≥ margin_raw` (margin only). The executor gets `min_profit = margin` through `compilePlan`, which adds `network_cost` once. `min_profit_raw` in S5 is the **executor threshold** (gas + margin), labelled as such. If gas and margin are both 0, then `INCONCLUSIVE` (`ZERO_COST_POLICY`). |
| 10 | `solve()` isn't a single-cycle sizer. | New pure `sizeCycle(route, state, lender, policy)`:<br>• a log-spaced principal grid from about $1 to the cap, then golden-section refinement;<br>• fixed ordered route;<br>• returns `INCONCLUSIVE` with a reason instead of null.<br>`solve()` is unchanged. |
| 11 | Gas isn't historically pinned. | **Two modes:**<br>• `historical`: base fee from the block header; priority from evidence (`priority_bid_wei` input, or the contested winner's priority + 1 wei); gas units from the PRD-C median receipt for the hop count.<br>• `live`: iterative quote → compile → `eth_estimateGas(caller)` → re-quote, at most 2 iterations.<br>Any missing component makes the result INCONCLUSIVE. Arbitrum L1 data fees are covered by receipt `gasUsed` in historical mode and by estimate in live mode. |

## E. Replay (PRD-E) amendments

| # | Finding | Amendment |
|---|---|---|
| 17 | Hydration vs pure quoting. | Hydration (state at B−1 plus ticks) is batched per block **before** the quote loop. The quote loop is pure (`sizeCycle` plus decoders), so it makes 0 RPC calls. That budget is test-counted. |
| 18 | Double counting, independent vs sequential P&L, and coverage gating. | Opportunities are **deduped per trigger tx** (one insertion point per tx). Report both:<br>• `independent_upper_bound`;<br>• `sequential_strategy_pnl`, which applies our hypothetical fills to state.<br>The winner match requires **the same directed cycle or the same pools in the opposite direction**, not just a shared pool.<br>**Coverage overrides the verdict:** any of archive missing, more than 10% unauthenticated or unsupported emitters, or more than 10% unpriced → `INCONCLUSIVE`. The GO rule uses `sequential_strategy_pnl`. |

## F. Platform and schema amendments

| # | Finding | Amendment |
|---|---|---|
| 19 | Schema conflicts. | **Reuse existing primitives:**<br>• `hash()` output is a 64-char hex **without** `0x` (`hex64`);<br>• amounts use the existing `uint`;<br>• asset IDs allow `slip44:60`.<br>Add `coverageArbSchema = coverageV8Schema.extend({...})`. State is a discriminated union (`clmm` \| `cpmm` \| `v4`). S1 binds `chain_id` and `adapter_version`. S4 invariants are enforced with `superRefine` (all nets ≥ 0). Fee max is 999,999. |
| 20 | `owner_id='public'` doesn't share anything. | New storage APIs:<br>• `publishShared(kind, cache_key, data)`;<br>• `readSharedLatest(kind, cache_key)`;<br>• migration adding columns `cache_key`, `content_hash`, `shared bool`, `expires_at`, with indexes.<br>Per-kind retention: universe 24 h, GT and replay 7 d. Ownership tests cover private-artifact isolation. |
| 22 | TTL cap and wire format. | **Per-kind TTL map:** universe 600 s (keep the cap rather than raising it), quote 30 s, both enforced in `sign` and `verify`. **Envelope v3:** `proof` (HS256, unchanged) plus a sibling `proof_ed25519: {key_id, signature_b64url}`. Domain prefix `hypermove-public-integrity-v3\n`. Raw 32-byte Ed25519 keys, base64url. The trusted key is selected by `key_id` from `/.well-known/flashloan-proof-keys.json`. v2 verify stays for one release. |
| 24 | Missing adversarial tests. | The test list in §G is mandatory before any live count or value gate. |

## G. Mandatory adversarial fixtures (before live gates)

1. Exhausted finalize budget → state retained (A1′).
2. A finalize hash mismatch → `BLOCK_REORG`.
3. One failed multicall member → only that pool is excluded (A2″).
4. Wrong factory, or a pool not derived by CREATE2 → discovery-only (A5′).
5. Pancake, Algebra and Slipstream quote parity vs their on-chain quoters.
6. Several logs in one tx, applied in `(tx_index, log_index)` order.
7. A preceding Mint, Burn or fee change → state updated, or estimate tier.
8. A forged Swap emitter → excluded as unauthenticated.
9. A missing V4 leg → net-negative exposure handled with no monotonic assumption.
10. A lender fee consumes the surplus → not verified-realized.
11. Native ETH/WETH wrap inside a cycle.
12. Archive pruned → INCONCLUSIVE.
13. A reorged receipt (blockHash mismatch) → rejected.
14. Both directions of a 2-pool cycle are kept.
15. Cache ownership isolation, plus a concurrent cold-start dedupe race.
16. Gas double-count regression: solver net vs executor threshold.

## H. Revised order

| Step | Content |
|---|---|
| 0 | Commit or branch the WIP. Verify that the **deployed** commit matches the code: the v8 brief already claims "final RPC reservation" was fixed, yet live D1 persists. |
| 1 | **A0** budget ledger, then live capture |
| 2 | **Platform core:** schemas (§F #19), shared storage plus cache key (#20, #21), `boundedTopicLogs` plus emitter authentication (#15), the V4 Initialize index (#16) |
| 3 | **A1′ / A2″ / A3 / A5′ / A8**, plus the capability matrix and parity fixtures |
| 4 | **C** (two tiers plus event dataset) |
| 5 | **B** (directed cycles plus hydration) |
| 6 | **D** (decoders, `sizeCycle`, two gas modes) |
| 7 | **E** (dedupe, sequential P&L, coverage-gated verdict) — **this is the GO / NO_GO** |
| 8 | **F1** Ed25519 v3 envelope |
| 9 | F3 paid tier and the edge engine: each needs separate owner approval |

**Effect on the pre-mortem.** T3 (fork math) drops from 0.8 to 0.4, because the capability matrix and parity fixtures gate it. The aggregate goes from 4.1 to **3.7 / 15**. Gstack stays at **20/42**: this review changes correctness, not market frames.
