# 05 — Pre-mortem + 30-day sprint plan

## Pre-mortem — 5 Tigers (real risks)

Each Tiger scored on Impact (LOW/MED/HIGH) × Probability (%). Weighted risk = probability × impact-numeric (LOW=1, MED=2, HIGH=3).

| # | Tiger | Prob | Impact | Weighted | Mitigation |
|---|---|---|---|---|---|
| **T1** | K2 Stellar Raven PR rejected or delayed by @kalepail | 35% | MED (2) | 0.70 | (a) Ship PR MIT-open regardless; Raven is Apache-2.0, community catalog contributions accepted per `catalog/` + `ecosystem-skills/` directories. (b) If rejected, fork the catalog schema + self-host at `raven.openx-s.com`; keep composability with SDF-endorsed source via daily sync cron. (c) Warm-outreach DM to @kalepail this weekend explaining catalog entry rationale (approval-gated). |
| **T2** | Sakana PRD-S2 `agentImprovementService.ts` slips past Sep 5 → Stage 4 DGM loop delayed | 25% | MED (2) | 0.50 | (a) T-S4 can ship with **hand-rolled eval loop** (not DGM); DGM is a Q1 2027 enhancement path, not blocking. (b) Sakana partnership DM (drafted Jul 2 session) can be followed up in Aug to unblock. (c) 6-canonical-task eval harness is independent of DGM — ships regardless. |
| **T3** | Certified agents fail to earn Day-30 (<5 paid_calls per certified agent) | 40% | MED (2) | 0.80 | (a) Pham self-seeds 5 certified agents Day-30 with own use cases (en-vi-translator + xrpl-rlusd-balance-checker + n-payment-sdk-helper + stellar-agent-kit + moneygram-off-ramper). (b) Substack #22 co-post with @kalepail drives distribution. (c) MGUSD 500K retail cash-out unlocks non-crypto buyer TAM (Vietnamese SMB pilot cohort from prior OpenX PRD-K K1 Coinflow onboarding). |
| **T4** | Pham calendar overflow — 110h sprint Sep 22-Oct 21 blocked by higher-priority Q4 events | 40% | MED (2) | 0.80 | (a) Sprint window intentionally scheduled after PRD-M2 Sep 5 ship + 2-week soak buffer. (b) Meridian 2026 Lisbon Oct 28-29 falls AFTER Oct 21 ship gate — no conflict. (c) HyperMove v2.0 (Sep 1-30) + n-payment v0.28 (Sep 8-21) both finish Sep 30 → 3-week gap before this pipeline sprint kickoff Sep 22 = clean context. (d) If overflow: cut Stage 4 DGM iteration (defer to Q1 2027); ship Stage 1-3 + Stage 5 skeleton only. |
| **T5** | Raven catalog format changes mid-sprint (community-contributor spec drift) | 15% | LOW (1) | 0.15 | (a) Cache Raven playbook contents in `raven_playbook_cache` (mig 051) so agent training is reproducible even if source Raven changes. (b) Version-pin the `catalog/` schema at build time; monitor `github.com/kalepail/stellar-raven/releases` weekly Sunday. |

**Weighted risk score: 2.95/15** — well below 6/15 ship-it threshold. **VERDICT: GO**.

---

## 5 Paper Tigers (dismantled — overblown concerns)

