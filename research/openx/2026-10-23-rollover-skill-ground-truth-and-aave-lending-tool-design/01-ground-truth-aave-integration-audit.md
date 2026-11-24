# rollover-skill — Ground-Truth Aave Integration Audit

**Method:** direct read of source (`contracts/`, `src/`, `src/evm/`) and working-memory artifacts (`.nim/`, `.nim-memory/`) at `/Users/phamdat/openx/rollover-skill` (external sibling repo, read-only — nothing in it was modified this session). Delegated the file-crawl to a context-gatherer sub-agent with explicit instructions to cite every claim against a real file path and separate "confirmed by code/log" from "docs-only" from "absent." This file reorganizes and lightly edits that sub-agent's findings; `agent-support-log.md`'s full table (90+ entries, 2026-10-04 → 2026-10-23) was read directly by the orchestrator, not delegated.

## 1. What the repo actually does with Aave, by code location

### 1a. Aave V3 as a code-hash-pinned flashloan source (two Solidity executors)

Both `contracts/ImmutableArbitrageExecutor.sol` and `contracts/MultiVenueArbitrageExecutor.sol` declare their own minimal local `IAaveV3AddressesProvider`/`IAaveV3Pool`-style interfaces (no Aave SDK dependency exists in `package.json`/`Cargo.toml` — every Aave interface fragment is hand-rolled per contract). The trust anchor is **the `PoolAddressesProvider`'s contract code hash**, not a hardcoded Pool address:

- `trustedAaveProviderCodeHash: mapping(address => bytes32)`, set only by the owner via `configureAaveProvider(provider, codeHash, enabled)`, which requires `provider.codehash == codeHash`.
- At execution time, the contract resolves the live Pool fresh every call: `IAaveV3AddressesProvider(route.aaveProvider).getPool()`, then cross-checks `IAaveV3Pool(pool).ADDRESSES_PROVIDER() == route.aaveProvider` before calling `flashLoanSimple(address(this), route.flashAsset, route.flashAmount, abi.encode(route), 0)`.
- The Aave callback `executeOperation(asset, amount, premium, initiator, params)` requires `msg.sender == pool` (re-derived from the same provider, not cached), decodes the route, executes the swap hops, and repays by **approving** `amount + premium` back to the Pool (Aave pulls it) — this is the only place the Aave flash fee is handled, read straight from the callback argument rather than a hardcoded bps constant.
- `MultiVenueArbitrageExecutor.sol` additionally supports Morpho Blue and Balancer V2 as alternate lenders via a `LenderRoute.kind` discriminator, with an explicit code comment that Aave "retains its existing ABI" rather than being folded into the generic lender interface.

### 1b. Aave as a read-only liquidation-candidate source (scanner, not executor)

`src/scan/scanner.ts`'s `ArbitrumScanner.scanAave()`:
- Declares `AAVE_ABI` with the `Borrow` event and `getUserAccountData(user)` view (`totalCollateralBase, totalDebtBase, availableBorrowsBase, currentLiquidationThreshold, ltv, healthFactor`).
- Builds the borrower set from `Borrow` logs, batches `getUserAccountData` reads (Multicall3-aware), computes `healthFactor` as a float, and **skips** `totalDebtBase === 0n` or `healthFactor > (config.warningHealthFactor ?? 1.08)`.
- Tags surviving candidates `status: healthFactor < 1 ? 'actionable' : 'validated'`, `executionIntent.kind: 'aave-v3-liquidation'`.

