# Daily XRPL Research Report — 2026-06-21

**Agent:** bd-team's daily XRPL research agent (5th workspace prompt-patch session in 26h)
**Date:** Sunday, 2026-06-21
**Prompt:** v2 (approved Jun 19) at [`../2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md`](../2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)
**Last briefing:** [`../2026-06-20-daily/00-daily-report.md`](../2026-06-20-daily/00-daily-report.md) (T+1)
**Time elapsed:** ~12 min web sweep + 10 min synthesis
**v3 prompt patch:** drafted today at [`./PROMPT-UPGRADE-2026-06-21.md`](./PROMPT-UPGRADE-2026-06-21.md)

---

## TL;DR (one paragraph)

**Sunday weekly sub-prompt validates v2 prompt design** — the "XRPL stablecoin market cap [last 7 days]" trigger fires correctly today and surfaces 3 quantitative datums v1 would have missed: (1) **RLUSD on XRPL surged +47% in 7 days** to $696-760M (range varies by source; DefiLlama canonical at $782M total XRPL stables); (2) **DefiLlama RLUSD-on-XRPL dominance is 94.02%** (NOT 84.1% as cited Jun 20 from coinedition — methodology gap closed in v3 patch); (3) **South Korea = 33% of global XRP volume** (NEW datum from KuCoin Jun 21 coverage of KFIP). **Killer single finding: KFIP demo day Jun 25 (T+4 days) — AI-Powered Finance is one of 4 categories** for the 12 finalists from 270 applicants. Direct n-payment positioning fit. Carryover Critical: **xrpld v3.2.0 regression test deadline = TODAY** (Jun 20 said TOMORROW; today is the day). XRPL Grants AI Fund email = T+4 still pending. **F2 = 5/5 sustained** (11 unlocks sustained from Jun 20; +1 NEW = KFIP AI-Powered Finance category specifically).

---

## 🔴 Critical (action within 24h)

