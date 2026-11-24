# 04 — Can Aero MetaSwaps resolve the ynETHx/msETH liquidation?

**State covered:** Signals + Impact. Evidence was gathered 2026-11-12 (read-only: public Ethereum RPC, DexScreener API, Morpho API).

**Short answer: no.** Aero has effectively no msETH liquidity on mainnet and doesn't list ynETHx at all. MetaSwaps works across chains and can't settle inside a single liquidation transaction. In any case, the bottleneck is selling the **ynETHx** collateral, not buying msETH, and Curve on mainnet already sells msETH more cheaply and with more depth.

## 1. The position

| Field | Value |
|---|---|
| Market | Morpho Blue mainnet `0xd2630c0e…1b0a`, collateral **ynETHx**, loan **msETH**, LLTV 0.915 |
| Borrower | `0x14bCD9da052Cdc6fE0b9446d5a616D5b7B4d4550` |
| Debt / collateral | 566.26 msETH / 546.58 ynETHx |
| HF (Morpho oracle) | 0.9717 |
| Liquidation bonus (LIF) | `1/(0.3·0.915+0.7)` = **1.02617** |

## 2. What the oracle believes vs what the market pays

| | Oracle (Morpho) | Market (mainnet Curve) | Gap |
|---|---|---|---|
| ynETHx in WETH | **1.1002** (`convertToAssets(1e18)` on-chain) | **0.8788** (Curve ynETHx/WETH, $547k liquidity) | market 20% **below** NAV |
| msETH in WETH | **≈1.00** (implied: HF 0.9717 ⇒ P_coll/P_debt = 1.1003) | **0.8720** (Curve msETH/WETH, $11.2M liquidity) | market 13% below par |

The msETH discount follows Metronome's disclosed **$15.7M synth shortfall**: about 31% of msETH supply is unbacked, after bots exploited oracle lag in its swap module ([The Defiant](https://thedefiant.io/news/defi/metronome-discloses-usd15-7-million-synth-shortfall-blames-oracle-lag-in-swap-module), [Crypto Briefing](https://cryptobriefing.com/metronome-dao-16m-oracle-shortfall/)).

**Valued at market prices, the position is already insolvent:** the collateral is worth 546.58 × 0.8788 = **480.3 WETH** and the debt 566.26 × 0.872 = **493.8 WETH**. This is why no bot has liquidated it, and why the "$26k" estimate in [02](02-live-signals.md) § 2 (oracle terms) doesn't hold.

## 3. Unit economics per 1 msETH repaid

Seized ynETHx per msETH = `LIF × P_debt / P_coll` = 1.02617 / 1.1002 = **0.9327 ynETHx**. Buying the msETH costs **0.872 WETH**, before price impact.

| How the seized ynETHx is exited | WETH received | Net per msETH | Atomic? |
|---|---|---|---|
| Sell on Curve at 0.8788 | 0.8197 | **−0.052 (−6.0%)** | Yes, but it loses money even with zero slippage |
| Redeem at vault NAV 1.1002 | 1.0262 | **+0.154 (+17.7%)** | **No**: `maxRedeem` ≈ 0 on-chain (9×10⁻¹¹), so instant redemption is closed and exits wait in a queue |
| Sell on Aero | — | — | ynETHx has **no Aero pool** on any chain |

**Break-even for an atomic, zero-capital strike:** the ynETHx/msETH market ratio must exceed **1.072**, i.e. ynETHx above 0.935 WETH at the current msETH price. Today the ratio is 0.8788/0.872 = **1.0078**. Even then, the Curve ynETHx pool ($547k) caps the size at a fraction of the 528 ynETHx that a full liquidation would seize.

## 4. Where Aero sits

| Venue (DexScreener, 2026-11-12) | Pair | Price (WETH) | Liquidity |
|---|---|---|---|
| Ethereum · **Aero** | msETH/WETH | 0.8836 | **$1** |
| Ethereum · **Aero** | msETH/msUSD | — | **$0** |
| Ethereum · Curve | msETH/WETH | 0.8720 | $11.2M |
| Base · Aero + Aerodrome | msETH/WETH (×3), msETH/msUSD (×2) | 0.8703–0.8710 | ≈ $3.6M combined |
| OP · Velodrome | msETH/WETH | 0.8731 | $245k |

