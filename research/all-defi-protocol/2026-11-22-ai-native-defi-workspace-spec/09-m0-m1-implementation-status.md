# 09 — M0 + M1 implementation status (owner-approved 2026-11-22)

The owner approved M0 and M1 (`nim-skill propose --approve f9a8aa85b3666975`, `79b526c801d2aa94`). Code is in [`defi-workspace/`](../../../defi-workspace/README.md) and [`contracts/`](../../../contracts/).

## Ticket status

| Ticket | Status | Proof (run 2026-11-22) |
|---|---|---|
| M0-T0 audit and revoke | **Done, no action needed** | Operator `0xc75a…270a` has no code on Base (not 7702-delegated). The FlashJITRelayer deployments (Base `0xc0a0…4ee5`, Arb `0x3f73…6709`) and `0x17dc…231f` hold 0 ETH, 0 USDC and 0 WETH, and have 0 operator allowances. Exposure today: **$0**. A local session-key file is absent. |
| M0-T1 `DeFiWorkspaceExecutor7702.sol` | Done | `forge test --match-contract Executor7702Test`: 15/15 |
| M0-T2 attack tests | Done | The same suite covers all 11 required cases plus 4 extras (24 h expiry cap, owner self-call, session cannot target self, wrong signer) |
| M0-T3 batch-executor replay fix | Done (code). **Not redeployed.** | `BatchExecutorReplayTest`: 4/4. Adds a per-call `callNonce`, a self-only `revokePolicyNonce`, and enforces `maxSvrBidBps` (WETH only). |
| M0-T4 receipt reconciler | Done | The 25 real lane-4 receipts reconcile to the independent script total (−$0.525 at ETH $2,800, within ±$0.01). One live tx `0x7ac4…0682` → −$0.0116, matching the forensic −$0.0115. |
| M0-T5 remove fake profit | Done | All 5 broadcast-time profit sites in `unified-alpha-engine.ts` (UniswapX ×2, Across ×2, vault liquidation) now call `bookOnReceipt()` → `reconcileTx()`. `grep "totalRealizedProfitUsd +="` matches only inside `bookOnReceipt`. `processOrder` returns the tx hash. |
| M0-T6 policy loader and lock | Done | Policy locked at hash `8abeecfd…` (L1). Unknown key and EDGE-04 fixtures pass. |
| M0-T7 registries | Done | 13/13 EVM tokens probed on-chain (symbol and decimals match). FXRP resolved through Flare ContractRegistry → AssetManagerFXRP `0x2a3F…B6A8` → `fAsset()` `0xAd55…c5bE`. RLUSD issuer recorded. |
| M0-T8 runtime config placeholders | Done | `deliver check --profile defi-workspace`: DELIVER-01..05 **all PASS** for both briefs |
| M1-T1 types and schemas | Done | `tsc --strict` clean |
| M1-T2 UniswapX adapter | Done | The override decode is shared in `scripts/lib/uniswapx-order-decode.ts` and used by the engine and the workspace. EDGE-01 decodes **25 bps from real Base fill `0xbdb16aa4…` calldata**. |
| M1-T3..T7 S1–S5 | Done | Critic table rows 1–9 each have a fixture |
| M1-T8 `evaluateIntent` + trace writer | Done | `nim-skill deliver verify --map docs/features/defi-ws-evaluate-intent-map.md`: **EDGE-01..05 all PASS** (handoff appended) |
| M1-T9 `slaMonitor` | Done | Fixtures: 2 consecutive reverts trip the breaker; $5/day spend trips it; a halt survives restart until owner clears it |
| M1-T10 kill switches | Done | **EVM** (local Prague anvil): delegation `0xef0100…` → kill tx `0x8f30…b1ea` → code `0x` in 20 ms. **XRPL testnet**: grant `C404E6…` tesSUCCESS → revoke `Permissions:[]` `B01BDE…` tesSUCCESS in 6.7 s; 0 delegate objects remain. |
| M1-T11 daemon + host-awake | Done (bounded) | `--once` and a 1-minute window ran clean. 0 open orders existed on Base or Arb, so there were 0 traces; the market was quiet. Live path proven by `ws:replay` over 15 real filled orders: S1 unknown token ×6, S3 below floor ×7, S4 sim revert ×2 (expected, the orders were already filled). |

**Totals**: 36/36 TypeScript fixtures, 19/19 Foundry tests, deliver pre-check 5/5 ×2, deliver verify 21/21.

## Deviations from the spec (and why)
1. **The harness wraps one 60-tick batch per `runHarnessed`, not one call per candidate.** At 1 Hz, per-candidate harness traces would add about 86k lines/day to `.nim/traces.jsonl`. S4 retry and timeout are local (`retry`/`withTimeout` in `evmMarket.ts`).
2. **The workspace has an isolated `package.json`** (same pattern as `scripts/`). It adds `yaml` and `xrpl` there only; the rest of bd-team is untouched.
3. **`flashloan-skill` `risk.ts` is not imported.** It hard-codes a $10 floor and uses float USD. The critic supersedes it. `SlaMonitor` ports the `DailyLossLedger` pattern (atomic write, 0600, daily roll) in integer µUSD.
4. **The EVM kill switch was proven on a local Prague anvil, not Base Sepolia.** A Sepolia run needs a funded key, and this session does not read `.env` files.
5. **`noUncheckedIndexedAccess` is off**, because the reused legacy `uniswapx-filler-service.ts` fails it. `strict` stays on.

## Not done: owner-only actions (each needs your signer or your time)
| Action | Why it is not automated | Command |
|---|---|---|
| Deploy `DeFiWorkspaceExecutor7702` and the fixed `EIP7702BatchFlashExecutor` to Base | Needs the operator key (INV-04: hardware wallet). Nothing delegates to them until L2+. | `forge create src/DeFiWorkspaceExecutor7702.sol:DeFiWorkspaceExecutor7702 --constructor-args 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb 0xBA12222222228d8Ba445958a75a0704d566BF2C8 <v4 PoolManager> --rpc-url $BASE_RPC_URL --ledger` |
| Update the batch-executor caller scripts for the new `callNonce` field | Only needed if that contract is redeployed and used | `scripts/fast-multicall-evm-sentinel.ts` |
| 72 h shadow run (M1 → M2 gate) | Long-running process; bounded-run rule | `npm run ws:daemon`, or install `docs/launchd/*.plist` |
| Install launchd | Changes your login items | `cp docs/launchd/defi-workspace.daemon.plist ~/Library/LaunchAgents/ && launchctl load -w …` |

## Findings during the build
- **Decoder alignment bug:** inside calldata, the CosignerData words sit 4 bytes off the 32-byte grid because of the function selector. The first scan, aligned only to 0, returned `undefined` on the real fill. It is fixed for both the engine and the workspace by scanning offsets 0 and 8. The real-calldata fixture caught it, where a synthetic one would not have.
- **Lane-6 behaviour change:** the live UniswapX service no longer assumes 100 bps on the override. It decodes the real 25 bps, or skips the override attempt when decoding fails.
