# 05 — Cross-chain intents × multi-protocol DeFi: can they make the ynETHx/msETH strike work?

**State covered:** Signals + Impact + Build-with-products. Evidence was gathered 2026-11-12 (read-only: public Ethereum RPC, Morpho API, CoW quote API, Sourcify, DexScreener).

**Answer:** No combination of cross-chain intents and DeFi protocols makes this an instant zero-capital profit **today**. The reason is a single leg. **ynETHx cannot be turned back into WETH at size**: the whole market will pay about 12.7 WETH, the vault has no user withdrawal queue, and the redemption buffer is empty. Intents can move msETH or capital between chains, but they can't create exit liquidity that doesn't exist or make an asynchronous leg atomic.

There is **one zero-capital path**, and it's event-driven: when YieldNest refills the buffer, a same-chain Flashbots bundle can capture about 15–17% per unit, capped by the refill amount (§ 4).

## 1. The strike as four legs

| Leg | Need | Must be atomic? |
|---|---|---|
| L1 source | msETH on Ethereum | Yes (for zero capital) |
| L2 liquidate | `Morpho.liquidate` on market `0xd2630c0e…` → 0.9327 ynETHx per msETH | Yes |
| L3 exit | ynETHx → WETH | **Yes, and this is the blocker** |
| L4 repay | Return the flash-loaned WETH | Yes |

## 2. New evidence

| Probe | Result |
|---|---|
| **CoW solver quotes, ynETHx → WETH** | 10 → **6.99** (0.699/unit) · 100 → **12.51** · 300 → **12.68**. **The exit ceiling is about 12.7 WETH across all solvers.** |
| CoW quotes, WETH → msETH | 10 WETH → 11.43 msETH (0.875/msETH) · 100 → 111.9 (0.894/msETH). L1 is not the problem. |
| Curve ynETHx/WETH `0xD65ed4Bc…` | **289.9 ynETHx vs 12.23 WETH**: heavily one-sided. The 0.8788 "price" is a marginal quote for dust. |
| ynETHx vault functions (Sourcify, impl `0x9c1713bc…`, "Vault") | User exits are `redeem`/`withdraw` only, capped by `maxRedeem`. **No request or queue function.** `withdrawAsset` is role-gated (`ASSET_WITHDRAWER_ROLE`). |
| Redemption buffer `0x9a8bC3B0…` | "**MEV Capital wETH**" (a MetaMorpho vault, 1,858.7 WETH TVL). **ynETHx holds 0 shares**, so `maxRedeem` = 0. |
| Where ynETHx NAV sits (`getAssets`) | **≈3,029 wstETH** in `ynFlex-wstETH-ynETHx-LVG1` (a leveraged strategy) · **≈405 WETH** in `ynFlex-WETH-ynETHx-ARB1` · 12.67 WETH idle · `ynETHxWithdrawer` (an internal OETH-withdrawal strategy, not a user queue). Liquid-on-demand: ~12.7 WETH. |
| Morpho markets with ynETHx collateral | 4 markets. **Only the msETH 0.915 market is funded** (181.5 msETH free, **borrow APY 46.8%**). The WETH, wstETH, and msETH-0.945 markets are empty. |

**Correction to [04](04-ynethx-mseth-aero-metaswap-analysis.md) § 8:** "Exit B: queue redemption at 1.0975" does not exist. There is no user queue. An exit happens only when YieldNest's allocator moves assets into the buffer, at its discretion.

## 3. Integration patterns tested

