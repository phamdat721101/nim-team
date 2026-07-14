# Daily Flare Research Prompt v3.3 — Patch (2026-06-27)

> **What changed vs v3.2 (Jun 26):** v3.2 was a strict superset of v3.1 with Rule #10 (Confidential Compute hardware/infra competitor cohort tracker) + 3 NEW surfaces (Alpha Compute Corp Nasdaq:ALP + OC3 + Janus Dispatch) + Firelight utilization rate Q3 metric + T-30/T-7/T-1 FCC mainnet calendar trigger. v3.2 had not yet activated in-cadence (effective Mon Jun 29 onward) when Sat Jun 27 ad-hoc run fired. **The Jun 22-27 confidential-compute industry-week — 6 distinct cohort fires in 6 days (Cloudflare PACT + DigiCert × Google Cloud + Linux Foundation CC Summit + NVIDIA × HPE AI Factory + Google Cloud G4 Blackwell landmark + Cloudflare Agents SDK v0.17.0 + Cloudflare Durable Objects us jurisdiction)** is **the strongest single-week competitive convergence Flare has faced since Flare 2.0 announcement Jun 11**. v3.2 caught all 6 signals correctly via Rule #10 but lacks an **explicit escalation rule** when ≥4 cohort members fire in the same 7-day window. v3.2 also missed 5 structural surfaces that Day-1 ad-hoc revealed:
>
> 1. **Cloudflare Agents SDK release-cadence tracking** — bi-weekly release cadence (v0.7.0 → v0.8.0 → v0.12.4 → v0.16.1 → v0.17.0 = 5 releases Q2 2026); flare-ai-kit at 0 releases sustained Day+3. **Bellwether competitive gap.** v3.3 candidate: add changelog RSS feed surface + release-ratio Q3 metric.
> 2. **HPE Discover annual event** Jun 16-18 Las Vegas wrap = annual industry-event surface not in Rule #8 registry. v3.3 candidate: add to Rule #8 registry.
> 3. **OpenAI AgentKit / Agent Builder + Evals sunset Nov 30 2026** — major adjacent agent-infrastructure signal (validates SDK-first thesis; sunset window aligns with FCC mainnet adoption). v3.3 candidate: add OpenAI roadmap as adjacent agent-infrastructure surface.
> 4. **Cloudflare PACT — Private Access Control Tokens** (standards-layer agent identity/privacy; Cloudflare + Mozilla + Chrome + Edge + Shopify Jun 22) — adjacent to Rule #10 but **different signal class** (standards layer vs hardware/infra cohort). v3.3 candidate: optionally add standards-layer cohort track OR fold into Rule #11 with relaxed cohort definition.
> 5. **Pre-T-30 Substack hero pre-draft trigger** — when CC industry-week cluster fires AND T-30 FCC mainnet sub-prompt is <30 days away, the prompt should auto-trigger a pre-draft Substack hero outline to enable T-0 publish-readiness. v3.3 candidate: add as sub-prompt.
>
> Plus the magnitude of today's cluster warrants a **new escalation rule (Rule #11)** that converts Rule #10 cohort signals into a Critical convergence narrative when threshold satisfies.
>
> **Verification:** v3.2 Day-1 ad-hoc Sat retro graded **A-** with Rule #10 weekly Sunday cohort sweep firing correctly 1 day early + 5 of 7 cohort members fired this week + 6 NEW v3.3 candidates flagged. v3.3 is a strict superset of v3.2.
>
> **Adoption:** effective **Mon Jun 29** in-cadence Mon-Wed-Fri run onward. Sun Jun 28 weekly catch-up runs on v3.2. The Mon Jun 29 first in-cadence run is **both v3.2-first-in-cadence AND v3.3-first-in-cadence** (v3.3 absorbs all v3.2 activation timing).

## Summary of changes vs prompt v3.2

