# 03: What $50k/year takes on each path, and which paths fit us

## $50k arithmetic (order of magnitude; edges taken from the sources in 01–02)

| Path | Formula | To reach $50k/yr | Binding constraint |
|---|---|---|---|
| A1 information edge | stake × net edge × bets | e.g. 500 bets × $1,000 × 10% net edge | Having a 10-point edge on 500 independent questions. Only ~3% do |
| A2 latency | Fills × edge per fill | 0x8dxd-style needed ~6.6k fills/month | **Closed** by fees, TWAP and taker delay on crypto Up/Down |
| A3/A4 arbitrage | capital × net spread × turns | $20k × 1% × 250 turns | Finding 250 fillable 1% gaps against professional bots |
| A6 fade longshots | stake × (longshot overpricing) | ~$250k staked/yr at a 20% average edge | Tail clusters. Need many independent markets |
| A7 near-certain bonds | capital × 1–3 cents per cycle | ~$1M+ capital | Dispute and lock-up risk |
| B1/B2 MM rewards + rebates | share of pool − inventory loss | ~1% share of a $5M monthly pool, **net of** adverse selection | Inventory losses wipe out small makers (our 0/2, sim −0.18 to −0.59) |
| B3 holding rewards | capital × 4% | $1.25M | Capital |
| B4 airdrops | points share × token value | Unknowable in advance | Sybil filters; token may not launch |
| C1/C2 builder fees | user volume × fee | **$5M/yr routed at 1%** (PolyGun did ~$1.45M/month) | Distribution, meaning users |
| C3 data/signals | subscribers × price | ~140 subscribers × $30/month | A product people trust |
| D1 collateral yield | capital × 3–5% | $1–1.7M | Capital |

**What the table shows:** for someone without $1M+ of capital or a true forecasting edge, the only path where $50k is plainly reachable is **C, building something others route flow through**. Each A path requires winning a speed or skill contest against the top 3%. The B paths pay those contests' winners, or pay in proportion to capital.

## Fit with our own evidence

| Our finding | Implication |
|---|---|
| 21 live rounds: 0 wins on fills, and losses all from adverse-selected maker fills ([01](../2026-11-11-trade-funnel-and-luck-factor/01-end-to-end-funnel-and-root-causes.md)) | We were on the paying side of B1, giving the MM its spread plus rewards |
| Limitless 5m mirrors Polymarket (`isPolyArbitrage`), 250 ms taker delay, 60s TWAP settlement | A2 latency is closed here, and A5 cross-venue arbitrage means competing with the MM's own hedge |
| The book prices our price-action signal ([stats book](../2026-11-11-price-action-pattern-stats/README.md)) | We have no A1 edge in crypto Up/Down |
| Fade-the-leader positive but unproven (25 windows) | A6 is the only trader-side candidate left. Record before staking |

## Build-with-products (the paths that fit the Core)

| Path | Product | Concrete move |
|---|---|---|
| C1 + C2 builder fees | **OpenX** (hire agents) + **HyperMove** (pay) | A prediction "agent skill" on OpenX that routes user or agent orders to Polymarket/Limitless with a builder code. Revenue is builder fees plus per-query x402. Learning from the PolyGun/Kreo audit, **no insider-copy features** |
| C3 data | **HyperMove** probability-feed x402 PRD (`research/hypermove/2026-11-10-probability-feed-x402-prd`) | Sell fair-value-vs-book and the late-window book tape we are now recording (venues store no history; [03](../2026-11-11-trade-funnel-and-luck-factor/03-history-data-availability.md)) |
| A4 combinatorial arbitrage screener | **OpenX** seller agent + **brain-skill** ingestion | LLM linking of dependent markets (the IMDEA method), sold as alerts. Rules-hash check per [REA](../2026-11-07-limitless-rea-profit-opportunities/05-ranked-gaps-and-experiments.md) |
| B4/B7 points and referrals | Vietnamese DevRel rooms (sqrDAO, APAC DAO, Superteam VN, Risein) | Referral flow into a builder-coded front-end, which turns DevRel reach into C1 revenue |
| D1 idle yield | **n-payment** | Park bankroll in yield between trades; collateral-yield venues as a routing option |

## Proposal (owner approval needed; no external writes)

1. **Stop trader-side capital** on crypto Up/Down, apart from the recorder-gated A6 test.
2. **Spec a builder-coded prediction agent** (C1/C2) for OpenX. First verify current Polymarket/Limitless builder-fee terms, because the sources conflict on rates.
3. **Ship the probability/book-tape feed** (C3) from the recorder data.
