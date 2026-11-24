# Session — Using the AI-native DeFi workspace effectively (2026-11-24)

How to operate `defi-workspace/`, learned from its own records rather than its design docs: today's 623 traces, the policy locks, the CLI outputs and the process list.

**Core filter:** the workspace is the execution core that HyperMove *pay* and OpenX *hire* settlement would call through n-payment (RAIL). Operating it honestly, so that only receipts count, is what makes it usable as a product backend.

## Headline takeaways

1. **0 of 623 decisions today had positive expected net.** The live switch did not change that.
2. **The live engine is running and the safety net works**: 406 `LIVE_GATED` sends were simulated and all reverted with on-chain profit 0.
3. **The blocker is the strategy, not the autonomy**: phantom DEX-arb pairs (568 reverts), unfillable UniswapX orders (37), unknown long-tail tokens (11).
4. **Two tools mislead**: `ws:sim-report` counts the 568 reverts as successes, and scanner traces have no `paramsHash`.
5. **Effective use is a five-step loop**: check mode, run narrow, triage by stage, change through hashes, learn daily.
6. **W1–W6** are specified for approval, ahead of the XRPL T1–T6.

## Files

| # | File | State |
|---|---|---|
| 00 | [TL;DR](00-tldr.md) | All four |
| 01 | [The operator loop](01-operator-loop.md) | Context + Build-with-products |
| 02 | [What today's traces say](02-what-todays-traces-say.md) | Signals |
| 03 | [Pitfalls and upgrades](03-pitfalls-and-upgrades.md) | Impact + Build-with-products |
| 04 | [Sample: a new user's first week](04-new-user-first-week.md) | Build-with-products |

## Sources and reproduction

- Triage script: [`.nim/defi-workspace-usage-20261124-traces.py`](../../../.nim/defi-workspace-usage-20261124-traces.py). Its evidence JSON is in `.nim/` (gitignored).
- Commands run (all read-only): `ws:policy -- show` (draft and live), `ws:sim-coverage`, `ws:sim-report`, `ps eww`.
- Code read: `mcp-server/src/sim/mode.ts:16-31`, `config/runtime.ts:8-11`, `scripts/sim-report.ts:16-24`, `scripts/lib/dex-arbitrage-scanner.ts:685-715`.
- Related: [workspace spec, file 11](../2026-11-22-ai-native-defi-workspace-spec/11-current-workspace-walkthrough.md) · [lane-4 DEX-arb autopsy](../2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/README.md) · [live switch, file 29](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/29-live-profitable-user-operational-playbook-and-execution-switch.md) · [XRPL trust lines and T1–T6](../../xrpl/2026-11-24-trust-lines-in-practice/README.md)

## Comms audit

No external writes. No code changed. The live engine (PID 49181) was observed, not touched. W1–W6 need owner approval.

## Locked sentence

*"The DeFi workspace already says no correctly. 623 decisions today, 406 of them live-armed, and every one stopped at the stage that should have stopped it. Using it well means reading which stage says no and fixing that stage, not turning up autonomy."*
