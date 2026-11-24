# Building an Agent-Facing Aave Lending Tool on Top of rollover-skill

This proposes how `/Users/phamdat/openx/rollover-skill` could be extended, using only machinery it already has fork-tested, into a general agent-facing Aave lending tool — supply, borrow, repay, withdraw, collateral management — rather than its current flashloan-arbitrage-and-liquidation-scanning scope. It is written against the ground truth in [`01-ground-truth-aave-integration-audit.md`](./01-ground-truth-aave-integration-audit.md) and the live Aave MCP findings in [`research/aave/2026-10-23-agent-mcp-and-frontend-tx-flow/`](../../aave/2026-10-23-agent-mcp-and-frontend-tx-flow/README.md). Nothing here has been implemented or written into the rollover-skill repo — this is a design proposal only, produced by read-only analysis of a sibling project.

## 1. The gap this project is actually well positioned to fill

Last session's live audit of Aave's own public MCP server (`mcp.aave.com`) found a specific, real limitation: `prepare_action` returns an unsigned transaction after `preview_action` simulates against **Aave's own backend state**, not against a fresh local fork the calling agent controls. The MCP has no concept of:

- a per-signer/per-chain gas or loss budget across a sequence of actions,
- pinned, readback-verified bytecode for the Pool/PoolAddressesProvider it's telling you to call,
- a durable attempt journal that survives a crash mid-transaction and reconciles against the eventually-finalized receipt,
- a halt-on-unknown-P&L circuit breaker.

It is, by design, a thin "ask for a plan, get an unsigned tx" layer — the safety model it documents is entirely "the user's wallet reviews it," full stop (see `research/aave/.../02-aave-mcp-agents.md` §4, the `prepare_action` discriminated-union response and the "What Can Block an Action" rules).

rollover-skill already has, fork-tested and working *today*, exactly the missing layer: `EvmBudget`'s per-signer gas ledger, the code-hash-pinning + on-chain-readback trust pattern, the `runAcceptance()` exact-head-simulate → sign → submit → reconcile state machine, `DailyLossLedger`'s halt-on-loss circuit breaker, and `NimRuntimeMemory`'s secret-redacted failure log. None of that is Aave-specific — it was built for flashloan arbitrage, but the safety problem ("don't sign something you haven't freshly, locally proven is safe, and stop after too many losses") is the same problem for a lending action.

**The pitch: don't compete with Aave MCP's coverage (53 tools, 21+ chains) — be the safety-grade execution backend an agent routes an Aave MCP plan through before it ever reaches a signer.**

## 2. Concrete extension points

### 2.1 Reuse the existing Aave trust anchor — no new dependency needed

The two Solidity executors already redeclare minimal Aave interfaces and pin `PoolAddressesProvider` by code hash (`trustedAaveProviderCodeHash`, verified by on-chain readback after configuration — `.nim/deploy/liquidity-upgrade.mjs`'s `ROOT_READBACK_MISMATCH` check). A lending tool does not need a new executor contract at all for the basic case: Aave's `Pool.supply/withdraw/repay/borrow/setUserUseReserveAsCollateral` functions are already permissionlessly callable by any wallet directly — no custody contract required. The value-add is entirely in the **TypeScript orchestration layer** that builds the calldata, resolves the live Pool from the already-pinned provider (reusing the exact `getPool()` + `ADDRESSES_PROVIDER()` cross-check pattern from `ImmutableArbitrageExecutor.sol`, just read-only instead of inside a Solidity callback), and runs it through the acceptance harness before handing a signer anything.

A new contract only becomes necessary for the one capability that *does* need custody-free third-party action: Aave's permissionless `repay(asset, amount, rateMode, onBehalfOf)` lets anyone repay someone else's debt without taking custody of their collateral — this is the actual mechanism behind the "rollover" framing in the earlier PRDs (confirmed absent from code today, §3 of file 01). If this project wants to build that specific feature, it is a thin, auditable addition: a function that calls `Pool.repay(asset, amount, rateMode, borrower)` using the caller's own funds, with no new trust assumption beyond "the Pool is the one we already pinned."

### 2.2 Extend `EvmBudget` with a `'lending'` reservation kind

`EvmBudget`'s `reserve()`/`settle()`/`cancelUnsent()` lifecycle and gas-cap ledger are keyed by `(chainId, signer)`, not by "trade." Add a `kind: 'lending'` alongside the existing deployment/trading kinds, with its own cap (e.g. a per-day USD-notional ceiling on `supply`+`borrow` principal moved, independent of the existing `TRADING_GAS_CAP`). This gives an agent calling a lending tool the same "you cannot move more than X per day without a human raising the cap" discipline the flashloan path already enforces on gas spend.

### 2.3 Extend the scanner from liquidation-only to health-factor-trajectory monitoring

Today `src/scan/scanner.ts`'s `scanAave()` only flags `healthFactor < 1` (liquidatable) or treats anything above `config.warningHealthFactor ?? 1.08` as uninteresting (`'validated'`, effectively discarded). The PRD-level "protective rollover" concept — warn/act on a position drifting toward liquidation, not already there — is a genuinely small code change: widen the retained window (e.g. track every account with `1.0 <= healthFactor <= 1.3`, not just the already-insolvent ones), and emit a new `executionIntent.kind: 'aave-v3-health-watch'` alongside the existing `'aave-v3-liquidation'`. This turns the scanner from "liquidation hunter" into "early-warning system," which is the actual data feed a lending/rollover product needs and which this codebase almost already computes (it already has the `healthFactor` number, it just discards most of the interesting range today).

### 2.4 Run Aave MCP's own `prepare_action` output *through* this project's acceptance harness

A cheaper-to-build alternative to re-deriving every Aave calldata encoding locally: call `mcp.aave.com`'s `preview_action`/`prepare_action` for the discovery/encoding work (it already knows every chain's reserve ids, decimals, and the `TransactionRequest`/`Erc20ApprovalRequired`/`PreContractActionRequired` shape — see `research/aave/.../02-aave-mcp-agents.md` §4), but treat its returned `to/data/value/chainId` as **untrusted input** that must still pass:

