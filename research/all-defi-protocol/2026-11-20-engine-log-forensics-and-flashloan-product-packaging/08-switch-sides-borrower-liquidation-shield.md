# 08 — Something new: switch sides. Sell the engine's foresight to the borrowers who pay the penalty

**Why this file exists:** files [01](01-log-vs-ground-truth.md) through [07](07-live-cascade-autopsy-and-profit-path-all-services.md) keep reaching the same answer: host it, use event-driven triggers, join SVR/Atlas. All of those are **races against incumbents who have exclusive ordering**, and we lose every race. This file tests a different question: *who pays during a cascade, and did we see it coming?*

**Data:** Nov 20 crash, Morpho Base, 15:09–15:27Z ([`evidence/cascade-20261120.txt`](evidence/cascade-20261120.txt)), joined against `scripts/logs/borrower-registry.json` (9,870 positions, last saved 14:58Z, before the crash).

## 1. The finding: we already knew 99.97% of the losers

| | Value |
|---|---|
| Borrowers liquidated | 489 |
| Debt repaid | $7.84M |
| **Penalty paid by borrowers** (seized − repaid) | **$318.3k, ≈ 4.1% of the debt repaid** |
| Of those, **already in our registry with a computed trigger price** before the crash | **348 borrowers, carrying $318.2k (99.97%) of the penalty** |
| Top 10 victims | $167.7k of the penalty (largest single loss $39.8k, `0x423311…`) |

The engine's real asset is not speed; we lose every race. It is the **map**: 9,870 positions with HF, LLTV, oracle and trigger price, refreshed every ~15 s. It flagged these borrowers before the drop. Then it used that knowledge to race the liquidators who take the borrowers' money.

## 2. I tested one more "race" idea first, and it is crowded too

**Idea:** backrun the SVR liquidator's dump of seized collateral.
- The winning tx `0xcb4653ea` sells seized cbBTC through **10 Uniswap v3 swaps across 7 pools** inside the liquidation itself.
- In the same block, **idx 3–8 are already taken by 4 different arbitrage bots** (`0x9799f452`, `0xfec8a61a`, `0xc3cb8636`, `0xc124108a`) touching those same pools, at 10–26 gwei priority.
- That is another race with incumbents. **Rejected.**

## 3. The new shape: **Liquidation Shield**, a borrower-side agent with exclusive authority

The insight: every lane we lose is lost to **exclusivity** (SVR bundles, RFQ exclusive fillers, top-of-block slots). A borrower can grant exclusivity over **their own position** to one agent. Nobody can race us on a position only we are authorised to deleverage.

```
Borrower opts in ── Morpho: setAuthorization(shield, true)   |  Aave: aToken permit to shield
        │
Engine map (existing) ── HF ≤ 1.03 on the protocol's own oracle (same check the liquidator uses)
        │
Shield tx (one tx, zero capital, flash-funded):
   Morpho flashLoan(USDC, x)  →  repay(onBehalf=borrower, x)
   → withdrawCollateral(onBehalf=borrower, y)  [needs authorization]
   → swap y collateral → USDC (existing executor swap legs)  →  repay flash (0 bps)
        │
Result: HF back to the borrower's target (e.g. 1.15). Borrower pays swap cost ≈ 0.05–0.3% + shield fee,
        instead of the ≈ 4.1% liquidation penalty measured today.
```

- **Zero capital, real flashloan use.** This is the "complete an order with flashloan funding" we have been trying to build since file [04](04-relayer-fill-lane-why-zero-flashloan-fills.md), except the counterparty *wants* us to win.
- **No priority war.** Repay on someone's behalf is permissionless on Morpho, and withdrawing their collateral needs their authorisation, which only we hold. The shield acts at HF 1.03, *before* any liquidator is allowed to.
- **The SVR problem disappears.** The shield fires on the protocol's oracle crossing 1.03, not 1.00, so it does not need to land in the oracle-update block.
- **Reuses what exists:**
  - the borrower registry and trigger radar (`unified-alpha-engine.ts`);
  - the deployed Base and Arbitrum flash executors' swap legs;
  - `openx-rollover`, which already does read-only rollover simulation for leveraged borrowers. This becomes its execution tier.

### What one crash says about size (provisional)

| Assumption | Number |
|---|---|
| Penalty borrowers paid today | $318.3k |
| Shield cost to the borrower (swap ≈ 0.3% + fee 0.5% of the deleveraged slice) | well under the 4.1% penalty |
| If **1%** of today's penalty-bearing debt had opted in | ≈ $3.2k penalty avoided; shield revenue ≈ $0.4–0.8k on one crash day |
| If the **top 10 victims** had opted in | $167.7k avoided; revenue ≈ $20k+ on one day |

The revenue depends on **distribution and trust, not latency**. This workspace has those assets (OpenX, HyperMove, DevRel rooms); its engine has never had the latency.

## 4. Fit with the Core (CLAUDE.md filter)

- **OpenX (hire):** list "Liquidation Shield" as a hireable agent. Per-position subscriptions settle in USDC by x402, and a TEE attests every deleverage report.
- **HyperMove (pay):** `wrapAgentEndpoint` exposes `shield.quote(position)` and `liquidation_map(asset, price)` as paid endpoints, so wallets, lending front-ends and other agents can call them.
- It serves **both** primitives, so by the workspace rule it ranks above another engine lane.
- **A cheaper second product from the same map:** a **liquidation-level map** ("at BTC $58k, $X of debt becomes liquidatable on Base/Arb") as a paid x402 data endpoint for traders and agents. DefiLlama and others publish liquidation levels, so this one is differentiated only if it is real-time and protocol-oracle-exact. Validate demand before building.

## 5. Risks and open checks (all provisional)

- **Morpho PreLiquidation** contracts already let borrowers opt into softer, earlier liquidations. *Check whether they are live on Base.* If they are, the shield competes on price and UX, or becomes a pre-liquidator for opted-in markets.
- **Opt-in friction:** a borrower must sign `setAuthorization`, which is a powerful permission. It needs an audited, immutable shield contract that can only *reduce* debt, with a cap per call.
- **Swap execution in a crash:** cbBTC pools were being drained by liquidators that same minute. Deleveraging at HF 1.03 instead of 1.00 buys slack, and that needs a fork test on today's blocks.
- **Regulatory and UX:** "we act on your position" is custody-adjacent. Keep it borrower-signed and revocable, with a public decision log.

## 6. Proposed next steps (owner approval needed; nothing built)

1. **Fork-replay today:** for the top 10 victims, simulate the shield tx at the block where their Morpho HF first crossed 1.03. Report the realised swap cost against the penalty they actually paid. This turns §3 from provisional into measured.
2. Check Morpho PreLiquidation deployment on Base and read its incentive curve.
3. If 1 and 2 pass: a PRD for `LiquidationShield.sol` (debt-reduce-only) plus an `openx-rollover` execution tier, priced through HyperMove x402.
