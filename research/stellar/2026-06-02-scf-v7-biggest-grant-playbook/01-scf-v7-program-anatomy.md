# 01 — SCF v7.0 Program Anatomy

**Generated:** 2026-06-02
**Source:** Primary-source web fetches of (a) `stellar.org/blog/ecosystem/introducing-scf-v7`, (b) `communityfund.stellar.org/awards`, (c) SCF Handbook (`stellarcommunityfund.gitbook.io/scf-handbook`)
**Lens:** `/competitor-analysis` mapped to SCF as a "competitor of itself" across versions — what changed v6 → v7.0

---

## TL;DR

SCF v7.0 is a 3-track Build Award program with $150K cap per project, paid in 4 milestone tranches (10/20/30/40), running on a 6-week cadence. **Funded projects unlock a post-launch growth pathway** with Follow-on Build Awards (up to $300K total lifecycle), free audits via Audit Bank, Growth Hack UA funding, accelerator support, and distribution intros. The total lifecycle ceiling per project is **$450K** ($150K initial + $300K follow-on). Across our three products applied separately, the lifecycle ceiling is **$1.35M**.

---

## A. The three Build Award tracks

Per `stellar.org/blog/ecosystem/introducing-scf-v7`:

### A1. Integration Track

> *"For teams integrating existing Stellar ecosystem building blocks, including DeFi protocols and ready-to-use wallet functionality, without reinventing the wheel."*

- **Reviewer:** Quarterly-rotating panel of SCF Pilot delegates
- **Use cases & building blocks:** Decided by quarterly (and ad hoc) community votes
- **Best for:** Projects that plug existing Stellar primitives (Blend, Aquarius, Soroswap, Trustless Work) into a new app/audience
- **Score advantage:** Lower originality bar; higher ecosystem-leverage signal

### A2. Open Track

> *"For teams building needed financial protocols and primitives to accelerate onchain growth, or functionality to unlock novel use cases that push the Stellar ecosystem forward. The Open Track is open to all builders, with no requirement to integrate a pre-defined building block."*

- **Reviewer:** Submissions evaluated on ecosystem impact, originality, technical soundness
- **Final award:** Determined by community vote
- **Best for:** Net-new protocols or primitives the ecosystem doesn't have yet
- **Score advantage:** Highest originality bar = strongest narrative if won; community-vote-driven means thread/X visibility matters

### A3. RFP Track

> *"For developer tooling, infrastructure, or ecosystem capabilities explicitly requested by the Stellar ecosystem. RFPs are scoped and published based on identified gaps or strategic needs."*

- **Reviewer:** Panel of SCF Pilot delegates with relevant technical and domain expertise
- **Best for:** Projects matching a published RFP
- **Score advantage:** Demand pre-validated by SDF; lower originality risk; higher execution bar

### Track selection rule

| Project context | Recommended track |
|---|---|
| You build something new the ecosystem doesn't have | **Open Track** |
| You integrate an existing Stellar building block into a new audience/use case | **Integration Track** |
| Your project matches an actively-published RFP | **RFP Track** |
| You build something new but it overlaps with an active RFP | **Apply to RFP if scope is exact match; otherwise Open** |

---

## B. The four-tranche milestone funding structure

Per the SCF v7.0 blog and `communityfund.stellar.org/awards` "Tranche Payments" section:

| Tranche | % of award | Trigger |
|---:|:---:|---|
| 0 | **10%** | **Upon award** (Initial Award Distribution) |
| 1 | **20%** | **MVP** — mid-development milestones, code at usable alpha |
| 2 | **30%** | **Testnet** — advanced product readiness, deployed to Stellar testnet, integration tests passing |
| 3 | **40%** | **Mainnet + verified UX-readiness** — live on Stellar mainnet, clear onboarding flows, functional/tested interfaces, basic usability validation |

### What changed vs. v6

In SCF v6, payments were three equal disbursements with the **Testnet tranche unpaid**. In v7.0, **Testnet is now a paid 30% tranche**, and the final Mainnet tranche is bumped to 40% with explicit UX-readiness criteria.

**Practical implication:** the v7.0 structure pays builders for getting to Testnet (which is the real engineering work), not just for closing milestones on paper. The UX-readiness gate at the final tranche means **mainnet deployment alone is no longer sufficient** — you need a working onboarding flow and tested interfaces.

### USD ↔ XLM conversion

Per the official rules footnote on `communityfund.stellar.org/awards`:

> *"The USD valuation of the budget request in XLM will be calculated using the CF Stellar Lumens-Dollar Settlement Price on the day of payment."*

Using ticker `XLMUSD_RR` from `cfbenchmarks.com/indices/XLMUSD_RR`. Practical implication: at award time you lock USD-denominated budget; XLM amount fluctuates against XLM/USD on each tranche payment day. **For our budgeting purposes, treat the $150K cap as USD; do not over-fit XLM-amount calculations.**

---

## C. The post-launch growth pathway (the lifecycle multiplier)

The single biggest v7.0 change for ceiling-maximization is the **post-launch growth pathway**. Projects with live mainnet deployments and verifiable usage qualify for the following — **stacked, not exclusive**:

### C1. Follow-on Build Awards

> *"Build awards for high-performing teams, up to $300K in total funding over the project's full lifecycle to ship new features or scale integrations that fill a real ecosystem need."*

- **Eligibility:** Live mainnet + verifiable usage (per SDF/handbook)
- **Cap:** $300K incremental on top of the original $150K initial Build Award
- **Use:** New features or scaling existing integrations
- **Review:** Same rigor as initial Build Award

**Lifecycle ceiling per project = $150K + $300K = $450K.**

### C2. Growth Hack

> *"Providing targeted funding and support for user acquisition experiments and repeatable growth loops."*

- **Use:** UA experiments, growth-loop testing
- **Form:** Funding + support; specific cap not published
- **Implication:** This is the post-launch UA budget that v6 didn't have

### C3. Audit Bank

> *"Offering access to vetted auditors and subsidized security reviews as teams scale."*

- **Vetted auditors:** Halborn (typical), Saturna (alternative), others rotating
- **Subsidization:** Partial-to-full coverage, depending on project tier
- **Practical impact:** v6 funded teams typically used one full tranche (~$50K) on audit. Audit Bank means that money stays in the engineering budget, effectively raising the spendable ceiling.

### C4. Accelerators & Launch Weeks

> *"Accelerators and advanced support programs, including BD, go-to-market sprints, and coordinated Launch Weeks."*

- **BD support:** Stellar Ecosystem Growth team broker intros (Coinbase, Stripe, MoneyGram, Circle, Anchorage, etc.)
- **Launch Weeks:** Coordinated multi-project launches with co-marketing
- **Implication:** Don't budget for paid PR — bake the Launch Week assumption into the GTM milestone

### C5. Distribution

> *"Selective agency, distribution, and investment access, including introductions to marketing partners (e.g., Myosin), ecosystem distribution opportunities, and investor connections."*

- **Myosin:** Crypto-native marketing agency partnership
- **Distribution surfaces:** Stellar discovery surfaces, anchor directory, ecosystem feature posts
- **Investor connections:** Direct intros (think SDF as a soft-VC-network)

### The lifecycle math

| Component | Per project |
|---|---:|
| Initial Build Award | $150K |
| Follow-on Build Award | up to $300K |
| Audit Bank (saved cost) | ~$30K-$50K equivalent |
| Growth Hack | undisclosed but real |
| Launch Week + Distribution | high in-kind value |
| **Total lifecycle, cash-equivalent** | **~$450K-$500K+** |

**Across three products applied separately ≈ $1.35M-$1.5M total lifecycle ceiling.**

---

## D. Supporting programs (orthogonal but stackable)

### D1. Instawards (ambassador-led)

> *"Ambassadors may recommend projects for small awards of up to $15K per project to support early experimentation, prototyping, and local pilots."*

- **For:** Early-stage pre-Build-Award teams
- **Cap:** $15K per project
- **Source of recommendation:** Regional Stellar Ambassador chapters
- **Strategic use:** Treat as a *seeding mechanism* — apply for Instaward in a region (Asia / LATAM / Africa) for one of our products as a *pre-Build* validation, then follow with full Build Award in the next round

### D2. Bug Bounty (orthogonal income stream)

Per `stellar.org/grants-and-funding`:

- Stellar protocol vulnerabilities: **up to $250K USD in XLM**
- Soroban platform vulnerabilities: **up to $50K USD**
- For: Security researchers, not project teams
- Strategic use: If our team finds a Soroban bug while integrating, it's a side income lane

### D3. Soroban Quest / Stellar Quest (qualification signal)

Per the Submission Best Practices blog:

> *"Demonstrate your knowledge by completing Soroban Quest or Stellar Quest, gamified learning experiences."*