1. code-hash pin check on `to` (is this actually the Aave Pool/Provider we trust, by the same readback-verified pattern used today for the flashloan executors?),
2. a fresh local fork simulation of the exact calldata (the acceptance pipeline's "never submit without fresh simulation" rule, applied to a 3rd-party-sourced transaction instead of one this project encoded itself),
3. an `EvmBudget` reservation under the new `'lending'` kind,
4. `DailyLossLedger`/circuit-breaker accounting if the action is adverse (e.g. a repay that doesn't actually improve health factor as previewed).

This is strictly additive glue code (an adapter that calls the MCP's public HTTP endpoint, no new on-chain trust) and lets the project ship Aave coverage across MCP's 21+ chains immediately, rather than re-implementing reserve discovery and amount/decimals handling that Aave's MCP has already solved and keeps current.

### 2.5 What would need new, careful work (named honestly, not glossed over)

- **Health-factor math independently verified, not borrowed from the MCP's number.** The existing `agent-support-log.md` has multiple entries (2026-10-13, 2026-10-22) where an independent counterexample or canonical-source check caught an incorrect constant in the project's own math (Q96 limb constant, a symmetric-optimum assumption). The same discipline must apply here: don't trust `preview_action`'s projected health factor as the sole gate before a borrow/withdraw — recompute it locally from `getUserAccountData`/`get_reserve_details`-equivalent data, the same way the scanner already computes health factor itself rather than trusting a third party.
- **A genuinely new admission-evidence artifact set** (`schema`/`math`/`simulation`/`canary`) scoped to lending actions, parallel to the existing flashloan ones — `loadAdmissionEvidence` already requires these before any live round; a lending tool needs its own, not a reuse of the arbitrage ones (the math and canary conditions are different: "is this supply/borrow actually improving the position" vs. "is this flashloan actually profitable").
- **The permissionless on-behalf-of repay function (§2.1) is new Solidity, however small**, and would need the same owner-review, fork-test, and deployment-readback-verification discipline every other contract change in this repo has gone through (see the `agent-support-log.md` pattern of catching ABI-width mismatches and selector-parity bugs before every deployment).

## 3. Why this is a credible positioning, not just a feature wishlist

- It does not compete with Aave's own MCP on coverage — it would be strictly worse at that (Aave's team ships 53 tools across 21+ chains with first-party data; rollover-skill has no reason to re-build that).
- It differentiates on **execution safety for autonomous, unattended agent use** — Aave MCP's entire safety model is "a human reviews the wallet prompt." An agent operating without a human in the loop (the explicit target of "lending tools for agent" in this task) needs exactly the things rollover-skill already has working: budgets, circuit breakers, bytecode pinning, and crash-safe receipt reconciliation — none of which Aave MCP claims to provide, by its own documentation.
- The two codebases' non-custodial guarantees are already philosophically identical (both terminate in "an unsigned transaction, your wallet/signer decides" — confirmed independently in both this session and last session's Aave MCP audit), so layering one on top of the other does not introduce a new custody risk, only a new verification step before signing.
- It reuses, rather than duplicates, this project's single largest proven asset: the acceptance/budget/ledger/pinning machinery that already has real fork-test coverage and a 90-entry record of caught bugs in `agent-support-log.md`. The honest cost is new scanner logic, a new budget kind, independently-verified health-factor math, and (optionally) one small, carefully reviewed Solidity function for on-behalf-of repay — not a rewrite.

## 4. Explicit non-goals (to avoid repeating the PRD-vs-ground-truth gap this session found)

- This proposal does **not** assume the Stylus WASM engine, Pendle/Dolomite integration, or specific dollar-figure carry numbers from the earlier PRD sessions — those remain unverified design artifacts, not implemented capability, and should not be cited as current rollover-skill functionality in any future session.
- This proposal does not recommend building a competing MCP server; the §2.4 adapter pattern explicitly calls Aave's real, public, maintained MCP rather than re-implementing its data layer.
- No code was written or changed in `/Users/phamdat/openx/rollover-skill` to produce this analysis — it is a read-only audit and a design proposal for the project owner to evaluate.