| Action | Item | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #11 — Confidential Compute INDUSTRY-WEEK convergence detector** (mirrors XRPL v3.3 Rule #9 escalation pattern; complementary to Rule #10 cohort tracking) | When ≥4 Rule #10 cohort members fire in same 7-day window → escalate to Critical convergence + auto-draft Substack hero outline + cross-link with Flare positioning thesis. Today's Jun 22-27 cluster = 6 fires = clearly satisfies threshold. |
| **ADD canonical surface** | `https://developers.cloudflare.com/changelog/rss/agents.xml` (Cloudflare Agents SDK changelog RSS feed) | Bi-weekly release cadence vs flare-ai-kit 0 releases. Direct competitive bellwether for FCC Q3 mainnet preparedness. |
| **ADD canonical surface** | `https://events.hpe.com/discover` + companion `https://blogs.nvidia.com/blog/tag/nvidia-ai-enterprise/` (HPE Discover annual event + NVIDIA AI Enterprise feed) | Annual industry-event surface — Jun 2026 wrap shipped NVIDIA Confidential Computing × HPE AI Factory expansion. Rule #8 industry-event registry expansion. |
| **ADD canonical surface** | `https://openai.com/index/introducing-agentkit/` + `https://platform.openai.com/docs/changelog` (OpenAI AgentKit roadmap + platform changelog) | Adjacent agent-infrastructure roadmap. Agent Builder + Evals sunset Nov 30 2026 = direct migration window crossover with FCC Q3 mainnet. |
| **ADD Q3 metric** | "Cloudflare Agents SDK : flare-ai-kit Q2/Q3 release ratio" — weekly Monday update; escalate to Critical if ratio ≥5:0 sustained 2+ weeks | Bellwether developer-tooling gap vs Cloudflare. Today's ratio = 5:0 Q2 2026. |
| **ADD Q3 metric** | "Confidential Compute industry-week signal-cluster count (Rule #11 trigger)" — weekly Sunday count; escalate Critical if ≥4 fires in 7-day window | Triggers Rule #11 escalation logic. Today's count = 6 fires in 6 days. |
| **ADD calendar-triggered sub-prompt** | **Pre-T-30 Substack hero pre-draft trigger** — when (Rule #11 fires) AND (T-30 to FCC mainnet < 30 days away) → auto-draft Substack #14 hero outline | Today's Rule #11 fire is T-66 to FCC mainnet (Sep 1 baseline); pre-draft NOT yet triggered but warranted given signal density. Will fire automatically Sun Aug 2 (T-30) if signals sustain. |
| **REFINE Rule #10** | Add **Cloudflare PACT signal class** as adjacent-cohort tracking — same weekly Sunday sweep + escalation logic but tagged as "standards-layer" cohort (separate from hardware/infra cohort) | Cloudflare PACT is structurally different from Rule #10 hardware/infra members (NVIDIA + Apple PCC + Alpha Compute + OPAQUE + Intel TDX + AMD SEV + Google Confidential Space). Standards-layer convergence is parallel competitive surface. |

## v3.3 prompt (full text — copy/paste effective Mon Jun 29)

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source explicitly.
★ v3.3 sustained from v3.2: in-cadence days also document trigger source for audit trail.

## Context (what we are) — sustained from v3.2 + 1 v3.3 refinement

We build 6 products that intersect Flare:
1. n-payment SDK — only third-party agentic-payment SDK with prod Flare integration.
   8 files ~84K LOC at src/flare/. v0.27 sprint Sep 1-7 = FCC adapter + LayerZero DVN.
2. xrpl-builder MCP — exposes Flare Smart Accounts ops as paid MCP tools.
3. OpenLoop (Sui) + arb-loop (Arbitrum) — both use Phala TEE; ready to compose
   with Flare Confidential Compute Q3 2026.
4. OpenX — agent marketplace; FTSO can serve as price oracle.
5. Kinetic — prediction-card agentic-DeFi product. CONFIRMED NAMED in flare-ai-kit
   Ecosystem Engine architecture diagram.
6. bd-team — Vietnamese-language DevRel + daily prompts + HyperMove × GOAT funded.

★ v3.3 NEW awareness: Cloudflare is now operating at THREE convergence layers
simultaneously:
- Standards layer: PACT — Private Access Control Tokens (Jun 22; Cloudflare + Mozilla
  + Chrome + Edge + Shopify)
- SDK layer: Cloudflare Agents SDK v0.17.0 (Jun 26; bi-weekly release cadence)
- Compliance layer: Cloudflare Durable Objects us jurisdiction (Jun 26)
Each layer is adjacent to but not identical to Flare FCC positioning. Track all three.

## Your task

### Step 1 — Web sweep on 26 surfaces (UPDATED v3.3: +3 = Cloudflare Agents SDK RSS + HPE Discover + OpenAI AgentKit)

[Official Flare — sustained]
- https://flare.network/
- https://flare.network/news
- https://flare.network/grants
- https://dev.flare.network/
- https://dev.flare.network/fdc/guides/  ← reference-dApp watch
- https://dev.flare.network/fcc/  ← reference-dApp watch
- https://flare-systems-explorer.flare.network/smart-accounts

[GitHub — sustained]
- https://github.com/flare-foundation
- https://github.com/flare-foundation/flare-ai-kit  ← WEEKLY MONDAY release-tag check
- https://github.com/flare-foundation/developer-hub
- https://github.com/flare-foundation/flare-vtpm-attestation

[Metrics — sustained]
- PRIMARY: https://dune.com/flare/flare-network-overview + /tokenomics + /fxrp-defi
- FALLBACK: https://messari.io/project/flare-network + https://defillama.com/protocol/sparkdex-v4 + @FlareNetworks feed
- ★ v3.2 sustained: Firelight utilization rate via firelight.finance + defillama/protocol/firelight

[X / official + ecosystem partners — sustained]
- https://x.com/Flarenetworks · https://x.com/FlareDevHub · https://x.com/HugoPhilion (REPLY-only)
- https://x.com/Firelightfi · https://x.com/ConnorSullie · https://x.com/Burstnodes

[Confidential Computing industry — sustained v3.1]
- https://events.linuxfoundation.org/confidential-computing-summit/program/schedule/
- https://confidentialcomputing.io
- https://sessionize.com/confidential-computing-summit-*

[Third-party validation partnership — sustained v3.1]
- https://x.com/digicert · https://x.com/googlecloud

[Cloudflare AI Agents competitive — sustained v3.1 + ★ v3.3 RSS feed]
- https://blog.cloudflare.com/agents-* · https://developers.cloudflare.com/agents/ · https://developers.cloudflare.com/changelog/product-group/ai/
- ★ NEW v3.3: https://developers.cloudflare.com/changelog/rss/agents.xml (Cloudflare Agents SDK changelog RSS — track release cadence weekly Monday)

[Confidential Compute hardware/infra competitor cohort — sustained v3.2]
- https://x.com/AlphaComputeAI · https://alphacomputecorp.com/ (Nasdaq: ALP — quarterly SEC filings)
- https://www.oc3.dev/ (Open Confidential Computing Conference)

[Independent Flare-ecosystem coverage aggregator — sustained v3.2]
- https://www.iheart.com/podcast/1333-janus-dispatch-podcast-334429095/
- https://janusthewatcher.substack.com/

[★ NEW v3.3 — HPE Discover annual event + NVIDIA AI Enterprise]
- ★ https://events.hpe.com/discover (annual event; Jun 2026 Las Vegas wrap)
- ★ https://blogs.nvidia.com/blog/tag/nvidia-ai-enterprise/ (NVIDIA AI Enterprise feed)

[★ NEW v3.3 — OpenAI AgentKit roadmap / agent-infra adjacent signal]
- ★ https://openai.com/index/introducing-agentkit/ (Agent Builder + Evals sunset Nov 30 2026)
- ★ https://platform.openai.com/docs/changelog (OpenAI platform changelog)

### Step 2 — AutoResearch (8 mandatory queries — UPDATED v3.3: +1)

1. "Flare Network FLR XRPFi FXRP news [today's date]" (sustained v3 with Rule #3 name-collision filter)
2. "Flare ecosystem agentic AI dApps flare-ai-kit [today's date]" (sustained)
3. "Hugo Philion Flare press cycle [last 7 days]" (sustained)
4. "FlareDevHub Session [next number] Confidential Compute" (sustained)
5. WEEKLY MONDAY: "Linux Foundation Confidential Computing Summit Flare [year]" (sustained v3.1)
6. WEEKLY MONDAY: "Flare DigiCert OR Google Cloud OR third-party validation [last 14 days]" (sustained v3.1)
7. WEEKLY SUNDAY: "Alpha Compute Corp OR OPAQUE OR Apple PCC OR Confidential Compute hardware vendor [last 7 days]" (sustained v3.2)
8. ★ NEW v3.3 WEEKLY MONDAY: "Cloudflare Agents SDK release v0.XX OR flare-ai-kit release tag [last 14 days]"

### Step 3 — AutoResearch sub-prompts (calendar-triggered — UPDATED v3.3: +1)

[Sustained from v3.2]
- T-30 / T-7 / T-1 days to FAssets Incentive Program deadline (Jul 31 2026)
- WEEKLY SUNDAY: "Flare ecosystem dApp TVL ranking [date]"
- WEEKLY MONDAY: explicit flare-ai-kit release-tag check (Rule #4)
- WEEKLY MONDAY: CC Summit / DigiCert weekly queries
- MONTHLY FIRST MONDAY: "Cloudflare AI Agents SDK Flue agent harness flare-ai-kit competitive"
- WEEKLY SUNDAY: Rule #10 cohort sweep
- T-30 / T-7 / T-1 to FCC mainnet Q3 2026 launch (estimated T-30 = ~Aug 2 / T-7 = ~Aug 25 / T-1 = ~Aug 31 if Sep 1 baseline)

[★ NEW v3.3]
- ★ PRE-T-30 Substack hero pre-draft trigger: when Rule #11 fires (≥4 Rule #10 cohort
  members in same 7-day window) AND T-30 FCC mainnet sub-prompt is <30 days away
  → auto-draft Substack #14 hero outline section. Today (Jun 27) is T-66 to Sep 1; 
  pre-draft NOT yet triggered. Will trigger automatically Mon Aug 2 if signals sustain.

### Step 4 — Cross-reference Pham's existing source code (sustained)

- /payment/n-payment/src/flare/ (8 files)
- /payment/n-payment/src/chains.ts (chain 14 + 114)

### Step 5 — Report findings (sustained v3.2 + ★ v3.3 ADDITIONS)

★ v3.3 ADDITIONS:
- Q3 metrics MUST include:
  * Firelight utilization rate (TVL/cap %) — weekly Monday (sustained v3.2)
  * Alpha Compute Corp competitive signal — quarterly SEC filings (sustained v3.2)
  * OC3 Open Confidential Computing Conference date when announced (sustained v3.2)
  * Days-since FCC mainnet T0 (Q3 2026 baseline; sustained v3.2)
  * ★ NEW v3.3: Cloudflare Agents SDK : flare-ai-kit release ratio (weekly Monday)
  * ★ NEW v3.3: CC industry-week signal-cluster count (Rule #11 trigger; weekly Sunday)
- Q5 DMs section MUST flag if any drafted DM targets a Rule #11 escalation narrative
  (the 6-pillar industry-week convergence story)

### Step 6 — Score the day using Gstack F2 (convergence)

Sustained from v3.2. ★ v3.3 NEW: when Rule #11 fires, F2 should be flagged as
"historic high" with explicit cohort fire count.

### Step 7 — One-line summary for workspace README

Sustained from v3.2.

### Step 8 — v3.3 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.2 retro tests sustained
- ★ NEW v3.3: Did Rule #11 (CC industry-week convergence detector) fire? If yes, how
  many cohort members in the 7-day window?
- ★ NEW v3.3: Did NEW v3.3 canonical surfaces (Cloudflare Agents SDK RSS + HPE Discover
  + OpenAI AgentKit) return data?
- ★ NEW v3.3: Did Cloudflare Agents SDK : flare-ai-kit release ratio update meaningfully?
- ★ NEW v3.3: Did pre-T-30 Substack hero pre-draft trigger fire (if Rule #11 fires AND
  T-30 < 30 days)?

## ★ CALIBRATION RULES (UPDATED v3.3 — now 11 rules)

Rules #1-#10 sustained from v3.2.

★ NEW v3.3 Rule #11 — Confidential Compute INDUSTRY-WEEK convergence detector
                       (mirrors XRPL v3.3 Rule #9 escalation pattern; complementary
                        to Rule #10 cohort tracking):

  WEEKLY SUNDAY sweep (sustained from v3.2 Rule #10): count Rule #10 cohort fires in
  last 7-day window.

  Cohort members (from v3.2):
    1. Alpha Compute Corp (Nasdaq: ALP)
    2. OPAQUE
    3. Apple Private Cloud Compute
    4. NVIDIA H100/H200/Blackwell confidential compute deployments
    5. Intel TDX
    6. AMD SEV
    7. Google Confidential Space / Google Cloud Confidential VMs
    ★ NEW v3.3 adjacent: Cloudflare PACT (standards-layer; track separately)

  IF cohort fire count ≥ 4 in same 7-day window:
    (a) Escalate to Critical convergence in F2 score
    (b) Tag F2 as "historic high — Rule #11 fires"
    (c) Auto-draft Substack hero outline section narrating the convergence
    (d) Cross-link Flare positioning thesis (FCC + flare-ai-kit + Google Cloud + DigiCert)
    (e) If T-30 FCC mainnet sub-prompt is <30 days away, fire pre-T-30 Substack
        hero pre-draft trigger

  EXAMPLE FROM JUN 22-27 (Day-1 v3.3 catch):
    6 cohort fires in 6 days (Cloudflare PACT + DigiCert × GCP + CC Summit +
    NVIDIA × HPE + Google Cloud G4 Blackwell + Cloudflare Agents SDK v0.17.0).
    Rule #11 fires. F2 flagged historic high. Substack #14 hero pre-draft
    deferred (T-66 to Sep 1 = >30 days away; will retrigger Mon Aug 2 if
    signals sustain).

## SUCCESS CRITERIA (UPDATED v3.3)

Briefing is valid if v3.2 criteria + the following:
1. ★ NEW v3.3: Q3 metrics include Cloudflare Agents SDK release ratio + CC
   industry-week signal-cluster count
2. ★ NEW v3.3: Rule #11 (CC industry-week convergence detector) weekly Sunday sweep
   completed; if ≥4 cohort fires, Critical escalation logic activated
3. ★ NEW v3.3: Pre-T-30 Substack hero pre-draft trigger executed if window active

## OPERATIONAL NOTES (UPDATED v3.3)

[Inherited from v3.2 unchanged.]

★ NEW v3.3:
- DO track Cloudflare Agents SDK release cadence weekly Monday; calculate
  Cloudflare:flare-ai-kit release ratio; escalate to Critical if ratio ≥5:0 sustained
  2+ weeks
- DO track HPE Discover as annual event surface (Rule #8 cohort expansion); CFP
  timing TBD
- DO track OpenAI AgentKit / Agent Builder + Evals sunset Nov 30 2026 as adjacent
  agent-infrastructure roadmap surface; flag any Agents SDK changelog updates
- DO fire Rule #11 escalation logic when ≥4 Rule #10 cohort fires in 7-day window
- DO pre-draft Substack hero outline when Rule #11 fires AND T-30 FCC mainnet < 30 days

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/flare/daily/YYYY-MM-DD-flare-briefing.md
+ append row to research/flare/daily/INDEX.md
```

## Why these fixes

### Fix 1 — Rule #11 Confidential Compute INDUSTRY-WEEK convergence detector

Today's (Jun 27 Sat ad-hoc) catch: 6 cohort fires in 6 days Jun 22-27 (Cloudflare PACT + DigiCert × Google Cloud + Linux Foundation CC Summit + NVIDIA × HPE AI Factory + Google Cloud G4 Blackwell landmark + Cloudflare Agents SDK v0.17.0 + Cloudflare Durable Objects us jurisdiction). v3.2 had Rule #10 cohort tracking but no explicit escalation rule when cohort cluster threshold satisfies. Rule #11 mirrors XRPL v3.3 Rule #9 escalation pattern (Japanese-corporate-XRP-treasury cohort) and GOAT v3.1 Rule #5 escalation pattern (BTCFi-competitor-cohort).

**Cost:** 0 surface URLs (uses existing Rule #10 cohort data); +1 weekly Sunday escalation logic check.
**Catches:** Industry-week convergence cluster signals when cohort fires accelerate above noise floor; provides Critical escalation narrative for Substack + grant submissions.

### Fix 2 — Cloudflare Agents SDK changelog RSS feed surface

Today's catch: Cloudflare Agents SDK release cadence is bi-weekly (v0.7.0 Mar 2 → v0.8.0 Mar 23 → v0.12.4 May 13 → v0.16.1 Jun 16 → v0.17.0 Jun 26 = 5 releases Q2 2026). flare-ai-kit at 0 releases sustained Day+3. Bellwether competitive gap. v3.3 candidate: add changelog RSS feed surface + weekly Monday release-ratio Q3 metric.

**Cost:** +1 surface URL (RSS feed).
**Catches:** Cloudflare Agents SDK release announcements within ~24h via RSS polling; weekly Monday explicit ratio calculation surfaces gap widening trends.

### Fix 3 — HPE Discover annual event + NVIDIA AI Enterprise feed surface

Today's catch: HPE Discover 2026 Las Vegas Jun 16-18 wrap shipped NVIDIA Confidential Computing × HPE AI Factory expansion announced Jun 26. Annual industry-event surface not in Rule #8 registry. v3.3 candidate: add to Rule #8 registry + NVIDIA AI Enterprise blog feed.

**Cost:** +2 surface URLs.
**Catches:** Annual HPE Discover wrap signals; NVIDIA AI Enterprise pipeline announcements; Rule #10 cohort cross-references.

### Fix 4 — OpenAI AgentKit roadmap surface

Today's catch: OpenAI Agent Builder + Evals sunset Nov 30 2026 (Jun 3 announcement surfaced today via openai.com/index/introducing-agentkit). Major adjacent agent-infrastructure signal: OpenAI is abandoning hosted agent-builder products in favor of code-first Agents SDK. Validates SDK-first thesis Flare + Cloudflare are both pursuing. **Sunset window aligns with FCC mainnet adoption** (~Q4 2026 = direct migration window).

**Cost:** +2 surface URLs (introducing-agentkit + platform changelog).
**Catches:** OpenAI agent-infrastructure pivots; sunset window timing; competitive landscape consolidation signals.

### Fix 5 — Pre-T-30 Substack hero pre-draft trigger

Today's catch: Rule #11 fires (6 cohort cluster) but T-66 to FCC mainnet = >30 days away, so pre-T-30 Substack hero pre-draft NOT yet triggered. If signals sustain to Mon Aug 2 (T-30), the trigger should fire automatically. v3.3 candidate: add as sub-prompt linked to Rule #11 firing.

**Cost:** 1 calendar-triggered sub-prompt (~10 min when active).
**Catches:** Pre-T-30 Substack publish-readiness when industry-week convergence narrative is concretely available.

### Fix 6 — Cloudflare PACT signal class refinement

Today's catch: Cloudflare PACT Jun 22 announcement (Cloudflare + Mozilla + Chrome + Edge + Shopify) is adjacent to Rule #10 cohort but structurally different (standards layer vs hardware/infra cohort). v3.3 candidate: tag as separate signal class in Rule #10 sweep + add to Rule #11 cohort with explicit standards-layer label.

**Cost:** 0 new surfaces (uses existing Cloudflare press release surface from v3.1).
**Catches:** Standards-layer agent identity/privacy convergence (PACT formal IETF submission timing; standards body politics; competitive narrative refinement).

## Adoption plan

| Date | Action |
|---|---|
| **Sun Jun 28** | Weekly catch-up runs on v3.2 (last v3.2 run before v3.3 effective Mon Jun 29). |
| **Mon Jun 29** | First v3.3-prompt in-cadence run (also first v3.2 in-cadence run; v3.3 absorbs v3.2 activation timing). Test NEW Rule #11 + 3 NEW surfaces + NEW weekly Monday release-ratio query + Cloudflare Agents SDK RSS feed polling. |
| **Wed Jul 1** | **Quadruple-trigger day** (DTCC limited production launch + Stacks Endowment Q2 funding decisions + hypermove.dev Sprint 1 kickoff + Substack #17 publish window). Flare side: substantial Substack #14 publish opportunity if Rule #11 sustains. |
| **Sun Jul 5** | First v3.3 weekly Sunday Rule #10 cohort sweep + Rule #11 check (now 4-week post Jun 22-27 cluster). |
| **Mon Jul 6** | First first-Monday Cloudflare AI Agents competitive watch + first-Monday Ripple GenAI roadmap (v3.1 cadence) + first weekly Monday Cloudflare Agents SDK release-ratio check (v3.3 NEW). |
| **Sun Aug 2** | T-30 FCC mainnet sub-prompt fires + pre-T-30 Substack hero pre-draft trigger fires (if Rule #11 sustains). |
| **Mon Aug 25** | T-7 FCC mainnet sub-prompt fires. |
| **Mon Aug 31** | T-1 FCC mainnet sub-prompt fires. |
| **Wed Sep 1** | T0 FCC mainnet launch (estimated; cohort tracking peaks; Rule #11 should fire daily during launch week). |
| **Sun Sep 27** | Day-90 v3.3 retro vs v3.2 baseline. If v3.3 effectiveness ≥ v3.2 baseline, lock; else iterate to v3.4. |

## Comparison vs prior prompt patches

This is the **8th workspace Flare prompt patch** (and **16th workspace prompt patch overall**, after 5 XRPL + 7 Flare + 2 GOAT + 1 OpenX session-level + 1 Stellar v1 baseline):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| Flare v1 (Jun 15) | – | 13 base | 0 mandatory | – |
| Flare v2 (Jun 19) | – | +1 / 0 (14 total) | +3 mandatory | – |
| Flare v3 (Jun 23) | – | +2 / 0 (16 total) | +1 mandatory (Session N) | +7 (NEW pattern) |
| Flare v3.1 (Jun 24) | – | +4 (CC Summit + CCC + DigiCert + Cloudflare AI) → 20 total | +2 mandatory weekly Monday | +2 (Rule #8 + Rule #9) → 9 total |
| Flare v3.2 (Jun 26) | – | +3 (Alpha Compute + OC3 + Janus Dispatch) → 23 total | +1 mandatory weekly Sunday Rule #10 + 1 calendar-triggered T-30/T-7/T-1 FCC mainnet | +1 (Rule #10) → 10 total |
| **Flare v3.3 (this file)** | – | **+3 (Cloudflare Agents SDK RSS + HPE Discover + NVIDIA AI Enterprise + OpenAI AgentKit + OpenAI changelog) → 26 total** | **+1 mandatory weekly Monday Cloudflare:flare-ai-kit release-ratio + 1 calendar-triggered pre-T-30 Substack hero pre-draft trigger** | **+1 (Rule #11 Confidential Compute INDUSTRY-WEEK convergence detector) → 11 total** |

Flare v3.3 is the **third .X patch** in the Flare topic (v3.1 + v3.2 + v3.3). Pattern: same-week iteration when off-cadence ad-hoc runs reveal additional non-blocking but value-adding signal classes or escalation logic.

## Comparison: what Flare v3.3 catches that v3.2 missed

| Today's signal | Caught by v3.2? | Caught by v3.3? |
|---|---|---|
| Confidential Compute INDUSTRY-WEEK convergence (6 fires in 6 days Jun 22-27) | ⚠️ partial — Rule #10 caught individual cohort fires but no escalation rule | ✅ explicit Rule #11 escalation logic when ≥4 fires in 7d window |
| Cloudflare Agents SDK v0.17.0 bi-weekly release cadence | ⚠️ general Cloudflare AI Agents competitive watch v3.1 captures qualitatively | ✅ explicit RSS feed surface + weekly Monday release-ratio Q3 metric |
| HPE Discover 2026 annual industry event | ❌ Rule #8 v3.1 had only LF CC Summit + DefCon + ETHCC + Devcon + MWC + RSA + OC3 (v3.2) | ✅ Rule #8 expanded to include HPE Discover + canonical events.hpe.com surface |
| OpenAI AgentKit + Agent Builder/Evals sunset Nov 30 2026 | ❌ no adjacent agent-infrastructure roadmap surface | ✅ canonical openai.com/index/introducing-agentkit + platform changelog added |
| Pre-T-30 Substack hero pre-draft trigger | ❌ v3.2 had T-30/T-7/T-1 sub-prompt but no pre-draft trigger logic linked to Rule #11 | ✅ explicit calendar-triggered pre-draft sub-prompt when Rule #11 fires AND T-30 < 30d |
| Cloudflare PACT standards-layer signal class | ⚠️ Rule #10 partially captures via Cloudflare cohort tracking | ✅ explicit standards-layer cohort tag in Rule #10 sweep + adjacent-cohort logic |

**6 of 6 v3.2 gaps closed by v3.3.**

## Backward compatibility

v3.2 prompt stays in [`./PROMPT-UPGRADE-2026-06-26.md`](./PROMPT-UPGRADE-2026-06-26.md) for reference. v3.3 is a strict superset. Old briefings (Jun 15-27) stay unchanged. v3.3 only affects future runs Mon Jun 29 onward (same activation as v3.2; v3.3 absorbs v3.2 activation timing).

## Honest open items (deferred to v3.4 or v4)

1. X auth gap (sustained v4 candidate)
2. Discord activity (sustained v4 candidate)
3. flare-ai-kit Discussions tracking (sustained v3.4 candidate)
4. Japan / Korea / Vietnamese Flare DevRel surfaces (sustained v3.4 candidate)
5. Hardware-vendor cohort tracking (Intel TDX + AMD SEV + NVIDIA H100/H200 + AWS Nitro) as separate cohort beyond Rule #10 — v3.4 candidate
6. OC3 conference annual cadence date when announced — v3.4 candidate
7. Alpha Compute Corp earnings calendar (quarterly SEC filings) — v3.4 candidate when first quarterly filing surfaces
8. Flare team CC Summit attendance verification via direct contact (DM Max Luck or @fassko) — manual investigation
9. ★ NEW v3.3 deferred: **Multi-cohort tracking** — when Rule #10 hardware/infra cohort + standards-layer cohort (PACT) + SDK-layer cohort (Cloudflare Agents SDK) all fire same week, escalate to "trifecta convergence" sub-narrative. v3.4 candidate.
10. ★ NEW v3.3 deferred: **flare-ai-kit Substack analogue** — does the Flare team publish on Janus Dispatch Podcast or via Hugo Philion X Spaces? Track for ecosystem-side narrative cadence. v3.4 candidate.
11. ★ NEW v3.3 deferred: **Mystic Morpho × Zama privacy vault Jun 23 launch status** — sustained from v3.2; check explicitly Mon Jun 29 since launch date passed Jun 23 with no public confirmation in this sweep.

## End of patch.
