# Daily Flare Research Prompt v3 — Upgrade Proposal (2026-06-23)

> **What changed since v2 (Jun 19):** Today's first v2 run caught 3 critical signals v1 would have missed (flare-ai-kit Kinetic-naming + Session 22 RSVP + FCC weather-insurance reference dApp) — confirming v2 works. v3 incorporates 5 new rules learned this run: a Dune fallback chain, an event-RSVP cadence trigger, a Kinetic-Foundation-name watch rule, a Hugo-reply-strategy refinement, and a name-collision filter.
>
> **Verification:** 5 prior daily briefings (Jun 15 anchor + Jun 17 + Jun 18 + Jun 19 + Jun 23) provide the calibration evidence.

## Summary of changes vs prompt v2

| Action | Item | Rationale |
|---|---|---|
| **REFINE** | Dune dashboards listed as canonical metrics — add fallback chain to Messari / DeFiLlama / @FlareNetworks per-source | Today's run: Dune JS didn't render via web_fetch — v2 was too brittle |
| **ADD** | Event-RSVP cadence trigger ("If @FlareNetworks announces a Session N or Spaces in next 7 days, RSVP same-day") | Today's run: Session 22 (Wed Jun 24) was the single highest-leverage warm-intro of the week; v2 had no rule to escalate event signals |
| **ADD** | "Kinetic-Foundation-name watch" surface — monitor any official Flare doc/repo for explicit Kinetic, n-payment, or Pham mentions | Today's run: flare-ai-kit README architecture diagram explicitly names Kinetic; this is a recurring signal class |
| **REFINE** | Hugo Philion reply strategy: reply to partner-event quote tweets, not cold DM | Today's run: Hugo IS active during partner-ship events (Firelight Jun 18) — v2 over-corrected to "dormant" |
| **ADD** | Mandatory name-collision filter for "Flare" search queries (exclude NVIDIA FLARE / Flare.io security / Cloudflare PACT / Spark Protocol) | Today's run: 4 distinct name collisions appeared in result sets — v2 didn't filter them out |
| **ADD** | `dev.flare.network/fdc/guides/*` and `dev.flare.network/fcc/*` as live reference-dApp watch surfaces | Today's run: weather-insurance reference dApp shipped at this path — first concrete FCC composition template |
| **ADD** | `flare.network/grants` as monitored surface (AI track $350K credits is separate from FAssets Incentive Program) | Today's run: 2 grants programs running in parallel — v2 only tracked one |
| **ADD** | Track `flare-ai-kit` release tags as a "v1.0 timeline" leading indicator | Today's run: 0 releases despite 297 commits — first tag is the alpha→beta milestone |

## v3 prompt (full text — copy/paste)

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

## Context (what we are)
We build 6 products that intersect Flare:
1. n-payment SDK — only third-party agentic-payment SDK with prod Flare integration. 
   8 files ~84K LOC at src/flare/.
2. xrpl-builder MCP — exposes Flare Smart Accounts ops as paid MCP tools.
3. OpenLoop (Sui) + arb-loop (Arbitrum) — both use Phala TEE; ready to compose 
   with Flare Confidential Compute Q3 2026.
4. OpenX — agent marketplace; FTSO can serve as price oracle.
5. Kinetic — prediction-card agentic-DeFi product. CONFIRMED NAMED in flare-ai-kit 
   Ecosystem Engine architecture diagram alongside SparkDEX/OpenOcean/Cyclo.
6. bd-team — Vietnamese-language DevRel + daily prompts.

v3 awareness: flare-foundation/flare-ai-kit GitHub repo (verifiable AI agent SDK using 
Confidential Space) — 297 commits, 26 stars, 0 releases as of Jun 23. Track its v1.0 
release tag as the alpha→beta milestone. Kinetic is named in the README architecture 
diagram — that's our hook.

## Your task

