# Lessons, memory layer and changed-state handoff

## Changed state (delta only)

- **New evidence:** two signed, block-pinned tick-map snapshots (Base 53,106,084; Arbitrum 518,381,491), an exact-traversal analysis, a 72-row entry-trigger sheet, and a 1-hour Arbitrum approval experiment.
- **New rounds registered:** Base R63, Robinhood R55, Robinhood R56, Base MCP discovery `0x4F9F…A825`, and the Robinhood capability check ([05-new-rounds.csv](./05-new-rounds.csv)).
- **Capability change:** the flashloan MCP now lists Robinhood as `discovery:true, research:false, verification_required:true`. Yesterday's handoff said "unsupported". Pool discovery is now possible there; tick-map research is not.
- **Unchanged:** no trades sent, no receipts checked, and no code, risk limit, deployment or owner rule changed. The 42 inherited receipt identities carry forward.

## Lessons committed to memory (cited observations, active)

| ID | Failure class | Lesson |
|---|---|---|
| `flashloan-report-trigger-first-20261026` | TRIGGER_FIRST_ENTRY | On WETH/USDC 5+30 bp (Base and Arbitrum, Oct 26 tick maps), break-even is a ~40-tick normalized cross-pool gap (Aave) or ~35 (zero-fee). The spot gap was 3–5 ticks. Only a ≥ $100k trigger sell opens it, and the optimal back-run is then $2k–$42k, far below a $100k borrow mandate. |
| `flashloan-report-fixed-split-20261026` | FIXED_SPLIT_WEIGHTS | Base R62/R63 and Robinhood R55/R56 all report identical 52/44 tranches, so the weights are not optimizer output. Measured optimal splits range from 0/100 to 42/58 by size and chain. |
| `flashloan-report-parametric-sim-20261026` | PARAMETRIC_FORCE_SIM | The Base R63 and Robinhood R56 "force trade" proofs are parametric sweeps: constant κ, no calldata or eth_call payload, two different shortfalls for the same case, and model revert labels. They are not simulations. |
| `flashloan-report-approval-noise-20261026` | APPROVAL_NOISE | Arbitrum, 1 hour: 1,085 scorable large or unlimited WETH/USDC approvals and 0 swaps ≥ $50k on the two pools, so precision is 0 with no positives. Approvals are a watch flag, not a forecast. |

## Provisional inference (owner approval required, not a procedure)

`flashloan-report-trigger-gated-s1-20261026` proposes replacing the >$100k / ≥95% / fresh-token mandates. The replacement would be a trigger-gated S1 back-run on the deepest pair quoted across two fee tiers, sized from the tick map, preferring a zero-fee lender. It stays `provisional` until an exact simulation and verified receipts support it.

## Retrieval for the next round

```bash
nim-skill memory query 'flashloan TRIGGER_FIRST_ENTRY FIXED_SPLIT_WEIGHTS PARAMETRIC_FORCE_SIM APPROVAL_NOISE' --budget 1400
nim-skill memory hydrate <id> --budget 1400   # one id at a time (Oct 25 lesson: bounded per-record hydration)
```

Commit, graph edges and hydration proofs are in [memory-evidence.json](./evidence/memory-evidence.json).

## Host errors this session (reusable)

1. The first L2 analysis did a linear tick scan per crossing inside a grid search and timed out after 120 s. Bisect index traversal fixed it (0.8 s).
2. The approval script imported `verify_round` from the wrong `sys.path` (script dir `.nim`). Running with `PYTHONPATH=_tools` fixed it.
3. A 6-hour widening of the approval scan was declined by the owner. Live reads now stay at ~1 hour and under a minute.
4. The MCP snapshot output (60–66k characters) exceeded the inline tool limit. It was saved to file and parsed with jq/python; the solver was not called because the 10-minute proof TTL had expired.

## Locked sentence

Memory now carries the measured entry threshold. The next agent starts from "is there a 40-tick trigger?" instead of "how do I deploy $100k?".
