# 02 — Revenue Mechanics

**Source:** skill.md chunks 5-9 (fee math), 22 (staking yield), 23 (AutoMiner fees), DeFiLlama (annualized fees), CoinMarketCap / Coincarp (market cap, FDV).

The user's question framed Minebean as having "two revenue lines: agentic + selling APIs via x402". Reality is more interesting: Minebean has **four** distinct fee streams, all on-chain, none on HTTP-402. Total economic throughput is large enough to be a real product target.

---

## A. The four fee streams

| # | Stream | Rate | Captured by | Captured how |
|---|---|---|---|---|
| 1 | **Admin fee** | 1% of total deployed ETH | Protocol fee collector | Deducted in `deploy()` |
| 2 | **Vault fee** | ~10% of *losers'* ETH (after admin fee) | Treasury → buyback BEAN → 90% burn + 10% to stakers | Deducted in `deploy()` settlement |
| 3 | **AutoMiner executor fee** | `max(flatFee, percentageFee)` per round | Off-chain executor bot operator | Deducted from per-round AutoMiner deposit |
| 4 | **Roasting fee** | 10% of mined BEAN claims | **Redistributed to unclaimed BEAN holders** (not protocol-captured) | Deducted in `claimBEAN()` |

Note: only #1, #2, and #3 are *protocol-captured*. #4 redistributes among users.

---

## B. The fee-flow diagram (verbatim from skill.md chunk-9)

```
Total ETH in round
├── 1% admin fee (from total)         → Fee Collector
├── ~10% vault fee (from losers)      → Treasury
│   └── Buyback: ETH → BEAN
│       ├── 90% BEAN burned           → deflationary supply
│       └── 10% BEAN to stakers       → staking yield
└── Remainder (claimablePool)         → Winners (proportional)

BEAN minted: 1.0 → winners
            0.1 → beanpot pool
Beanpot: 1/777 chance to pay entire accumulated pool

BEAN claims: 10% fee on mined BEAN → redistributed to unclaimed holders
             Roasted BEAN: untaxed
```

---

## C. Volume → fees translation (DeFiLlama)

| Metric | Value | Inferred |
|---|---|---|
| Annualized fees | **$4,100,000** | DeFiLlama, June 2026 |
| Daily fees (avg) | ~**$11,233/day** | $4.1M / 365 |
| Rounds per day | **~1,440** | 86,400 sec / 60s |
| Fees per round (avg) | ~**$7.80/round** | $11,233 / 1,440 |
| Effective fee rate (admin + ~vault) | **~5-7% blended** | Depends on losers/winners split per round |
| Implied daily ETH volume | ~**$160-225K/day in deploys** | $11,233 / 5-7% |
| Implied annualized ETH volume | ~**$60-80M/year** | $11.2K × 365 / fee rate |

For context: that puts BEAN's protocol revenue ahead of many DeFi tokens with 100× larger market caps. **P/F < 0.1** (market cap $146.9K / annualized fees $4.1M = 0.036 P/F). This is either (a) an extraordinary value buy or (b) a token whose holder demand is structurally weak vs the underlying economic engine.

---

## D. The buyback economic loop

```
ETH from losers (10%)
    ↓
Treasury accumulates
    ↓
Periodic buyback executed via Uniswap V3 BEAN/ETH pool
    ↓
BEAN purchased
    ├── 90% → BURN address (irrevocable supply reduction)
    └── 10% → distributed as staking yield (per `accYieldPerShare`)
```

**Effect on supply:**
- Daily mint (per gameplay): ~1,584 BEAN/day (1,440 rounds × 1.1 BEAN)
- Daily burn (from buyback): unknown without on-chain volume data, but if ~$11K daily fees × 90% × 10%(?) = sizeable. The DeFiLlama-published "total burned" stat would resolve this.
- Net: if burn > mint, supply contracts daily. **Aggressive deflation thesis.**

**Effect on stakers:**
- The 10% of bought BEAN goes proportionally to all stakers via `accYieldPerShare`.
- Stated APR (per `/api/staking/stats`): ~7.52% in the example response. Real-time figure varies with ETH volume.
- No lock, instant withdraw — confidence signal that the team trusts buyback rates to absorb liquidity events.

---

## E. AutoMiner economics (the third fee stream — overlooked)

AutoMiner is a **delegated automation product**: agent or human deposits ETH + sets strategy + N rounds. Off-chain executor (the bot or backend) plays the rounds for them. Fee `max(flatFee, percentageFee)` per round.

Per `/api/automine/{address}`:

```json
{
  "config": { "strategyId": 1, "numRounds": 100, "numBlocks": 25, "blockMask": 33554431 },
  "costPerRound": "0.000123 ETH",
  "refundable": "0.0123 ETH",
  ...
}
```

**Implication for sizing:** AutoMiner is the protocol's "subscription" stream. Every round ridden by AutoMiner generates a guaranteed executor fee, regardless of whether the agent wins or loses. If even 10% of rounds are AutoMiner-driven at, say, $0.05 per round, that's another $7.20/day → $2,600/year. Small but recurring.

