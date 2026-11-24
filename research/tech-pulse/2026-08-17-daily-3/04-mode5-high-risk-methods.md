# Mode 5 — High-risk/high-return DeFi method tracking (all 4 categories)

## Category (a) — Leverage/perps funding-rate arbitrage + basis trades

No genuinely new dated instance surfaced this session beyond what's already logged
(Hyperliquid AQAv2, Daily #1; Hyperliquid perps growth, Daily #2's DeFi deep-dive) —
honestly reporting no new (a)-specific finding rather than re-counting the same
Hyperliquid signal a third time under a different mode label.

- **Risk tag:** `high-leverage` (sustained from prior sessions, not re-scored here)

## Category (b) — Points-farming / airdrop-farming campaigns

**Points programs are now explicitly described as "the dominant model" for 2026 airdrops**
(alphadrops.net, updated daily, checked Aug 7 snapshot): the largest drops (Hyperliquid,
Aster, Avantis, Lighter) all run multi-season points campaigns rather than surprise
snapshots. A separate French-language source (cryptoactu.com) puts a hard number on it:
**points+airdrop farming has redistributed over $4 billion to DeFi users since January
2024, with $1.8B of that from Hyperliquid alone** — the single largest concrete dollar
figure found in this entire session.

- **Risk tag:** `liquidity-risk` (capital committed for weeks/months against an uncertain
  future token allocation, no guaranteed floor)
- **Recency/Reliability/Actionability:** 4/4/4 = 12/15

## Category (c) — New-token/pre-launch sniping

No qualifying dated finding surfaced this session — search results for this category were
dominated by (b)'s points-farming ecosystem instead. Honestly reported as a gap, matching
the same "narrow the query further next time" pattern Daily #1/#2 already established for
Beat B's open-source-model sub-question. **Next-session fix:** query specifically for
bonding-curve/pump.fun-style new-pool launch mechanics, not general "new token" phrasing.

## Category (d) — Leveraged yield-farming loops (recursive borrow-supply strategies)

exponential.fi's framing captures the risk/reward tension directly: looping "remains a
go-to move for users who want to squeeze more rewards out of yield protocols and
airdrops. But while the rewards can multiply quickly, so can the risks." A practical guide
(onekey.so) for the adjacent perp-points-farming category explicitly recommends "keep
leverage under 20x on major pairs, avoid overnight holds to dodge black swan risks" —
i.e. the community's own risk-management convention already assumes meaningful downside
exposure at default settings.

- **Risk tag:** `smart-contract-risk` + `high-leverage` (compounding risk — a recursive
  loop multiplies exposure to both the underlying protocol's smart-contract risk AND
  liquidation risk simultaneously)
- **Recency/Reliability/Actionability:** 3/3/3 = 9/15 (borderline; kept because it's the
  only (d)-specific finding this session, not because it's a strong standalone signal)

## Session-level note on Mode 5

Categories (a) and (d) both connect back to the same underlying pattern: **leverage
compounds every other risk category it touches** — (a)'s funding-rate arb and (d)'s
recursive loops are structurally similar (both amplify exposure to squeeze more yield),
just applied to different venue types (perp DEX vs. lending market). Worth tracking
whether future sessions find these converging further (e.g. a protocol offering leveraged
looping specifically on a perp-DEX's points program, combining (b)+(d) into one product).
