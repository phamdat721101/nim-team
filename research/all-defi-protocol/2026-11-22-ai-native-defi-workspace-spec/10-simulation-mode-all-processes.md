# 10 — Simulation-first across every bd-team process

**Owner request (2026-11-22):** "make it work in bd-team workspace also, and work for all processes. No need to deploy new contracts now. Make it work as simulation first."

## What changed
Every value-moving bd-team process now runs under the defi-workspace **execution mode**. Today that mode is **SIMULATE**: any transaction or order a process tries to send is executed as a simulation against live chain state, traced, and P&L-estimated. Nothing leaves the machine.

### One switch: `resolveMode()`
`defi-workspace/mcp-server/src/sim/mode.ts`

| Condition | Mode |
|---|---|
| Policy missing, edited-not-relocked, or unparseable | SIMULATE |
| Autonomy LEVEL_1 or LEVEL_2 (today: L1) | SIMULATE |
| LEVEL_3+ **and** policy locked **and** process started with `DW_EXECUTION=live` | LIVE_GATED: EVM sends must hit `allowed_targets`, otherwise blocked |

### Interception points, one per client library
`defi-workspace/mcp-server/src/sim/guard.ts`

| Library / venue | Hook | Simulation used | What the process gets back |
|---|---|---|---|
| viem (all EVM chains, any RPC URL) | `globalThis.fetch` JSON-RPC router | `eth_simulateV1` (traceTransfers) at `latest`, plus OP `getL1Fee` on Base | The would-be tx hash. `waitForTransactionReceipt` gets a synthetic receipt (`simulated: true`) with real simulated status, gas and logs. |
| ethers v6 (`JsonRpcProvider._send`, node http) | Same router | Same | `tx.wait()` resolves with the synthetic receipt |
| xrpl.js (`Client.submit` / `submitAndWait`) | Prototype hook on the shared copy every XRPL script requires | Native XRPL `simulate` RPC (unsigned tx_json) | `{ validated: true, meta.TransactionResult, simulated: true }` |
| Sui (`SuiGrpcClient.signAndExecuteTransaction`) | Prototype hook | `simulateTransaction` (effects) | Simulated result with digest `SIMULATED` |
| Limitless (`OrderClient.createOrder`, off-chain CLOB) | Prototype hook | none (off-chain order); traced | `{ id: 'SIMULATED', status: 'SIMULATED' }` |

Each intercepted send writes:
- an `EpisodicTrace` (`lane: 'process'`, `verdict: SHADOW_ONLY`, metrics include process, target, selector, gas, `allowlisted`);
- for EVM, a simulated `LedgerEntry` built by the same `reconcile()` used for real receipts, written to `state/sim-ledger.jsonl` with `simulated: true`.

`unified-alpha-engine.ts` books simulated receipts into a separate `totalSimulatedProfitUsd` (log tag `🧪 [SIM RECEIPT P&L]`). They never count as realized cash.

### Coverage: all 68 value-moving scripts
- `npm run ws:sim-coverage` resolves each script's real import graph with esbuild.
- Result: **68/68 guarded at import**. That is 30 via shared libs (`lib/live-config.ts`, `lib/sui-operator.ts`) and 38 entry scripts plus 2 libs with a first-line import.
- Any other script can be forced under the guard with `npm --prefix defi-workspace run ws:sim -- <script>`, which sets `NODE_OPTIONS=--import sim-preload.mjs`.

## Proofs (run 2026-11-22)
| Check | Result |
|---|---|
| `ws:prove-sim`, viem send on Base (throwaway key) | Simulated success, gas 39,207, receipt returned. `mainnet.base.org eth_getTransactionByHash` → `null` (never broadcast) |
| `ws:prove-sim`, ethers send on Base | Same: `tx.wait()` status 1, absent on-chain |
| `ws:prove-sim`, xrpl.js `submitAndWait` Payment (XRPL testnet) | `simulate` → tesSUCCESS; sender balance 100000000 before = after |
| Hook binding (Limitless, Sui, ethers, xrpl copies the daemons actually import) | All four `__dwPatched: true` |
| `unified-alpha-engine.ts` 75 s under the guard | Banner `mode=SIMULATE`, Across intents ingested, no errors, clean shutdown (no send attempt in the window) |
| Mode-switch tests | L1 → SIMULATE; L3 without env → SIMULATE; L3+env but unlocked → SIMULATE; L3+env+locked → LIVE_GATED |
| Workspace suite | 40/40 (serial) |

## Daily use
| Want | Command (`cd defi-workspace`) |
|---|---|
| See what every process would have done today | `npm run ws:sim-report` |
| Check that no script escapes the guard | `npm run ws:sim-coverage` |
| Run any script under simulation explicitly | `npm run ws:sim -- unified-alpha-engine.ts` |
| Prove the guard again | `npm run ws:prove-sim` |
| Go live later (not now) | Set autonomy to L3 in `USER_POLICY.yaml`, run `ws:policy -- lock --note …`, start the process with `DW_EXECUTION=live`. EVM sends are then limited to `allowed_targets`. |

## Known limits
- **Nonce state does not advance** in simulation. A process that sends several dependent txs sees the second one simulated against state without the first.
- **Off-chain fills are not modelled.** Limitless orders are traced but not matched against the book, and Across repayment legs are not simulated.
- **Non-EVM P&L is only partly priced.** XRPL and Sui sims record success or failure, not dollar P&L. EVM legs in tokens outside the registry are `unpriced`, never guessed.
- **WebSocket EVM transports** (none in bd-team today) would bypass the `fetch` hook. Re-run `ws:sim-coverage` after adding any.
