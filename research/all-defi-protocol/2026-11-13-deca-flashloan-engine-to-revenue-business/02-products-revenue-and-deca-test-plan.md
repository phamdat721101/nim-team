# 02 — Products for traders, degens and LPs, how they earn, and a DECA test plan

Market sizes come from this week's measurements, cited per line. Prices are proposals, not tested.

## 1. Product candidates
| # | Product | Customer | What it does (engine part reused) | Revenue model | Evidence of pain |
|---|---|---|---|---|---|
| **P1** | **Liquidation Guard** | Borrowers on Morpho, Aave, NAVI, Suilend (traders, loopers) | Watches their position on the liquidation-price ladder. Near the line it alerts, then (opt-in) runs a **flash deleverage**: flash-borrow → repay part of the debt → withdraw collateral → swap → repay flash, all in one tx. This is the liquidation template pointed at the borrower's own position | Free alerts. Saves charged as a **success fee** (e.g. 1% of the debt repaid, vs the 10–12.7% bonus a liquidator would take), or $9–19/mo | Borrowers paid ≈ $11.8k of bonus on Sui in 2 days ([05](../2026-11-13-sentinel-upgrade-log-analysis/05-sui-missed-cascade-and-four-chain-upgrade.md)), $1.44M gross on the Base cascade day ([04](../2026-11-13-sentinel-upgrade-log-analysis/04-why-no-potential-points.md)), and $56.7k on one Robinhood NVDA event in 30 days ([profit map 02](../2026-11-13-four-chain-profit-source-map/02-profit-source-catalog.md)) |
| **P2** | **Cascade Map** | Degens, perp traders | The liquidation-price ladder as a public heatmap: "$X of debt gets liquidated if SUI hits $Y". Lending-protocol equivalent of perp liquidation maps | $15–29/mo, or x402 per query for agents | Every Sui burst this week was a price-drop cascade (05 §1) |
| **P3** | **LP Yield Router** | LPs | Ranks Merkl/DefiLlama pools by **APR after dilution**, and alerts on campaign end and TVL inflow. Robinhood V4 stock-pair pools pay 17–57% on $230k–600k TVL | $9–19/mo; affiliate/referral where venues pay it | Merkl $101.5k/day on Robinhood ([profit map 01](../2026-11-13-four-chain-profit-source-map/01-where-the-money-flows.md)) |
| P4 | Funding Carry Scanner | Basis traders | Lighter stock-perp funding vs spot token; sign flips | $15/mo | Lighter MSTR +0.000232 (unit unverified) |
| P5 | Keeper vault | Backers | Pooled capital for gas reserve and liquidation inventory | Profit share | Needs DECA Backers (not open), custody and legal review. **Park** |

**Rank:** P1 > P2 > P3.
- P1 earns from the same flows the engine was losing, it is atomic (the engine's existing skill), and the customer saves money, so the fee is easy to justify.
- P2 is cheapest to ship: read-only, no signing.
- P3 reuses scanners that already exist.

## 2. How each product earns (per paying user, illustrative)
- **P1:** a $20k loan that would lose 10% ($2,000) in a liquidation pays a 1% fee on a $7k partial deleverage = **$70 per save**. One save per user per volatile month gives ≈ $70/user/month, plus subscriptions. Gas on Base/Robinhood is cents; on Sui it is cheap because it is the user's own position, so there is no auction.
- **P2/P3/P4:** flat subscription. 300 users × $15 = **$4.5k/mo**, which reaches the "$5k/yr" bar from [profit map 03](../2026-11-13-four-chain-profit-source-map/03-flash-loan-plus-borrow-fit.md) in about a month without capital at risk.
- **Agent channel (core tie-in):** the same scanners are exposed as x402 paid endpoints (`n-payment`), listed on HyperMove and hireable on OpenX. Agents pay per query in USDC on Base, the chain DECA builds for.

## 3. DECA test plan (owner approval needed: spend + external accounts)
| Test | Idea as pitched to buyers | Pass mark (set before launch) | Spend |
|---|---|---|---|
| T1 | "Never get liquidated again: we close part of your loan before the liquidator does, for 1% instead of 10%." | 150 waitlist signups in 10 days (≤ $3.30 per signup on $500) | $79/mo plan + $500 ads |
| T2 | "See where the next liquidation cascade is, before it happens." | 150 signups | + $500 ads |
| T3 | "The pools paying 50% that nobody has found yet, and when the rewards end." | 100 signups | + $250–500 ads |
| | **Total** | | **$829–1,079** for three answers in 10 days |

- **Before paying:** confirm with DECA that their ad accounts can run crypto/DeFi creative (Meta/Google crypto policies). If not, run the same landing page with our own X/Telegram/Vietnamese-room distribution and keep only DECA's creator pool.
- **If T1 passes:**
  1. Build the Guard on **Robinhood + Base Morpho first**. Robinhood has first-come ordering, and the callback/flash pattern is verified there.
  2. Add Sui NAVI/Suilend next.
  3. Open a DECA creator campaign for distribution.

## 4. Risks
- **P1 is custodial-adjacent.** Auto-deleverage needs the user to grant authorization: a Morpho `setAuthorization`, or a Sui-side capability. That calls for a security review and a contract audit before mainnet. Alerts-only can ship first.
- **The DECA track record is unproven.** The site's numbers are examples. Budget it as a one-time $1k experiment, not a channel commitment.
- **Ad policy** (above). **Regulation:** a fee-for-protection service and pooled vaults (P5) may need legal review per user geography.
- **Overlap:** DECA's Clawoop competes with HyperMove for "agent tools". Pitch DECA as distribution only.