- **Free, public, completable in days**
- **Practical impact:** Reviewers see Quest completion as proof of technical understanding
- **Strategic use:** **Mandate** — every team member participating in our SCF applications completes Stellar Quest before submission. This is a 1-2 day investment per person that materially raises the "Use of Stellar" pillar score.

---

## E. The submission criteria — 7 review pillars

Per `communityfund.stellar.org/awards` "Submission Criteria for Selection":

| Pillar | What reviewers look for |
|---|---|
| **1. Product Market Fit** | Real user need, validated demand signals, target audience clearly identified |
| **2. Track-Specific Criteria** | Open: originality + ecosystem impact. Integration: building-block integration plan. RFP: exact RFP-scope match. |
| **3. Submission Quality** | Clarity, structure, completeness. AI-prescreen filters low-signal here first. |
| **4. Use of Stellar** | Are you actually integrating Soroban / Stellar primitives? Or generic Web3 with Stellar sprinkled on top? |
| **5. Integration Plan** | Specific architecture for how the project interacts with the network |
| **6. Ready to Build** | Team strength, prior shipping experience, immediate technical feasibility |
| **7. Budget & Tranches** | Right-sized to the work. Each tranche has clear deliverables. Engineering hours × rate justifies ask. |

Each pillar is essentially scored 1-5 in the reviewers' minds. **A 35/35 application is not the goal** (reviewers smell over-perfection). A consistent **4/5 across all 7 (28/35)** wins.

The **lowest-pillar floor is what kills applications.** Most submissions die not from a low max but from a 1/5 or 2/5 on a single pillar (usually #4 Use of Stellar or #7 Budget). De-risking means making sure no pillar is below 3.

---

## F. What's deliberately not changing in v7.0

For honesty, here's what stayed the same vs v6 — these are the parts of the Submission Best Practices blog that *still apply verbatim*:

- **Open application** — anyone can apply, no whitelist, no NDA
- **Community vote for Open Track** — post-screening, the community decides
- **3-month-ish project length** — Build Awards are scoped for ~3 months of focused work
- **Mainnet expectation** — funded projects are expected to ship live products
- **Discord engagement** — still the central community surface (`#scf-general`, `#soroban`, `#builders`)
- **No user acquisition in original budget** — UA money comes from Growth Hack post-launch, not Build Award
- **Halborn / Saturna** as default audit partners — now formalized via Audit Bank

---

## G. Comparison vs. v6 — what changed for our application strategy

| Aspect | v6 (May 29 session assumed) | v7.0 (June 2 actual) | Strategy implication |
|---|---|---|---|
| Tracks | Integration / Open / Dev Tooling RFP | **Integration / Open / RFP** | Same |
| Tranches | 3 equal, Testnet unpaid | **4 (10/20/30/40), Testnet paid** | Cash flow improves; v7.0 less hostile to slower-shipping teams |
| Lifecycle cap | $150K | **$450K with Follow-on** | Sequencing is more rewarding |
| Audit cost | One tranche burned | **Free via Audit Bank** | Shift that tranche back to engineering |
| Referral system | Implicit | **Verified referrals with referrer financial incentives** | Active referral acquisition is now a tactic |
| Prescreen | Human only | **AI-prescreen first, then human** | Submission quality matters more (AI catches sloppy ones) |
| Cadence | Variable | **Every 6 weeks** | Multi-round sequencing is feasible |
| Post-launch support | Demo Day | **Demo Day + Audit Bank + Growth Hack + Accelerators + Distribution + Investor intros** | Apply with the goal of qualifying for the post-launch pathway, not just the initial $150K |

---

## Cross-references

- Live deadlines + application pipeline: [`02-deadlines-and-application-flow.md`](./02-deadlines-and-application-flow.md)
- Tips from canonical sources: [`03-tips-from-canonical-sources.md`](./03-tips-from-canonical-sources.md)
- Product mapping to tracks: [`04-product-mapping-and-track-selection.md`](./04-product-mapping-and-track-selection.md)
- 3-round sequencing plan: [`05-three-round-sequencing-plan.md`](./05-three-round-sequencing-plan.md)
- Primary sources cited:
  - https://www.stellar.org/blog/ecosystem/introducing-scf-v7
  - https://communityfund.stellar.org/awards
  - https://stellarcommunityfund.gitbook.io/scf-handbook
  - https://stellar.gitbook.io/scf-handbook/scf-awards/scf-build
