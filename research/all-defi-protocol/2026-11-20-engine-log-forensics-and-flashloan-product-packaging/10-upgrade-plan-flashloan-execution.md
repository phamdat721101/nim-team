# 10 — Upgrade plan: flashloan execution that can actually land (after an E2 replay with no mocks)

**Owner direction:** skip the 24 h shadow and go straight to the upgrade plan.
**Grounding:**
- An E2 replay of 121 real Arbitrum Aave liquidations through our own executor, at block `b − 1`, using real Uniswap v3 quotes ([`evidence/arb-aave-replay.py`](evidence/arb-aave-replay.py)).
- On-chain classification of each winning tx.
- External sources:
  - [Chainlink SVR searcher onboarding (Atlas)](https://docs.chain.link/data-feeds/svr-feeds/searcher-onboarding-atlas), known from search results only; a direct fetch returned 404;
  - the [Aave ARFC on SVR for Base and Arbitrum](https://governance.aave.com/t/arfc-aave-chainlink-svr-multi-network-expansion-base-arbitrum/24241);
  - the third-party [liquidarc report 001](https://liquidarc.fun/report-001/).

## 0. Corrections to files 07 and 09 (my errors, now measured)

| Earlier claim | Measured now |
|---|---|
| "Arbitrum Aave winners carry no oracle update; it is a public latency race" ([07](07-live-cascade-autopsy-and-profit-path-all-services.md), [09](09-execution-first-flashloan-strike-plan.md)) | **Wrong.** My check looked only for `AnswerUpdated`/`NewTransmission`. **42 of 66 winning txs (82 of 121 liquidations) emit the SVR event `0x8d530b9d` inside the same tx**, from SVR feeds including `0xa5e1a369…`. By value: **SVR $9,394 vs public $108** in the ~83-minute window. |
| "One bot, `0x583dcfef`, took 98.5% on Base" ([07](07-live-cascade-autopsy-and-profit-path-all-services.md)) | `0x583dcFef…9B77` is the **Atlas (Chainlink SVR auction) contract** on Base, per liquidarc, which decodes a bundle to that address with DAppControl `0xa5E1a369…`. Several solvers win through it; the liquidator fields show `0x9cBb82b9`, `0xeD989EE2`, `0x58f03bc0`, `0xD12810B1`. On Arbitrum, `0x8ad1aE9D…86C1` plays the same role (different bytecode; the role is inferred). |
| "Executor `0xb1aa…d60f`" | The live Arbitrum Aave executor is **`0x093e98a6…d192`** (owner = operator). It **reaches Aave** (`HealthFactorNotBelowThreshold`), and **3 of 3** public replays where the position was liquidatable at `b − 1` **simulated successfully**. The execution path works. |

## 1. What the replay says about money (decisive)

| Lane | Pool in the window | Our realistic take |
|---|---|---|
| **SVR liquidations** (Base Morpho cbBTC/WETH/cbDOGE/cbADA, Base and Arbitrum Aave WETH/WBTC) | $314k Base Morpho today, plus $9.4k Arbitrum Aave in 83 min | Sealed 2-second auctions. Winning bids run **≈ 90–99% of the bonus** (liquidarc: 99.0%, runner-up 1.4% behind, winner keeps $2.77 of $276 before gas). The searcher margin is **≈ 1–7% of bonus**: about **$3–20k across all solvers** on a crash day like today, and close to $0 on quiet days. |
| **Public, not bundled** (non-SVR reserves, positions left over after a bundle) | Arbitrum Aave **$108 in 83 min of crash**; Base push-feed ≈ $4.6k | The example is block 525975633: 3 WETH positions worth **≈ $52 that stayed liquidatable for a full block** and passed our simulation. A fast public lane takes these. |

There is no hidden large pool. **The bonus on these markets is now auctioned back to the protocols**, and what remains for anyone executing is thin. The plan below is built to capture that thin margin at near-zero risk. It is not built to promise volume.

## 2. Upgrade plan (execution only, every step ends in an on-chain tx)

### U1 — Public leftover sniper (start now, no new capital): `scripts/flash-leftover-strike.ts`

The goal is to take every position that stays liquidatable after the oracle-update block (the block 525975633 case).

1. **Universe.**
   - Morpho: the existing `borrower-registry.json`.
   - Arbitrum Aave: backfill `Borrow` events for 60 days (≈ 210 `getLogs` calls; a run of a few minutes). Then snapshot `getUserAccountData` and keep a hot set of HF < 1.05.
2. **Trigger.**
   - On every new head (Arbitrum ≈ 250 ms, Base 2 s; later, Flashblocks), run **one Multicall3 `getUserAccountData`** over the hot set (Aave's own HF), plus Morpho `position` and `market` reads and oracle `price()` for the hot Morpho set (the same math as `scratchpad/hfscan.py`, verified today).
   - There is no aggregator-price model, no 15 s radar and no `allSettled`.
3. **Size.**
   - Read the debt and collateral reserves on-chain.
   - Close factor: 100% when HF < 0.95, otherwise 50%.
   - Run a **fee-tier search over 100/500/3000/10000** with the v3 Quoter, because the replay showed the 500 fee tier was often not the best pool.
4. **Execute.**
   - Aave: `executeFlashLiquidation` on `0x093e98a6…`, a Morpho 0-bps flash on Arbitrum (USDC liquidity $339k at replay time).
   - Base Morpho: `executeMorphoMarketLiquidation` on `0x68c850bb…`.
   - `eth_call` first. Send only if the quoted net is above `max($0.30, 3 × gas)`, with `minProfit` set to 60% of the quoted net.
   - Send the raw tx straight to the sequencer, `https://arb1-sequencer.arbitrum.io/rpc`, which accepts `eth_sendRawTransaction` only.
5. **Guards.**
   - Skip bad-debt zombies: positions where the oracle and DEX price differ by more than 5% (the USR case).
   - Skip dust: net < $0.30.
   - Daily revert-gas cap of $2. Append every attempt and its receipt to `logs/strike.jsonl`.
6. **Done when:** the first profitable flashloan-funded liquidation receipt exists on-chain.

### U2 — SVR solver (where ~99% of the flow is; margin ≈ 1–7% of bonus)

1. Bond **0.1 ETH as atlETH on Base and on Arbitrum**, the amount recommended in the onboarding guide per search results. This needs owner approval: it is capital at risk only as gas collateral.
2. **Solver contract:** wrap the existing executors' liquidation and swap legs in the Atlas solver callback. The interface must come from the live docs or the Atlas repo; *the direct doc fetch returned 404, so this is unverified until read*.
3. **Gateway:** `wss://svr-bid-endpoint.chain.link/ws/solver` (from search results). Each oracle-update opportunity is a ~2 s auction.
4. **Bid policy:** `bid = bonus − swapCost − gasShare − targetMargin`, where the winner also pays the oracle-update gas. **Our only possible edge is cheaper collateral disposal.** We already have multi-venue split routing (`ArbitrumMultiSplit`, the Base split executor), and the replay found better non-500 fee tiers in about 15% of cases.
5. **Done when:** one auction is won with a positive net receipt. Then track win rate and net per win for a week before raising bids.

### U3 — Fix or park the broken execution paths found today

- **Lane 6, UniswapX:** park it (`swapRouter = 0x0` always reverts) until the RF-2 quoter exists; see [07 §2c](07-live-cascade-autopsy-and-profit-path-all-services.md).
- **Engine EVM lane:** stop it from striking on generic-aggregator triggers; U1 replaces it.
- **Do not restart engines during cascades.** Make the log append on restart instead of truncating.

## 3. Order of work and approvals

| Step | Needs |
|---|---|
| U1 code (new standalone script that reuses `lib/live-config.ts` for keys and clients, with no engine edits) | Owner OK to write code |
| U1 Arbitrum Aave `Borrow` backfill (60 days, a few minutes) | Owner OK (memory rule on backfills) |
| U1 live sends (owner key, $2/day revert cap) | **Explicit owner OK before the first broadcast** |
| U2 bond of 0.2 ETH total and solver deploy | Owner OK, plus reading the live Atlas docs and repo first |
