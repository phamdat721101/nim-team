# 01 — What DECA is, and which parts help the flash-loan engine become a business

Sources: decalabs.ai home, `/founders` and `/creators` pages, read 2026-11-13 with the gstack headless browser ([`evidence/`](./evidence/)), plus [The Block press release](https://www.theblock.co/press-releases/deca-labs-raises-12-million-to-build-the-agent-led-software-commercialization-network-436211) (2026-11-09, self-reported; the full text returned 403 and was read via search summary).

## 1. What DECA is
An **"agent-led software commercialization network"**. It doesn't build trading tools. It runs a four-stage pipeline for *any* software idea:

| Stage | What DECA does | Price / terms (from the site) |
|---|---|---|
| **1. Ideas** | Agents read "49,690 sources / 18,402 signals a week" (Reddit, trends, app reviews, hiring, funding news) and score ideas by evidence ("conviction") | Looking at the board is free; members see all ideas |
| **2. Test** | Each idea gets a brand, a landing page and paid ads for **10 days** against a **pass mark agreed in advance** (e.g. 150 signups) | **$29/mo** (1 test) or **$79/mo** (3 tests), plus an ad wallet spent at cost: **$250 minimum, $500 default**. A failed test returns a 12-month test credit |
| **3. Build** | Passed ideas get built: web + app stores, payments (Stripe), analytics, support, own domain. You own code, domain and accounts | Quoted per project |
| **4. Distribute** | Creators post about the app. Each campaign has a pool, slots and a **floor per post**. The pool is split equally across accepted posts and paid on Mondays | Free for creators, no exclusivity |
| Backers | Back ideas that already passed a test | "Opening soon" |

- **Funding:** $12M from Polychain, Pantera, Accel, dao5 and others. The release says the network is **built for Base** (cheap settlement, stablecoin payments, agents that transact).
- **Caveat:** the site states that "figures shown are examples until the first results are published". Its pipeline counts (1,422 ideas, 569 in test) are dated 2 Nov 2026, but no pass rates, CAC or revenue are public. Treat it as an early service.
- Its product list includes **Clawoop** ("one key for every tool an AI agent needs"). That overlaps the HyperMove/n-payment pitch, so DECA is a channel and also a **possible competitor** for the agent-tools layer.

## 2. What the engine already has (the assets to sell)
From the last sessions ([sentinel 04–05](../2026-11-13-sentinel-upgrade-log-analysis/05-sui-missed-cascade-and-four-chain-upgrade.md), [profit map](../2026-11-13-four-chain-profit-source-map/02-profit-source-catalog.md)):
- Borrower registry and health-factor math on Morpho/Aave (Base, Arbitrum, Robinhood) and NAVI/Suilend (Sui).
- The **liquidation-price ladder** design (U2): every borrower sorted by the price at which they get liquidated.
- Flash-loan transaction templates: flash borrow → repay/liquidate → swap → repay in one transaction.
- Yield and funding scanners: Merkl APR/TVL and campaign end, DefiLlama pools, Lighter funding.
- A miss ledger of real liquidations: who won, the bonus paid, and the gas.

**The pivot:** the engine can't win the liquidation races (fee and gas auctions on Base and Sui, $1 wallet). The same code is worth more pointed at the **people on the other side of those trades**:
- the borrowers who *pay* the 10–12.7% bonus;
- the LPs choosing pools;
- the traders who watch cascades.

## 3. Which DECA stage helps, and where it doesn't
| DECA stage | Helps us? | Why |
|---|---|---|
| Test (landing page + ads, pass mark) | **Yes, most useful.** For $279–529 per idea we learn whether degens/LPs sign up before building UI | **Risk:** Meta/Google restrict crypto ads (advertiser authorization needed). The test channel may under-reach crypto users, or be refused. Ask DECA before paying *(provisional, not confirmed with DECA)* |
| Ideas (signal engine) | Partly. We already have the idea; their board may show adjacent demand | Useful as a "bring your own idea" founder |
| Build | Low. The engine and scanners exist; we only need a thin app | Keep building in-house; use DECA's build only for the consumer wrapper if the quote is low |
| Distribute (creator pool) | **Yes.** Crypto TikTok/YouTube/X creators are how degens find tools | Pay per accepted post, no negotiation; matches a Vietnamese-room DevRel push as a second channel |
| Base focus / stablecoin settlement | **Yes.** Products can charge in USDC on Base via x402 / n-payment | Ties the product to the HyperMove + n-payment core |
| Backers (soon) | Maybe later, for a capital-needing product (keeper vault) | Pooled user capital raises legal and custody questions; not first |
