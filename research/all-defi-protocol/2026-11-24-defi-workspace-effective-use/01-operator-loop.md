# 01 — The operator loop: how to use the workspace

The architecture is described in [file 11 of the workspace spec](../2026-11-22-ai-native-defi-workspace-spec/11-current-workspace-walkthrough.md) (pipeline stages, records, who can do what). This file is the **usage** side: what to run, in what order, and what each answer lets you conclude.

**Mental model:** the model (you or an agent) proposes. The 5-stage pipeline decides. The policy lock limits what can happen. A receipt in `state/ledger.jsonl` is the only profit. Everything else is a projection.

## 1. Before anything: know which mode you are in (2 minutes)

| Check | Command (`cd defi-workspace`) | What a good answer looks like |
|---|---|---|
| Draft policy | `npm run ws:policy -- show` | `inSync: true`, `autonomy: LEVEL_1_DRAFT` |
| Live policy | `DW_EXECUTION=live npm run ws:policy -- show` | `inSync: true`. Its autonomy is what live processes use. |
| What is already running | `ps eww -ax \| grep -E 'tsx\|daemon' ` and look for `DW_EXECUTION=live` | You know every live process by PID |
| Halt state | `ls state/HALT; cat state/sla-state.json` | No HALT, `halted: false` |
| Guard coverage | `npm run ws:sim-coverage` | `uncovered: 0` |

**The live switch has three keys,** and all of them must hold (`mcp-server/src/sim/mode.ts:16-31`): the policy hash matches its lock, autonomy is LEVEL_3 or higher, and the process was started with `DW_EXECUTION=live`. Any doubt resolves to SIMULATE. `DW_EXECUTION=live` also switches *which* policy file is read (`config/runtime.ts:8-11`), so the draft and live locks are separate. Check both.

## 2. Run: pick the narrowest command

| Goal | Use | Not |
|---|---|---|
| See whether a lane finds anything | `npm run ws:daemon -- --once`, then `--minutes 15` | An open-ended live run |
| Try a legacy `../scripts` strategy safely | `npm run ws:sim -- <script>` (guard preloaded) | Running it directly with `DW_EXECUTION=live` |
| Ask why past fills were profitable for others | `npm run ws:replay -- 8453 15` (writes nothing) | Copying a winner's route by hand |
| Prove the safety net still works | `npm run ws:prove-sim`, `ws:prove-kill -- evm-local` | Assuming it works |
| Stop everything | `npm run ws:kill -- --reason "..."` (optionally `--evm`/`--xrpl` revocation) | `kill -9` (no HALT record) |

## 3. Read: triage by failing stage, not by volume

The question for each trace is **which stage stopped it, and is that the right stage?**

```bash
python3 .nim/defi-workspace-usage-20261124-traces.py            # today
python3 .nim/defi-workspace-usage-20261124-traces.py 2026-11-23  # any day
```

| If most traces stop at… | It means | Do |
|---|---|---|
| Stage 1 `REGISTRY_UNKNOWN_TOKEN` | The opportunity set is wider than the registry | Probe and register the recurring tokens (W4), or accept the narrow scope |
| Stage 3 `PROFIT_BELOW_FLOOR` with **negative** surplus | You are watching orders you cannot fill | Change the order filter or the route source, not the floor |
| Stage 3 `UNPRICED` / `TIMEOUT` | Data plumbing | Fix the quote or price source |
| Stage 4 `SIM_REVERT` with the **same pair and the same claimed bps** for hours | The scanner manufactures phantom edge | Quarantine the pair (W3); do not lower the profit check |
| Stage 5 `LEVEL_FORBIDS` with positive net | A real candidate is blocked by autonomy | The only case where raising autonomy is the answer |

**Do not use `ws:sim-report` for scanner traces until W1 lands.** It counts scanner reverts as successes ([02](02-what-todays-traces-say.md)).

## 4. Change: every change has an owner and a hash

| You change | File | Recorded as | Who approves |
|---|---|---|---|
| Limits, targets, autonomy | `config/USER_POLICY.yaml` / `.live.yaml` | `policyHash` + lock history note | **Owner** (`ws:policy -- lock --note`) |
| Lanes, gas, tolerances | `config/strategy-params.json` | `paramsHash` | Operator, then replay |
| Tokens and issuers | `config/registries/*.json` | `verifiedBy` | `onchain-probe` > `docs`; owner for new risk classes |
| Code | `mcp-server/src/**` | test plus typecheck | Spec first (`nim-skill search compile`), owner approval before commit |

When an agent edits code here, compile a spec with verified dependencies before the edit. [SPEC-2026-112402](../../xrpl/2026-11-24-trust-lines-in-practice/04-defi-workspace-and-product-moves.md) is the pattern: 5 symbols resolved against real code, then T1–T6 proposed.

## 5. Learn: close the loop daily

1. Run the triage script. Write one line per dominant failure reason.
2. For each, decide: fix data (registry, quote), fix strategy (filter, quarantine), or accept.
3. Replay (`ws:replay`) before and after any parameter change. Compare reason histograms, not P&L projections.
4. Count only `state/ledger.jsonl` (`ws:reconcile` on a real tx hash) as money.
5. Record a nim-skill episode and a lesson when a check caught something reusable.
