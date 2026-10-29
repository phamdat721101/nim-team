# 01 — v7 blocker resolution: solution design (piece a of 6)

**Scope:** what each blocker is, how to resolve it, exact inputs/outputs and data schemas. Design only — no source edits, no transactions.
**Grounded at:** flashloan-skill `7d84b75` (gate `integrationV7=true` locally) · Robinhood (eip155:4663) block `100905933` · MCP inventory captured 2026-10-29 07:36 UTC (`.nim/robinhood-mcp-skill-round-20261029.json`).
**Upstream specs:** [v7 skill spec](../2026-10-29-prompt-v7-skill-mcp-remediation/01-skill-implementation-spec.md) · [v7 MCP spec](../2026-10-29-prompt-v7-skill-mcp-remediation/02-mcp-implementation-spec.md) · [blocker audit](../2026-10-29-mcp-to-skill-execution-blocker-audit/README.md)

## 1. Ground truth (measured this session)

| Fact | Value | How measured |
|---|---|---|
| Uniswap v4 PoolManager | `0x8366a39cc670b4001a1121b8f6a443a643e40951`, live code hash **matches** pin `0xbd38…5626` | read-only RPC, [`evidence/rh-probe.mjs`](evidence/rh-probe.mjs) |
| Morpho (lender kind 1) | `0x9D53d5E3…1010`; holds **25.93 WETH** + stable liquidity (probe `lenderAvailable` 54.48M at $1.00003) | RPC `balanceOf`; `docs/deployments/robinhood-market-probe.json` |
| Wrapped native | `0x0bd7d308f8e1639fab988df18a8011f41eacad73` (code present) | `evm profiles` + RPC |
| Owner/signer gas | `2057009699412000` wei (0.002057 ETH) | RPC `getBalance(owner)` |
| Gas price | 0.020 gwei | RPC |
| NativeV4FlashExecutor size | initcode 14,093 B · runtime 13,762 B | `out/` artifact |
| Comparable deploy cost | MultiVenue 7.19e13 wei, Portable 8.82e13 wei, each config tx ≈1.1e12 wei | `docs/deployments/robinhood-executors.json` |
| v7 inventory bridge on real MCP rows | **0 / 23** v4 refs as-is; **23 / 23** with a 3-field adapter (provider `dexscreener`, **7 native-ETH**) | ran `partitionV4Inventory` on the captured inventory |
| Native signing lane | `selectRouteCodec`, `verifyAdmissionBundle` have **no production caller**; no admission-bundle producer; no native fork test | grep of `src/` excl. tests; spec §"Implementation notes" confirms |

## 2. Blocker register (dependency order)

Each blocker: **what** → **fix** → **input** → **output** → **verify** → **owner**.

### B0 — Inventory field drift (NEW, code) · blocks everything downstream
- **What:** `partitionV4Inventory` (`src/evm/v4-resolution.ts`) reads `reference.poolId ?? row.id`, `reference.chainId`, and `protocol =~ /v4/`. The live MCP still emits **inventory.v2**: id in `reference.providerPoolId`, chain as `reference.network: "robinhood"`, v4 marked only in `labels: ["v4"]`, and `row.id` is an un-prefixed MCP hash. Fixtures used the v3 shape, so tests pass while real data fails.
- **Fix (≈6 lines, same function, no new file):**
  ```ts
  const id = String(ref.poolId ?? ref.providerPoolId ?? row.id).toLowerCase();
  const v4 = ref.kind === 'v4_pool' || /v4/i.test(row.protocol) || (row.labels ?? []).includes('v4') || (ref.kind === 'provider_opaque' && /^0x[0-9a-f]{64}$/.test(id));
  const refChain = ref.chainId ?? (ref.network ? NETWORK_CHAIN[ref.network] : undefined); // NETWORK_CHAIN from evmProfile keys: arbitrum→42161, base→8453, robinhood→4663
  ```
  Unknown `network` string → `WRONG_CHAIN` row (never silently accepted).
