# 02 · Baseline corrections vs Jul 1 OpenX × Sakana session

Yesterday's OpenX × Sakana session (`../../openx/2026-07-02-sakana-collaboration/`) was built between roughly 21:12 and 23:31 UTC+7 on Jul 1 2026. It shipped 9 files (~1430 lines / 92 KB) and locked 4 sub-PRDs. It's excellent work but had 3 timeline errors and missed 8 signals that today's AutoResearch sweep caught. This document is the correction sheet.

## 🚨 3 Critical baseline corrections

### Correction #1 — Fugu launched Jun 22 2026, NOT Nov 2025

**Yesterday's session said:** *"Pillar 1 — Sakana Fugu (Nov 2025)"* + *"Nov 2025 Series B — Sakana has fresh capital + valuation to justify + platform-partner pipeline to build"*

**Reality:** Nov 2025 was the Series B round ($135M at $2.65B post-money). Sakana **Fugu launched Jun 22 2026** — 10 days ago at time of writing. Sources: sakana.ai/fugu-release/ (Jun 22 2026 timestamp) + implicator.ai + labellerr + rohitai + msn + Indian Express + The Next Web + deltiasgaming + Financial Express + techcrunch (Jun 27 confirms "earlier the same week Sakana launched Fugu") + affiliatebooster + magicshot.

**Why this matters:**
- Fugu is EXTREMELY fresh (10 days old). Everything happening now IS the launch cycle, not the follow-on cycle.
- The "sakana had fresh capital in Nov 2025 to build platform-partner pipeline" story is right but 6 months old — the real story is Sakana used those 6 months of capital to ship Marlin (Jun 15) then Fugu (Jun 22), and NOW is the platform-partner pipeline moment.
- Yesterday's PRD-S1 sprint calendar (Jul 7-13) starts 15 days after Fugu launch, which is a good but tight window — Sakana's Fugu API SLA is likely still stabilizing (Ethan Mollick's H1 latency criticism supports this).

**Fix:** All Sakana references in PRD docs should read "Fugu launched Jun 22 2026" (not Nov 2025). Nov 2025 is Series B. Series A was ~2024 at ~$1.5B.

### Correction #2 — Sakana Marlin is the FIRST commercial product, launched Jun 15 2026 (one week BEFORE Fugu)

**Yesterday's session said:** *"Marlin — the 'other' Sakana product. Less documented publicly than Fugu. Referenced in the site nav but no detailed public page. Based on the naming pattern ('Sakana' = fish; Fugu = pufferfish; Marlin = swordfish), likely a specialized model variant. **Do not raise Marlin in the DM** — focus on Fugu as the load-bearing surface."*

**Reality:** Marlin was Sakana's **FIRST commercial product launched Jun 15 2026**, one week BEFORE Fugu. It is a fully autonomous business research agent — *"Virtual CSO"* — capable of **8 hours of continuous reasoning**, producing **100-page strategy reports**, B2B-only. Explicit target verticals: finance + consulting + think tanks. Sources: sakana.ai/marlin-release/ (Jun 15 Japanese + English announcement) + mpost.io + alphasignal.ai + cryptobriefing + startuphub.ai + winsomemarketing + kucoin + digg + note.com/nice_wren7963 ("Sakana Marlin Dissected").

Quote from cryptobriefing: *"Rather than spitting out instant responses like every other chatbot on the market, Marlin is designed to run autonomous research tasks for up to eight hours, producing comprehensive strategy reports that can stretch to roughly 100 pages."*

Quote from KuCoin news: *"Sakana AI, a Tokyo-based startup, launched Sakana Marlin on June 15, an autonomous deep research agent that can perform strategic analysis for up to eight hours, generating reports of up to 100 pages. The tool is marketed as a 'Virtual CSO,' capable of hypothesis formation, data collection, and report synthesis."*

Quote from winsomemarketing: *"Marlin is a 'Virtual CSO': Sakana AI's first commercial product is a B2B-only autonomous research agent that runs continuous reasoning loops for up to eight hours, returning 100-page strategy reports and executive slide decks."*

**Why this matters:**
- Marlin is now Sakana's LEAD product for enterprise Japan. Ignoring it in the DM is a strategic mistake.
- Marlin's 8-hour continuous reasoning loop is EXACTLY the "long-form autonomous work" primitive OpenX OpenLoop / arb-loop are built around; the vocabularies match at the design level.
- Marlin's 100-page strategy reports are LOAD-BEARING outputs that need to be stored somewhere — sui-memory's L4/L5 sovereign namespaces are the natural destination. This is the M3 cross-product move in `01-build-with-all-products.md`.
- Marlin's B2B-only positioning means it's targeting decision-maker verticals (CFO, CSO, CIO) — precisely the enterprise pilot ICP OpenX PRD-M (Stellar-native institutional edition Jun 29) also targets.

**Fix:** Elevate Marlin from *"do not raise in DM"* to **"raise as second integration lever after Fugu."** Add a paragraph to the DM naming Marlin's 8-hour report generation as a cross-listing candidate on OpenX (buyer hires Marlin via OpenX → Marlin produces 100-page report → report auto-stored in buyer's sui-memory L4 namespace → future OpenX hires can recall from that report as warm context).

