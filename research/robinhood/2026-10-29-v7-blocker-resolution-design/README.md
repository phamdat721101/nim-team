# v7 blocker resolution design (Robinhood native-v4)

**Date:** 2026-10-29 · **Status:** WIP. Pieces a and c are done; b (Gstack) was skipped by the owner. The request sized XL and was decomposed per `effort-sizing.md`.

## Takeaways

- Eight blockers B0–B7 with exact inputs, outputs, schemas and verification.
- B0 is a newly found code defect: real MCP inventory.v2 rows never reach the v4 resolver.
- The native signing lane and admission producer are unbuilt; the spec's own notes confirm it.
- Deployment is affordable (~0.0001 ETH) and gated behind a fork test and explicit owner approval.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Two-minute summary |
| [01-blocker-solution-design.md](01-blocker-solution-design.md) | Blocker register, schemas, commands, piece plan |
| [evidence/rh-probe.mjs](evidence/rh-probe.mjs) | Read-only RPC probe used for ground truth |

## Delivery package (piece c, in the skill repo, uncommitted)

- Brief: `~/.flashloan-agent/flashloan-skill/docs/features/flashloan-v7-robinhood-native-lane.md`
- System Map with EDGE-01..05: `…/flashloan-v7-robinhood-native-lane-map.md`
- Ledger: `…/flashloan-v7-robinhood-native-lane.spec.json`
- Env contract + profile `robinhood-native-v4`: `.nim/deliver/robinhood-native-v4-contract.json`, `nim.json`
- Compiled spec `SPEC-2026-102901` (11/11 AST-verified dependencies): `../../../.nim/specs/SPEC-2026-102901.md`
- `deliver check --phase pre`: 8/8 PASS. The owner approval proposal `d80de4599597a6e7` is pending.

## Cross-references

- [v7 remediation package](../2026-10-29-prompt-v7-skill-mcp-remediation/README.md)
- [Blocker audit](../2026-10-29-mcp-to-skill-execution-blocker-audit/README.md)
- [Robinhood topic](../README.md)

## Locked sentence

*"Flashloan v7 delivered every part a native-ETH Robinhood arbitrage needs except the assembly: real MCP pools never reach the new resolver, and no lane yet joins resolution, the native executor and admission into one signable route."*