- **Input:** MCP envelope `flashloan.public.v3` → `data.pools[]` (`flashloan.inventory.v2`).
- **Output:** `{ references: [{provider, providerPoolId, assetIds[2]}], legacy, rejected }`.
- **Verify:** new test using a verbatim captured MCP row as fixture: 23→23 refs, 7 native; S-E11 gate-off baseline unchanged.
- **Owner:** code change in skill repo (commit = owner approval per comms rule).

### B1 — Reviewed v4 manager mapping (config) · `MANAGER_MAPPING_REQUIRED`
- **What:** resolver maps `reference.provider` → PoolManager. Missing file ⇒ every ref unresolved.
- **File:** `config/v4-managers.robinhood.json`, schema `v4-manager-mapping/1`:
  ```json
  { "schema": "v4-manager-mapping/1", "chainId": "eip155:4663",
    "managers": [ { "provider": "dexscreener", "manager": "0x8366a39cc670b4001a1121b8f6a443a643e40951",
                    "codeHash": "0xbd3881180b547f5fe817545743cfb4343e96b1bc6640dcd70c106b0066e95626",
                    "fromBlock": "<PoolManager deployment block>" } ] }
  ```
- **fromBlock:** derive by bisection on `eth_getCode(manager, n)` (≤ 28 calls, read-only) — earliest block with code. Too-late block ⇒ `UNRESOLVED_POOL_KEY`; too early only costs log pages (250-block pages, charged to `maxRpcCalls`).
- **Caveat for review:** mapping is keyed by *provider*, not by pool. Safe on Robinhood (one canonical PoolManager); a second v4 manager under the same provider would surface as `UNRESOLVED_POOL_KEY`, never a wrong key (Initialize log + `deriveV4PoolId` cross-check).
- **Verify:** `sha256(fileBytes)` = `managerMappingRef.contentHash`; resolver rejects tampered bytes with `MANAGER_UNMAPPED`.
- **Owner:** review + commit the file.

### B2 — Fresh inventory + read-only `integration-run`
- **Input files:** `intent.json` (`flash-intent/1`), `mcp-inventory.json` (envelope `data`), mapping (B1), optional `--profile` refs (B3).
  ```json
  { "schema": "flash-intent/1", "roundId": "rh-v7-r1", "chainId": "eip155:4663", "mode": "research",
    "selection": { "movers": true, "explicitAssets": [], "minReportedLiquidityUsd": "1000.00", "maxCandidates": 8 },
    "requestedConstraints": null, "profileRef": null, "authorizationRef": null, "previousRoundRef": null,
    "limits": { "maxRpcCalls": 400, "maxEvaluations": 256, "maxPools": 24, "maxRoutes": 4, "deadlineMs": 60000, "watchDurationMs": 0 } }
  ```
- **Command:** `node dist/evm/cli.js integration-run --intent intent.json --inventory mcp-inventory.json --mapping config/v4-managers.robinhood.json` (no signer, no `.env` needed).
- **Output:** `pool-resolution-report/1` — per ref exactly one disposition: `resolved-pool/1` (`manager, poolId, key, asset0/1, state{block,hash,stateDigest}, support{quote,prepare,simulate,execute,reasonCodes}`) or `{reasonCode, nextDependency}` from {`MANAGER_MAPPING_REQUIRED`, `UNRESOLVED_POOL_KEY`, `POOL_ID_MISMATCH`, `BLOCK_REORG`, `UNINITIALIZED_POOL`, `UNSUPPORTED_HOOK`, `UNSUPPORTED_DYNAMIC_FEE`, `UNSUPPORTED_NATIVE_CURRENCY`, `RESOLUTION_BUDGET`}.
- **Expected before B4/B5:** native pools resolve with `support.execute=false, reasonCodes:[UNSUPPORTED_NATIVE_CURRENCY]` (no native capability deployed). That is correct, not a failure.
- **Bound:** one round, ≤ 400 RPC calls, < 1 min (memory: bounded live runs).