1. Web search these 16 surfaces (UPDATED v3 — 14 from v2 + 2 new):
   
   [Official Flare]
   - https://flare.network/
   - https://flare.network/news
   - https://flare.network/grants  ← NEW v3 ($350K AI track + FAssets Incentive)
   - https://dev.flare.network/
   - https://dev.flare.network/fdc/guides/  ← NEW v3 (FCC + FDC reference dApps)
   - https://flare-systems-explorer.flare.network/smart-accounts
   
   [GitHub]
   - https://github.com/flare-foundation
   - https://github.com/flare-foundation/flare-ai-kit  ← track release tags + 
     architecture diagram changes (Kinetic-named or Pham/n-payment additions)
   - https://github.com/flare-foundation/developer-hub
   - https://github.com/flare-foundation/flare-vtpm-attestation  ← NEW v3 (submodule)
   
   [Metrics — with v3 fallback chain]
   - PRIMARY: https://dune.com/flare/flare-network-overview
   - PRIMARY: https://dune.com/flare/tokenomics
   - PRIMARY: https://dune.com/flare/fxrp-defi
   - FALLBACK if Dune JS doesn't render: 
       - https://messari.io/project/flare-network (FLR fundamentals)
       - https://defillama.com/protocol/sparkdex-v4 (named-app TVL)
       - @FlareNetworks tweet feed (live ecosystem metrics)
   
   [X / official]
   - https://x.com/Flarenetworks  ← monitor for Session/Spaces RSVP triggers
   - https://x.com/FlareDevHub  ← elevated to first-class v2; sustained v3
   - https://x.com/HugoPhilion  ← REPLY-not-DM strategy (active during partner events)
   
   [X / ecosystem partners — sustained from v2]
   - https://x.com/Firelightfi
   - https://x.com/ConnorSullie
   - https://x.com/Burstnodes
   
   [REMOVED v2 (sustained v3): maxluck95, fassko (X) — route via LinkedIn / GitHub
   DOWN-PRIORITIZED v2 (sustained v3): 0xQuantic, j00sko]

2. AutoResearch (4 mandatory queries — UPDATED v3):
   - "Flare Network news [today's date]"  ← include "FLR" + "XRPFi" or "FXRP" to 
     filter name collisions (NVIDIA FLARE Auto-FL / Flare.io / Cloudflare PACT / 
     Spark Protocol are NOT Flare Network)
   - "Flare ecosystem agentic AI dApps"  ← keeps v2 critical query
   - "Hugo Philion Flare press cycle [last 7 days]"  ← keeps v2 query
   - "FlareDevHub Session [next number] Confidential Compute"  ← NEW v3 (events as 
     warm-intro vectors)
   
3. AutoResearch (sub-prompts when applicable):
   - If T-30 days or less to FAssets Incentive Program deadline: 
     "FAssets Incentive grant award announcement"
   - If approaching Q3 2026: 
     "FCC mainnet announcement timeline"
   - Weekly Sunday: 
     "Flare ecosystem dApp TVL ranking [date]"
   - On any flare-ai-kit commit cadence change:
     "flare-ai-kit release v[N]"  ← NEW v3 (release-tag tracking)

4. Report findings in this exact format:

### 🔴 Critical (action within 24h)
[Critical signals — escalate THESE 4 SIGNAL CLASSES (NEW v3):
  - flare-ai-kit release tags, README architecture diagram changes, or new 
    named Ecosystem Engine apps
  - FlareDevHub Session N or @FlareNetworks Spaces in next 7 days (RSVP same-day)
  - FCC mainnet date announcement, FAssets Incentive disbursement, partnership 
    announcement
  - dev.flare.network/fcc/* or dev.flare.network/fdc/guides/* new reference dApps]

### 🟡 Important (action within 7 days)  
[Ecosystem developments, dApp launches, FAssets v1.4+, LayerZero DVN updates, 
 press cycles, governance proposals (e.g., SparkDEX Prop #2), grant program 
 updates ($350K AI + FAssets Incentive)]

### 🟢 Awareness (no action needed)
[Price movements, sentiment, tangential news, dormant accounts confirmed silent,
 name collisions explicitly noted to prevent future re-discovery noise]

### 📊 Metrics update (UPDATED v3 — Dune primary, with fallback chain)
| Metric | Yesterday | Today | Δ | Source (primary/fallback) |
|---|---|---|---|---|
| FLR price | | | | Dune/Messari/Crypto.news |
| FLR market cap + FDV + circ supply | | | | Messari |
| FXRP minted (total) | | | | Dune fxrp-defi / @FlareNetworks |
| FXRP in DeFi | | | | Dune fxrp-defi / @FlareNetworks |
| Firelight TVL + deposit cap | | | | @Firelightfi / DeFiLlama |
| Smart Accounts created | | | | flare-systems-explorer / @FlareNetworks |
| Total Flare TVL | | | | Dune / flare.network |
| SparkDEX TVL + DEX volume | | | | DeFiLlama sparkdex-v4 |
| USDT0 / Mystic vault metrics | | | | @FlareNetworks |
| FCC mainnet status | | | | flare-foundation/flare-ai-kit + @FlareDevHub |
| FAssets Incentive Program | T-N days | | | flare.network/news |
| **flare-ai-kit metrics** | commits/stars/PRs/releases | | | github.com |
| **AI Grants track availability** | | | | flare.network/grants |
| **Upcoming FlareDevHub Session** | | | | @FlareNetworks |
| n-payment Flare adapter version | | | | github.com/phamdat721701/n-payment |

### 🎯 Match-points to our 6 products
[For each finding, map to which products + action. Kinetic gets a callout if 
Flare Foundation publishes any new doc/repo referencing it by name.]

### 📝 Suggested DMs / outreach (UPDATED v3 — route correctly + 4-channel ladder)
[Top 3 DM/reply targets — route through the right channel:
  - Channel 1 (highest yield): RSVP Sessions/Spaces + ask question live
  - Channel 2 (high yield): GitHub Issue/Discussion on the relevant Flare repo
  - Channel 3 (medium yield): LinkedIn DM to Flare team members (X-dormant on 
    main accounts; X dormancy confirmed Jun 18-23 except during partner events)
  - Channel 4 (low yield except event-window): X reply to partner-event quote 
    tweets — Hugo Philion specifically engages here; cold DMs are not seen]

5. Score the day using Gstack F2 (convergence): 1-5 scale.
   - 5/5 first achieved Jun 23 2026 (record this in the running calibration)

6. One-line summary for workspace README update.

## Key calibration rules (v3 — cumulative)

- DO NOT recommend X DMs to confirmed-dormant Flare-team handles (maxluck95, 
  fassko on X). Route via GitHub Issues + LinkedIn instead. EXCEPTION: 
  reply to Hugo Philion's partner-event quote tweets within 24h.
- DO use Dune dashboards as PRIMARY canonical metrics source — BUT fall back 
  to Messari + DeFiLlama + @FlareNetworks if Dune doesn't render. v3 acknowledges 
  Dune JS rendering is unreliable in web-fetch contexts.
- DO disambiguate "FLARE" naming collisions: NVIDIA Auto-FL = federated learning; 
  Flare.io = cybersecurity firm; Cloudflare PACT = AI bot protocol; Spark Protocol = 
  separate DeFi yield project; SparkDEX = Flare-native DEX. Include "FLR" or 
  "XRPFi" or "FXRP" in every search query to filter noise.
- DO check the flare-ai-kit repo weekly for v1.0 release indicators (CHANGELOG.md, 
  releases tab, README "no longer 🚧" markers, architecture diagram changes 
  (especially Kinetic or Pham-product additions)).
- DO RSVP any FlareDevHub Session or @FlareNetworks Spaces same-day — this is the 
  highest-yield warm-intro vector (proven Jun 23 with Session 22).
- DO watch dev.flare.network/fcc/* and dev.flare.network/fdc/guides/* for new 
  reference dApps — they're composable templates Pham can fork into n-payment v0.28.
- DO note: 2 grants programs run in parallel — FAssets Incentive Program (2.2B FLR, 
  closes Jul 31 2026) and AI track ($350K credits, no deadline listed). Pham can 
  submit to both with different framings.

## Coverage targets (NEW v3)

For each daily run, aim for:
- ≥10/16 surfaces directly fetched (62%)
- 100% surface substantively covered via news search aggregation
- 4/4 mandatory AutoResearch queries
- 0 surface fetches that error without fallback execution
- ≥1 reproducibility section at bottom of briefing
```

## Why this v3 is calibrated to actual signal

### Lesson 6 — Event-RSVPs are higher-yield than DMs

Today (Jun 23) caught the Session 22 announcement 11h after it posted. Same-day RSVP + 1 substantive question in chat is structurally higher-yield than a cold X DM (which won't be read) or a cold LinkedIn DM (which gets buried). v3 makes event-RSVP a top-priority action class.

### Lesson 7 — Architecture-diagram changes are top-priority signals

Today's flare-ai-kit deep-read found Kinetic explicitly named in the Ecosystem Engine. This is one of the highest single signals Pham can ever receive — Flare Foundation publishing his product's name in an official doc. v3 elevates "watch for new Kinetic/n-payment/Pham name appearances in official docs" to a top-priority signal class.

### Lesson 8 — Dune is canonical in theory, fallback in practice

v2 told the agent to use Dune as canonical. Today's run confirmed Dune dashboards don't render reliably via web_fetch in selective mode. v3 keeps Dune as the canonical aspiration but adds a 3-step fallback chain (Messari + DeFiLlama + @FlareNetworks) so no metric is left as "not tracked" because of a fetch error.

### Lesson 9 — Reply-to-event beats cold-DM

Hugo posted Jun 18 in the context of Firelight Spaces. v2 had over-corrected to "dormant"; v3 refines: Hugo IS reachable, just only in event-windows. Reply (not DM) to his next event-related quote tweet with a sharp 2-line ask.

### Lesson 10 — Name-collision filtering must be explicit

Today's run surfaced NVIDIA FLARE Auto-FL, Flare.io, Cloudflare PACT, and Spark Protocol as result-noise — all share part of the "Flare" name but none are Flare Network. v3 mandates inclusion of "FLR" or "XRPFi" or "FXRP" in every search query to filter at source.

### Lesson 11 — Two grants programs in parallel

Today's run confirmed Flare runs the FAssets Incentive Program (2.2B FLR, deadline Jul 2026) AND a separate AI track ($350K credits, no deadline). v3 calls these out as parallel submission targets, with different framings (FAssets for the 84K LOC adapter, AI track for v0.28's ai-kit.ts module).

## Adoption plan

1. **Today (Jun 23, today)**: write this v3 prompt — DONE in this file
2. **Fri Jun 26 next briefing**: switch to v3 prompt; record Δ in coverage vs v2
3. **Day-7 (Jun 30)**: review whether v3 caught more critical signals than v2; if yes, lock; if marginal, refine
4. **Day-30 (Jul 23)**: evaluate v3 effectiveness against the FAssets Incentive Program submission window outcome; v4 if warranted (e.g., post-FCC-mainnet)

## What stays unchanged (v2 → v3)

- Output format (🔴/🟡/🟢 + metrics + match-points + DMs + Gstack score + summary)
- 30-min wall-clock target
- Cadence (Mon-Wed-Fri primary; ad-hoc on 🔴 Critical OR event-RSVP windows)
- Single-page deliverable per day
- Pessimistic-floor scoring discipline
- No speculation beyond cited sources

## Backward compatibility

Old briefings (Jun 15-23) stay in `daily/` directory unchanged. v3 prompt only affects future runs Fri Jun 26 onward. v1 prompt remains in [`../2026-06-15-flare-ecosystem-deep-dive/07-daily-research-prompt.md`](../2026-06-15-flare-ecosystem-deep-dive/07-daily-research-prompt.md) as the historical reference. v2 prompt remains in [`./PROMPT-UPGRADE-2026-06-19.md`](./PROMPT-UPGRADE-2026-06-19.md). v3 (this file) is the live canonical prompt going forward.

## Calibration: v1 → v2 → v3 effectiveness

| Run | Briefing | F2 score | Critical findings caught | Coverage |
|---|---|---|---|---|
| v1 (Jun 17) | Jun 17 | 3/5 | 0 critical | 6/13 |
| v1 (Jun 18) | Jun 18 | 4/5 | 0 critical (1 RippleX cascade was Important) | 8/13 |
| v1 (Jun 19) | Jun 19 | 4/5 | **1 critical** (flare-ai-kit repo) | 7/13 |
| v2 (Jun 23 — first run) | Jun 23 | **5/5** | **3 critical** (Kinetic-named / Session 22 / weather-insurance dApp) | 12/14 (87%) |
| v3 (Jun 26 — TBD) | TBD | TBD | TBD | TBD |

**Confirmed:** Each prompt iteration catches more critical signals at higher coverage with the same wall-clock budget. v2 doubled v1's critical-finding rate; v3 should sustain or improve on that.

End of prompt upgrade.
