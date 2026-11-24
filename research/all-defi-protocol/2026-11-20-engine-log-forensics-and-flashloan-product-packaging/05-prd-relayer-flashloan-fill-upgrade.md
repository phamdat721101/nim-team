# 05 — PRD package: upgrade the relayer fill service to complete orders with flashloan funding

**Status:** Draft for owner approval. No code was changed. All numbers below are measured on 2026-11-20 unless marked *unverified*.
**Builds on, does not duplicate:**
- [`docs/vault-jit.md`](../../../docs/vault-jit.md) (the FlashJIT-7702 PRD) and `contracts/src/FlashJITRelayer7702.sol`
- [04 — why zero flashloan fills](04-relayer-fill-lane-why-zero-flashloan-fills.md)
- [Nov 17 relayer mechanics](../2026-11-17-relayer-order-filling-profit-mechanics/README.md)
- [Nov 19 file 13](../2026-11-19-engine-run-log-forensics-and-profit-path/13-across-relayer-fill-mechanics-and-flashloan-funding-forensics.md)

---

## 0. The design constraint every PRD below obeys

A flashloan must be repaid **inside the same transaction**. So an order can be "completed with flashloan funding" only if **the order pays the filler before the transaction ends**.

| Venue | When the filler gets paid | Can flashloan funding complete the order? |
|---|---|---|
| **Across v3** (current lane) | 60–120 min later, via a HubPool bundle on the repayment chain | **No.** The principal must come from float or credit. A flash can only *convert* that principal into another token. |
| **UniswapX Dutch V3** (same chain) | **Same tx.** The reactor transfers the swapper's input to the filler, calls `reactorCallback`, then pulls the outputs. | **Yes, and zero-capital.** The swapper's input funds the swap. A 0-bps flash (Morpho or the v4 `unlock`) covers routes that must deliver before the input can be converted, and batched fills. |
| CoW Protocol / 1inch Fusion | Same tx (settlement contract / resolver) | Yes in principle, but you must be a bonded solver or a staked, whitelisted resolver. Out of scope for v1. |

Measured on 2026-11-20 (`evidence/ux/`, UniswapX API plus receipts):

| | Arbitrum | Base |
|---|---|---|
| UniswapX Dutch V3 filled orders | 50 in 5.3 h ≈ **$95k/h** | 50 in 2.5 h ≈ **$43k/h** |
| Order size, median / p90 / max | $2.5k / $24k / $105k | $1.0k / $4.2k / $26k |
| Orders carrying a cosigned `exclusiveFiller` | **100%** | **100%** |
| Main exclusive fillers | `0x225a38bc` (66%), `0x302649cc` | `0x225a38bc`, `0xCB0C3e88`, `0x302649cc` |
| Create → fill | ~1 s | ~1 s |
| Open orders at query time | 0 | 0 |
| Reactor (from the `Fill` log) | `0xb274d5f4…a87c` | `0x00000000…7ba0` |

| | Across, all routes the engine ingested (21 h) |
|---|---|
| Base↔Arbitrum USDC fee pool | $0.77 |
| Largest route, Arbitrum→Ethereum | $8.38 across 279 intents, and those fills pay L1 gas |
| Total | ≈ **$13** (a Base→BSC $25.7k row is a decimals artifact and is excluded) |

**Consequence:** the money and the atomic flashloan path are both in **same-chain intents (UniswapX)**. The gate is **RFQ exclusivity**, not capital. Across can only be made flash-*assisted*, and its fee pool cannot pay for the work. The PRDs are ordered to match.

| PRD | Name | Priority | Outcome |
|---|---|---|---|
| RF-0 | Across lane: truth and safety hardening | P0 (prerequisite) | Stops silent failures and false numbers; the lane becomes an honest observer |
| RF-1 | Atomic UniswapX filler with flashloan backstop | **P1 (the profit path)** | First order completed with flashloan funding, in one transaction, with $0 inventory |
| RF-2 | UniswapX RFQ quoter onboarding | P1, run in parallel | Access to the ~100% of order flow that is exclusive |
| RF-3 | Across flash-assisted fill with a credit line | P3, NO-GO gated | Only if a route's fee pool clears the gate |