### B3 — Approved profile + valuation refs (config) · `INPUT_BLOCKED_PROFILE` / `_VALUATION`
- **What:** without `--profile`, `adaptIntent` returns `research-only`. Sizing and policy need an owner-approved profile.
- **Schema (`IntentRefs`):** `profile = { body: Profile, ref: EvidenceRef, extras: { maxGasReservationNativeRaw, maxBlockLag, submissionPolicy: 'approved-private'|'approved-direct', allowedCapabilities: ['evm-native-v4/1', 'erc20-multivenue/1'] } }`, `repaymentAsset` (ERC20 only — WETH or the stable), `valuation {price: Ratio, ref}` (Chainlink feed `0x61B7…aD2`), `networkCostRef`, `authorization` (execute mode only).
- **Recommended values (tighten-only, from current `.env` validate-config):** principal cap ≤ 25 WETH-equivalent (Morpho WETH depth), `minNetProfitUsd 10`, `maxPriceImpactBps 200`, `maxDailyLossUsd 10000`, gas reservation cap = `TRADING_GAS_CAP`.
- **Output:** `effective-execution-policy/1` with `policyHash` (round-independent).
- **Owner:** approve profile values.

### B4 — Native fork test (code, missing) · gate before any deploy
- **What:** spec SK-05 promised an opt-in fork test (`EVM_FORK_REQUIRED`); `test/NativeV4FlashExecutor.t.sol` has only mock-manager tests.
- **Fix:** new `test/NativeV4FlashExecutorFork.t.sol` following `EvmRealLender.t.sol:26`: fork Robinhood at pinned block, deploy executor locally, configure Morpho + PoolManager, run one resolved native route (borrow WETH → unwrap → swap in currency-0 pool → swap back → wrap → repay).
- **Pass criteria:** (1) real Morpho borrow + exact repayment; (2) real v4 `swap` with non-zero liquidity (zero-liquidity revert ≠ pass, lesson #13); (3) unprofitable route reverts `Unprofitable` with full rollback; (4) forced ETH reported in `unexplainedNative`, not surplus.
- **Output:** `docs/deployments/robinhood-native-v4-fork-verification.json` (same shape as `robinhood-fork-verification.json`: `tests[], logSha256, broadcast:false, scope`).

### B5 — Deploy `NativeV4FlashExecutor` (on-chain, irreversible) · needs explicit `approved`
- **Manifest** `config/robinhood-native-v4.json` (`DeploymentManifest` 1.0):
  ```json
  { "schemaVersion": "1.0", "chainId": 4663,
    "roots": [ <morpho root from robinhood-mainnet.json>, <v4-manager root from robinhood-mainnet.json> ],
    "contracts": ["NativeV4FlashExecutor"], "exclusions": [] }
  ```
- **Command:** `node dist/evm/cli.js deploy --manifest config/robinhood-native-v4.json --env-file .env` → ledger lane suffix `-native-v4` (separate from existing executors; prior receipts untouched).
- **Txs:** 1 deploy (constructor `(wrapped=0x0bd7…ad73, wrappedCodeHash=keccak(code))` — computed by `constructorData`, not hand-supplied) + `configureLender(1, morpho, hash, true)` + `configureManager(PM, hash, true)`.
- **Cost estimate:** ≈ 7.5e13–9.5e13 wei (≈ 0.00008–0.0001 ETH, ~4–5 % of signer balance) by analogy to the 14 KB MultiVenue deploy; exact `estimateGas` in preflight.
- **Preflight shown before `approved`:** chainId, signer address (not key), balance, gas estimate × price, manifest hash, artifact hash, root pins re-verified live.
- **Post-deploy:** `verifyRuntime` (owner + wrapped + wrappedCodeHash immutables) → store artifact by content hash in `.nim/artifacts/executors` → write `ExecutorManifest` (`capabilities:['evm-native-v4/1']`, `allowedWrapper: WETH`) → `deployment-status --executor-manifest` must return `rebuild: REBUILD_MATCHES`.
- **Env:** record address under a **new** key `NATIVE_V4_EXECUTOR_ADDRESS`; never overwrite `MULTI_VENUE_EXECUTOR_ADDRESS` (lesson: cached-address reuse).

### B6 — Native signing lane (code, missing) · the real "last mile"
- **What:** building blocks exist (`resolveV4Pools`, `NATIVE_V4_ROUTE_CODEC`, native encoder at `arbitrum-execution.ts:115`, `verifyAdmissionBundle`) but nothing composes them: acceptance still uses `loadAdmissionEvidence` + MultiVenue codec.
- **Fix:** one new acceptance branch (in `acceptance.ts`, not a new lane file):
  `resolved native pools → readPinnedBatches → amount-aware search (searchAllocation) → selectRouteCodec(manifest.capabilities, mode, native=true) → encode → eth_call simulate at pinned block → net = surplus − gas(route fee evidence) > minNetProfitRaw → verifyAdmissionBundle(...) → sign`.
- **I/O:** in = `effective-execution-policy/1` + `ExecutorManifest` + resolved pools; out = `flash-round-result/1` (13 statuses; `SUBMITTED_UNKNOWN`/`HALTED` never claim profit).

### B7 — Admission producer + bundle (owner trust + code)
- **Trust root:** add one producer `EvidenceRef` to `config/admission-producers.json`, then re-pin its sha256 in `config/flashloan-integration-versions.json` → owner-reviewed commit (nim-propose gate; an agent must not edit both files on its own).
- **Bundle** (`AdmissionBundle`): `{ chainId, executorManifestHash, capability:'evm-native-v4/1', payloadHash, policyHash, stateDigest, expiresAt, fixture:false, schemaProofRef, mathProofRef, nativeSimulationRef, canaryProofRef, producerRef, ownerReviewRef }`; every ref re-hashed from bytes under `proofRoot`.
- **Canary chicken-and-egg:** `canaryProofRef` needs a receipt from the deployed executor. Resolution: a principal-capped canary (e.g. 0.01 WETH) whose only success criterion is exact repayment + `NativeArbitrageExecuted` event; loss bounded by gas (≈1e12 wei). Requires its own `approved`.
- **Producer code:** none exists; add `produceAdmissionBundle` beside `verifyAdmissionBundle` (same file), emitting exactly the verified schema.

## 3. What "all blockers resolved" honestly means

Resolving B0–B7 makes a native route **eligible** to sign. It does **not** create profit: prior rounds (R57/R58, Base R75–R77) show resting gaps below fee hurdles. The E2E success criterion is therefore *a correctly classified round* — admitted-and-signed if `net > threshold`, else `NO_OPPORTUNITY` with full ledger — not "a trade happened".

## 4. Piece plan and gates

| Piece | Covers | Gate |
|---|---|---|
| (b) Gstack `/plan-eng-review` | this doc | findings resolved in-doc |
| (c) nim-deliver + harness spec | B0–B7 compiled spec, System Map, E2E verifier | `nim-deliver` brief complete |
| (d) Read-only execution | B0 code, B1 file, B2 run, B4 fork test | B4 all 4 criteria pass |
| (e) Deploy | B5 | owner types `approved` on preflight |
| (f) Lane + admission | B3, B6, B7, canary | producer commit + canary `approved` |

## 5. Lane A measurements (piece d, 2026-10-29)

| Measure | Result | Evidence |
|---|---|---|
| PoolManager deploy block | **9,070**; code hash at deploy matches the pin | `evidence/pm-bisect.mjs` (21 archive calls, pocket) |
| Earliest Initialize among the 23 captured pools | **73,772,859**; all 23 initialized at head 100,919,897 | `evidence/pm-earliest.mjs` (28 batched `extsload` calls) |
| Log range limits (multi-id Initialize query) | official 100k · globalstake 1M (≈9 s) · pocket rejects ≥1M | `evidence/pm-logs.mjs`, `evidence/rpc-probe.json` |
| B0 fix | 23/23 live rows → v4 refs, 7 native; foreign network → `WRONG_CHAIN` | `FLASHLOAN_V7_RH_EDGE_01` |
| B1 mapping | `config/v4-managers.robinhood.json`, fromBlock 9070, sha256 `c9426a01…ff94` | `FLASHLOAN_V7_RH_EDGE_02` |

**New blocker B1′, the resolver scan cost.** `readV4Initialize` pages from `fromBlock` to head every round, using a default page of 250 blocks, and `integration-run` exposes no page size. From block 9,070 that is about 400k RPC calls. Even from the earliest pool block it is about 108k. Both far exceed `maxRpcCalls`, so every pool would end as `RESOLUTION_BUDGET`. Initialize facts are immutable once their block is final, so they should be scanned once and cached, not re-scanned every round.

### B1′ fix and B2 result

- **Fix (owner chose cache + page size):** `resolveV4Pools` takes `knownFacts`, keyed `${manager}:${poolId}`, and scans logs only for unknown IDs. Cached facts are still re-verified every round (key hash, Initialize block hash, slot0). `integration-run` gains `--resolution-cache` (default `.nim/v4-resolution-cache/<chain>.json`) and `--page-size`.
- **Rounds are capped at `deadlineMs ≤ 60 000` by the schema,** so the backfill cannot run inside a round. A one-time backfill (`evidence/rh-backfill.mjs`, official RPC, 100k pages from 73,772,858) cached 23/23 facts in **6.6 min**. The estimate was ~4 min: old windows averaged 1.45 s each, and globalstake times out on old ranges.
- **B2** (`evidence/b2-integration-run-result.json`, block 100,930,897, drpc): **23/23 resolved, 57 RPC calls, 13 s, ledger complete**. On the official RPC the same round hit the 60 s deadline, leaving 7 pools at `RESOLUTION_BUDGET`, because its per-call latency is about 1.5 s.

| Class | Pools | Executable after |
|---|---|---|
| ERC20, hookless | 12 | existing executors (admission still required) |
| native, hookless | **4** | `NativeV4FlashExecutor` deploy (B5) |
| ERC20, hooked | 4 | never (`UNSUPPORTED_HOOK`) |
| native, hooked | 3 | never |

The status is `INPUT_BLOCKED` with `INPUT_BLOCKED_PROFILE` (B3), as designed.

### B4 fork proof and B5 preflight (piece d2)

- **Fork test** `test/NativeV4FlashExecutorFork.t.sol` (pocket archive, block 100,930,897): **3/3 PASS** (`evidence/b4-fork.log`, record `docs/deployments/robinhood-native-v4-fork-verification.json`).
  1. Real Morpho borrow of 1 WETH, real unwrap and rewrap, exact repayment; the 0.5 ETH sent in beforehand is never turned into profit.
  2. Real native v4 swaps on the deepest native pool: 1e14 wei → 1,833.2 tokens → 9.8013e13 wei (a **1.99%** round-trip loss), then the round reverts `Unprofitable` and fully rolls back.
  3. A hooked PoolKey is rejected with `HooksDisabled` before any borrow.
- **Economics:** the only 4 pools the native executor unlocks have **$11 / $269 / $638 / $1,051** of reported liquidity, with fees of 0.9 % to 20 %.
- **Preflight** (`evidence/preflight.json`, read-only, block 100,934,687):
  - Signer `0xc75a…270a`, nonce 7, balance 2.057e15 wei.
  - Deploy gas 3,057,631 at 0.020 gwei = 6.12e13 wei. With the 2 config txs the total is ≈ **6.34e13 wei (3.08 % of balance)**.
  - Manifest `config/robinhood-native-v4.json` sha256 `c3dc49c1…2cb6`; artifact sha256 `17ffa686…f044`.
