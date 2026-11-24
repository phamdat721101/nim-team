# 07 — Profit resource inventory + cross-chain intent hunting (2026-11-12, 15:10 UTC)

**State covered:** Context + Signals + Impact + Build-with-products. Read-only. No transactions, no `.env` reads. The running daemon (PID 14130, started 20:36 local) is still on the 20:34 file revision, so the pipeline audit in [06](06-sentinel-pipeline-audit.md) is current.

**Answer:** The engine already uses only 6 external sources: the Morpho API, the NAVI API, and the public RPCs for Base, Arbitrum, Robinhood and Sui. Many more resources are available. They split into three groups:

- **Zero-capital-compatible resources** are flash sources, liquidation and peg event feeds, and backrun hint streams.
- **Cross-chain intent order flow is real and observable, but it can't be financed with a flash loan.** A cross-chain fill pays out on the destination chain, and repayment arrives on the origin chain minutes to hours later. A flash loan must be repaid in the same transaction, so cross-chain intent hunting is a capital business, at 1–5.5 bps measured today.
- **Only same-chain intents can be filled with zero capital.** UniswapX `executeWithCallback` works this way, as do CoW and 1inch Fusion, but those last two need a solver bond or whitelisting.

## 1. What the engine uses today

| Source | Used by | Gap |
|---|---|---|
| `blue-api.morpho.org` | D1/D2a discovery (30 s) | Filter excludes HF < 1 ([06](06-sentinel-pipeline-audit.md) S2) |
| `open-api.naviprotocol.io` + Sui fullnode | D3 | 3 of 4 targets have no position |
| Public RPCs (`mainnet.base.org`, `arb1.arbitrum.io`, RH, Sui) | All dimensions | Rate limits; reads are polled, not streamed |
| `getLogs` over the last 3 blocks | D8 sniper | Display only |

No intent order-flow API, no price-update stream, no backrun hint stream, and no private orderflow channel is wired in.

## 2. Cross-chain intent order flow: live measurements

