# Daily XRPL Research Report — 2026-06-20

**Agent:** bd-team's daily XRPL research agent
**Date:** Saturday, 2026-06-20
**Prompt:** v2 (approved Jun 19) at [`research/xrpl/2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md`](../2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)
**Last briefing:** [`../2026-06-19-daily/00-daily-report.md`](../2026-06-19-daily/00-daily-report.md) (T+1)
**Time elapsed:** ~10 min web sweep + 8 min synthesis

---

## TL;DR (one paragraph)

**Highest-signal day in the daily cycle so far.** Three killer findings stack: (1) **Swell + Apex 2026 speaker lineup revealed Jun 19** — Matt Damon (Water.org/RLUSD) + Adena Friedman (Nasdaq CEO) + Brad Garlinghouse + Monica Long + David Schwartz + Tom Farley at The Shed, Hudson Yards, NYC, Oct 27-29; early-bird registration until **July 11**; (2) **Korea KFIP 2026 — 12 finalists picked from 270 applicants** for demo day Seoul **Jun 25 (T+5 days)** — direct hit on the Korea XRPL APAC funnel from the 06-13 session; (3) **Coinbase + AWS x402 CloudFront paywall live** — covers ~25% of internet traffic via CloudFront/WAF — major distribution unlock for x402-as-standard, validating n-payment positioning. **F2 convergence: 5/5 sustained, with 11 concurrent unlocks (up from 9 Jun 19)**. Counter-signals: XRP network activity -50% in 2 weeks + XRPL RWA 30d transfer -69.39% + Schwartz sold 26M XRP for BTC + Cryptonews "Holder Backlash Over RLUSD Priority" — narrative tension is real. Carryover Critical: XRPL Grants AI Fund email **STILL pending T+3** + xrpld v3.2.0 regression test deadline **TOMORROW Sun Jun 21**.

---

## 🔴 Critical (action within 24h)

| ID | Finding | Why critical | Action |
|---|---|---|---|
| **C-1 (carryover T+3)** | **XRPL Grants AI Fund email** to `info@xrplgrants.org` — was this sent? Page still reads "applications closed" with no AI Fund opening. | T+3 days overdue. New programming "Spring 2026" — may already be active. | **Send today** if not sent. Body in [`Jun-19 daily report § DMs`](../2026-06-19-daily/00-daily-report.md). |
| **C-2 (carryover T-1)** | **xrpld v3.2.0 regression test for n-payment XRPL adapter — deadline Sun Jun 21 = TOMORROW** | xrpld activated Jun 15 (T+5). Not yet validated. Risks production breaks for buyers post-validator-migration. | **Today, ~2h spike**: spin up n-payment integration test against `xrpld v3.2.0` mainnet endpoint; assert zero regression on `txnSubmit`, `account_lines`, `path_find`, AMM swap. |
| **C-3 (NEW today)** | **Korea KFIP demo day Seoul = June 25, 2026 (T+5 days)** — 12 finalists picked from 270 applications | Direct hit on the Korea XRPL APAC funnel from the 06-13 session. Cross-product with K Bank Korea announcement Jun 17. | **Today**: DM Korea Financial Innovation Program organizers (or attendees via @xrpl_commons + Tenity APAC) to explore late observer/sponsor slot. Even reaching 1 finalist team for n-payment integration discovery = win. |
| **C-4 (NEW today)** | **Swell + Apex 2026 early-bird registration deadline = July 11 (T+21 days)** | Speakers REVEALED Jun 19 (Matt Damon, Adena Friedman, Garlinghouse, Schwartz, Long, Farley). Side-event slots may close before main conference. | **Today**: re-DM @xrpl_commons referencing the new speaker lineup; ask about Aquarium demo zone OR side-event slots; register for early-bird before Jul 11. |

---

## 🟡 Important (action within 7 days)