### Correction #3 — The Anthropic Claude Fable 5 + Mythos 5 export ban was the geopolitical trigger for BOTH Marlin AND Fugu launches; ban was LIFTED Jun 30 2026

**Yesterday's session said:** No mention of the Anthropic export ban whatsoever.

**Reality:** This is the single biggest missed signal. Timeline:

- **Jun 9 2026** — Anthropic launched Claude Fable 5 (their newest frontier model)
- **Jun 12 2026 (Friday)** — US Department of Commerce placed export controls under national security order; Anthropic forced to suspend Claude Fable 5 + Claude Mythos 5 for foreign nationals worldwide (inside AND outside US)
- **Jun 15 2026 (Monday, 3 days into ban)** — Sakana launched **Marlin** — perfectly positioned as the APAC-sovereign alternative for enterprise research work
- **Jun 22 2026 (10 days into ban)** — Sakana launched **Fugu + Fugu Ultra** — explicitly framed by David Ha as a "hedge against vendor lock-in and export restrictions"
- **Jun 27 2026** — TechCrunch published *"Asian AI startups launch Mythos-like models as Anthropic's export ban drags on"* naming Sakana as the leading Asian-lab response
- **Jun 30 2026 (Tuesday, 18 days into ban)** — Trump administration Commerce Department **LIFTED the export controls**; Anthropic began restoring Fable 5 access Wed Jul 1
- **Jul 2 2026 (today, T+2 days post-ban-lift)** — Sakana sits in the transition window

Sources for the ban and the lift: Wired + TechCrunch (2 articles) + CNBC + Fox Business + The Guardian + NDTV + implicator.ai (2 articles) + startupfortune + affiliatebooster + anthropic.com/news/redeploying-fable-5.

Explicit quote from affiliatebooster: *"Co-founder David Ha positioned Fugu as a hedge after Anthropic's June 12 move to revoke public access to Claude Mythos 5 and Fable 5 under a US export control order. Because Fugu routes across a swappable pool, the pitch is that if one provider restricts access, it simply routes around the disruption."*

Explicit quote from implicator.ai (Jun 30 lift): *"The U.S. Commerce Department withdrew the June 12 export controls on Anthropic's Claude Fable 5 and Mythos 5; a license is no longer required to export either model. Anthropic said it will restore access to Fable 5 starting Wednesday, ending an 18-day worldwide suspension of both systems."*

**Why this matters:**
- Sakana's back-to-back Marlin (Jun 15) + Fugu (Jun 22) launches are NOT coincidentally-timed — they're a **coordinated geopolitical hedge play** exploiting the 18-day window when Anthropic's Fable/Mythos were globally unavailable to foreign nationals.
- David Ha explicitly positioned Fugu as "the alternative when one provider gets restricted." This is the SPINE of Sakana's Q2/Q3 2026 GTM.
- The ban being LIFTED Jun 30 means Sakana loses geopolitical tailwind, but the underlying multi-model-orchestration + APAC-sovereign-AI thesis remains sound.
- **CRITICAL IMPLICATION:** OpenX × Sakana partnership becomes MORE valuable post-Jun-30 lift, not less. Because Sakana now needs a flagship marketplace running Fugu at production scale to justify Fugu-vs-Fable when both are available. The 2-week window Jul 2 → Jul 16 is when Sakana must sign flagship platform-customer commitments.

**Fix:** Rewrite the DM opening paragraph to reference the ban timeline as the geopolitical context; frame the OpenX ask as "Sakana's chance to lock in a marquee marketplace customer for Fugu now that Fable/Mythos are back and the sovereign-AI narrative needs a shipping product example." Move the DM send date from Fri Jul 3 to **Mon Jul 6 morning UTC** so we sit on the Sat-Sun cycle and the DM lands with a "week after ban lift" framing.

## 🆕 8 signals missed in yesterday's session

**N1 — Mitsubishi Electric investment officially closed Mar 25 2026** (Business Wire + mitsubishielectric.com + Morningstar + CDO Magazine). Yesterday's session listed Mitsubishi as a "backer" alongside Google/Citigroup but did not date the investment or note the industrial-AI focus. The Mar 25 formalization means Mitsubishi has 3+ months of active partnership context and is a warm-intro path for the OpenX DM.

**N2 — Sakana holds a Japan MoD ATLA multi-year defense research contract** (startuphub.ai + confirmed via sakana.ai/company-info/defense-policy.html). Focus: foundational tech for integrating and rapidly analyzing data from all domains — land, sea, air, drone. Adjacent to Mitsubishi Heavy Industries' $275M PAC-3 MSE deal with Japan MoD Jun 2026. Sakana has an explicit defense-work policy page — this is dual-use, not incidental.

**N3 — Ethan Mollick published critical Fugu Ultra review Jun 25 2026** (the-decoder.com). *"Fugu Ultra is 'incredibly slow.' His usual coding tests took 30 minutes. Results were 'fine' but fell short of Fable in practice."* Ethan Mollick (Wharton, `@emollick`) is one of the most-followed AI voices among enterprise executives — this is a high-signal criticism. Must be added to OpenX PRD-S1 pre-mortem as T6: Fugu Ultra latency risk.

