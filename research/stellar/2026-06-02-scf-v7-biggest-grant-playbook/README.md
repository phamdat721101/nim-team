# 2026-06-02 — SCF v7.0 Biggest-Grant Playbook: 3-Product, 3-Round, $1.35M Lifecycle Ceiling

**Topic:** Stellar
**Date:** 2026-06-02
**Slug:** scf-v7-biggest-grant-playbook
**Methodology:** `autoresearch` SKILL on SCF + Soroban funding programs. Gstack lenses applied — `/competitor-analysis`, `/positioning-ideas`, `/value-proposition`, `/opportunity-solution-tree`, `/beachhead-segment`, `/sprint-plan`, `/pre-mortem`. Primary-source web fetch of (a) `stellar.org/blog/ecosystem/introducing-scf-v7`, (b) `stellar.org/blog/ecosystem/stellar-community-fund-soroban-submission-best-practices`, (c) `communityfund.stellar.org/awards` (live round status), (d) SCF Handbook (`stellarcommunityfund.gitbook.io/scf-handbook` + `stellar.gitbook.io/scf-handbook`). Builds on prior session [`../2026-05-29-scf-may-demo-day/`](../2026-05-29-scf-may-demo-day/).
**Owner:** Pham (BD/builder)

---

## Why this session exists

Pham asked: *"Learn deeply how to join SCF to get the biggest grant from Stellar with all current product. Research how to join, tips, deadline."*

The prior session (May 29) mapped SCF v6 program shape from a Demo Day livestream. **Since then SCF v7.0 has shipped (late May/June 2026)**, replacing the previous structure with a sharper three-track model + four-tranche milestone funding + post-launch follow-on awards. This session updates the program mechanics against v7.0 + designs the **specific multi-round attack plan** that maximizes the grant ceiling our three products (Kinetic + OpenX + n-payment) can pull from SCF.