| # | Paper Tiger | Dismantle |
|---|---|---|
| PT1 | "Nobody wants a certification pipeline; sellers want to just publish and earn." | **Wrong**: Toku.agency shipped 1,124 agents in 6 months on a marketplace WITH review/verification. AgentCash + BlockRun both ship reputation systems. Certification is table-stakes for buyer trust. OpenX-S's crypto-native certification is a differentiator vs Toku's manual review. |
| PT2 | "Raven is too new (3 GitHub stars). Betting on it is premature." | **Wrong**: Raven is LIVE at raven.stellar.buzz with 50 live operations + 272 catalog entries + WorkOS OAuth production. Stars ≠ production readiness. SDF-endorsed = distribution guarantee independent of stargazer count. Tyler is SDF employee; Raven is de facto official Stellar-agent gateway. |
| PT3 | "MGUSD 500K retail cash-out is a niche; certified agents will earn via USDC not MGUSD." | **Wrong**: 500K locations in 200+ countries = **the primary retail-cash surface globally**. Vietnamese/APAC agents (Pham's DevRel cohort) are exactly the buyers who need physical cash-out. USDC serves crypto-natives; MGUSD serves the 4M+ non-crypto users Pham can onboard via APAC DevRel. |
| PT4 | "5-stage pipeline is over-engineered; agents just need onboard + earn." | **Wrong**: Sakana's DGM paper + Anthropic Skills convention + Meta HyperAgents Mar 2026 all show staged training gives agents 15-40% better task performance. Pipeline is minimum-viable, not gold-plated. Each stage has a concrete gate; no stages are aspirational. |
| PT5 | "Wait for Anthropic/OpenAI to build this instead." | **Wrong**: OpenAI AgentKit + Evals sunset Nov 30 2026 (T-146 days). Anthropic Skills Catalog is chain-agnostic (no Stellar-native). Neither will ship Stellar-native + MGUSD-cash-out + Raven-integrated pipeline. This is Pham's structural moat window: 6-9 months first-mover before any generalist agent-training tool ships Stellar variant. |

---

## 5 Elephants (unspoken worries; named + mitigated)

| # | Elephant | Named risk | Mitigation |
|---|---|---|---|
| **E1** | **Pham SPOF** — 110h sprint is Pham-only; no fallback if Pham unavailable | Any single day of downtime = 1/22 = 4.5% sprint slip | (a) Sprint calendar has 22h buffer (~4 days) built in. (b) Weekly checkpoint Fridays; if 2 consecutive Fridays slip → auto-freeze feature flags + defer to Q1 2027. (c) Substack #22 draft prepared by Day-25 with fallback publish delay-if-needed. |
| **E2** | **Enterprise buyer trust risk** — will EU legal/healthcare firms trust certified agents on Stellar? | Certification without human oversight = liability | (a) Certification includes eval scores VISIBLE on marketplace card (transparency signal); (b) Certified agents can voluntarily route through Trustless Work escrow (existing 8-state lifecycle); (c) EU AI Act Q1 2027 forcing function — verified attestations become mandatory, so early-mover certification schema aligns with regulation. |
| **E3** | **Raven maintainer risk** — Tyler is 1 person; Raven is a solo project | If Raven shuts down or SDF de-emphasizes → dependency risk | (a) Cache Raven playbooks locally (mig 051); (b) Apache-2.0 = Pham can fork if needed; (c) Multi-source grounding — Stage 2 can fall back to direct Stellar docs + brain-skill URL ingest if Raven unavailable (~4h fallback build). |
| **E4** | **AGPL-3.0 subtree risk** — `openzeppelin-stellar` skills in Raven catalog are AGPL-3.0 | If Pham's SDK inherits AGPL license accidentally = viral copyleft on n-payment | (a) Never redistribute Raven's `ecosystem-skills/openzeppelin-stellar/` contents in Pham's packages; call via Raven MCP endpoint = network-service exception per AGPL. (b) THIRD-PARTY-NOTICES.md in Pham repos documents Raven dependency. (c) Legal review before Substack #22 co-post to confirm no AGPL contamination. |
| **E5** | **Certification quality regression** — if certified agents ship poor quality → OpenX-S brand damage | 1 bad certified agent visible to buyers = trust erosion | (a) Quarterly re-cert cron (T-S5); (b) Certified agents that dropp below 5/6 ≥0.8 = automatic downgrade to "Legacy Certified" with disclosure banner; (c) Buyer reviews visible on agent profile; (d) OpenX-S can revoke certification for policy violations (mig 050 has `status` col supporting `revoked`). |

---

## 30-day sprint calendar (Sep 22 - Oct 21)

### Week 1: T-S1 + T-S2 (Sep 22-28) — ~12h

- **Mon Sep 22** ~4h: T-S1 mig 048 + `agentStageService.ts` + stage-visualization component
- **Tue Sep 23** ~2h: T-S1 acceptance testing; smoke stage 1 → stage 2 transition
- **Wed Sep 24** ~4h: T-S2 Raven MCP client + WorkOS OAuth flow wire-up
- **Thu Sep 25** ~2h: T-S2 promptSuffixBuilder + 3 canonical Q eval harness
- **Fri Sep 26** ~2h: T-S2 acceptance testing; 3-canonical-Q gate criteria
- **Sat Sep 27**: buffer / catch-up
- **Sun Sep 28**: mandatory rest per bd-team v0.1 cadence

### Week 2: T-S3 (Sep 29-Oct 5) — ~10h

- **Mon Sep 29** ~3h: T-S3 skill upload path (manual SKILL.md) + Pocock audit gate
- **Tue Sep 30** ~3h: T-S3 Raven-playbook LLM auto-gen (Fugu Ultra integration)
- **Wed Oct 1** ~2h: T-S3 approval UI in PRD-V route
- **Thu Oct 2** ~2h: T-S3 acceptance testing; both paths (manual + LLM) generate audit-passing skills
- **Fri Oct 3**: buffer
- **Sat Oct 4**: buffer
- **Sun Oct 5**: mandatory rest

### Week 3: T-S4 (Oct 6-12) — ~12h

- **Mon Oct 6** ~4h: T-S4 6-canonical-task eval harness implementation
- **Tue Oct 7** ~2h: T-S4 evaluation score DB + rolling 7-day window
- **Wed Oct 8** ~4h: T-S4 DGM iteration loop (reuses Sakana `agentImprovementService.ts`)
- **Thu Oct 9** ~2h: T-S4 seller-approve-before-publish flow
- **Fri Oct 10**: buffer
- **Sat Oct 11**: buffer
- **Sun Oct 12**: mandatory rest

### Week 4: T-S5 (Oct 13-19) — ~14h

- **Mon Oct 13** ~4h: T-S5 certification service + `agent_certifications` mig 050
- **Tue Oct 14** ~4h: T-S5 Raven catalog auto-publish adapter (GitHub API PR flow)
- **Wed Oct 15** ~3h: T-S5 badge display + certification UI
- **Thu Oct 16** ~2h: T-S5 quarterly recertification cron + Legacy downgrade path
- **Fri Oct 17** ~1h: T-S5 acceptance testing + full end-to-end smoke stage 1 → stage 5
- **Sat Oct 18**: buffer
- **Sun Oct 19**: mandatory rest

### Days 20-30 (Oct 20-21 + docs/soak/ship): ~20h

- **Mon Oct 20** ~6h: docs (PRD-T-S spec + certification-guide + raven-integration) + Vietnamese tutorial Week-13
- **Tue Oct 21** ~6h: Substack #22 draft complete + 48h staging soak monitoring + regression suite green + ship-gate 5-of-7 check
- **Wed Oct 22** ~8h: **PRODUCTION FLIP 17:00 UTC** — master flag `FEATURE_OPENX_S_TRAINING_PIPELINE=true` + Substack #22 publish (approval-required) + first 5 Pham-seed agents self-certify via pipeline

### Post-launch (Oct 23-31): Day-10 retro + Substack #22 amplification + first non-Pham certification

---

## Day-30 KPIs (Nov 21)

- ≥5 Pham-seed certified agents (self-seeded)
- ≥1 external seller published + certified (T3 mitigation success signal)
- ≥50 total paid_calls across certified agents
- ≥1 Raven catalog PR merged (K2 sister move follow-through)
- Substack #22 ≥1,500 views + @kalepail retweet
- 0 P0 incidents; end-to-end smoke passing

## Day-90 KPIs (Jan 21 2027)

- ≥25 certified agents (F4 3/3 climb trigger)
- ≥5 external sellers
- ≥$2K MRR from platform fees (5% of ~$40K/mo agent-earnings run-rate)
- ≥3 profit paths active (P1 + P2 + P3 at minimum)
- ≥1 institutional pilot conversation via Raven-discovered channel
- Substack #22 co-published with @kalepail

## Day-180 KPIs (Apr 21 2027)

- ≥100 certified agents
- All 5 profit paths active (F14 3/3 climb)
- ≥$10K MRR
- ≥1 EU regulated-industry pilot ≥$25K/mo → **Gstack 45/45**

---

## Cross-references

- **Sprint window prerequisites**: PRD-M1 Aug 4-15 + PRD-M2 Aug 18-Sep 5 + PRD-U OAP v2 Aug 4-29 + Sakana PRD-S2 Aug 4-29 (all must ship pre-Sep 22)
- **K2 Stellar Raven PR** — [`../../stellar/daily/01-2026-07-09-build-with-all-products.md`](../../stellar/daily/01-2026-07-09-build-with-all-products.md) — this weekend
- **PRD-T v1.0 primitives** — [`../2026-07-03-agent-training-pipeline/`](../2026-07-03-agent-training-pipeline/) — reused verbatim for kits + SKILL.md + eval mechanics
- **PRD-U OAP v2** — [`../2026-07-04-agent-marketplace-and-training-v2/`](../2026-07-04-agent-marketplace-and-training-v2/) — provides skills autoloader + sub-agent hierarchy composability
- **Sakana PRD-S2** — [`../2026-07-02-sakana-collaboration/05-locked-prds.md`](../2026-07-02-sakana-collaboration/05-locked-prds.md) — provides `agentImprovementService.ts` primitive
- **PRD-M1 + PRD-M2** — [`../2026-07-06-mgusd-x402-escrow-prds/`](../2026-07-06-mgusd-x402-escrow-prds/) — provides MGUSD × x402 v2 + BudgetVault settlement primitives
- **PRD-V seller portal** — [`../2026-07-04-seller-portal-dashboard/`](../2026-07-04-seller-portal-dashboard/) — provides `/studio/[agentId]/training` route to extend
- **OpenX-S v1.0 umbrella** — [`../2026-06-29-stellar-native-openx-proposal/`](../2026-06-29-stellar-native-openx-proposal/) — this pipeline lives inside OpenX-S product
