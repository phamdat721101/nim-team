# 04 — Module I/O contracts

Types refer to [03-data-schemas](03-data-schemas.md). Every module is a **pure function or a thin effectful wrapper**.
- Pure modules take `(input, ctx)` and return a value. They do no I/O, which is what makes offline replay possible (see 05).
- Effectful modules are wrapped in nim `runHarnessed` (`/Users/phamdat/pqd/nim-skill/src/harness/runtime.ts:312`) for retry, circuit breaking and traces. Their I/O goes through the `ctx` adapters named below.

`ctx = { policy: UserPolicy; params: StrategyParams; registry: Registry; rpc: RpcPool; clock: () => number; state: PoolStateCache }`

## Layer 3 — analyzer

| Module / fn | Input → Output | Pure? | Budget | Errors (ReasonCode) | Reuses |
|---|---|---|---|---|---|
| `adapters/<lane>.poll()` | `void → IntentCandidate[]` | no | ≤ 4 RPS per API | `RPC_ERROR`, `DECODE_FAILED` | `uniswapx-filler-service.ts` poll; decode `exclusivityOverrideBps` from `encodedOrder` (fix C8) |
| `decode(c, ctx)` (S1) | `IntentCandidate → StageResult` | yes | < 1 ms | `REGISTRY_UNKNOWN_TOKEN`, `REGISTRY_FLAGGED_TOKEN`, `XRPL_ISSUER_MISMATCH`, `DECODE_FAILED` | registry JSON; FoT/blacklist flags from `pool-universe.ts` probe (offline, at registry build) |
| `finality(c, ctx)` (S2) | `IntentCandidate → StageResult{metrics.runwayMs}` | yes | < 1 ms | `EXCLUSIVE_OTHER`, `RUNWAY_LT_MIN`, `ORIGIN_NOT_FINAL`, `AMENDMENT_DISABLED` | decay math `uniswapx-filler-service.ts:147`; override reachable only if `filler≠us ∧ block ≥ decayStart` |
| `solve(c, ctx)` (S3) | `IntentCandidate → {StageResult, route?: Route}` | yes (uses cached pool state) | < 20 ms | `NO_ROUTE`, `FLASH_DEPTH_LT_NEED`, `PROFIT_BELOW_FLOOR`, `COST_BPS_ABOVE_MAX` | `flashloan-skill/src/fixed-point.ts`, `route-solver.ts`; flash source order Morpho → v4 (hookless) → Balancer → Aave (FR-EVM-01) |
| `simulate(route, ctx)` (S4 EVM) | `Route → {StageResult, simDeltas}` | no | < 150 ms | `SIM_REVERT`, `SIM_DELTA_MISMATCH`, `TIMEOUT` | viem `eth_call` with `stateOverride` and a `balanceOf` diff before and after via multicall in the same call; anvil fork is optional |
| `simulateXrpl(batch, ctx)` (S4 XRPL) | `XrplBatch → {StageResult, simDeltas}` | no | < 500 ms | `XRPL_SIM_NOT_TESSUCCESS`, `SIM_DELTA_MISMATCH` | `simulate` RPC; parse `meta.AffectedNodes` RippleState and AccountRoot deltas |
| `critic(c, stages, sim, ctx)` (S5) | `… → Decision` | **yes, total** | < 1 ms | `TARGET_NOT_ALLOWED`, `SELECTOR_FORBIDDEN`, `BUDGET_EXCEEDED`, `LEVEL_FORBIDS`, `BREAKER_OPEN`, `POLICY_HASH_STALE` | none |
| `evaluateIntent(c, ctx)` | `IntentCandidate → EpisodicTrace` | orchestrator | < 200 ms EVM | first failing stage | nim `runHarnessed` with `enforcer` strategy `{kind:'json', schema: EpisodicTrace}` |

### `critic` decision table (deterministic, ordered; the first match wins)
1. `ctx.policy` hash differs from the lock → `REJECTED_POLICY_VIOLATION / POLICY_HASH_STALE`.
2. Breaker open → `REJECTED / BREAKER_OPEN`.
3. Any call target ∉ `policy.allowedTargets[chain]` → `REJECTED / TARGET_NOT_ALLOWED`.
4. Any calldata step whose selector ∈ {`transfer`, `transferFrom`, `approve`} has a recipient or spender ∉ allowlist ∪ {self} → `REJECTED / SELECTOR_FORBIDDEN`. This mirrors on-chain SEC-02.4.
5. `netMicroUsd < minNetProfitMicroUsd[chain]` → `REJECTED_UNPROFITABLE`.
6. Today's spend plus the estimated gas exceeds `dailyBudgetMicroUsd` → `REJECTED / BUDGET_EXCEEDED`.
7. `autonomy == L1` → `SHADOW_ONLY`.
8. `autonomy == L2`, or `notional > autoApproveMaxMicroUsd` → `REQUIRE_HITL_APPROVAL`.
9. Otherwise → `AUTO_EXECUTE`.

## Layer 3 — RFQ and control