---

## PRD RF-0 — Across lane: truth and safety hardening (P0)

**Problem.** `stepAcrossRelayerLane` (`scripts/unified-alpha-engine.ts:1347-1615`) has four defects:
- It swallows fill errors. The only attempt in 21 h lost a same-second race to `0x07ae8551` and left no trace.
- It logs WETH amounts as USDC: 343 of 1,420 intents.
- It masks `depositId` to 32 bits, which creates a fund-loss risk on uint256 deposit ids.
- It re-logs the same "CoW netting" pairs, which make up 90% of the log, with a hardcoded `Net Inventory: $0.00`.

**Requirements**

| ID | Requirement | Acceptance test |
|---|---|---|
| RF0-1 | Pass the full uint256 `depositId` from `topics[2]`, with no mask. Pick the ABI per SpokePool version (`fillV3Relay` vs `fillRelay` with bytes32 fields). | A fork test with an id ≥ 2³² produces a relay hash equal to `getV3RelayHash`, and preflight fails if the hash does not match. |
| RF0-2 | Format amounts with each token's decimals, read once and cached via `decimals()`. Value in USD with a price source. | Zero `ACROSS INGESTED` lines above $10M in a 1 h run, and WETH intents are shown in WETH. |
| RF0-3 | Replace the empty catch with a classified error log: `RELAY_FILLED_BY_OTHER` (record the winner's address and the block delta), `INSUFFICIENT_FLOAT`, `EXCLUSIVE_WINDOW`, `UNPROFITABLE`, `RPC`. | Every `PREFLIGHT PASSED` line is followed by exactly one `FILL BROADCAST` or `FILL ABORTED <class>` line. |
| RF0-4 | Report CoW matches as a per-minute counter with a real amount comparison (`min(a,b)` netted, residual shown). | Log volume drops by at least 85%; netted $ equals the sum of min-pair amounts. |
| RF0-5 | Use **real** fee accounting: relayer fee = input − output − LP fee (Across `suggested-fees`) − destination gas (receipt-based). | Dashboard fee pool equals the recomputation from on-chain `FundsDeposited` for the same window, within 1%. |
| RF0-6 | Mode flag `ACROSS_MODE=observe|fill`, default `observe`. | No `writeContract` call in `observe` mode, verified by a unit test with a mocked wallet. |

**Non-goals:** making Across profitable.
**Effort shape:** one file plus one test file. `observe` is the default, so this is byte-identical when the lane is off (WR-05).

---

## PRD RF-1 — Atomic UniswapX filler with flashloan backstop (P1)

**Outcome.** The first order completed with flashloan funding: one transaction that receives the swapper's input, optionally flash-borrows, routes, delivers the outputs, repays the flash, and keeps the surplus. The operator holds $0 of inventory.

### RF1-A Contract `UniswapXFlashFiller.sol` (new, `contracts/src/`)

It reuses patterns already in the repo instead of duplicating them:
- the Morpho flash callback shape from `MorphoV4LiquidationExecutor.sol` and `FlashJITRelayer7702.sol` (`onMorphoFlashLoan`, `unlockCallback`);
- the v4 swap routing from `MorphoV4LiquidationExecutor.sol`.

```
execute(SignedOrder[] orders, FillPlan plan)           onlyOperator
  ├─ if plan.flash.amount > 0:  Morpho.flashLoan(token, amt, data) ─┐  (0 bps)
  │                                                                  │
  └─ reactor.executeBatchWithCallback(orders, cbData) ◄──────────────┘
        reactorCallback(ResolvedOrder[] r, bytes cbData)   onlyReactor
          1. inputs already transferred to this contract by the reactor (Permit2)
          2. swap legs per plan.routes (v3 / v4 / Aero), exact-in, minOut per leg
          3. approve reactor for Σ outputs   (reactor pulls after callback)
  after reactor returns:
          4. repay flash (if any) from proceeds
          5. require(balanceAfter(profitToken) − balanceBefore ≥ plan.minProfit) else revert
          6. sweep profit to owner
```

Invariants (each is a Foundry test):
1. `reactorCallback` accepts only `msg.sender == REACTOR[chainId]` and only during an active `execute` (transient-storage flag, as in `FlashJITRelayer7702`).
2. No token balance persists between transactions except profit swept to the owner.
3. Any leg below `minOut`, or a final profit below `minProfit`, reverts the whole transaction.
4. The flash is repaid in the same transaction; the Morpho callback rejects unknown callers.

### RF1-B Off-chain lane `lib/uniswapx-filler.ts` (new; called from the engine; replaces nothing)

| Step | Requirement |
|---|---|
| Ingest | Poll `GET api.uniswap.org/v2/orders?orderStatus=open&chainId={8453,42161}&orderType=Dutch_V3` at ≤ 4 req/s. Also subscribe to the UniswapX order webhook if access is granted (RF-2). Decode `encodedOrder` and `cosignerData` (`decayStartBlock`, `exclusiveFiller`, `outputOverrides`). |
| Eligibility | Fillable now if `exclusiveFiller == 0x0` or `block > decayStartBlock` (exclusivity ended), or if we are the exclusive filler. Otherwise log `EXCLUSIVE_WINDOW` with the expiry block. |
| Pricing | Resolve the current decayed amounts for `block + 1`. Quote input→output with the exact quoters only (V4Quoter / QuoterV2 / Aero). Mid-price "spreads" are banned; see the [Nov 19 phantom-spread proof](../2026-11-19-engine-run-log-forensics-and-profit-path/07-radar-fix-verified-and-dex-arb-lane-phantom-spreads.md). |
| Flash decision | `plan.flash` is non-zero only when the route must deliver before the input can be converted (batched orders sharing one output, or a v4 path that settles through `unlock`). The default is **no flash**, because the swapper's input already funds the fill. |
| Profit gate | `net = Σ quotedOut − Σ owedOut − gas(receipt-calibrated) − flashFee(0)`; send only if `net ≥ max($0.05, 3 × gas)`. |
| Preflight | `eth_call` the exact transaction at `pending`. If it reverts, log the reason; never swallow it. |
| Send | Base: a priority fee set from recent top-of-block levels (≈15 gwei, observed in [01](01-log-vs-ground-truth.md)), sent to the sequencer directly. Arbitrum: FCFS, latency-bound. Never resend after `OrderAlreadyFilled`. |
| Reconcile | Read the receipt for `Fill` events and actual profit, then append to `logs/uniswapx-fills.jsonl` (realised net in USD). |

### RF1-C Success metrics and gates

| Gate | Pass condition |
|---|---|
| G1 fork | A real filled order replayed on an Anvil fork at `fillBlock − 1` (from `evidence/ux/*.json`) produces a profitable fill through `UniswapXFlashFiller`, both with and without a flash. |
| G2 shadow | 72 h in `observe` mode: count of orders that reached the public window (post-exclusivity), their decayed surplus, and how often we would have been first. **If fewer than 5 public-window orders per day, RF-1 alone is NO-GO and RF-2 becomes the critical path.** |
| G3 canary | Owner-approved deploy, $0 inventory, daily loss cap of $5 in gas. 10 live fills with realised net ≥ 0. |
| KPI | Realised net per day from receipts, fill rate per eligible order, and races lost (winner address plus block delta). |

**Known risk, stated plainly.** The 100-order sample showed **no** order reaching the public window: every order was exclusive and filled in about 1 s. Without RF-2, RF-1 may complete zero orders. G2 exists to measure this before any capital or deploy approval.

---

## PRD RF-2 — UniswapX RFQ quoter onboarding (P1, run in parallel)

**Why.** In the sample, 100% of filled Dutch V3 orders carried a cosigned `exclusiveFiller`. That right is won by answering Uniswap's RFQ with the best quote. It is a business integration, not a code-only change.

| ID | Requirement |
|---|---|
| RF2-1 | Apply to become a UniswapX quoter on Base and Arbitrum. Record the requirements, SLAs, any bond or whitelisting, and the webhook access in the session. *Unverified until the application is answered.* |
| RF2-2 | Quote server: an HTTPS endpoint that receives quote requests and answers inside the latency SLA using the same exact-quoter pricing as RF1-B, minus a configurable edge. It must never quote a route that RF1-B's preflight cannot fill. |
| RF2-3 | Fade-rate guard: track won quotes vs filled orders. Uniswap penalises fading, so if a won quote fails preflight the lane pauses quoting on that pair. |
| RF2-4 | Hosting: a VPS or cloud host is a hard dependency. The Mac's 55% uptime ([01](01-log-vs-ground-truth.md)) would fail any quoter SLA. |

**Ties to the Core:** a quoter is an agent-callable paid service. Exposing it through HyperMove `wrapAgentEndpoint` is a natural follow-on (*pay* verb).

---

## PRD RF-3 — Across flash-assisted fill with a credit line (P3, NO-GO gated)

**What "flashloan funding" can honestly mean on Across:** the principal comes from float, a collateralised Morpho borrow, or third-party solver credit. A 0-bps flash only converts a USDC principal into a non-USDC `outputToken` inside the fill transaction.

| ID | Requirement |
|---|---|
| RF3-1 | **Go/no-go gate (must pass first):** a route's 7-day realised relayer fee pool (RF0-5 accounting), minus gas, must be ≥ 10 × (credit interest + operating cost). The current measurement is about $13 per 21 h across all routes, so this is **NO-GO today**. |
| RF3-2 | Credit sources, in the order to evaluate: (a) own float, (b) a Morpho USDC borrow against owner collateral with an HF floor of 1.5 and a kill switch, (c) third-party solver credit (Sprinter, Circle Gateway) as named in `docs/vault-jit.md`. The current `lib/jit-router.ts` is **instantiated but never called** by the engine and has no network client. Those quotes are placeholders until an integration exists. |
| RF3-3 | Flash conversion: when `outputToken ≠ USDC`, flash-borrow nothing; swap principal USDC to the output with an exact quote inside the fill transaction; preflight the full calldata. |
| RF3-4 | Repayment-chain choice: pick the `repaymentChainId` that minimises rebalance cost, and record the expected bundle time. A receivable ledger tracks unreimbursed fills; stop filling if outstanding receivables exceed the credit limit. |

---

## Dependencies and verified symbols

| Dependency | Location | Verified |
|---|---|---|
| `UnifiedAlphaEngine` (lane host, `stepAcrossRelayerLane`) | `scripts/unified-alpha-engine.ts:289`, `:1347` | ✅ read this session |
| `JitRouter` | `scripts/lib/jit-router.ts:55` | ✅ exists; ⚠ unwired (`this.jitRouter` is assigned at `:370` and never used) |
| `FlashJITRelayer7702` (callback patterns) | `contracts/src/FlashJITRelayer7702.sol` | ✅ exists (`onMorphoFlashLoan`, `unlockCallback`) |
| `MorphoV4LiquidationExecutor` (v4 swap + Morpho callback) | `contracts/src/MorphoV4LiquidationExecutor.sol` | ✅ deployed on Robinhood (Nov 18 memory) |
| UniswapX reactors | Arbitrum `0xb274d5f4b833b61b340b654d600a864fb604a87c`, Base `0x000000008a8330b5d1f43a62bf4c673a49f27ba0` | ✅ from `Fill` logs of real fills |
| UniswapX orders API | `api.uniswap.org/v2/orders` | ✅ queried this session |

## Rollout order (owner approval at each step)

RF-0, then the RF-1 G1 fork test, then RF-1 G2 shadow alongside the RF-2 application, then the RF-1 G3 canary. RF-3 stays parked until its RF3-1 gate passes.
