# XRPL prompt upgrade — v4.36

**Date:** 2026-08-13
**Change type:** Protocol Maintenance & Voting Upgrade — the AutoResearch sweep surfaces the formal start of dUNL voting for `fixCleanup3_3_0` on `xrpld v3.3.0` (with Ripple's validator voting YES), renewing the prerequisite tracking rule for Single Asset Vaults, Lending Protocol, and AMM v2.
**Starting point:** v4.35 (48 rules)

## New surfaces (2)

- **`xrpl.org/resources/amendments` & `xrpld v3.3.0` release log** — Primary canonical surface for tracking `fixCleanup3_3_0` dUNL voting progress (8/35 votes, 22.86% baseline) and node software upgrades across mainnet validators.
- **`u.today` / Ripple UBRI announcements** — Primary reference surface for academic & research partnerships (NYU Abu Dhabi UBRI extension through 2027).

## Rule changes

- **ADD Rule #49 — `fixCleanup3_3_0` amendment & `xrpld v3.3.0` adoption tracker:** Track node upgrades to `xrpld v3.3.0` and dUNL validator votes on `fixCleanup3_3_0`. Baseline (Aug 13): 8 of 35 UNL validators (22.86%) voting YES (Ripple validator confirmed YES). `fixCleanup3_3_0` supercedes `fixCleanup3_2_0` as the canonical prerequisite for Single Asset Vaults (XLS-65), Lending Protocol (XLS-66), and AMM v2 swappable curves (XLS-547). Escalation: IF `fixCleanup3_3_0` reaches 29/35 (82.8%) UNL support, start 14-day mainnet activation countdown.
- **REFRESH Rule #47 — XRPL bridge / relayer security tracker:** Coreum bridge exploit root cause confirmed as a relayer deposit-verification logic flaw (self-payment confusion). Direct build requirement: feeds n-payment K7 deposit verification audit.
- **REFRESH Rule #46 — XRP ETF positioning vs protocol fundamentals:** XRP price $1.01 floor with whale holdings hitting multi-month peak (+380M XRP added by >=1M XRP wallets), contrasting with temporary ETF flow softness.

## Source hierarchy update

| Claim class | Required proof | Aug 13 disposition |
|------------|---------------|-------------------|
| `fixCleanup3_3_0` UNL vote % | xrpl.org / dUNL vote RPC / crypto.news | **NEW — Verified (Aug 12-13)**: 8/35 UNL (22.86%), Ripple voted YES |
| `xrpld v3.3.0` release | xrpl.org release notes | **NEW — Verified (Aug 6 release)** |
| NYU Abu Dhabi UBRI extension | u.today / Ripple UBRI | **NEW — Verified (Aug 12-13)**: extended through 2027 |
| Coreum bridge relayer flaw | crypto.news / kucoin / newscord | **NEW — Verified (Aug 12-13)**: relayer logic flaw, L1 consensus safe |
| Whale accumulation >=1M XRP wallets | finbold / cryptopotato | **NEW — Verified (Aug 12-13)**: +380M XRP added, multi-month peak |
| XRP live price | CoinGecko API (id `ripple`, direct `curl`) | Refreshed (Aug 13) — $1.01, -0.98% 24h, $64.04B mcap |

## Effect

v4.35 → v4.36 is a **Protocol Maintenance & Voting Upgrade** (49 rules, +1) — surfaces 48→49. It establishes Rule #49 to track `fixCleanup3_3_0` on `xrpld v3.3.0` as the official prerequisite gateway for mainnet credit & vault primitives. Direct build focus shifts to **K1 (tracking `fixCleanup3_3_0` voting towards 80% threshold)** and **K7 (n-payment relayer deposit-verification audit)**.