| # | Pattern | Protocols | What it would solve | Verdict |
|---|---|---|---|---|
| P1 | Same-chain atomic flash | Balancer/Morpho flash → Curve/CoW msETH → Morpho `liquidate` callback → sell ynETHx | All four legs in one transaction | **Fails at L3.** Selling 10 ynETHx returns 6.99 WETH; the whole market caps at 12.7. |
| P2 | Liquidate-and-refinance | Seized ynETHx posted as collateral → borrow WETH from a NAV-priced lender | Replaces L3 with a loan | **No lender.** Morpho's ynETHx/WETH market is empty. Re-borrowing msETH in the same market gives 0.939 msETH per msETH repaid (shortfall), at HF ≈ 1 and 46.8% APY. |
| P3 | Cross-chain intent for L1 | Aero MetaSwaps, Across, UniswapX cross-chain | Cheaper msETH from Base/OP | **Irrelevant.** L1 is already cheap on mainnet (0.875 via CoW), and cross-chain fills are asynchronous, so they can only pre-position capital. |
| P4 | Intent auction for L3 | CoW batch/RFQ, UniswapX RFQ, 1inch Fusion | A balance-sheet buyer pricing in the queue time | **Tested on CoW: none.** No solver bids above the Curve curve. A patient limit or ComposableCoW TWAP order could sell slowly, but that isn't instant and requires holding ynETHx (capital). |
| P5 | Cross-chain exit for ynETHx | Bridge ynETHx to a deeper venue | A different market | **None.** ynETHx has one pool on one chain (Ethereum Curve). `ARB1` suggests some vault assets sit on Arbitrum, but that gives holders no exit. |
| P6 | **Buffer-refill trigger** | YieldNest allocator → MEV Capital vault → `ynETHx.redeem` | A true NAV exit (1.0975) for `maxRedeem` units | **The only zero-capital path.** Event-driven and capacity-capped (§ 4). |
| P7 | msETH-inventory liquidation (what `0xb3983cDd`/`0x3132D5BA` do) | Hold msETH → `liquidate` directly | Removes L1/L4 | Capital-backed. Liquidators end up holding ynETHx with the same L3 problem, which explains why waves stopped on 11-06. |
| P8 | Off-chain / OTC | YieldNest, Metronome, or MEV Capital as the counterparty for ynETHx at a negotiated price | Creates L3 by agreement | A business path, not an engine path. Out of scope for automation. |

## 4. The design that can work: a refill-armed atomic bundle

**Trigger watchers** (read-only, every block):
- `ynETHx.maxRedeem(<executor>)` > 0, or `Deposit` events on the MEV Capital vault from ynETHx (`0x657d…6dCb`)
- Curve `0xD65e…` balances (WETH side)
- msETH price (CoW/Curve)
- Target HF (accrues at 46.8% APY, so liquidatable volume grows)

**On trigger, one private bundle (Flashbots, so a revert costs nothing):**

```
flash WETH (Balancer v2 / Morpho, 0 fee)
 ├─ (a) Curve: buy ynETHx up to marginal price 0.935   ← cheapest ynETHx first (the Curve pool holds ~290)
 ├─ (b) Curve: buy msETH → Morpho.liquidate(target, repaid = r) via onMorphoLiquidate → 0.9327·r ynETHx
 ├─ ynETHx.redeem(a + 0.9327·r ≤ maxRedeem) → WETH at 1.0975
 └─ repay flash; keep surplus
```

- **Unit economics at the trigger:** liquidation-sourced ynETHx costs 0.875–0.894 / 0.9327 ≈ **0.938–0.958 WETH** and redeems at **1.0975**, so **+14.5–17%**. Curve-sourced ynETHx is cheaper until its price climbs to about 0.935, so the bundle drains Curve first.
- **Capacity:** exactly the refill size. **Competition:** anyone running the simple Curve → redeem arbitrage (about 25% at the current spot) races for the same buffer in the same block. A bundle that also liquidates absorbs more of the buffer than a pure arbitrage once Curve's ynETHx is gone.
- **Unknowns to measure before building the executor:** how often and how much YieldNest refills (no history pulled; this needs a log watch), and whether refills happen in public transactions (racable) or through private flow.

## 5. What cross-chain intents are actually for in this engine

| Use | Fits? |
|---|---|
| Making a non-atomic leg atomic | **No.** Intents settle asynchronously or with solver-fronted credit. |
| Pre-positioning inventory (msETH, WETH) on the chain where a trigger may fire | Yes, but it's capital-backed |
| Patient exits for illiquid seized collateral (CoW TWAP or limit orders, UniswapX Dutch orders) | Yes, but it's capital-backed |
| Rebalancing profits across chains after strikes | Yes |

**Rule for the strategy map ([01](01-strategy-map.md)):** a zero-capital strike requires **every leg to be atomically executable on one chain at the moment of execution**. Intents widen *where* inventory can come from. They don't change *whether* a leg is atomic.

## 6. Recommendation

1. **Build now (read-only):** the P6 watcher. Log every buffer refill (size, block, who drained it) for 2–4 weeks. That measures the real prize before any executor work.
2. **Build only if the data justifies it:** the Flashbots bundle executor in § 4, dry-run on a mainnet fork against a recorded refill block.
3. **Don't build:** Arbitrum → MetaSwap → msETH capital routes (P3) or patient ynETHx exits (P4). Both are capital bets on YieldNest liquidity, not hunts.
