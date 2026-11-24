# 03 — Pitfalls and upgrades

## Pitfalls seen in this workspace (with evidence)

| # | Pitfall | Evidence | Rule of thumb |
|---|---|---|---|
| P1 | **Raising autonomy to fix "no trades"** | The live switch at 03:23 UTC added 412 decisions and 0 sends ([02](02-what-todays-traces-say.md)). The blocker was stage 4, not stage 5. | Raise autonomy only when stage 5 `LEVEL_FORBIDS` blocks a candidate with positive simulated net |
| P2 | **Trusting the scanner's bps** | The scanner claimed 2–773 bps net. The on-chain result was 0 profit in 568 of 568 cases. | Scanner bps is a hint. Only stage 4 simulation counts. |
| P3 | **Trusting a summary tool over the rows** | `ws:sim-report` showed 567 ok and 0 reverts; the truth was 568 reverts | Spot-check one raw trace before believing an aggregate |
| P4 | **Treating the two policy locks as one** | `.policy-lock.json` is L1 and `.policy-lock.live.json` is L3. `DW_EXECUTION=live` silently selects the second. | Run `ws:policy -- show` with and without `DW_EXECUTION=live` |
| P5 | **Process-lane decisions without a params hash** | 568 of 568 scanner traces have `paramsHash: ''` | Treat untagged traces as non-replayable |
| P6 | **Lanes outside `strategy-params.json`** | Arbitrum UniswapX traces exist while params enable Base only | Every lane that writes traces should be declared in params |
| P7 | **Registry narrower than the edge** | 11 unknown-token rejects. Per [file 29](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/29-live-profitable-user-operational-playbook-and-execution-switch.md), the long tail is where retail searchers profit. | Grow the registry by on-chain probe for recurring tokens, never by bypassing stage 1 |
| P8 | **Docs-verified issuer risk on XRPL** | RLUSD `verifiedBy: docs`, one `blacklistable` boolean ([trust-line session](../../xrpl/2026-11-24-trust-lines-in-practice/04-defi-workspace-and-product-moves.md)) | Use T1–T6 before enabling `xrpl-clob-amm` |

## Proposed upgrades (spec for owner approval; no code changed in this session)

| # | Change | Where | Why |
|---|---|---|---|
| W1 | **Fix `ws:sim-report` counting.** Take `process` from any stage and pass/fail from `decision.verdict` (or the first failing stage). | `defi-workspace/scripts/sim-report.ts:18-22` | Today it reports 0 reverts for 568 (P3) |
| W2 | **Scanner writes a real `paramsHash`** (the hash of the scanner's own config: pairs, flash amount, floors) | `scripts/lib/dex-arbitrage-scanner.ts:709` | Makes process traces replayable (P5) |
| W3 | **Phantom-pair quarantine.** After N consecutive stage-4 reverts for the same `orderId` with `actualProfitRaw = 0`, skip that pair for a cool-down and log one `QUARANTINED` trace. | Scanner hot loop (`dex-arbitrage-scanner.ts`) | Removes about 570 useless simulations per 5 h and the RPC load they cost (P2) |
| W4 | **Registry intake from traces.** List tokens with ≥2 `REGISTRY_UNKNOWN_TOKEN` hits per day, probe them on chain (decimals, fee-on-transfer, blacklist) and propose entries with `verifiedBy: onchain-probe` for owner review | New read-only script next to `ws:replay` | Widens the long tail safely (P7) |
| W5 | **`ws:triage`** as an npm script wrapping the stage/reason histogram from this session | `defi-workspace/scripts/` (promote `.nim/defi-workspace-usage-20261124-traces.py`) | Makes step 3 of the loop one command |
| W7 | **Live guard refuses reverting sends.** In `LIVE_GATED` mode, return an error instead of forwarding when the simulation status is not success. | `sim/guard.ts:72-79` | Today the guard checks only the target in live mode. Safety depends on each script pre-simulating. |
| W6 | **Preflight print.** Each daemon and engine prints `resolveMode()` plus both lock hashes at start, and writes them into the first trace | `sim/install.ts` | Removes P4 ambiguity from logs |

Ordering: W1 and W5 first (honest reading). Then W3 (largest waste). W2, W4 and W6 are independent. All are additive. W3 changes only the scanner, and no change touches EVM send paths or policy.

## When to stop the live engine

PID 49181 is the owner's approved live run, so this session left it alone. On today's evidence, it **cannot make money as configured**: its only active lane is the phantom DEX-arb pairs. Two things stop its sends: the scanner's own `simulateContract` call before `writeContract` (`dex-arbitrage-scanner.ts:768-806`), and the executor's on-chain `InsufficientProfit` revert. **The workspace guard is not one of them.** In `LIVE_GATED` mode, `handleSend` traces a reverting simulation as `SIM_REVERT`/`AUTO_EXECUTE` and still forwards the transaction to the real RPC (`sim/guard.ts:72-79`). Only a non-allowlisted target is blocked. A live script that skips its own pre-check would broadcast reverting transactions and pay gas for each (W7). The open decision is the owner's: keep it as a canary, or stop it (`npm run ws:kill -- --reason "..."`) until W3 lands.