| ID | Finding | Source | Suggested action |
|---|---|---|---|
| **I-1** | **🆕 Coinbase + AWS x402 paywall on CloudFront/WAF** — ~25% of internet, "publishers can activate AI agent traffic monetization without new accounts/invoices/API keys" | crypto-economy.com Jun 19 | Coinbase + AWS is the gateway distribution; n-payment is the SDK. Update n-payment landing page with "Coinbase + AWS picked x402 — n-payment ships it across 27 chains." Cite in next Substack. |
| **I-2** | **🆕 Vet (Vet_X0) Jun 19** framed XLS-66d Lending as **"most rigorously tested amendment in XRPL history"** + "could unlock idle XRP capital, create native yield, turn liquidity into productive asset" | cryptonews.net Jun 19 | XLS-66d activation imminent. n-payment v0.26 vault.ts already returns MPTokenIssuanceID — first agentic SDK with lending-vault-MPT composition. Cite "most rigorously tested" framing in v0.26 release-notes. |
| **I-3** | **🆕 Schwartz sold 26M XRP for BTC** Jun 19 — capital preservation diversification | ainvest Jun 19 | Counter-signal to bullish thesis. Truth-tell in landing page metrics. |
| **I-4** | **🆕 Cryptonews "Swell 2026 Sparks Holder Backlash Over RLUSD Priority"** — XRP holders feel RLUSD overshadowing XRP utility | cryptonews Jun 19 | Narrative-balance: n-payment story should NOT center exclusively on RLUSD. v0.26 emphasizes BOTH XRP-native (memo-routed payments) AND RLUSD. Update Substack draft. |
| **I-5** | **🆕 DTCC + Stellar (May 27)** — DTCC tokenized assets to be available on Stellar in **H1 2027**; multi-chain strategy confirmed | dtcc.com May 27 | Multi-chain DTCC confirmed (XRPL via Ripple Prime + Stellar). n-payment v0.21 (Stellar) + v0.26 (XRPL MPT) story aligns 2-of-2. Cite both in next Substack. |
| **I-6** | **🆕 Hong Kong Financial Innovation Program (Ripple + Brinc) opened Jun 8 — open intake** for early-stage payments/settlement/stablecoin/cross-border | mexc Jun 19 | n-payment qualifies. Apply this week. Application drafting candidate for Day-2. |
| **I-7** | **🆕 Axelar enters XRPL DeFi via Interchain Upgrades** | ainvest Jun 19 | Cross-chain layer competition entering XRPL. n-payment's Wormhole NTT story still differentiated (institutional-grade NTT vs Axelar GMP). Watch for Axelar+RLUSD integration announcement. |
| **I-8** | **🆕 Schwartz: rippled → xrpld rebrand framed as "decentralization signal"** by crypto-economy Jun 19 + Schwartz personally migrated his XRPL hub to v3.2.0 in <10 min | crypto-economy + thenewscrypto Jun 19 | Trivial copy edit `rippled` → `xrpld` across n-payment docs; cite the "decentralization signal" framing in next Substack. |
| **I-9** | **🆕 t54.ai/docs/xrpl/overview** confirms 3 product tiers + canonical XRPL x402 spec at xrpl.org/docs/agents/agentic-payments-x402 (t54-maintained `x402-xrpl` PyPI package) | t54.ai docs + xrpl.org docs | n-payment composes WITH t54 (NOT competes); both reference the same canonical spec. Re-DM @t54ai about co-marketing post. |
| **I-10** | **🟡 RLUSD share of XRPL stables holds at 84.1% ($760M of $907M total)** — but RLUSD on XRPL slightly down -$3M from Jun 19 | coinedition Jun 19 | RLUSD growth stabilizing; not a regression but watch this metric. Update n-payment metrics dashboard. |

---

## 🟢 Awareness (no action needed)

