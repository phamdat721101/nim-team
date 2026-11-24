# 2026-11-22 — AI-native DeFi workspace spec (from the "Web3 Debt Rollover Protocols" master PRD)

**Source:** [`source/00-master-prd-v1.md`](source/00-master-prd-v1.md), a verbatim read-only copy of the owner's PRD.
**Evidence it builds on:** [lane-4 autopsy and UniswapX census](../2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/).

## Headline takeaways
1. **The PRD's architecture holds**: cognitive vs. deterministic split, a 5-stage analyzer with a symbolic critic, and scoped keys. Five premises change:
   - the fallback hunter is demoted;
   - runway is measured in ms, not blocks;
   - the profit floor is net of receipt gas;
   - XLS-65/66 and Doppler/Firelight are gated;
   - FXRP uses the direct-mint flow.
2. **P0 before anything else.** The existing 7702 contracts can be taken over or replayed:
   - `FlashJITRelayer7702` has no access control on session config and a zero-key bypass;
   - `EIP7702BatchFlashExecutor`, **live on Base**, does not record nonces;
   - the engine books invented profit.
3. **Self-improvement = replayable traces.** S1–S3 and S5 are pure functions, so each nightly proposal is replayed over yesterday's traces before the owner sees it. Nothing changes policy without approval.
4. **Gstack 19/42** means only M0 (safety and truth) and M1 (deterministic core in shadow) are green-lit. Later milestones are evidence-gated.

## Files

| File | Content |
|---|---|
| [00-tldr.md](00-tldr.md) | What it is, verdict per PRD area, 4-state matrix, **how you use it** |
| [01-prd-claim-verification.md](01-prd-claim-verification.md) | PRD claims vs. live data and repo code (XRPL `feature` RPC, Flare docs, November census, contract audit) |
| [02-solution-architecture.md](02-solution-architecture.md) | Invariants, layer → bd-team path map, data flow, autonomy state machine, milestone gating |
| [03-data-schemas.md](03-data-schemas.md) | Canonical TypeScript types (`tsc --strict` OK), storage map, efficiency rationale |
| [04-module-io-contracts.md](04-module-io-contracts.md) | Input/output, budget and errors for every module; critic decision table; contract function specs |
| [05-self-improvement-loop.md](05-self-improvement-loop.md) | Nightly dreamer: mine → detect → propose → replay → file → approve → apply → measure |
| [06-gstack-review.md](06-gstack-review.md) | 15 frames, 5 Tigers / Paper Tigers / Elephants, descoping |
| [07-nim-deliver-package.md](07-nim-deliver-package.md) | Briefs, System Map, env contract, deliver-check results, compiled spec |
| [08-implementation-backlog.md](08-implementation-backlog.md) | Tickets M0–M5 with files, I/O, acceptance, proof; PRD coverage map |
| [09-m0-m1-implementation-status.md](09-m0-m1-implementation-status.md) | **M0 + M1 shipped**: per-ticket proofs (36/36 TS, 19/19 Foundry, deliver verify 21/21, kill switches on anvil and XRPL testnet), deviations, owner-only actions |
| [10-simulation-mode-all-processes.md](10-simulation-mode-all-processes.md) | **Simulation-first for every process**: one mode switch, hooks for viem/ethers/xrpl/Sui/Limitless, 68/68 scripts guarded, proofs that nothing was broadcast |
| [11-current-workspace-walkthrough.md](11-current-workspace-walkthrough.md) | November 23 walkthrough of the current Base shadow daemon, verdicts, receipt accounting and proposed learning loop |
| [12-current-workspace-evidence.json](12-current-workspace-evidence.json) | Current policy mode, isolated test results, trace counts by producer, fixture replay and source hashes |

## Implementation
M0 and M1 were approved by the owner and built on 2026-11-22. See [09](09-m0-m1-implementation-status.md) and [`defi-workspace/`](../../../defi-workspace/README.md).

## Comms audit
None. No external writes were made. The UniswapX quoter application (M2-T2) and the OpenX/HyperMove listings (M3-T6) each need `approved`.

## Locked sentence

*"An AI-native DeFi workspace earns trust before it earns yield: the model proposes, a deterministic five-stage pipeline decides, scoped keys bound the blast radius, receipts are the only profit, and every nightly self-improvement is replayed against yesterday's evidence before a human approves it."*