`src/dynamic.ts` defines `AaveLiquidationCandidate` and `maxAaveRepay()` (Aave's close-factor rule: 100% of debt if `healthFactorWad < 0.95e18`, else 50%), and builds `executeFlashLiquidation`/`executeFlashLiquidationSplit` calldata against `FLASH_EXECUTOR_ABI`. **Aave here is only ever the protocol whose insolvent position is being liquidated**, funded by a flashloan from whichever lender the executor is configured with — this is not Aave-as-lending-venue, it's Aave-as-liquidation-target.

### 1c. The "permissionless repay / rollover" pattern — confirmed absent from code AND docs

A repo-wide grep for `rollover|rateMode|onBehalfOf|function repay` across `contracts/`, `src/`, `crates/`, and `README.md`/`docs/` returns **zero matches**. The only occurrences of the word "rollover" anywhere in the repo are two generic illustrative phrases in `AGENTS.md` ("Add rollover validation", "rejects an expired rollover request" — style examples for commit messages / test names, not a feature description). **This repo does not implement, and does not even document, Aave's permissionless `repay(asset, amount, rateMode, onBehalfOf)` debt-restructuring pattern.** This directly contradicts the framing in this workspace's earlier PRD sessions — see §3 below.

### 1d. Deployment evidence (Base configured with Aave, Robinhood deliberately not)

`.nim/deployments/base.json` / `.nim/deployment-ledger/8453-0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a.json`: Base's `MultiVenueArbitrageExecutor` and `ImmutableArbitrageExecutor` both have a `{"role": "aave-provider", ...}` configuration entry with a landed `txHash`. Robinhood's manifest has only `morpho`/`v4-manager` roles — no Aave. README states this directly ("Robinhood has no admitted Aave provider, so its immutable Aave executor is deliberately excluded"), and the fork logs confirm it operationally:

```
.nim/base-executor-fork.log:      [PASS] testTargetImmutableAaveV4RealSwapsRejectUnfundedProfit()
.nim/robinhood-executor-fork.log: [SKIP] testTargetImmutableAaveV4RealSwapsRejectUnfundedProfit() (gas: 0)
```

`.nim/deploy/liquidity-upgrade-plan.json` (the executed Arbitrum deployment receipt) records the Aave `PoolAddressesProvider` configuration (`0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb`, code hash `0x1a95f317...`) as `verified: true` via **on-chain readback**, not just a signed transaction — `.nim/deploy/liquidity-upgrade.mjs` throws `ROOT_READBACK_MISMATCH` if the readback doesn't match what was just configured. `productionTradingEnabled: false` on that same record — deployment/configuration is explicitly tracked as distinct from live-trading admission, consistent with the project's overall "deployed ≠ admitted to trade" discipline seen throughout `agent-support-log.md`.

`.nim/e2e/liquid-pattern-real-lenders.json` records `testForkRealAavePremiumPullAndRetainedCustody()` passing against a forked Arbitrum block — proof that the Aave premium-pull and custody-retention mechanics work against the *real* Aave Pool (swap venues in that specific test are synthetic, scope explicitly noted).

## 2. What `.nim/agent-support-log.md` and `.nim-memory/` actually say (and don't say) about Aave

Reading the full `agent-support-log.md` table directly (90+ rows, 2026-10-04 through 2026-10-23): **no row mentions Aave by name.** The log is a record of nim-skill primitive interventions (error classification, delivery gating, workrule repeated-pattern catches, memory recall) across the *whole* project — V4 BalanceDelta decoding bugs, Sui gRPC transport mismatches, ABI selector-width mismatches, deployment-readback checks, Base58 validation bugs, receipt-recovery dedup bugs. Several of these interventions indirectly protect the Aave integration (e.g. the 2026-10-07 "deployment preflight found... no approved Aave/V2/V3/V4 root bindings; prevented a live deployment with inferred protocol addresses" row, and the 2026-10-21 "Artifact selector parity blocked the legacy generic V4 ABI from being treated as the authenticated V4-route contract" row, which is the exact mechanism protecting the Aave-funded V4 settlement path named in `SPEC-2026-1004.md`'s isolation boundary). But there is no row proposing, designing, or even discussing an Aave *lending* capability — the log reflects exactly the flashloan/liquidation-only scope confirmed in §1.

`.nim-memory/memory.md` (5 committed facts total) has zero Aave-specific facts — its facts are about the EVM chain-profile registry, the README's Base/Robinhood contract claims, and Aerodrome CL-pool math. `.nim-memory/proposals/` and `.nim-memory/transactions/*/sources/` that mention "aave" turned out, on inspection, to be ingested verbatim copies of README.md used as citable memory sources (provenance infrastructure) — not independent new findings.

`.nim/specs/SPEC-2026-1004.md` (the only formal spec referencing Aave) scopes Aave strictly as the callback/trust-boundary for V4 settlement during a flashloan — "V4 settlement accepts only the pinned PoolManager during an Aave callback" — consistent with everything above.

Searching `docs/`, `.nim/proposals/`, `.nim-memory/proposals/`, and `.nim-memory/wiki/` for `supply|borrow|earn|collateral|health factor` turns up only generic liquidation vocabulary and legacy `BORROW_TIERS_USD` sizing config — no design doc, no rejected idea, no prior scoping discussion of an Aave lending feature anywhere in this repo's memory.

## 3. The PRD-vs-ground-truth gap (important, same shape as prior bd-team findings)

This workspace already has two detailed PRD sessions for what appears to be the same product line:

- [`research/openx/2026-09-26-openx-cash-zero-capital-flash-loan-prd/`](../2026-09-26-openx-cash-zero-capital-flash-loan-prd/README.md) — describes `aave.repay(..., onBehalfOf: borrower)` permissionless debt restructuring into Pendle PT / Dolomite Margin positions, quantified at "+$399.57 to +$647.59/month."
- [`research/openx/2026-09-30-openx-rollover-profitable-flashloan-system/`](../2026-09-30-openx-rollover-profitable-flashloan-system/README.md) — a 26-document PRD suite with a Stylus Rust WASM co-processing engine, Balancer/Aave/Pendle/Dolomite hybrid-testnet architecture, and specific solvency/carry gates (`min(HF) > 1.02`, `+$399.57 net carry`).

Both are **PRD/design artifacts** — there is no claim in either README that they were verified against the actual `rollover-skill` repo's shipped code, and this session's direct code read confirms they weren't: none of the `onBehalfOf` repay logic, Pendle/Dolomite integration, or Stylus WASM engine described in those PRDs exists in `/Users/phamdat/openx/rollover-skill` today. This is the same pattern this workspace caught before in the `openx-deep-research-analyst` repo (`research/openx/2026-08-22-openx-deep-research-analyst-tracking/`) — a polished forward-looking design narrative that must not be read back as a status report on the real codebase. **Anyone building on top of this PRD suite should treat it as aspirational product scope, not as a description of what `rollover-skill` currently does.**

## 4. Reusable, protocol-agnostic safety machinery already built and fork-tested

These exist today, are exercised for flashloan arbitrage, and are not Aave-specific — they are the real asset this repo has for a future lending tool:

| Component | File | What it does |
|---|---|---|
| `DailyLossLedger` | `src/loss-ledger.ts` | Day-keyed realized-loss accumulator (atomic tmp+rename write, `0o600`); `halt(reason)` sets a persistent flag read by `isHalted()`. |
| `ExecutionLock` | `src/execution-lock.ts` | PID-stamped exclusive file lock; `recoverDeadExecutionLock()` only reclaims after confirming the owning PID is actually dead (`ESRCH`) and the lock contents are unchanged. |
| `NimRuntimeMemory` | `src/nim-memory.ts` | Append-only `memory.jsonl` of `RuntimeMemoryEvent`s with secret-redaction (`private.?key|secret|signature|authorization|rpc.*url|calldata|transaction.*data` regex) and automatic first-seen-failure promotion into `lessons.jsonl`. |
| `EvmBudget` | `src/evm/budget.ts` | Per-`(chainId, signer)` gas-cap ledger (`DEPLOYMENT_GAS_CAP`/`TRADING_GAS_CAP`, `TRADE_SUBMISSION_CAP = 3`) with a `reserve()`/`settle()`/`cancelUnsent()` lifecycle that errors on an unresolved reservation. |
| discovery/acceptance pipeline | `src/evm/discovery.ts`, `src/evm/acceptance.ts` | Bounded block-range discovery with reorg detection, code-hash pinning on every read, and `runAcceptance()` — the canonical "exact-head simulate → sign → submit → reconcile against finalized receipt" state machine, `ExecutionLock`-wrapped and journaled. |
| artifact/bytecode pinning | `src/evm/deployment.ts`, `.nim/deploy/liquidity-upgrade.mjs` | Every protocol root is trusted by **code hash**, re-verified by on-chain readback after every configuration transaction (`ROOT_READBACK_MISMATCH` on mismatch). |
| admission-evidence binding | `loadAdmissionEvidence` in `src/evm/acceptance.ts` | Requires four content-hash-pinned proof artifacts (`schema`, `math`, `simulation`, `canary`) bound to the exact executor code hash before any live round runs. |

See [`02-aave-lending-tool-design-proposal.md`](./02-aave-lending-tool-design-proposal.md) for how these map onto an Aave lending tool.
