# 00 — TL;DR: using the AI-native DeFi workspace effectively

**2026-11-24, from the workspace's own traces (623 decisions, 02:05–07:25 UTC), its CLI and the live process list.**

## Context
The workspace is a deterministic 5-stage pipeline (validate → eligibility → price → simulate → policy) behind an owner-locked policy. The model proposes; the pipeline decides. Architecture: [spec file 11](../2026-11-22-ai-native-defi-workspace-spec/11-current-workspace-walkthrough.md). The live switch was approved this morning ([file 29](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/29-live-profitable-user-operational-playbook-and-execution-switch.md)).

## Signals
- **0 of 623 decisions had positive expected net.** 568 were DEX-arb scanner `SIM_REVERT`s with on-chain profit 0 on the same phantom pairs. 37 UniswapX orders had negative surplus. 11 hit unknown tokens.
- **One live engine is running** (PID 49181, `DW_EXECUTION=live`, about 4 h). 406 of its traces were `LIVE_GATED` and allowlisted. The simulation gate stopped all of them.
- **`ws:sim-report` misreports**: it shows 0 reverts where there were 568. Scanner traces carry an empty `paramsHash`.
- Guard coverage 68/68. Both policy locks are in sync. Spend $0. No HALT.

## Impact
More autonomy was not the missing piece. The blocker is stage 4 (no real edge on the scanned pairs) and stage 1 (a registry narrower than the long-tail edge). Using the workspace well means reading **which stage** stops candidates, and fixing that stage.

## Build with products
- **The operator loop** ([01](01-operator-loop.md)): mode check, narrow run, stage triage, hashed changes, daily learn.
- **W1–W6** ([03](03-pitfalls-and-upgrades.md)), for owner approval:
  - W1: fix `sim-report`;
  - W2: scanner `paramsHash`;
  - W3: phantom-pair quarantine;
  - W4: registry intake from traces;
  - W5: `ws:triage`;
  - W6: mode preflight print.
- These come before the XRPL T1–T6.