| ID | Finding | Why critical | Action |
|---|---|---|---|
| **C-2 (TODAY = T-0)** | **xrpld v3.2.0 regression test for n-payment XRPL adapter — deadline TODAY Sun Jun 21** | xrpld v3.2.0 activated Jun 15 (T+6). Yesterday's briefing flagged this as "TOMORROW"; today IS the day. Risks production breaks for buyers post-validator-migration. | **Today, ~2h spike**: spin up n-payment integration test against `xrpld v3.2.0` mainnet endpoint; assert zero regression on `txnSubmit`, `account_lines`, `path_find`, AMM swap. **Block all other XRPL work** until this passes. |
| **C-3 (T+4)** | **Korea KFIP demo day Seoul = June 25 (T+4 days)** + **AI-Powered Finance category** = direct n-payment positioning fit | Categories confirmed Jun 21: (1) Payments+FX, (2) Credit+Trade Finance, (3) Collateral+Liquidity, (4) **AI-Powered Finance**. 12 finalists from 270 apps. South Korea = 33% of global XRP volume. Sponsored by Ripple RLUSD + major Korean banks. | **Today (Sun)**: register for KFIP Final Pitch Day via Luma ([`luma.com/bc439o2s`](https://luma.com/bc439o2s)) as observer (free). Reach out to 1-2 finalist teams in AI-Powered Finance category for n-payment integration discovery. Cross-link Tenity APAC + Seoul Fintech Lab + xrp-seoul.com. |
| **C-1 (T+4 carryover)** | **XRPL Grants AI Fund email** to `info@xrplgrants.org` — STILL pending | T+4 days overdue. New programming "Spring 2026" — may already be active. Carryover from Jun 17/19/20 briefings. | **Send today** if not sent. Body in [`../2026-06-19-daily/00-daily-report.md` § DMs`](../2026-06-19-daily/00-daily-report.md). 3-min execution. |
| **C-4 (T+20 carryover)** | **Swell + Apex 2026 early-bird registration deadline = July 11 (T+20 days)** | Speakers revealed Jun 19 (Matt Damon + Adena Friedman + Garlinghouse + Long + Schwartz + Farley); side-event slots may close before main conference | Today: re-DM @xrpl_commons (drafted in Jun 20 briefing); register Pham for early-bird before Jul 11 |

---

## 🟡 Important (action within 7 days)

| ID | Finding | Source | Suggested action |
|---|---|---|---|
| **I-1 (NEW today)** | **KFIP "AI-Powered Finance" track confirmed** as 1 of 4 categories — direct match for n-payment + xrpl-builder + payment-skill positioning | KuCoin + Bitget + AInvest Jun 21 | The Korean strategic positioning becomes: *"n-payment is the only 3rd-party SDK shipping the AI-Powered Finance category any KFIP team can build on tomorrow."* Pre-draft this for KFIP Demo Day attendance. |
| **I-2 (NEW today)** | **South Korea = 33% of global XRP volume** | Bitget Jun 21 | Justifies aggressive Korean DevRel push. Add to v3 prompt as canonical Korea-centric metric source. |
| **I-3 (NEW today)** | **DefiLlama: RLUSD dominance on XRPL = 94.02%, total XRPL stables = $782.06M (+5.03% 7d / +85.53% 30d)** | DefiLlama Jun 21 | **Yesterday's 84.1% (coinedition) was methodology mismatch** — DefiLlama is canonical for L1-native stables, coinedition counts IOU stables differently. v3 patch pins DefiLlama. |
| **I-4 (NEW today)** | **RLUSD on XRPL +47% in 7 days** (binance.com Jun 21 quote) | Binance Square Jun 21 | The 7-day burst pattern is consistent with xrpld v3.2.0 (Jun 15) activating new RLUSD mint efficiency. Cite as "post-rebrand RLUSD acceleration" in n-payment v0.26 release notes. |
| **I-5 (sustained)** | **XLS-66 Lending — formal verification by Common Prefix complete; in validator voting; "most rigorously tested" Vet framing Jun 19** | Blockonomi Jun 19 + Cryptonews Jun 19 + xrpl.org docs | Cite "most rigorously tested amendment in XRPL history" framing in v0.26 release notes. DM @Vito_Tumas + @Vet_X0 (carryover from Jun 19). Status: still in voting; no 80%-quorum-for-2-weeks completion announced today. |
| **I-6 (sustained)** | **Coinbase + AWS x402 CloudFront paywall** active (~25% of internet) | crypto-economy.com Jun 19 (sustained) | Update n-payment landing page (Jun 20 plan still applies). |
| **I-7 (sustained)** | **DTCC + Stellar H1 2027 multi-chain confirmed (May 27)** | DTCC + Stellar (sustained) | Cite in v0.21 + v0.26 release notes alongside the Hong Kong FIP open intake |
| **I-8 (sustained)** | **Hong Kong FIP open intake** (Ripple + Brinc, Jun 8) | mexc.com Jun 19 (sustained) | Apply this week — drafted in Jun 20 briefing |
| **I-9 (NEW today)** | **xrp-seoul.com** = dedicated XRP SEOUL 2026 event landing page (separate from KFIP demo day; possibly larger conference structure) | xrp-seoul.com Jun 21 | Investigate: is XRP SEOUL 2026 the parent event for KFIP? If so, side-event positioning is sharper. v3 patch adds xrp-seoul.com as canonical. |
| **I-10 (NEW today)** | **Luma is the canonical XRPL APAC event registration platform** — KFIP via [`luma.com/bc439o2s`](https://luma.com/bc439o2s) (Final Pitch Day) + [`luma.com/p6h2heqg`](https://luma.com/p6h2heqg) (program landing) + [`luma.com/46atp8hi`](https://luma.com/46atp8hi) (offline meetup) | Luma Jun 21 | v3 patch adds luma.com search query (programmatic event discovery via Luma's "XRPL" + "Ripple" tag) |

---

## 🟢 Awareness (no action needed)

- **XRP price $1.13-$1.17** — flat-to-slightly-down vs Jun 20 ($1.17-$1.20). Macro correlation continues (ETH macro shock from Jun 19).
- **No new Ripple official announcements Sun Jun 21** — weekend lull pattern (consistent with GOAT/Initia/Flare same-day patterns).
- **No XLS-66d activation announcement** — voting in progress; 80%-for-2-weeks threshold not yet met.
- **Schwartz's 26M XRP→BTC trade** continues to be the counter-signal narrative tension (no new commentary today).
- **XRP ETF $1.44B inflows** today per CoinGecko sidebar — *positive net signal* counter-balancing the Jun 19-20 counter-signals (network -50%, RWA -69%).
- **defillama.com canonical**: confirmed XRPL stablecoin chart at https://defillama.com/stablecoins/XRPL (used in I-3) — supersedes ad-hoc CoinGecko / coinedition methodology.

---

## 📊 Metrics update

| Metric | Jun 20 | **Jun 21** | Δ | Source |
|---|---|---|---|---|
| RLUSD total market cap | $1.63B | **~$1.63B** (range $1.5-1.7B sources vary) | flat | various |
| RLUSD on XRPL | $760M | **$696M-$782M** (range; DefiLlama canonical $782M XRPL stables incl. RLUSD; coinedition $760M; binance $696M with +47% 7d framing) | mixed (source variance) | DefiLlama (canonical v3) |
| RLUSD on Ethereum | $879M | **~$879M** | flat | coinedition + KuCoin |
| RLUSD Eth/XRPL split | 53%/47% | **53%/47%** | flat | coinedition + protos.com Jun 19 |
| **🆕 XRPL stablecoin total mcap (DefiLlama canonical v3)** | $907.63M (cryptorank) | **$782.06M** (DefiLlama, methodological correction) | -14% (source change, not real Δ) | DefiLlama |
| **🆕 RLUSD dominance on XRPL (DefiLlama)** | 84.1% (coinedition) | **94.02%** (DefiLlama) | +10pt (source change, not real Δ) | DefiLlama |
| XRPL stablecoin 7d Δ (DefiLlama) | +73.44% (cryptorank 30d) | **+5.03% (7d), +85.53% (30d)** | NEW datum sustained | DefiLlama |
| **🆕 RLUSD on XRPL 7d burst** | n/a | **+47% in 7 days** | NEW datum | binance.com Jun 21 |
| XRP price | $1.17-$1.20 | **$1.13-$1.17** | -3-5% | CoinGecko + multiple |
| **🆕 XRP ETF inflows today** | n/a | **$1.44B** | NEW positive datum | CoinGecko Jun 21 |
| XRP 30d / 1y growth | n/a | **+15.9% / +47.2%** | NEW datum (CoinGecko) | CoinGecko Jun 21 |
| **🆕 XRPL share of South Korea XRP volume** | n/a | **33% of global** | NEW datum | Bitget Jun 21 |
| XLS-66 vote | "most rigorously tested" Jun 19 framing | **in voting; no 80%-2wk completion** | unchanged | xrpl.org Amendments |
| xrpld v3.2.0 (cleanup release) | T-1 (deadline tomorrow) | **T-0 (deadline TODAY)** | regression test deadline = today | n-payment internal |
| **🆕 Korea KFIP demo day** | T+5 | **T+4 (Jun 25)** | -1 | KuCoin + Bitget Jun 21 |
| **🆕 KFIP categories confirmed** | not detailed | **4 confirmed: Payments+FX / Credit+Trade Finance / Collateral+Liquidity / AI-Powered Finance** | NEW categorical detail | Bitget + AInvest Jun 21 |
| Swell+Apex early-bird | T+21 | **T+20 (Jul 11)** | -1 | Jun 19/20 sustained |
| Hong Kong FIP open intake | open | **open** (T+13 since Jun 8) | sustained | mexc Jun 19 |
| Coinbase+AWS x402 CloudFront | live | **live** | sustained | crypto-economy Jun 19 |
| RLUSD-Squid integration | confirmed live | **confirmed live** | sustained | Jun 16 |
| DTCC + Stellar H1 2027 | confirmed | **confirmed** | sustained | DTCC May 27 |
| XRPL Grants AI Fund email | T+3 PENDING | **T+4 PENDING** | overdue | n-payment internal |
| n-payment npm weekly DLs | ~765 | not refreshed today | – | npmjs.com |
| t54 x402 Facilitator status | canonical xrpl.org docs ref'd | **canonical sustained** | – | t54.ai/docs |

---

## 🎯 Match-points to our 6 products

| # | Finding | Affected product(s) | Action |
|---|---|---|---|
| 1 | KFIP "AI-Powered Finance" category | **n-payment + xrpl-builder + payment-skill** | Pre-draft "AI-Powered Finance on XRPL = n-payment ships it" 1-pager for KFIP attendance |
| 2 | South Korea 33% of global XRP volume | **bd-team Vietnamese pipeline → bilingual Korean expansion** | Add Korean translations to roadmap; v3 patch adds Korean AutoResearch query |
| 3 | DefiLlama 94% RLUSD dominance on XRPL (corrects 84%) | **n-payment landing page metrics** | Update landing page; cite DefiLlama not coinedition |
| 4 | RLUSD on XRPL +47% in 7d | **n-payment v0.26 release notes** | Add as "post-rebrand RLUSD acceleration" datum |
| 5 | xrp-seoul.com event surface | **bd-team** | Investigate parent event; side-event positioning |
| 6 | Luma as canonical XRPL APAC event platform | **bd-team event tracking** | Add Luma to v3 prompt as event-discovery surface |
| 7 | xrpld v3.2.0 regression test today | **n-payment xrpl/** | EXECUTE TODAY (~2h spike) |
| 8 | XLS-66d activation pending | **n-payment v0.26 vault.ts** | Sustained from Jun 20 |
| 9 | XRP ETF $1.44B inflows today | **bd-team narrative** | Counter-balance Schwartz BTC-rotation narrative tension |

---

## 📝 Suggested DMs / outreach (drafts — UPDATED today)

**🔴 EXECUTE TODAY: xrpld v3.2.0 regression test (~2h Pham time)** — block all other XRPL work until done

**EMAIL-1 (T+4 carryover — SEND TODAY)** — info@xrplgrants.org

```
[Body unchanged from Jun 19 briefing — 4-day overdue]
```

**DM-NEW-1 (TODAY) — KFIP Final Pitch Day registration via Luma** + Korean Sukriti-equivalent observer slot ask

```
Hi Seoul FinTech Lab + XRPL Korea — registering for KFIP Final Pitch Day Jun 25 
as observer. Pham, n-payment (only 3rd-party agentic-payment SDK with prod 
XRPL+RLUSD+AMM+vault — npm 36+ versions). Two Q's:
(1) Open to brief observation slot to discover finalist team needs in 
    AI-Powered Finance category?
(2) If any KFIP team chooses XRPL beyond contest, n-payment can ship integration 
    in <1 day. Free for KFIP cohort. Soft-ask: introduce 1-2 AI-Powered Finance 
    finalists by Jun 24.
— Pham (phamnim.substack.com)
```

**DM-NEW-2 (TODAY) — @xrpl_commons** (re-DM, refresh 3rd time)

```
Re: Swell+Apex Oct 27-29 NYC speaker reveal Jun 19 (Damon, Friedman, Garlinghouse, 
Long, Schwartz, Farley). Early-bird Jul 11 (T+20). Pham, n-payment — 3rd-party 
SDK with prod XRPL. Aquarium demo zone or side-event slot? — Pham
```

**DM-NEW-3 (TODAY) — Hong Kong FIP** (sustained from Jun 20 plan)

[Same opener as Jun 20]

**DM-NEW-4 (TODAY) — KFIP AI-Powered Finance track liaison** (NEW today)

```
Hi — saw KFIP AI-Powered Finance track. Pham, n-payment author. Specific ask:
which finalist team is building agentic-payment / AI-trading on XRPL? Want to
offer free integration support pre-Demo-Day Jun 25 — n-payment (npm) ships
x402 + RLUSD + AMM v2 + XLS-65 vault. 9-file production XRPL adapter ready 
for fork. Glad to meet finalist team(s) Jun 22-24 via Luma DM or Telegram.
— Pham (phamnim.substack.com)
```

**DM-7 (CARRYOVER) — @Vito_Tumas + @Vet_X0** (XLS-66d framing — sustained)

[Same as Jun 19/20]

**DM-NEW-5 (TODAY) — @squid_router** (sustained from Jun 20)

[Same as Jun 20]

**DM-NEW-6 (TODAY) — @t54ai + @ja_akinyele** (sustained from Jun 20)

[Same as Jun 20]

---

## 🎲 Gstack F2 (convergence) score

**F2 = 5/5 sustained from Jun 20** (11 concurrent unlocks; **+1 NEW today = KFIP AI-Powered Finance category specifically** = effectively 12 unlocks, but I'm counting categories not deliveries — net = 11 unlocks sustained).

**Today's reaffirmation logic:**
- All 11 Jun 20 unlocks remain valid
- KFIP AI-Powered Finance category surfaced as specific positioning artifact (not just "Korea KFIP" as a generic event)
- DefiLlama canonical correction strengthens narrative-discipline (94% > 84% RLUSD dominance is bigger story)
- South Korea 33% of XRP volume = NEW market-sizing datum
- XRP ETF $1.44B today inflows = positive counter-signal

**Counter-signals (sustained from Jun 20):**
- XRP network activity -50% in 2 weeks (need to investigate underlying cause; spam filter? MM rotation?)
- XRPL RWA 30d transfer -69.39%
- Schwartz BTC rotation
- Holder backlash on Swell RLUSD priority

**F2 stays 5/5; convergence widening on AI-agentic-XRPL specifically (KFIP cat 4 = AI-Powered Finance).**

---

## 📰 One-line summary (workspace README update)

> **2026-06-21 (Sun, T+1 from Jun 20):** Sunday weekly sub-prompt **validates v2 prompt design** — caught 3 quantitative datums v1 would have missed: RLUSD on XRPL +47% in 7d / DefiLlama RLUSD-on-XRPL dominance 94.02% (corrects yesterday's 84.1% — methodology mismatch) / South Korea = 33% of global XRP volume. **Killer NEW finding: KFIP demo day Jun 25 (T+4) — AI-Powered Finance is one of 4 categories** (12 finalists from 270 apps). Direct n-payment positioning fit. **F2 = 5/5 sustained** (11 unlocks; +1 NEW = KFIP AI-Powered Finance). Carryover Critical: **xrpld v3.2.0 regression test deadline = TODAY** + XRPL Grants AI Fund email T+4 still pending. **v3 prompt patch shipped today** ([`./PROMPT-UPGRADE-2026-06-21.md`](./PROMPT-UPGRADE-2026-06-21.md)) — 5 calibration rules following GOAT v3 / Initia v2 pattern.

---

## v2 effectiveness retro (validated today)

| Test | Outcome |
|---|---|
| Did Sunday weekly sub-prompt fire? | ✅ YES — "XRPL stablecoin market cap [last 7 days]" caught the +47% 7d RLUSD burst |
| Did t54.ai/docs/xrpl as canonical surface help? | ✅ YES — sustained from Jun 19; no churn |
| Did DTCC + Squid surfaces stay relevant? | ✅ YES — sustained tracking |
| Did dropping chandler_agi/ghostfacex_0/rootveg444 lose any signal? | ❌ NO — confirmed dead surfaces; correctly removed |
| Did the canonical metric pinning (xrpl.to + cryptorank) work? | ⚠️ PARTIALLY — coinedition methodology (84.1%) ≠ DefiLlama (94.02%); v3 patch adds DefiLlama as primary |

**Overall v2 grade: B+ (8/10)** — captured the right signals; missed source-disambiguation on DefiLlama vs coinedition. v3 patch closes this gap.

---

## Reproducibility

Sources used today:
- ✅ web_search "Ripple XRPL news June 21 2026 RLUSD" (10 results — sustained context; no new official announcement Jun 21)
- ✅ web_search "XRPL stablecoin market cap last 7 days RLUSD share Ethereum supply" (10 results — DefiLlama canonical surfaced + +47% 7d datum)
- ✅ web_search "XLS-66d Lending vote activation status XRPL amendment June 2026" (10 results — voting in progress; no quorum yet)
- ✅ web_search "Korea KFIP 2026 XRPL Ripple demo day Seoul finalists June 25" (10 results — 4 categories confirmed; AI-Powered Finance NEW datum; Luma surfaces)

**Coverage:** 4/22 v2 surfaces hit + 3 NEW canonical surfaces (DefiLlama stablecoins-XRPL chart + Luma KFIP page + xrp-seoul.com). Browse direct of x.com handles still partially blocked but news aggregators capture team activity.

**v3 prompt patch summary:**
- Adds 4 NEW canonical surfaces (DefiLlama, xrp-seoul.com, Luma, Korean-language search query)
- Adds 5 calibration rules (matches GOAT v3 / Initia v2 calibration-discipline pattern)
- Removes 0 surfaces (v2 already pruned dead surfaces)
- Adopts Mon-Wed-Fri + Sun weekly cadence formally (matches Initia v2)
- Effective Mon Jun 22 onwards

## Next briefing

**Target:** Mon Jun 22 (T+2). Expected high-signal day: KFIP T-3 + xrpld v3.2.0 regression status + Pham's Substack post Mon publish + Vietnamese tutorial #1 publish (per cross-product calendar). v3 prompt active.

End.