- **XRP price ~$1.17-$1.20** — flat to slightly down vs Jun 19 (Schwartz BTC trade adds context).
- **ETH price -2.79% Jun 19** — Israel-Lebanon airstrikes + US-Iran peace postponed = macro shock affects XRP via correlation.
- **Goldman Sachs exited $153.8M XRP ETF position Q1 2026** — institutional rotation; offset by Morgan Stanley $15,488 small position open.
- **XRPL daily transactions** — finbold Jun 19 reports XRP network activity collapsed -50% in 2 weeks. Check what's underneath: spam filter? bot wash-out?
- **XRPL RWA 30d transfer -69.39%** to $44.93M (per finbold Jun 19) — softening tokenization; consistent with bullish narrative tension.
- **status.ai.xrpl.org showing 100% uptime** — XRPL AI infrastructure healthy.
- **Ripple Swell early-bird registration open until July 11** — registration window applies to general attendees, not necessarily side-event slot holders.
- **xrpl.to/insights/rlusd-supply-tracker** — confirmed canonical metric source; "RLUSD has no max supply, mint-burn elastic with demand."

---

## 📊 Metrics update

| Metric | Jun 19 | Jun 20 (today) | Δ |
|---|---|---|---|
| RLUSD total market cap | $1.65B | **$1.63B** | -1.2% |
| RLUSD on XRPL | $763M | **$760M** | -0.4% |
| RLUSD on Ethereum | $879M | **$879M** | flat |
| RLUSD Eth/XRPL split | 54%/46% | **53%/47%** | XRPL share +1% |
| XRPL stablecoin total mcap | $907M | **$907.63M** (+73.44% 30d) | flat day-over-day |
| XRPL 30d stablecoin transfer | $4.86B | **$4.86B** (+90.90% 30d) | flat |
| RLUSD share of XRPL stables | 84.1% | **84.1%** | flat |
| **🆕 XRPL RWA 30d transfer** | not tracked | **$44.93M (-69.39%)** | NEW counter-signal |
| **🆕 XRP network activity 14d** | not tracked | **-50% in 2 weeks** | NEW counter-signal |
| XRP price | $1.17-$1.21 | **$1.17-$1.20** | -2% (macro) |
| XLS-66d vote | in voting (no quorum) | **in voting + "most rigorously tested" Jun 19 framing** | bullish framing |
| xrpld v3.2.0 (cleanup release) | T+4 | **T+5; n-payment regression deadline TOMORROW Sun Jun 21** | T-1 |
| **🆕 Squid Router live, 5 XRP-eco protocols** | announced Jun 16 | **confirmed live, 100+ chains, 20K+ tokens** | confirmed |
| **🆕 Coinbase + AWS x402 CloudFront** | n/a | **launched, ~25% internet** | NEW |
| **🆕 Korea KFIP 2026 demo day** | n/a | **June 25 Seoul (T+5)** | NEW |
| **🆕 Swell speakers** | Schwartz framing only | **Matt Damon + Adena Friedman + Garlinghouse + Long + Farley** | NEW |
| **🆕 Hong Kong Financial Innovation Program** | n/a | **opened Jun 8 (Ripple+Brinc)** | NEW |
| **🆕 DTCC + Stellar (May 27)** | not tracked | **H1 2027 multi-chain** | NEW |
| Tokenized RWA on XRPL | $3.68B | **$3.6B** | -2% |
| Ripple-Flutterwave | T+3 | T+4 (cascading) | unchanged |
| **🆕 Schwartz XRP holding** | unchanged | **sold 26M XRP for BTC** | DELTA |
| XRPL Grants AI Fund email | T+2 pending | **T+3 PENDING** | overdue critical |

---

## 🎯 Match-points to our products