| Module | Input → Output | Budget | Notes |
|---|---|---|---|
| `quoterServer` | `RfqRequest {chainId, tokenIn, tokenOut, amount, type: EXACT_INPUT\|EXACT_OUTPUT, quoteId} → RfqQuote {amountOut, filler, quoteId} \| 204` | < 150 ms p99 | Price = `fair − (hedge + flash + jit + gas + proof + spread)` (FR-RFQ-02). Pool state comes only from the in-memory `PoolStateCache`; there are no RPC calls on the hot path. Returns 204 when the critic would reject. Each quote is logged as a trace with `source:'rfq'`. Fade rate is tracked so the UniswapX fade breaker is never hit. **Going live needs the quoter application (external write, `approved`).** |
| `fallbackWatcher` | `IntentCandidate stream → EpisodicTrace` | ≤ 4 RPS | Opportunistic lane (01-B1). Fires at `decayStartBlock` or on a 25 bps override, on Base only. Off by default on Arbitrum. |
| `slaMonitor.ingest(trace\|ledger)` | `→ SlaWindow` | online | Wraps `flashloan-skill` `risk.evaluateRisk`, `DailyLossLedger.halt`, `execution-lock`. On breach it writes `breach` and calls `killswitch` when `onBreach == PAUSE_AND_REVOKE`. |
| `reconcile(txHash)` | `txHash → LedgerEntry` | async | Receipt-based. Counts WETH `Deposit`/`Withdrawal`, excludes the ERC20ETH wrapper, and marks native-only outputs `unpriced` (rules from lane-4 `reprice.py`). **Replaces fake profit at `unified-alpha-engine.ts` L2059, L2207 and L2225.** |

## Layer 4 — chain executors

| Module | Input → Output | Signing |
|---|---|---|
| `evmExecutor.execute(decision)` | `Decision(AUTO_EXECUTE\|HITL_APPROVED) → txHash` | Session key only. Refuses if `decision.policyHash` is stale (INV-02). Packs calls with `yul-packer.ts`. |
| `evmExecutor.onboard()` / `kill()` | `{eoa, executor, targets[], ttl}` → type-4 tx / type-4 to `address(0)` | Hardware wallet (INV-04) |
| `xrplExecutor.batch(legs, flags=tfAllOrNothing)` | `Leg[] → XrplBatch` (unsigned) | Delegate seed under XLS-75 |
| `xrplExecutor.delegateSet(perms[])` / `kill()` | `TxType[] → DelegateSet` / `Permissions: []` | Master key via Xaman (INV-04) |
| `flareFxrp.directMint({xrpAmount, memo})` | → XRPL payment to the Core Vault, then `executeDirectMinting(proof)` | Gated on the registry `expected` match (01-A7) |
| `flareFxrp.redeem({lots\|amount, xrplDest, tag?})` | → `redeemAmount` / `redeemWithTag` | Gated |

## Contracts

### `DeFiWorkspaceExecutor7702.sol` (from `FlashJITRelayer7702.sol`)
| Function | Caller | Inputs | Checks |
|---|---|---|---|
| `configureSession(key, expiry, targets[], selectorsDenied[])` | **`msg.sender == address(this)` only** (C1) | — | `expiry ≤ now + 24h` |
| `revokeSession()` | self only | — | Clears key, expiry and allowlist epoch. Uses an epoch counter so the allowlist resets in O(1). |
| `executePackedFill(profitToken, minProfit, deadline, nonce, packed, sig)` | self, or session key with a valid sig | `nonce` is new | Fixes C2 and C3: **reverts if `sessionKey == 0 && msg.sender != self`**; `usedNonce[nonce]`; EIP-712 typed digest; allowlist always on; on-chain deny of `transfer`/`transferFrom` to non-allowlisted recipients (SEC-02.4); `balanceAfter − balanceBefore ≥ minProfit`. |
| `onMorphoFlashLoan` / `receiveFlashLoan` / `unlockCallback` | `msg.sender ∈ {MORPHO, BALANCER, POOL_MANAGER}` immutable (C4), plus the transient lock | — | — |
| Storage slot | — | — | Computed ERC-7201 constant (C5) |

`EIP7702BatchFlashExecutor` (live at `0x17dc…231f`): record nonces as used, and either enforce or remove `maxSvrBidBps` (C6). Because the contract is deployed, the fix ships as a new deployment and the 7702 delegation is re-pointed. The old session key is revoked first.

### `LiFiFlashSolver.sol` (FR-EVM-02)
`fill(FlashSource src, Order o, SwapPlan p, bytes32 repayTo, uint256 minProfit)` runs: flash-borrow `outputToken` → `OutputSettler.fill(orderId, originData, fillerData)` → `exactOutput` swap capped by `amountInMaximum` → repay. It reverts when `minProfit` is not met. Callable only by the 7702 executor.

### `VaultComposerFallback.sol` (FR-EVM-03)
`depositOrRefund(vault, asset, amount, receiver)` does `try IERC4626.deposit … catch → asset.transfer(receiver, amount)`. It holds no funds.