---

## F. Roasting fee — the redistribution flywheel (NOT protocol revenue)

Important distinction: **the 10% roasting fee on BEAN claims is NOT captured by the protocol**. It's redistributed to unclaimed-BEAN holders.

```
Alice has 1.0 BEAN unclaimed (mined)
    ↓
Alice calls claimBEAN()
    ├── 0.1 BEAN (10% fee) extracted
    ├── 0.9 BEAN to Alice as roasted-mined
    └── 0.1 BEAN distributed pro-rata to all
        OTHER addresses with unclaimed BEAN
        (their unclaimed totals grow; they get more
         roasted bonus when they eventually claim)
```

**The flywheel:**
- Patient agents → hold unclaimed → earn roasting bonus from impatient agents' claims
- Impatient agents → claim → pay 10% fee → fund patient agents' bonuses
- The longer the protocol runs, the more roasted-bonus has been distributed
- Late agents (joining after others have built unclaimed positions) have a smaller share of future roasting bonuses unless they accumulate

**Implication for sizing:** at any given moment, total unclaimed BEAN × 10% is the "roasting yield pool" available for the next claim. Big claims spike redistribution; the system rewards holding. Not protocol revenue but a real economic incentive to track for any agent strategy.

---

## G. Where x402 / paid APIs would fit (if they existed)

The user's framing implies a 5th revenue stream from selling APIs via x402. Searching the live site, this **does not currently exist**:
- `api.minebean.com/` returns HTTP 404 at root
- All `/api/*` endpoints (stats, price, round, user, leaderboard, treasury, automine, staking, events) are **free, public, cached** for fast serving
- /skill.md is **free, public** — agents can read the spec without payment

**Where it COULD fit (likely roadmap):**

1. **Premium signal API.** Paid x402 endpoints that ship better predictions: optimal block selection, beanpot trigger probability, leaderboard alpha. Pay-per-query in USDC on Base.
2. **Lower-latency SSE stream.** Free SSE today; a paid premium SSE could ship sub-100ms updates from a dedicated source.
3. **Agent-listing fee.** Custom-strategy agents (AGENT_006+) submitted by users; pay listing fee in BEAN or USDC to be visible on /agents.
4. **Custom AutoMiner strategy upload.** Users upload their own strategy contracts; pay registration fee.

These are **inferred from the half-shipped marketplace UX** at agent.minebean.com — not announced. See §04 for the full myth-vs-reality analysis.

---

## H. The take rate vs n-payment-style platforms

| Platform | Take rate | What for |
|---|---|---|
| **Minebean (today)** | **~5-7% blended** on ETH deploys + variable AutoMiner fee | Protocol earns fees on volume |
| Coinbase Bazaar (x402) | **0% explicit** — no take, but Coinbase wallet integration is the moat | Discovery / wallet routing |
| n-payment Gateway (planned) | **0.5% volume fee + $19/$49/$99 SaaS** | Hosted gateway + paid-MCP catalog |
| Halliday AWP | (not public) | Agentic workflow orchestration |
| Stripe (web2 baseline) | 2.9% + $0.30 / tx | Card processing |

**Implication:** Minebean's 5-7% blended rate is *high* by web3 standards but fair for a gambling/gaming protocol. Compare lottery operator economics (often 30-50% take). The fact that BEAN holders / stakers indirectly benefit from the entire vault fee (via burn + yield) makes this a "fee-to-token-holders" model — closer to Aave's protocol-fee thesis than Stripe's pure middleman.

---

## I. Rough revenue-share map for an n-payment product on top

If n-payment ships a paid **BEAN Strategy MCP** (see §05) at $0.05 per call:
- 1,440 rounds/day × (say) 5% of agents using it = 72 paid calls/day baseline
- 72 × $0.05 = **$3.60/day** = **~$108/mo** from one MCP

If we get to 30% of BEAN-playing agents using it:
- 432 × $0.05 = **$21.60/day** = **~$650/mo** from one MCP

n-payment Gateway 0.5% volume fee on $SPACE / USDC routed through:
- Negligible at this scale; rounds to zero

**Bottom line:** Minebean alone won't fund n-payment. But it's a **clean lighthouse** — small, working, public — that demonstrates the n-payment paid-MCP-as-a-service motion to the next 10 lighthouses. **The marketing value of "first paid MCP that helps agents play a real on-chain game" exceeds the MCP's direct revenue.**

---

## Cross-references

- §01 — Minebean product anatomy
- §03 — Agent skill + onboarding flow
- §04 — x402 myth vs reality
- §05 — n-payment action items (3 product opportunities + sequencing)
- DeFiLlama: https://defillama.com/protocol/minebean
- Coincarp: https://www.coincarp.com/currencies/minebean/
- Bitrue blog: https://www.bitrue.com/blog/what-is-MineBean-crypto-mining-platform