| # | Finding | Affected product(s) | Action |
|---|---|---|---|
| 1 | Swell speakers revealed (Matt Damon, Adena Friedman) | **bd-team** + **n-payment** | Substack #11 anchor: "n-payment + the Swell builder track"; re-DM xrpl_commons re Aquarium slot |
| 2 | Korea KFIP demo day Jun 25 (T+5) | **bd-team** + **n-payment** | DM organizers today; cross-link to Tenity APAC + K Bank Korea narrative |
| 3 | Coinbase + AWS x402 CloudFront | **n-payment** + **xrpl-builder** | Update landing page hero w/ "Coinbase + AWS + Ripple all picked x402 — n-payment ships it" |
| 4 | XLS-66d "most rigorously tested" framing (Vet) | **n-payment v0.26 vault.ts** | Cite in v0.26 release notes; DM @Vito_Tumas + @Vet_X0 |
| 5 | Schwartz sold 26M XRP for BTC | **bd-team** | Counter-signal context; truth-tell in metrics. Don't reference in pitch. |
| 6 | Holder backlash on Swell RLUSD-priority | **bd-team narrative** | n-payment messaging needs both XRP-native + RLUSD; not RLUSD-only |
| 7 | DTCC + Stellar H1 2027 | **n-payment v0.21 + v0.26** | Multi-chain DTCC confirmed; Stellar+XRPL story aligns 2-of-2 |
| 8 | Hong Kong FIP open intake | **n-payment** + **bd-team** | Apply this week; n-payment qualifies; new APAC funnel |
| 9 | Axelar entering XRPL | **n-payment Wormhole NTT** | Watch competitive risk; differentiation = institutional NTT vs Axelar GMP |
| 10 | xrpld rebrand "decentralization signal" | **n-payment docs** | Trivial copy edit + cite framing |
| 11 | t54 canonical x402-xrpl PyPI package + xrpl.org docs page | **n-payment x402 adapter** | Compose, don't compete. Co-marketing DM. |

---

## 📝 Suggested DMs / outreach (drafts)

**EMAIL-1 (CARRYOVER T+3 — SEND TODAY)** — info@xrplgrants.org

```
Subject: AI Fund — application status for n-payment (XRPL agentic-payment SDK)

Hi XRPL Grants team — the public application page reads "applications now closed"
but the 2026 distributed-funding model expansion announced earlier this year
suggests rolling intake. Could you confirm AI Fund / Innovation Programs status?

Context: I run n-payment (only third-party agentic-payment SDK with prod XRPL
support — 9 files / 1500+ LOC including x402 adapter + RLUSD + AMM v2 + XLS-65
vault + DIA oracle + treasury + Wormhole NTT). 36+ npm releases (v0.6→v0.25),
~765 weekly downloads. The Ripple AI Starter Kit (Jun 10) lists my package
category as the gap. Would love to be considered for the next cohort.

Pham Nim — phamnim.substack.com
```

**DM-NEW-1 (TODAY) — Korea KFIP organizers (via @xrpl_commons + Tenity APAC)** — 280 char

```
Hi — saw KFIP 2026 demo day Seoul Jun 25 (12 finalists from 270 apps).
Pham, n-payment (the only 3rd-party agentic SDK w/ prod XRPL+RLUSD across
9 files). Any late observer/sponsor slot? Open to integration discovery
with any finalist team building on XRPL. — Pham
```

**DM-NEW-2 (TODAY) — @xrpl_commons** — 280 char (re-DM with Swell speaker context)

```
Hi XRPL Commons — saw the Swell+Apex Oct 27-29 speaker reveal (Matt Damon
+ Adena Friedman + Schwartz + Long). n-payment is the only 3rd-party
agentic SDK w/ prod XRPL+RLUSD+AMM+vault. Any side-event slots / Aquarium
demo zone open before early-bird Jul 11? — Pham
```

**DM-NEW-3 (TODAY) — Hong Kong Financial Innovation Program (Brinc + Ripple)** — email opener (3 lines)

```
Hi HK FIP team — saw the Jun 8 program opening for early-stage payments /
settlement / stablecoin / cross-border builders. n-payment qualifies on all
4 categories — only 3rd-party agentic SDK with prod XRPL+RLUSD support.
Brief at phamnim.substack.com. Application draft ready; can submit this week.
```

**DM-NEW-4 (TODAY) — @squid_router** — 280 char (Squid integration ride-along)

```
Hi Squid team — saw "5 XRP-ecosystem protocols already integrated" claim.
n-payment is the only 3rd-party agentic-payment SDK shipping prod XRPL +
Wormhole NTT multichain. Could n-payment be the 6th + co-author "Squid
for users, n-payment for agents" brief? — Pham
```

