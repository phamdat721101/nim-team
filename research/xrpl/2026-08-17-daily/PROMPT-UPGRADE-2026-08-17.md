# XRPL prompt upgrade — v4.38

**Date:** 2026-08-17
**Change type:** Minor-patch (1 NEW rule, 1 rule refinement) — Signal-rich in-cadence primary session. Adds Rule #50 (Network Usage-vs-Price Divergence & Active Address Surge Tracker) and refines Rule #48 (Wyoming Blockchain Symposium / SALT institutional conference watch).
**Starting point:** v4.37 (49 rules)

## New surfaces (2) / Refreshed surfaces (3)

- **`santiment.net` / `bitcoin.com` XRPL network metrics surface (NEW)** — tracks 24h active address spikes (49,929 peak), average daily active addresses (35K-36K, +35% MoM), and daily successful payment volume (2.6M peak).
- **`wyomingblockchainsymposium.com` / `binance.com` event surface (NEW)** — tracks Brad Garlinghouse keynote agenda (*"Modernizing Financial Infrastructure"*, Aug 18, 3:05 PM MT) and institutional speaker/attendee roster.
- **`coingecko.com` API (id `ripple`, direct `curl`) (Refreshed)** — live price ($0.9981), market cap ($62.56B), and 24h volume ($546.78M).
- **`crypto.news` / `spendnode.io` (Refreshed)** — tracks `fixCleanup3_3_0` voting progress (8/35 UNL) and institutional RWA controls ($530M).
- **`xrpl.org` dev blog & `ripple.com/insights` (Refreshed)** — release notes for `xrpld v3.3.0` and escrow release updates.

## Rule changes

- **NEW Rule #50 — Network Usage-vs-Price Divergence & Active Address Surge Tracker:** When XRPL 24h active addresses spike >45,000 (or +30% MoM) or daily payments cross >2.5M while spot price remains flat or consolidating (+$0.00 / -$0.05), explicitly tag as a Usage-vs-Price Divergence. Analyze whether the activity is driven by DEX offer creation, machine settlement (x402), or liquidity rebalancing, and evaluate the structural support it provides to protocol settlement tools.
- **REFINE Rule #48 — Wyoming / SALT Institutional Conference Watch:** Update conference tracking with specific executive presentation schedules (Garlinghouse, Aug 18 at 3:05 PM MT, CNBC moderation) and regulator participant lists (SEC Chair Paul Atkins, Sen. Lummis, Sen. Tim Scott). Monitor post-presentation regulatory and institutional partnership disclosures.

## Source hierarchy update

| Claim class | Required proof | Aug 17 disposition |
|------------|---------------|-------------------|
| XRPL active addresses & daily payments | Santiment / Bitcoin.com / CryptoSlate | **NEW (Aug 14-16)**: 49,929 active addresses (2-mo peak), 2.6M payments (4-mo peak) |
| Wyoming Blockchain Symposium schedule | Binance / TradingView / SALT agenda | **REFINED (Aug 17)**: Garlinghouse session Aug 18 3:05 PM MT; 500 institutional leaders |
| `fixCleanup3_3_0` UNL vote % | xrpl.org / dUNL vote RPC / crypto.news | **Refreshed (Aug 13-17)**: 8/35 UNL (22.86%), Ripple YES vote holds |
| Coreum bridge exact loss & status | crypto.news (bridge-exploit update) | **Sustained (Aug 14)**: 198,715.88 XRP exact; Tornado Cash; FBI alerted; bridge halted |
| XRP live price | CoinGecko API (id `ripple`, direct `curl`) | **Refreshed (Aug 17)**: $0.9981, -0.22% 24h, $62.56B mcap, $546.78M vol |

## Effect

v4.37 → v4.38 adds **1 NEW rule** (Rule #50) and **1 rule refinement** (Rule #48). Total rule count increases to **50**, and surfaces expand by **2 new canonical surfaces** (Santiment network metrics + Wyoming Symposium event schedule). Prompt version v4.38 takes effect immediately for all subsequent XRPL research runs.