**N4 — sakanafugu.com is a dedicated commercial subdomain** distinct from sakana.ai/fugu/. Suggests Fugu becoming its own brand with room for enterprise self-service. Yesterday's session didn't note this domain.

**N5 — 6+ additional Sakana products/pillars catalogued at aiwiki.ai/wiki/sakana_ai** yesterday's session missed: **Namazu LLMs** + **AB-MCTS** + **TAID + TinySwallow** + **KAME + TwELL** (2026) + **Transformer-squared** + **Neural Attention Memory Models** + **Evolutionary Model Merge**. The comprehensive Sakana catalog is 10+ products/pillars, not 5. TAID + TinySwallow specifically maps to Kinetic's on-Somnia small-model use case (see cross-product M6).

**N6 — Community reproductions emerging within 10 days** — note.com/zephel01 published *"The story of how I built local-fugu, a local LLM-only reproduction of Sakana Fugu"*. Shows Fugu's open-source pressure surface — expect a wave of local-model-only forks in Q3.

**N7 — Asian AI startup cohort forming alongside Sakana** — TechCrunch Jun 27 explicit multi-lab framing: *"Asian AI startups launch Mythos-like models as Anthropic's export ban drags on."* Sakana is 1 of a cohort, not alone. Empty-quadrant window is narrowing.

**N8 — Fugu Ultra 93.2 LiveCodeBench score specifically verified** (implicator.ai title: *"Sakana Fugu Launches With 93.2 LiveCodeBench Score"*). Yesterday's session cited 93.2 for LiveCodeBench (not Pro) but bundled it with all 11 benchmarks; today's implicator.ai title uses the 93.2 specifically as the headline datapoint, so cite it as *"93.2 LiveCodeBench score"* in the Substack #23 lede for benchmark-searchable SEO.

## Delta impact on prior locked artifacts

| Artifact in `../../openx/2026-07-02-sakana-collaboration/` | Impact | Fix action |
|---|---|---|
| `00-tldr.md` — TL;DR | 3 baseline errors + Marlin down-weighted | Update Fugu launch date, add Marlin as 2nd lever, add Anthropic ban timeline paragraph |
| `01-source-code-context.md` — OpenX state | None (OpenX-side facts correct) | No change |
| `02-sakana-deep-dive.md` — Sakana facts | 3 baseline errors + 8 missed signals | Add: Fugu Jun 22 launch date · Marlin Jun 15 launch as first commercial product · Anthropic ban timeline as *Why now #0* · Mollick criticism · Mitsubishi Mar 25 · MoD ATLA contract · sakanafugu.com · 6 more research pillars · community reproductions · Asian cohort · 93.2 LCB SEO framing |
| `03-integration-thesis.md` — gap matrix | Marlin added as row = 6×6 → 7×6 (+ Marlin row) | Extend matrix with Marlin gap-fit |
| `04-gstack-scoring.md` — 42/45 Gstack | F2 climbs 3/3 → 3/3 more strongly (12 unlocks, was 5) + F9 3/3 stays but reasoning gains the ban timeline | Add signal count; no score change |
| `05-locked-prds.md` — S1-S4 | S1 gains T6 latency risk (Mollick criticism) + new optional PRD-S5 Marlin cross-listing scoped | Add PRD-S5 (~6h, Marlin cross-listing MCP tool) + latency mitigation note in S1 |
| `06-outbound-dm.md` — DM | Opening + timing + asks all need refresh | Rewrite opening around ban timeline + add Marlin ask + move send date Fri Jul 4 → Mon Jul 6 morning UTC + add Vietnamese-DM variant for Ren Ito (business/chairman variant) |
| `07-pre-mortem.md` — 5 Tigers | T1-T5 all stand; add T6 latency + T7 "ban lifted momentum resets" | Add 2 Tigers with weights |

## Recommended immediate follow-up

1. **Update `../../openx/2026-07-02-sakana-collaboration/02-sakana-deep-dive.md`** with the 3 corrections + 8 new signals inline (~30 min)
2. **Update `../../openx/2026-07-02-sakana-collaboration/06-outbound-dm.md`** rewrite opening around ban timeline + move send date Mon Jul 6 (~20 min)
3. **Add PRD-S5 Marlin cross-listing** to `../../openx/2026-07-02-sakana-collaboration/05-locked-prds.md` (~15 min)
4. **Send updated DM Mon Jul 6 morning UTC** with Marlin included as second integration lever + ban timeline as opening context

## Attribution

Yesterday's session was high-quality work built quickly at end-of-day (Jul 1 evening); the 3 baseline errors are timing-attribution slips (Nov 2025 = Series B not Fugu) and 1 tactical judgment (Marlin down-weighted based on limited public docs at the time). The Anthropic ban timeline gap is the most important miss — this is the story that makes the whole OpenX × Sakana pitch land 3x harder in the DM. Today's daily catches all three; tomorrow's daily (Fri Jul 3) will Day-1-test the v1 prompt to catch the next batch.