| Venue | Public feed | Measured now | Can a flash loan finance a fill? |
|---|---|---|---|
| **Across** | `app.across.to/api/suggested-fees`, `/api/deposits?status=unfilled` | Arb→Base, 10k USDC: **relayer capital fee 1.0 bp ($1.00)**, gas $0.004, fill time 1 s, **exclusive relayer `0x3943…d1bD` for 3 s**. 5 WETH: capital fee **5.5 bps**. Unfilled deposits are seconds to minutes old (e.g. 153,430 USDC Eth→Arb at 15:09:35Z) and get filled almost immediately. | **No.** The relayer pays out on the destination chain and is repaid by the HubPool bundle later. |
| **deBridge DLN** | `stats-api.dln.trade/api/Orders/filteredList` | **3,146 orders still in the Created state** (unfilled). Median age **15.2 days**, max 36 days. 65 are stable→stable: the best positive margins are $2–$4 in absolute terms (dust) or +7.6 bps on 4,996 USDC that has gone unfilled for 8 days. The big orders (10M USDT) have **negative** margin. | **No.** The taker fronts the destination output, and the unlock or claim is a separate cross-chain message. The stale book is the leftover unprofitable orders, not missed profit. |
| **Relay** | `api.relay.link/requests/v2` | Fills complete with fees around $0.02 per request (the solver's fixed fee). | **No.** Relay's solver is internal; the flow is closed. |
| **UniswapX** | `api.uniswap.org/v2/orders?orderStatus=open` | `{"orders":[]}` on mainnet and Base. Open orders reach fillers through a registered webhook or RFQ quoter, not a public poll. | **Same-chain: yes** (`executeWithCallback`). Cross-chain: no. |
| **CoW** | `api.cow.fi/<chain>/api/v1/auction` | **403.** The solver auction is only open to bonded, allow-listed solvers. Quotes (`/quote`) remain public. | Yes inside a settlement, but only for a bonded solver. |
| **1inch Fusion / Fusion+** | API key | Not probed | Fusion+ needs resolver whitelisting and staking, and it's cross-chain, so capital is required. |

**Rule (extends [05](05-crosschain-intent-multi-protocol-integration.md) § 5):** an intent can be filled with zero capital only when the fill and the payment settle in the **same transaction on the same chain**. Every cross-chain intent protocol pays the filler later on another chain, so it needs inventory.

**Capital-light option (a business decision, not part of the hunt):** run an Across relayer with a small USDC inventory on Base and Arbitrum, repaid on the inventory chain. At 1 bp, $100k of inventory turning about 20× a day earns about $200/day before gas and losses to the exclusive relayers. That's an illustrative estimate, not measured volume. It's low margin and in a crowded market, so it's not recommended unless inventory is idle anyway.

## 3. Resources that do fit zero capital (not wired in today)

### 3a. Flash and callback liquidity (detail in [01](01-strategy-map.md))
- **Base / Arbitrum / Ethereum:** Morpho `flashLoan` (0 fee), Balancer v2/v3 vault (0 fee), Uniswap v4 unlock/`take`, Aave v3 (5 bps), Morpho `onMorphoLiquidate` (no loan needed).
- **Sui:** DeepBook `borrow_flashloan_*` (hot potato), NAVI flash loan, Cetus flash swap.
- **Same-chain intents:** UniswapX `executeWithCallback`, Euler EVC deferred checks.

### 3b. Opportunity feeds (signals to add)
| Feed | Trigger it produces | Lane |
|---|---|---|
| Morpho `PreLiquidationFactory` `CreatePreLiquidation` events + per-block HF of opted-in borrowers | Pre-liquidation before HF 1.0, a smaller race field | Tier A |
| Morpho API with `healthFactor_lte 1.02`, plus an on-chain recheck every block | Crossings ([06](06-sentinel-pipeline-audit.md) fix 2) | Tier A |
| Aave v3 / Spark / forks: `Borrow`/`Supply` events to build the borrower set (replaces the static watchlist) | Liquidations on Arbitrum/Base | Tier A |
| Euler v2 lens + EVC accounts on Base/Arbitrum | Liquidations, less crowded | Tier A |
| **Pyth Hermes SSE** (public price stream) and Chainlink `AnswerUpdated` / `NewTransmission` logs | Act in the block where an oracle update makes positions liquidatable | Tier A timing |
| LST/LRT exchange-rate update txs (wstETH, weETH, cbETH rate providers) | Exchange-rate-oracle markets cross only at these moments ([02](02-live-signals.md) § 3) | Tier A timing |
| Curve LLAMMA band states, Liquity v2 redemption rate / BOLD < $1, PSM/GSM caps | Peg and redemption events | Tier B |
| YieldNest buffer (`maxRedeem`, MEV Capital vault `Deposit`) | The ynETHx refill bundle ([05](05-crosschain-intent-multi-protocol-integration.md) § 4) | Tier B event |
| **Flashbots MEV-Share SSE** (`mev-share.flashbots.net`, mainnet) | Backrun hints: wrap a flash loan and a backrun into a bundle, where a revert costs nothing | Tier C, zero capital |

### 3c. Execution and infra resources
| Resource | Why it matters |
|---|---|
| Private RPC or WebSocket per chain (newHeads / log subscriptions) | Replaces 350 ms polling. Required for fixes 1–2 in 06. |
| Flashbots / builder bundles (Ethereum) | The only way a revert costs nothing. Needed for any mainnet lane. |
| **Base Flashblocks** (~200 ms preconfirmations) | Base liquidation races are decided within a sub-block. Reading Flashblocks state gets ahead of `latest`. |
| **Arbitrum Timeboost express lane** | Arbitrum liquidation races are partly won by whoever controls the express lane. Without it, expect to lose ties, so treat Arbitrum as a lane where we're second. |
| Sui gas-price priority + shared-object ordering | There's no mempool. The race is settled by the validator's ordering on gas price, so the PTB must be pre-built. |
| OEV auctions (Chainlink SVR, Oval, API3) | Some liquidations are sold before the public race. Detect markets on these oracles and either skip them or bid in the auction. |

## 4. How this maps onto the engine (ranked)

1. **Fix the plumbing first** ([06](06-sentinel-pipeline-audit.md) fixes 1–3): split the loop, use WebSocket heads, include HF < 1, and add JSONL logs. Every resource below is wasted without them.
2. **Add trigger feeds for the Tier A lanes:** Pyth Hermes and Chainlink updates, LST rate updates, and the Morpho pre-liquidation registry. These produce strikes at **predictable moments** instead of polling.
3. **Build the Aave/Euler borrower set from events** on Base and Arbitrum, replacing the static `EXPANDED_AAVE_WATCHLIST`.
4. **Add read-only event watchers:** the YieldNest buffer, BOLD redemptions, and PSM caps. They only log until data justifies an executor.
5. **Experiment with a MEV-Share backrun lane** (mainnet, bundles only), so reverts cost nothing.
6. **Intents:** replace the synthetic D6 intent suite with a **read-only intent radar** (Across `suggested-fees` plus unfilled deposits, deBridge stale-order margins). Its value is as **market data for the OpenX radar agent** ([03](03-build-plan.md) product moves), not as a zero-capital strike. A capital-backed relayer is a separate decision for the owner.

## 5. Evidence log (15:08–15:12 UTC)

- Across quote block 26,399,660, timestamp 1794496103. Spoke pools: Arb `0xe35e…5f2A`, Base `0x09ae…EC64`.
- deBridge `filteredList` `orderStates:["Created"]`: `totalCount` 3146. The sample of 100 has a median age of 365 h.
- UniswapX `v2/orders?orderStatus=open`: empty for chainId 1 and 8453.
- CoW `/api/v1/auction`: HTTP 403 (nginx).
- Relay `requests/v2`: a recent request shows `feesUsd.fixed` 0.020077.
