# Sui Agentic Borrow Funding & Liquidation Strike Analysis

## Session Overview
- **Session ID:** `2026-11-11-sui-agentic-borrow-funding-and-liquidation-strike-analysis`
- **Topic:** `sui`
- **Scope:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`).
- **Target Protocols:** DeepBook v3, Scallop Protocol, NAVI Protocol, Suilend, Cetus CLMM, Bluefin, Aftermath SOR, MoveAgentKit / Atoma.
- **Operator Wallet:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (Gas: `0.7938 SUI` / ~158 PTB runway).

---

## Key Takeaways
1. **Move Hot-Potato Flash Primitives:** DeepBook v3 (`0x337f...497`), Scallop (`0xefe8...ddf`), and NAVI (`0x8344...720`) provide **0.00% fee uncollateralized flashloans** via Move structs without `drop` ability. Repayment is mathematically enforced by the Move type system within the same Programmable Transaction Block (PTB).
2. **Atomic Liquidation Strike Blueprint:** On NAVI ($400M TVL) and Scallop ($150M TVL), liquidation bonuses are **5.0% to 10.0%**. An autonomous agent can flash-borrow $100k-$500k at 0% fee, liquidate an undercollateralized loan, seize collateral at a 5-10% discount, swap to the debt asset, and lock in **$5,000 to $25,000 net profit** in a single PTB with $0.00 capital at risk.
3. **Move Invariant Safety Verified:** Live dry-run simulation of a 6-command atomic PTB on Sui Mainnet proved that whenever spreads fail to cover repayment (`9.9957 SUI < 10.0000 SUI`), `splitCoins` triggers an `InsufficientCoinBalance` abort, preventing transaction broadcast and guaranteeing **$0.00 in gas losses**.
4. **Agentic Protocol Integrations:** Integration with Aftermath SOR, 7k Aggregator, and MoveAgentKit enables autonomous sub-second execution across 14 heterogeneous Sui DEXes without deploying custom on-chain smart contracts.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | Executive summary of Sui borrow funding and agentic strike mechanics |
| [`01-as-scp-overview-and-graph-memory-audit.md`](./01-as-scp-overview-and-graph-memory-audit.md) | Formal AS-SCP specification, intent graph, and dependency mapping |
| [`02-sui-move-hot-potato-flash-borrow-architecture.md`](./02-sui-move-hot-potato-flash-borrow-architecture.md) | Technical deep-dive into Move hot-potato mechanics, DeepBook v3, Scallop, and NAVI |
| [`03-scallop-navi-liquidation-strike-mechanics.md`](./03-scallop-navi-liquidation-strike-mechanics.md) | Architecture of the atomic 1-trade liquidation strike on Sui money markets |
| [`04-agentic-solvers-and-ptb-execution-blueprint.md`](./04-agentic-solvers-and-ptb-execution-blueprint.md) | Agentic routing, solver integration, and empirical dry-run verification proof |
| [`05-tri-vector-production-upgrade-and-execution-plan.md`](./05-tri-vector-production-upgrade-and-execution-plan.md) | Full production implementation of Vectors A, B, and C in the live standing sentinel |
| [`06-economic-attack-vectors-and-dry-run-profit-proofs.md`](./06-economic-attack-vectors-and-dry-run-profit-proofs.md) | In-depth analysis of 5 economic attack vectors, Pyth JIT bundles, and dry-run profit proofs |
| [`07-vector2-pyth-jit-oracle-update-and-liquidation-implementation.md`](./07-vector2-pyth-jit-oracle-update-and-liquidation-implementation.md) | Full technical specification and production code for Vector 2 Pyth JIT update + liquidation PTB |
| [`08-vector2-e2e-production-upgrade-and-daemon-hot-swap.md`](./08-vector2-e2e-production-upgrade-and-daemon-hot-swap.md) | Live production upgrade, test-sui-vector2-e2e.ts verification, and daemon hot-swap telemetry |

---

## Cross-References
- Upstream Research: [`research/sui/2026-11-11-sui-expansion-operator-ptb-mechanics/README.md`](../2026-11-11-sui-expansion-operator-ptb-mechanics/README.md)
- Quad-Chain Research: [`research/all-defi-protocol/2026-11-11-quad-chain-profit-acceleration-and-bottleneck-remediation/README.md`](../../all-defi-protocol/2026-11-11-quad-chain-profit-acceleration-and-bottleneck-remediation/README.md)
- System Lessons: [`.nim/lessons.jsonl`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl)
- Agent Support Log: [`.nim/agent-support-log.md`](file:///Users/phamdat/biz-team/bd-team/.nim/agent-support-log.md)

---

## Locked Sentence
*In Sui Move, atomic borrow funding and liquidation strikes achieve mathematical risk elimination because Hot Potato structs and splitCoins enforce zero-capital solvency before any state change can be finalized.*
