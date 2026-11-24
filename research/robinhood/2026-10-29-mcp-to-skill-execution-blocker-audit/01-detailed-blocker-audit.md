# Detailed blocker audit

This audit examines the repository prompt, installed `flashloan-agent-skill`, deployed-contract source provenance, captured MCP inventory, and local execution gates. Source IDs E01–E17 resolve to exact file hashes and line ranges in [source-excerpts.json](evidence/source-excerpts.json). Current installed runtime HEAD was `21bb0713d1eaea808160a0aa7ae2de62258677dc`; the installation has pre-existing working-tree changes. No production code was changed by this audit.

## 1. Intended flow versus actual flow

```mermaid
flowchart TD
  A[MCP mover discovery] --> B[MCP pool inventory]
  B --> C{Resolve canonical pool identities}
  C -->|Generic universe adapter| X[Opaque v4 references rejected]
  C -->|Missing bridge to v4 capture| D[Manager + complete PoolKey + code pin]
  D --> E[Canonical snapshot and tick coverage]
  E --> F{Supported currency and fee semantics}
  F -->|Native ETH| Y[Quote/preparation/executor restrictions]
  F -->|Supported ERC20 route| G[Policy, lender, valuation, costs, sizing]
  G --> H[Exact calldata and admission proofs]
  H --> I[Fresh simulation, signer, budget, head checks]
  I --> J[Sign, submit, reconcile repayment and net P&L]
```

The diagram describes dependencies, not a statement that the missing bridge or native support exists. A public MCP research flag should not be used to block independent local analysis. The user has authorized a trade through the local skill; approval of a new procedure, risk expansion, deployment, or gate bypass is a different matter.

## 2. Token discovery is not candidate qualification

The captured scan returned FOBO (+129% reported 24h), POTATCHI (+109%), and Hood (+14.75%). The provider scan is bounded and selection-biased; its retrieval timestamp does not establish price freshness. Pool discovery returned 23 opaque Uniswap v4 references. See [captured MCP envelopes](evidence/mcp-discovery.json).

The actual `flashloan_research_candidates_v1` operation takes a proven snapshot, explicit assets, policy, and cost evidence. It is not a general token-list endpoint. Robinhood capabilities report discovery available, research unavailable, and verification required. That endpoint was **not called for Robinhood**, because its required snapshot was unavailable. Saying these tokens came from a qualified candidate ranking would be wrong. The prompt's dynamic discovery section explicitly names the movers tool, which is the operation used. [E01]

## 3. The inventory adapter rejects v4 identity before examining liquidity

`buildPoolUniverse` requires `reference.kind === 'evm_contract'`, a 20-byte address, and a matching chain ID. MCP entries use `provider_opaque` with a 32-byte `providerPoolId`. Every captured entry fails this shape check before its liquidity, factory, decimals, or route connectivity is evaluated. The resulting 23 `NOT_EVM_CONTRACT` rejections do not prove low liquidity or absent pools. [E03; installed-skill-analysis.json]

Even rewriting the reference kind would not solve it. The adapter models only `UNISWAP_V2`, `UNISWAP_V3`, and `ALGEBRA`; it probes a pool contract's `factory()`, `token0()`, and `token1()`. A v4 singleton manager needs the manager identity and full `PoolKey`, not a fabricated per-pool contract address. It must preserve and verify the relationship between the provider ID and canonical ID.

Required bridge: chain + manager address/code hash + currencies + fee + tickSpacing + hooks → derive canonical pool ID → verify initialization and state at one block → produce `AnalyticsPoolConfig`. Token pairs and a pool hash alone do not uniquely supply every PoolKey field.

## 4. A separate v4 reader exists, but is not the missing inventory bridge

`discoverEvmPools` can read Initialize logs and create v4 analytics configs. Its coverage is bounded to 256,000 blocks, with 250-block pages, a maximum of six returned pools, and no hooks or dynamic fees. Its default settlement filter requires both currencies to be approved profit assets; connected mode requires at least one. Robinhood profit assets are WETH and USDG, not native ETH. Thus native-ETH/mover pools are excluded even in connected mode. [E04, E13]

The discovery API does not accept the MCP's candidate pool ID list or mover universe as inputs. Its raw-liquidity ranking also compares integer liquidity across different token pairs, not normalized executable depth. It can provide supported ERC20 configs, but invoking it does not automatically recover the scanned mover markets. This is an integration gap, not absence of v4 code throughout the skill.

`readEvmAnalyticsSnapshot` does support v4 with a supplied key, code pin, bitmap horizon, and common block; it assigns 18 decimals to native currency. Snapshot reading is therefore more permissive than the trading path. [E12]

## 5. Native ETH is blocked in three independent layers

| Layer | Exact condition | Consequence |
|---|---|---|
| Quote engine | `quoteV4ExactInput` rejects zero `currency0`, hooks, dynamic/inconsistent fees | `CLMM_UNSUPPORTED_V4_STATE` before sizing [E05] |
| Route preparation | `prepareArbitrumTrade` rejects a zero token0/token1 | `UNSUPPORTED_TRADE_PROTOCOL` before payload preparation [E06] |
| Deployed contract | `_executeLeg` rejects zero tokenIn/tokenOut; output uses ERC20 `balanceOf`; settlement transfers ERC20 debt | `InvalidRoute` for native legs; no native settlement implementation [E07] |