**DM-NEW-5 (CARRYOVER) — Reece Merrick / Ripple MEA** — 280 char

```
Pham (n-payment, only 3rd-party agentic SDK w/ prod XRPL+RLUSD). Saw
Flutterwave Series E cascading + Ripple-Bitso LATAM Jun 9. RLUSD on XRPL
84.1% of XRPL stables. Want to discuss Vietnamese / Korean / African
tri-region ambassador parallel? — Pham
```

**DM-NEW-6 (TODAY) — @t54ai + @ja_akinyele** — 280 char (composability brief co-marketing)

```
Hi t54 — saw your canonical x402-xrpl PyPI package referenced on
xrpl.org/docs/agents/agentic-payments-x402. n-payment composes alongside
(JS/TS for agents, your Python for facilitator). Co-marketing post on
"two-tier x402-XRPL stack"? — Pham
```

**DM-7 (CARRYOVER) — @Vito_Tumas + @Vet_X0** — email opener (XLS-66d framing)

(Same as Jun 19 — XLS-66d formal verification + "most rigorously tested" framing.)

---

## 🎲 Gstack F2 (convergence) score

**F2 = 5/5 (sustained from Jun 19, with widening unlocks).**

**11 concurrent unlocks active today** (up from 9 on Jun 19; +2):

1. ✅ xrpld v3.2.0 activated Jun 15 (T+5; n-payment regression deadline TOMORROW)
2. ✅ Ripple AI Starter Kit + x402 facilitator live (Jun 10)
3. ✅ Mastercard AP4M with Ripple + RLUSD named (Jun 10)
4. ✅ DTCC tokenization pilot July 2026 + Stellar H1 2027 (multi-chain confirmed)
5. ✅ XLS-66d Lending in voting + "most rigorously tested" Jun 19 framing
6. ✅ RLUSD $1.63B mcap + $760M on XRPL (84.1% of XRPL stables)
7. ✅ **Swell + Apex Oct 27-29 NYC — speakers REVEALED Jun 19 (Matt Damon + Adena Friedman + Garlinghouse + Long + Schwartz + Farley)**
8. ✅ Distribution wave: Flutterwave Africa + K Bank Korea + Ripple-Bitso LATAM + RLUSD on Gate/Binance/OKX
9. ✅ RLUSD-Squid integration (Jun 16; 100+ chains, 5 XRP-eco protocols)
10. ✅ **NEW: Coinbase + AWS x402 CloudFront paywall (~25% internet)**
11. ✅ **NEW: Korea KFIP demo day Seoul Jun 25 (T+5) + Hong Kong FIP open intake (Ripple+Brinc, Jun 8)**

**Counter-signals to track:**
- XRP network activity -50% in 2 weeks
- XRPL RWA 30d transfer -69.39%
- Schwartz sold 26M XRP for BTC (capital preservation)
- Holder backlash on Swell RLUSD-priority narrative

**Convergence widening, but counter-signals deepening — narrative tension is real.**

---

## 📰 One-line summary (workspace README update)

> **2026-06-20 (Sat):** XRPL F2 sustains at **5/5 with 11 concurrent unlocks** (up from 9 Jun 19). New 24h signals: **Swell+Apex 2026 speakers REVEALED** (Matt Damon + Adena Friedman + Garlinghouse + Long + Schwartz + Farley; The Shed NYC Oct 27-29; early-bird Jul 11); **Korea KFIP 2026 demo day Seoul Jun 25** (12 finalists from 270 apps; T+5 days); **Coinbase + AWS x402 CloudFront paywall** live (~25% internet); **DTCC + Stellar H1 2027 multi-chain confirmed**; **Hong Kong Financial Innovation Program** Ripple+Brinc open intake. Counter-signals: XRP network activity -50% 2wks + XRPL RWA 30d transfer -69.39% + Schwartz sold 26M XRP for BTC + holder backlash on Swell RLUSD priority. Carryover Critical: XRPL Grants AI Fund email **STILL pending T+3** + xrpld v3.2.0 regression test deadline **TOMORROW Sun Jun 21**.