Aero launched on Ethereum, Base, OP, Arbitrum, Ink, Robinhood Chain, and Arc on 2026-10-21, with **MetaSwaps** routing across chains ([The Block](https://www.theblock.co/news/defi/2026-10-21-aerodrome-velodrome-merge-aero-421514)). For this position:

1. **Buy leg (msETH):** Base Aero is about 0.1–0.2% cheaper than mainnet Curve, but it sits on a different chain. A MetaSwaps transfer settles asynchronously, so it can't fund a flash loan or a Morpho callback that must settle in the same mainnet transaction. Curve mainnet is deeper and atomic, so Aero adds nothing here.
2. **Sell leg (ynETHx):** this is the actual bottleneck, and Aero has no ynETHx market at all.
3. **Capital-backed variant** (pre-buy msETH on Base → MetaSwap to mainnet → liquidate → queue the ynETHx redemption): this needs about 494 WETH (~$1M) of your own capital, has no price advantage over Curve, and leaves you holding a vault token the market prices 20% below NAV for the length of the queue. **Not zero-capital, and not recommended.**

## 5. What would make it resolvable (watch triggers)

| Trigger | Why it unlocks the strike | Check |
|---|---|---|
| **ynETHx instant redemption reopens** (`maxRedeem(Morpho)` > 0) | Atomic path: flash WETH → Curve buy msETH → `liquidate` + `onMorphoLiquidate` → `redeem` ynETHx at NAV → repay. **+17.7% per unit**, sized by `maxRedeem`. | `eth_call` `maxRedeem(0xBBBB…EFFCb)` on `0x657d…6dCb`, each block |
| ynETHx/msETH market ratio > 1.072 | Atomic sale on Curve becomes profitable | Curve ynETHx/WETH and msETH/WETH spot prices |
| A deep ynETHx pool appears (on Aero mainnet or elsewhere) | Removes the size cap | Aero mainnet factory pool-created events |
| msETH deepens its discount | The buy leg gets cheaper (break-even moves) | Curve msETH/WETH |

**Caution:** ynETHx trading 20% below its own NAV suggests the market doubts that NAV (possibly through exposure to Metronome synths). A strike priced off NAV should be sized as if the NAV could be marked down.

## 6. Lesson

An unliquidated HF < 1 position is a symptom, not a gift. Here the oracle prices both a depegged debt token (msETH at par) and a discounted collateral token (ynETHx at NAV) at values the market rejects. Before counting any bounty, require **both** legs to be routable atomically on the **same chain**. Cross-chain routers such as MetaSwaps don't satisfy that.

## 7. Correction: it *is* being liquidated, just not by flash-loan bots

The Morpho API's `marketTransactions` and on-chain receipts show that the position is not unclaimed. It has been liquidated **9 times** (2026-10-23 → 2026-11-06): **164.42 msETH repaid, 153.42 ynETHx seized**. The market as a whole has had **49 liquidations since 2026-09-16**. Two addresses dominate: `0xb3983cDd…` (29) and `0x3132D5BA…` (8).

| Date (UTC) | Liquidator | msETH repaid | ynETHx seized |
|---|---|---|---|
| 10-30 20:35 | 0xb3983cDd | 30.00 | 28.00 |
| 11-01 04:51 | 0xb3983cDd | 59.53 | 55.55 |
| 11-06 05:19 | 0xb3983cDd | 51.19 | 47.76 |
| 11-06 05:21 | 0x3132D5BA | 23.10 | 21.55 |

The seized/repaid ratio is **0.9330** on every event, which matches the model in § 3 (0.9327).

**How they do it** (receipts for tx `0x6b757ad1…`, `0x34975be3…`, `0xa8ef4954…`): the transaction is sent **from an EOA directly to the Morpho singleton**. The liquidator transfers **msETH it already holds** to Morpho and **keeps the ynETHx**. There is no flash loan, no swap, no Curve hop, and about 178k gas at ~0.2 gwei.

### Why only these actors liquidate it, and why it stops

1. **They hold msETH inventory, so for them the trade is an exit, not an arbitrage.** A depegged, partly unbacked msETH holder has two options:
   - sell on Curve at **0.872 WETH**, or
   - repay someone's debt via liquidation, where Morpho's oracle counts msETH at **1.00 WETH**, and receive ynETHx worth **1.026 WETH** at NAV.

   That is about 17–18% better than selling, **if** they can redeem ynETHx at NAV over time (queue) or are willing to hold it. A flash-loan bot has to *buy* msETH at 0.872 first and sell ynETHx at 0.879, which loses about 6% (§ 3).
2. **Each wave is sized by the liquidators' msETH balances.** Sizes of 30, 59.5, 51.2, and 23.1 msETH look like inventory, not the size of the opportunity.
3. **Morpho's bonus is fixed.** LIF = 1.026 at LLTV 0.915, no matter how far HF falls. Unlike Dutch-auction liquidations (Euler v2, Liquity v2), a deeper insolvency never raises the reward, so no price eventually attracts a new buyer.
4. **The oracle keeps saying "liquidatable" while the market says "insolvent".** The oracle (`0xc28F86C8…`) returns exactly ynETHx's vault rate (1.1002), so it treats msETH as 1 WETH. HF stays below 1, but in market terms collateral (480 WETH) is less than debt (494 WETH). Liquidating to zero would mean taking ynETHx that the market prices 20% below NAV.
5. **No atomic exit exists.** ynETHx instant redemption is closed (`maxRedeem` ≈ 0), the only ynETHx DEX pool (Curve) holds about $547k, and Aero has no ynETHx market. So no zero-capital searcher can enter.
6. **The last wave was 2026-11-06.** It has been quiet for 6 days, which suggests the inventory holders are exhausted or waiting on the YieldNest queue. Interest keeps accruing on the remaining ~566 msETH, so HF drifts lower and the position heads toward a bad-debt write-off (Morpho realizes bad debt only once collateral reaches 0).

### What this means for this workspace

The position is a **holder's exit window, not a zero-capital opportunity**. The only way in is to hold msETH, and buying msETH at 0.872 to do it recreates the −6% trade. It becomes zero-capital only on a § 5 trigger, most importantly ynETHx `maxRedeem` > 0.

## 8. Proposed route: MetaSwap ETH (Arbitrum) → msETH (Ethereum) → liquidate

**On-chain vault facts (2026-11-12):** ynETHx is "ynETH MAX" (proxy implementation `0x9c1713bc…`). It is **not paused**, deposits are unlimited, `previewRedeem(1e18)` = **1.0975 WETH** (NAV 1.1002 minus about 0.25% withdrawal fee), and the buffer is `0x9a8bC3B0…`. `maxRedeem` ≈ 0, so the instant buffer is empty. No public documentation of the queue duration was found.

| Question | Answer |
|---|---|
| Is it a flash-loan strategy? | **No.** A flash loan cannot span chains, so the ETH on Arbitrum is your own capital. And once you hold msETH you don't need a flash loan: call `Morpho.liquidate` directly, as the existing liquidators do. |
| Does MetaSwaps help? | **Barely.** Aero's mainnet msETH pools are empty ($1/$0), so a route would source msETH on Base (0.8703–0.8710) and bridge it. That's only about 0.1–0.2% better than bridging ETH and buying on Curve mainnet (0.872, $11.2M liquidity), and fees likely eat the difference. Whether MetaSwaps actually routes msETH to mainnet is unverified. |
| Cost per msETH repaid | ≈ 0.875 WETH (0.872 + about 0.3% bridge/swap fees) |
| Received | 0.9327 ynETHx |
| Exit A: sell on Curve now (0.8788) | 0.820 WETH, **−6.3%** |
| Exit B: queue redemption (1.0975), **later found not to exist** (no user queue; see [05](05-crosschain-intent-multi-protocol-integration.md) § 2) | 1.0236 WETH, **+17%**, after an unknown wait. Break-even NAV is about **0.938**, so it survives a NAV markdown of up to about 14.5%. |
| Capital at full size | remaining ~566 msETH ≈ 495 WETH ≈ **$1.0M** |

**Verdict:** this is a capital-backed, directional bet on YieldNest honoring NAV through its queue, against a market that prices ynETHx 20% below NAV. It is **not** a zero-capital flash-loan hunt.

**The zero-capital version needs no MetaSwap and stays entirely on Ethereum.** When `maxRedeem(Morpho)` > 0 (the buffer refills):

1. Flash-borrow WETH (Balancer or Morpho, 0 fee).
2. Buy msETH on Curve.
3. `Morpho.liquidate` with the `onMorphoLiquidate` callback.
4. Redeem ynETHx instantly.
5. Repay the flash loan.

The size is capped by `maxRedeem`, and profit is about 17% per unit. Build this as a read-only watcher first.