The largest captured market for each mover is quoted against native ETH. WETH is a separate token and a separate v4 pool key. Relabeling zero currency as WETH changes the pool and invalidates state and calldata. A genuine supported route could borrow WETH, unwrap, use native v4 legs, then wrap to repay—but that requires explicit contract/codec/balance-accounting support, which the deployed revision does not provide. That is a proposed design, not a present workaround.

`PortableMultiSplitFlashExecutor` inherits the same swap engine, so choosing it does not remove the restriction. A new contract or an already reviewed compatible deployment would be needed for native execution. The alternative is establishing real ERC20-only closed routes for the candidate assets. [E16]

The v4 quoter deliberately swaps and reverts to return state; a quote can exist without funding/settlement support in the trading executor. Quoter output is not evidence of executable debt settlement.

## 6. Artifact provenance: resolved diagnosis, incomplete integration

At block 100736122, historical sources from runtime git revision `3aec463`, Solidity 0.8.26, optimizer 200 passed the **unchanged** installed `verifyRuntime` for MultiVenue, PortableMultiSplit, and V4StateQuoter. Their live code hashes also matched the deployment records. [installed-skill-analysis.json]

The current source adds `pancakeV3SwapCallback` to MultiVenue. A rebuild changes runtime layout and metadata; Portable inherits MultiVenue and the quoter imports its declarations. Consequently, current artifact immutable offsets/bytecode cannot authenticate an older deployment. The earlier `RUNTIME_OWNER_IMMUTABLE_MISMATCH` did **not** demonstrate an owner mismatch. Prior readback showed `owner()` equal to the configured signer. [E07, E15; historical-signer-and-code-readback.json]

`deployment-status` reads `out/<Contract>.sol/<Contract>.json` from the current build, then calls `verifyRuntime`. Deployment also pins the SHA-256 of artifact file bytes. Rebuilding a behaviorally matching artifact does not automatically recreate that exact artifact-file hash. A persistent deployment-specific artifact registry should preserve source revision, compiler settings, ABI, runtime normalization data, original artifact bytes/hash, constructor owner, and receipts. [E09, E15]

**Important correction:** `runAcceptance` does not call `verifyRuntime` or read current `out/` artifacts. It reads the deployment record, admission bundle, and live code hash through the execution adapter. Thus the current-artifact mismatch breaks deployment verification tooling/custom preflight; it is not an independently demonstrated mandatory acceptance-runner failure. The static `tradingAdmission: 'not-admitted'` output is likewise not the active admission test. [E08–E10]

## 7. What really admits execution

The Robinhood CLI is `dist/evm/cli.js acceptance --config ... --env-file ...`, not legacy Arbitrum `execute-auto`. Its configuration requires manifest/deployment/evidence/state paths, 2–6 analytics pool configs, venue roots, an approved settlement asset, both asset/USD and native/USD feeds with code pins, age bounds, rounds, and polling interval. No such Robinhood acceptance config or proof bundle was found in the inspected config/docs/.nim directories. This is a bounded filesystem finding, not a claim about every file on the machine. [E08, E09]

`loadAdmissionEvidence` requires chain, executor runtime hash, artifact hash, ABI capability selector, and hashed proof files for schema, math, simulation, and canary. Every proof must have matching bindings and successful outcome; simulation/canary require nonzero block hashes. Runtime admission then requires matching revision/chain/network, expiry, and nonempty evidence references. [E08, E17]

These checks verify reference integrity and declared fields. They do not independently rerun the referenced verification or prove owner review. The operating workflow must obtain genuine reviewed evidence from explicit verification adapters; writing `success: true` into JSON would not establish a capability. This audit does not generate or approve such proof claims.

The legacy skill text says no public-endpoint fallback; the EVM implementation allows chain-specific submission URL or falls back to its RPC. These are different execution surfaces with inconsistent documented transport policy. Confirm the admitted EVM transport policy explicitly; do not silently apply Arbitrum CLI rules to Robinhood or quietly override them. [E02, E08–E10]

## 8. Prompt and runner disagree on economics and search

| Dimension | Prompt request | Robinhood acceptance implementation | Impact |
|---|---|---|---|
| Net hurdle | Minimal-solvency mode; verified profile may tighten | Hardcoded $10 before execution and after receipt | Small positive trades still rejected [E01, E08] |
| Principal cap | $25k default tied to an approved profile | Hardcoded $100k cap, bounded by lender balance | Prose does not apply requested/profile cap [E08] |
| Price impact | Requested 100 bps default | No corresponding acceptance config field or forwarding | Cannot claim this prompt bound is enforced |
| Route mode | Multiple routes and unequal split optimization | Sequential simple cycles; single `executeLenderArbitrage` payload | Portable split deployment is not used by this runner |
| Search budget | Supported dynamic allocation search | 64 size evaluations per traversal | Best-found result, not exhaustive market proof |
| Network cost | Fresh route-specific fee/valuation evidence | Entire remaining chain gas budget converted into route cost | Can reject profitable smaller-cost trades |
| Settlement/lender | Chain-verified default | Robinhood WETH/USDG; Morpho root from manifest | Base/Arbitrum USDC/Aave examples do not establish Robinhood defaults |