The single highest-leverage decision: **don't bundle the three products into one application.** SCF Build Awards are project-scoped — bundling caps the ceiling at $150K. Three sequenced applications across three consecutive rounds caps at $450K initial + $900K lifecycle via Follow-on Build Awards = **$1.35M ceiling**. The plan below sequences them.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 0 | This README | Session index + TL;DR + 3-round timeline + cross-references |
| 1 | [`01-scf-v7-program-anatomy.md`](./01-scf-v7-program-anatomy.md) | SCF v7.0 mechanics — three tracks + tranche funding + post-launch pathways + supporting programs (Audit Bank / Growth Hack / Instawards / Accelerators / Bug Bounty) |
| 2 | [`02-deadlines-and-application-flow.md`](./02-deadlines-and-application-flow.md) | Live deadlines (SCF #44 = June 14, then ~6-week cadence). Full application pipeline. AI-prescreen + verified-referral system. 7 review pillars in detail. |
| 3 | [`03-tips-from-canonical-sources.md`](./03-tips-from-canonical-sources.md) | The three canonical Submission Best Practices distilled. Three reference-winner case studies (Sorobix / Beans App / useSoroban.app). Common failure modes. The "first deliverable = Proof of Intent" rule. |
| 4 | [`04-product-mapping-and-track-selection.md`](./04-product-mapping-and-track-selection.md) | How Kinetic, OpenX, n-payment each map to one of the three tracks. Track selection rationale. Why "n-payment first" is the lead-domino choice. |
| 5 | [`05-three-round-sequencing-plan.md`](./05-three-round-sequencing-plan.md) | The full plan — SCF #44 / #45 / #46 sequenced. Per-round budget allocation (10/20/30/40 tranches). Pre-mortem + tripwires. Referral-acquisition plan. |

## TL;DR — the 30-second answer

**The biggest grant SCF can give us is $1.35M lifecycle across three sequenced applications.**

| Round | Deadline | Project | Track | Ceiling | Lifecycle ceiling (with Follow-on) |
|---|---|---|---|---:|---:|
| **SCF #44** | **June 14, 2026** | **n-payment Stellar Session SDK + paid-MCP runtime** | **Open** | **$150K** | **$450K** |
| **SCF #45** | ~July 26, 2026 | **OpenX-on-Stellar** (publish-and-earn brain marketplace) | **Integration** | $150K | $450K |
| **SCF #46** | ~September 6, 2026 | **Kinetic-on-Stellar** (B2B verdict marketplace) | **Open** or **Integration** | $150K | $450K |
| | | | **Total** | **$450K initial** | **$1.35M lifecycle** |

The **lead domino is n-payment** because it's the foundational primitive that catalyzes both OpenX-on-Stellar and Kinetic-on-Stellar (both will cite n-payment as the substrate in their applications). Apply n-payment first, ship its Mainnet milestone, then apply OpenX and Kinetic citing the live mainnet n-payment integration as proof of execution.

## TL;DR — the 5-minute answer

### How SCF v7.0 actually works (the anatomy)

> Per the official SCF v7.0 blog (`stellar.org/blog/ecosystem/introducing-scf-v7`):

- **Three Build Award tracks:** Integration (use existing building blocks), Open (build something new), RFP (solve a published need).
- **Up to $150K USD in XLM per project**, paid in **four tranches**: 10% on award / 20% at MVP / 30% at Testnet / 40% at mainnet + verified UX-readiness.
- **Rounds run every 6 weeks.** SCF #44 deadline is **June 14, 2026** (12 days from today).
- **Total of 504 previously awarded submissions** to date. ~$7.7M+ awarded across SCF #41-#43 in 2026 H1.
- **Post-launch growth pathway:** Follow-on Build Awards (up to $300K total lifecycle), Growth Hack (UA funding), Audit Bank (free Halborn/Saturna audit), Accelerators (BD + GTM + Launch Weeks), Distribution (Myosin agency / investor intros).

### The application pipeline

1. **Interest Form** (rolling — gates everything) → submit ASAP via `communityfund.stellar.org/awards`.
2. **Build Award Submission** (2 weeks after interest approved).
3. **Prescreen + Panel Review** (1 week) — AI-prescreen filters first; human review for strong candidates.
4. **Community Vote** for Open Track (1 week).
5. **Info Collection** (1 week) — final compliance + KYC.
6. **Tranche payments** begin.

### The seven review pillars (judging rubric)

Per `communityfund.stellar.org/awards` "Submission Criteria for Selection":

1. **Product Market Fit**
2. **Track-Specific Criteria** (Open vs. Integration vs. RFP, different bars)
3. **Submission Quality** (clarity, structure, completeness)
4. **Use of Stellar** — are you actually integrating Soroban / Stellar primitives?
5. **Integration Plan** — how does it interact with the network?
6. **Ready to Build** — team strength, prior experience, immediate technical feasibility
7. **Budget & Tranches** — right-sized, milestone-aligned, defensible per-deliverable hours

### The three canonical tips (from Stellar's own blog)

> Per `stellar.org/blog/ecosystem/stellar-community-fund-soroban-submission-best-practices`:

1. **Prove technical understanding** — process maps, technical specs, GitHub code, demo video. Explain *why* Stellar/Soroban specifically. Reference example: **Sorobix**.
2. **Prove ecosystem impact** — fill an unmet need; identify competitors; explain how you stand out. Reference example: **Beans App**.
3. **Define roadmap and deliverables** — first deliverable must be the *Proof of Intent* with direct Stellar interaction. Right-size budget against engineering hours. Reference example: **useSoroban.app**.

### Why apply our three products separately, not as one stack

| Path | Initial ceiling | Lifecycle ceiling | Risk |
|---|---:|---:|---|
| **A — Three separate applications, sequenced** ✅ | **$450K** | **$1.35M** | Higher submission overhead. Mitigated by sharing referrals + best-practices learnings between rounds. |
| B — One unified "Agentic Stellar Stack" application | $150K | $450K | Cleaner narrative but caps ceiling at 1/3 of Path A. |
| C — One application + bundle other two as features | $150K | $450K | Same cap as B. Reviewers may flag scope creep. |

**Path A wins on ceiling. Sequencing also de-risks** — if SCF #44 (n-payment) doesn't land, OpenX and Kinetic still apply with the same independent thesis.

### Why n-payment leads

Per Gstack `/beachhead-segment` lens applied to the three products:

| Product | Track fit | Stellar-native pillar | Lead-domino effect |
|---|---|---|---|
| **n-payment** ✅ | Open Track (or RFP if SDF publishes a "paid-MCP runtime" RFP) | StellarSessionClient + StellarMppAdapter + StellarX402Adapter already shipped in v0.19. Sub-cent micropayments via Soroban one-way-channel contract = the *agentic-AI-commerce* substrate Stellar's CEO publicly endorsed June 1. | **Yes** — both OpenX and Kinetic Stellar applications cite n-payment as their payment runtime |
| OpenX | Integration Track (uses Stellar building blocks via n-payment + Soroban escrow) | Per-query micropayments for AI agent memory access; perfect Stellar-fit ($340B stablecoin supply + agentic commerce thesis) | Independent of Kinetic |
| Kinetic | Open Track (B2B verdict marketplace pattern) or Integration (uses Stellar DeFi for execution) | Verdict + execution receipts via Soroban + Trustless Work escrow | Independent of OpenX |

The lead-domino logic: **n-payment ships first, gets to Mainnet by ~Aug 2026 (per SCF tranche schedule), and becomes the demonstrated Stellar Session payment-runtime that OpenX and Kinetic cite in their respective applications.** This makes their "Use of Stellar" + "Integration Plan" pillars score 5/5 instead of 3/5.

## The 12-day path to SCF #44

| Day | Action |
|---|---|
| **Day 1 (today, Jun 2)** | Submit n-payment Interest Form on `communityfund.stellar.org/awards`. Don't wait for the perfect doc — gating is rolling. |
| Day 1 | DM SCF alumni / Stellar ambassadors for verified referral. (See §02 for referral targets.) |
| Day 2-3 | Write 1-page concept doc: problem, user, wedge, why Stellar, demo moment, milestones. (Template in §05 §B.) |
| Day 4-7 | Refine into the full submission — process maps, GitHub link to `n-payment/src/stellar/session.ts` + `channels-client.ts`, demo video showing 1000 sub-cent settled calls in one Stellar transaction. |
| Day 7-10 | First-deliverable spec: `n-payment Stellar Session SDK + Gateway integration` as Proof of Intent. Right-sized budget against engineering hours. |
| Day 10-12 | Polish + reviewer reads + submit by **June 14 deadline**. |

Per the May 29 session and refreshed against v7.0: **Halborn intro is now part of the Audit Bank** (free for funded projects), so audit risk is lower than the May 29 plan assumed.

## What's new since the May 29 session

| Aspect | May 29 (v6 model) | June 2 (v7.0 actual) |
|---|---|---|
| Track names | Integration / Open / Dev Tooling RFPs | Integration / Open / **RFP** (renamed, sharper) |
| Tranche structure | 3 equal disbursements, Testnet unpaid | **4 tranches: 10/20/30/40, Testnet now paid** |
| Lifecycle ceiling | $150K | **$450K (with Follow-on Build Award)** |
| Audit access | Halborn intro via Ecosystem team | **Audit Bank — formal program** |
| Distribution support | Demo Day | **Demo Day + Myosin agency intros + investor connections + Launch Weeks** |
| Referral system | Implicit (community trust) | **Verified referrals — alumni / ambassadors / accelerators / partners** with financial incentives for referrers |
| Prescreen | Human review only | **AI-prescreen first**, then human review |
| Submission frequency | Variable | **Every 6 weeks** — predictable cadence |

The v7.0 changes all *favor* a multi-round sequencing strategy (predictable cadence + lifecycle ceiling + post-launch pathway), which is why Path A is now strongly preferred over the May 29 single-shot framing.

## Cross-references

- Prior workspace SCF session (Demo Day overview, builder playbook): [`../2026-05-29-scf-may-demo-day/`](../2026-05-29-scf-may-demo-day/)
- Cross-product synthesis (June 2, signals → moves including SCF as joint funding lane): [`../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/`](../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/)
- n-payment v0.19 architecture (`StellarSessionClient` shipped in `src/stellar/session.ts`): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- n-payment paid-MCP beachhead (Stellar Session as the sub-cent narrative): [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/)
- OpenX Sui Overflow + Walrus thesis (the Stellar tier becomes the post-Overflow track): [`../../openx/2026-06-01-sui-overflow-2026-gap-analysis/`](../../openx/2026-06-01-sui-overflow-2026-gap-analysis/)
- Kinetic Somnia/SoSoValue/LiFi context (the rail #6 + Hyperliquid context): [`../../kinetic/2026-06-01-somnia-lifi-integration/`](../../kinetic/2026-06-01-somnia-lifi-integration/)
- **External primary sources:**
  - SCF v7.0 blog: https://www.stellar.org/blog/ecosystem/introducing-scf-v7
  - Submission Best Practices: https://stellar.org/blog/ecosystem/stellar-community-fund-soroban-submission-best-practices
  - Live award rounds: https://communityfund.stellar.org/awards
  - SCF Handbook: https://stellarcommunityfund.gitbook.io/scf-handbook
  - Build Award rules (alt URL): https://stellar.gitbook.io/scf-handbook/scf-awards/scf-build
  - Reference winners: https://communityfund.stellar.org/projects/sorobix-scf-12, /beans-app-scf-14, /usesorobanapp-scf-12
- **Stellar Discord:** https://discord.gg/stellardev (channels `#scf-general`, `#scf`, `#soroban`)
