# defi-ws-m1-deterministic-core: 5-stage evaluateIntent with symbolic critic, SLA breaker and kill switches

Spec source: [research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/](../../research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/) (03, 04, 08 M1). System Map: [defi-ws-evaluate-intent-map.md](defi-ws-evaluate-intent-map.md).

## Client outcome

- Every opportunity, from any lane, gets one explainable verdict with a closed reason code before any key signs. The operator can stop everything in under 10 seconds.

## Audience

- The owner/operator now. MCP users from M3 on.

## Scope

- `evaluateIntent` and S1–S5 under `defi-workspace/mcp-server/src/{analyzer,critic}`.
- `slaMonitor` wrapping `flashloan-skill` risk, loss-ledger and execution-lock.
- `loadPolicy` with `policyHash` lock.
- Kill-switch scripts for EVM (type-4 to `address(0)`) and XRPL (`DelegateSet Permissions: []`).
- Trace writer with daily JSONL rotation.

## Non-goals

- RFQ quoter, MCP UI, Flare, live autonomy above L1.

## Alternatives considered

- revm FFI simulator. Deferred: it adds a Rust build dependency (WR-05), and `eth_call` + `stateOverride` meets the < 150 ms S4 budget on public RPC.
- An LLM critic. Rejected by INV-01: the critic must be total and deterministic.

## Selected approach and why

- Pure stages make offline replay possible, and the self-improvement loop (05) depends on replay. Only S4 touches the network, inside `runHarnessed` for retry and breaker.

## Risks

- Pool-state staleness between S3 and S4 (EDGE-02). Public RPC 403/429 errors (EDGE-03; see the memory notes on RPC limits).

## Acceptance criteria

- EDGE-01..05 proofs pass via `nim-skill deliver verify --map docs/features/defi-ws-evaluate-intent-map.md`.
- Critic fixtures cover rows 1–9 of the decision table.
- The kill switch is proven on Base Sepolia and XRPL testnet (tx hashes recorded).

## Rollout and rollback

- Starts at `LEVEL_1_DRAFT` only, as a shadow run beside the existing engine. Rollback means stopping the daemon; there is no on-chain state change at L1.

## Environment contract

- `.nim/deliver/defi-workspace-contract.json` (shared with M0).

## Post-delivery evidence

- 72 h of shadow traces, an `SlaWindow` series, and `simMatchBps` measured against later receipts of the same orders filled by others.
