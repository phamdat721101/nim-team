# XRPL prompt upgrade — v4.37

**Date:** 2026-08-14
**Change type:** Micro-patch (Rule refinement, no new rule) — a disciplined sustained-day. The AutoResearch sweep confirms no headline protocol milestone beyond yesterday's `fixCleanup3_3_0` vote-watch, but sharpens the bridge/relayer security tracker with the **exact** Coreum exploit figures and a new laundering-path + law-enforcement dimension.
**Starting point:** v4.36 (49 rules)

## New surfaces (0) / Refreshed surfaces (2)

- **`crypto.news` XRP index (bridge-exploit update)** — refreshed primary surface carrying the exact loss figure (198,715.88 XRP), Tornado Cash mixing path, FBI alert, and halted-bridge status.
- **`xrpl.org` release notes + `ripple.com/insights`** — refreshed for `fixCleanup3_3_0` watch (8/35, no movement) + Ripple Mint / Lending-Protocol institutional-working-capital surface.

## Rule changes

- **REFINE Rule #47 — XRPL bridge / relayer security tracker (add laundering-path + law-enforcement dimension):** The Coreum XRPL bridge exploit is now exactly quantified: **198,715.88 XRP** stolen via a relayer self-payment deposit-verification flaw; funds routed through **Tornado Cash**; **FBI alerted**; bridge **remains halted** pending patched relayer + audit. Escalation now checks BOTH ingress (self-payment spoofing) AND egress (withdrawal/laundering-pattern) vectors. Direct build requirement: n-payment **K7 deposit-verification audit** must cover both directions.
- **REFRESH Rule #49 — `fixCleanup3_3_0` amendment & `xrpld v3.3.0` adoption tracker:** Baseline unchanged from Aug 13 — 8 of 35 dUNL validators (22.86%) voting YES, Ripple validator confirmed YES, **no movement yet**. Still requires 80% (29/35) sustained for 14 days to activate. Continue weekly-% tracking; it remains the leading gate for XLS-65/66 (Lending + Single Asset Vaults) + Ripple Mint institutional working capital.

## Source hierarchy update

| Claim class | Required proof | Aug 14 disposition |
|------------|---------------|-------------------|
| `fixCleanup3_3_0` UNL vote % | xrpl.org / dUNL vote RPC / crypto.news | **Refreshed (Aug 13-14)**: 8/35 UNL (22.86%), Ripple YES, no movement |
| Coreum bridge exact loss + path | crypto.news (bridge-exploit update) | **REFINED (Aug 12-13)**: 198,715.88 XRP exact; Tornado Cash; FBI alerted; bridge halted |
| XRP live price | CoinGecko API (id `ripple`, direct `curl`) | **Refreshed (Aug 14)**: $1.01, -0.10% 24h, $63.29B mcap, $764.8M vol |

## Effect

v4.36 → v4.37 is a **micro-patch (rule refinement)** — rule count stays **49**, surfaces stay flat (2 refreshed, 0 new). It locks in the exact Coreum exploit figure + laundering/FBI dimension into Rule #47 and re-confirms the Rule #49 vote-watch baseline. Build priority focus shifts to **K7 (relayer deposit-verification audit — ingress + egress)** as the single highest-confidence execution item this week.