In `runAcceptance`, `reserveNative = budget.remaining('trade')`, initially capped at 0.002 ETH. That entire amount becomes `costInBorrowAsset`; route preparation adds it to the net hurdle in the contract's gross-profit guard. Later actual gas estimation must fit the cap. The reservation may be a valid spending bound, but treating the entire budget as expected route cost is unnecessarily conservative and conflates two quantities. [E08, E11, E14]

For a stablecoin settlement, the current lower-bound test is approximately:

`swap proceeds − principal − lender fee > $10 + value(full remaining ETH gas budget)`.

This is a code-derived formula, not an evaluated candidate profit. No current ETH/USD price or route-specific gas quote was measured in this audit. A fix must separate worst-case gas reservation from evidenced route cost without understating cost.

The prompt's own formula `min_profit = max(1 wei, lender_fee + network_cost)` is ambiguous if `min_profit` means net profit. The sizing code already subtracts debt/fee and cost, and preparation then adds cost to the contract gross-profit guard. Use explicit `principal`, `lenderFee`, `grossSurplusAfterDebt`, `costUpperBound`, and `minNetProfit` with one unit/asset convention, not a prose instruction that can double-count fees. This is an accounting-contract ambiguity, not proof that the current runner double-counts its zero-fee Morpho loan.

The dynamic packet defaults to `multi_pool_arbitrage`/research-like modes but readiness refers to `mode: execution`; the typed readiness function uses `authorized-execution`. There is no demonstrated compiler mapping this YAML to `AcceptanceConfig`. Skill guidance also refers to prompt v4 while the workspace prompt is v5. A single validated adapter must resolve these versions and modes. [E01, E02, E11]

## 9. Funding, cost, state, and custody dependencies still need evidence

- **Funding:** Morpho code/root is configured; acceptance reads live lender token balance and caps input. Prior capacity figures in the topic README are historical and were not revalidated for this audit. A lender balance is not a snapshot of every callback/asset behavior.
- **Fee model:** Robinhood is configured with Nitro-style bundled data fees; the local generic EVM fee estimator includes sender and uses RPC gas/fee estimates. Status Network's Linea-specific rule does not apply to Robinhood. [E13, E14]
- **Valuation:** WETH/USD or USDG/USD and native/USD must be pinned/fresh. `NATIVE_USD_FEEDS` contains an Arbitrum default only; Robinhood acceptance needs explicit feeds and pins. Native read support does not supply valuation defaults. [E08, E13]
- **Freshness:** The adapter checks exact latest block/hash repeatedly through simulation, nonce resource, signing, and submit. The default codec allows zero lag. Head movement can invalidate otherwise valid candidates; success probability and latency are unmeasured. Loosening it would be a policy change, not a diagnosis. [E10]
- **Budget/halt:** 0.002057009699412 ETH was a prior signer balance, not proof of remaining approved budget. Budget reservations, pending receipts, signer locks, unknown P&L, stray executor balances, and 24-hour acceptance windows require separate readiness/recovery checks. None should be reset merely to start another round. [E11]
- **Custody:** Contract profit stays in executor custody. Successful receipt accounting must prove debt repayment, custody, actual gas cost, and finality; it must not claim a wallet transfer that did not occur. [E10, E16]
- **Optimality/reporting:** A 64-point bounded search with coverage-exhausted quotes can end as `NO_PROFITABLE_OPPORTUNITY` in acceptance output. That status must be qualified as bounded/incomplete, not a chain-wide negative certificate. [E08]

## 10. Verified findings, uncertainties, and earlier overstatements

**Verified:** the captured identity mismatch; explicit native quote/preparation/contract restrictions; historical artifact matching; current deployment-status artifact behavior; missing inspected configs; fixed runner policy/search values; successful local fixture tests.

**Not established:** exact PoolKeys for all 23 pools; their fee/hook behavior, live executable depth, transfer restrictions, route profit, current funding capacity, current halt/budget state, production admission, and freshness-window survival. It would be incorrect to infer that every token is untradeable or that no alternative ERC20 route exists.

**Corrections to earlier responses:** MCP research limitations do not prohibit local execution; movers are not candidate-ranked trades; artifact mismatch was not proof of wrong owner and is not called by acceptance; `not-admitted` is not itself a universal runtime boolean; zero accepted universe pools indicate unsupported input identity, not absent chain liquidity.

## Verification performed

The compiled installed-runtime tests for EVM execution, profiles, CLMM, and pool universe passed **36/36**. Initially seven fixture-server tests failed solely because sandbox localhost binding was denied; the approved rerun passed. No source rebuild, production canary, live route simulation, signing, or broadcast is claimed. Offline audit probes and AST-verified remediation dependencies are saved in the evidence directory. Prior live evidence remains explicitly timestamped and block-bound.
