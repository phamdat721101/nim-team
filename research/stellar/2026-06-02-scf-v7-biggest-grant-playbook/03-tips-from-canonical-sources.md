# 03 — Tips From Canonical Sources

**Generated:** 2026-06-02
**Source:** Stellar's own `Submission Best Practices` blog (the canonical tip source) + the three reference winners SDF cites by name (Sorobix, Beans App, useSoroban.app) + community advice via SCF Handbook FAQ
**Lens:** `/competitor-analysis` applied to past winners — what they did right that average submissions miss

---

## TL;DR

Three rules from Stellar's own blog. Three reference winners. Six common failure modes (cross-checked from prior workspace session + SCF Handbook FAQ). One sentence summary: **prove technical understanding with code + process maps, prove ecosystem impact with competitor analysis + unmet need, define a Proof-of-Intent first deliverable with right-sized budget.**

---

## A. The three canonical tips (verbatim from SDF)

Per `stellar.org/blog/ecosystem/stellar-community-fund-soroban-submission-best-practices`:

### Tip 1 — Prove you understand the technology and you're ready to start immediately

> *"You and your team must understand how Soroban and/or Stellar work before submitting your project to the SCF. One of the most common issues reviewers find is that many teams haven't done their research, which shows in their submissions."*

**The specific actions SDF asks for:**

- ✅ Explain technical components and how they interact with Soroban and/or Stellar — be detailed
- ✅ Use **process maps**, technical specifications
- ✅ Showcase any code you already have on **GitHub or in a demo video**
- ✅ Explain **why you're using Soroban and/or Stellar over another technology**
- ✅ Beef up team bios with prior experience — bonus points if built on other blockchains
- ✅ Demonstrate knowledge by completing **Soroban Quest or Stellar Quest**
- ✅ Get involved in the **Stellar Developers Discord** — ask questions, provide feedback, engage

**Reference winner SDF cites:** [**Sorobix**](https://communityfund.stellar.org/projects/sorobix-scf-12) — "for an example of a good amount of technical detail."

### Tip 2 — Prove your project will positively impact the Soroban and/or Stellar ecosystems and beyond

> *"Technical details are important, but reviewers will also assess whether your project clearly impacts the Soroban and/or Stellar ecosystems and their target audiences."*

**The specific questions SDF asks you to answer:**

- ✅ Is your project filling an **unmet need** in the ecosystem? Tooling that doesn't exist yet?
- ✅ Have you researched the ecosystem to discover **competitors, potential partners, traction strategies**?
- ✅ How do you **stand out**? How can you work with others?
- ✅ Does your project have **significant impact on your target audience**?
- ✅ Why would users **choose your project over others** in the broader Web3 space?

**Reference winner SDF cites:** [**Beans App**](https://communityfund.stellar.org/projects/beans-app-scf-14) — "for an example of what this could look like."

### Tip 3 — Clearly define your roadmap and deliverables

> *"SCF submissions request funding for a ~3-month-long project with deliverables tied directly to the development of a Soroban and/or Stellar integration."*

**The specific deliverable rules:**

- ✅ **Don't ask for the maximum budget** if your project doesn't need it
- ✅ **Develop a roadmap** detailing what your team accomplishes in the next 3 months
- ✅ **Estimate engineering hours per deliverable** × **average hourly rate** = budget
- ✅ Put this engineering-hour calculation **explicitly in your application**
- ✅ The **first deliverable must be the Proof of Intent** — concrete, technically focused, directly interacts with Soroban/Stellar
- ✅ Reviewers look at the first deliverable in-depth

**Reference winner SDF cites:** [**useSoroban.app**](https://communityfund.stellar.org/projects/usesorobanapp-scf-12) — "for an example of a detailed roadmap and clear first deliverable."

---

## B. The three reference winner case studies (what they did right)

### B1. Sorobix — the technical-depth winner

**SCF round:** SCF #12
**What it is:** A Soroban-native code playground / IDE for Stellar smart-contract development
**Why SDF cited it:** The submission contained extensive process maps, architecture diagrams, and concrete code snippets demonstrating deep Soroban understanding before the team even started building.

**What we copy:**
- A clean architecture diagram in the application body — not a link, but inline
- GitHub link to a public repo with even partial code (a "smoke test" repo is enough)
- A demo video of even the simplest happy path

**For n-payment specifically:** we already have `src/stellar/session.ts` (sub-cent micropayments), `src/stellar/channels-client.ts` (OpenZeppelin Channels integration), `src/stellar/trustless-work.ts` (escrow). **All three are public GitHub artifacts** — link them with line numbers in the submission. This is rare in SCF applications and will visibly differentiate.

### B2. Beans App — the ecosystem-impact winner

**SCF round:** SCF #14
**What it is:** A consumer-facing Stellar payment app focused on micro-savings and group payments
**Why SDF cited it:** The submission clearly identified a target user persona (young African urban professionals), competitive landscape (M-Pesa, Chipper Cash, traditional savings groups), and explained why Stellar specifically wins (cross-border USDC + low fees + group-savings smart contracts).

**What we copy:**
- A 1-paragraph competitor table — "Here are 5 alternatives. Here's why we win on Stellar."
- A clear target-user persona — not "developers", but "the specific persona". e.g., for n-payment: *"Maya, the AI dev who wants to publish a paid MCP without crypto complexity."* (Per `n-payment/2026-06-02-mcp-base-competitive-intelligence/06-non-crypto-seller-walkthrough.md` §A.)
- A specific quantification of ecosystem impact — how many sellers / buyers / TVL / agents

### B3. useSoroban.app — the roadmap-clarity winner

**SCF round:** SCF #12
**What it is:** Documentation portal for Soroban developers (curated tutorials, samples, troubleshooting)
**Why SDF cited it:** The roadmap broke the 3-month project into concrete weekly milestones with engineering-hour estimates per task, and the first deliverable was a deployed, working artifact — not a "research phase."

**What we copy:**
- Weekly milestone schedule, not just monthly
- Hour-level engineering-cost breakdown per deliverable
- First deliverable shipped on testnet within 2 weeks of award
- No "research phase" or "design phase" as a paid deliverable

**For our applications:** every Tranche 1 (MVP) deliverable should be **a deployed + tested artifact**, not a document. n-payment Tranche 1 = "n-payment Stellar Session SDK runs 1000 settled sub-cent calls on Stellar testnet, video posted, integration tests in CI." Not "design document for Stellar Session integration."

---

## C. Common failure modes (cross-source, prioritized by what kills applications)

Cross-sourced from (a) `2026-05-29-scf-may-demo-day/05-builder-playbook.md` failure-modes table, (b) SCF Handbook FAQ, (c) public rejected-application patterns visible on `communityfund.stellar.org/projects`.

### Killer 1 — The "Stellar sprinkle" (lowest #4 Use of Stellar score)

**Symptom:** Generic Web3 product description with Stellar/Soroban added as a chain choice instead of a *core architectural decision*.

**Reviewer reaction:** *"This could be on any chain. Why are you applying to SCF?"*

**Fix:**
- Use **USDC on Stellar** as the unit of account — explicitly
- Cite **specific Stellar primitives** by name (Soroban smart contracts, Trustless Work escrow, Stellar payment channels, AMM, anchor network)
- Explain **what would break if you ported to another chain** — sub-cent settlement, regulated FI compliance primitives (clawback / transfer restrictions), DTCC tokenized-securities interop, etc.

### Killer 2 — Maximum budget without justification

**Symptom:** Asking for $150K with a single-line budget.

**Reviewer reaction:** *"They're optimizing for grant size, not project size."*

**Fix:**
- Show the math: `Engineer A × $80/hr × 320 hrs = $25,600` per deliverable
- Right-size to actual scope — better to ask for $80K with airtight justification than $150K with handwave
- Explicitly note: *"Audit cost is excluded from this budget; we plan to use Audit Bank."*

### Killer 3 — Vague first deliverable

**Symptom:** First deliverable is "Design document and architecture review" or "Research and prototype."

**Reviewer reaction:** *"They aren't ready to build."*

**Fix:**
- First deliverable = **deployed working code on testnet** with at least one integration test
- Tie first deliverable to a public artifact (GitHub PR, testnet contract address, video)
- Make it **measurable** — "10 paid calls flow through the system, settle on Stellar testnet, transaction hashes posted publicly"

### Killer 4 — No Discord / community engagement signal

**Symptom:** Team members don't appear on Stellar Discord, no GitHub issues filed against Stellar repos, no past Quest completion.

**Reviewer reaction:** *"They've never engaged with the community before."*

**Fix:**
- Each team member: **complete Stellar Quest** before submitting (1-2 days of work)
- Each team member: **post in `#scf-general`** at least once before submission
- File **at least one issue or comment** on a Stellar GitHub repo (`stellar/soroban-examples`, `stellar/stellar-core`, etc.)

### Killer 5 — Demo runs from local hardware (Demo Day risk)

**Symptom:** "Live demo" relies on local laptop, plugged-in dev environment, hot-reloading code.

**Reviewer reaction:** *"What happens when the WiFi drops at Demo Day?"*

**Fix:**
- Pre-record demo video; narrate it live
- Demo URL is hosted (Cloudflare / Vercel / Render — pick one and deploy)
- Have a backup screen-recording ready

(Per the May 29 session: *"Paridot/Joshua's mic glitch is a cautionary tale."*)

### Killer 6 — No partnership signals

**Symptom:** Application contains zero references to existing Stellar ecosystem partners.

**Reviewer reaction:** *"They've built in isolation. Won't ride community adoption."*

**Fix:**
- Cite at least 3 existing Stellar ecosystem actors as planned partners
- Default partner stack from prior session §05 still applies:
  - Fiat ramp: Coinbase Pay / Stripe / MoneyGram
  - Stablecoin liquidity: Circle / Link (NGNC)
  - Yield: Blend Capital
  - Wallet: Lobstr + your embedded option
  - RWA: August / Wave Digital / Figure / Ondo
  - Cross-chain: Wormhole / LayerZero
- For n-payment specifically: cite Trustless Work, OpenZeppelin Channels, Anchor Directory partners.

### Killer 7 — Team-bio weak

**Symptom:** Team section says "experienced developers" without GitHub links, prior projects, or named ecosystems they've shipped on.

**Reviewer reaction:** *"Cannot verify execution capability."*

**Fix:**
- Each team member: GitHub link, LinkedIn, 1-line track record
- Highlight prior cross-blockchain shipping experience (per Tip 1 — "bonus points")
- For Pham specifically: cite the n-payment v0.19 SDK (10K+ LOC, 22 chains, 13 protocols, MIT-licensed, public on GitHub) as the proof-of-execution artifact

---

## D. The 7-pillar pre-flight checklist

Before submitting any of our three applications, every pillar must score ≥4/5 internally. Use this checklist:

```
Pillar 1 — Product Market Fit
[ ] Target user persona named explicitly (not "developers")
[ ] Quantitative demand signal (e.g., n-payment GitHub stars, OpenX query volume from existing tier)
[ ] Single-sentence problem statement that doesn't need crypto jargon

Pillar 2 — Track-Specific Criteria
[ ] Track decision documented (Open / Integration / RFP)
[ ] If Open: originality + ecosystem-impact thesis stated
[ ] If Integration: specific Stellar building blocks named
[ ] If RFP: exact RFP referenced

Pillar 3 — Submission Quality
[ ] Process map / architecture diagram inline (not just linked)
[ ] No Lorem ipsum, no template placeholders
[ ] All hyperlinks resolve

Pillar 4 — Use of Stellar
[ ] Soroban + at least one specific primitive named
[ ] USDC-on-Stellar as default unit of account
[ ] "Why Stellar over X" answered with at least 1 paragraph
[ ] Stellar Quest completion noted

Pillar 5 — Integration Plan
[ ] Sequence diagram of payment / data flow on Stellar
[ ] Specific contract / SDK calls cited
[ ] At least 3 ecosystem partners named

Pillar 6 — Ready to Build
[ ] GitHub link to existing code
[ ] Demo video link
[ ] Each team member: GitHub, LinkedIn, prior project link
[ ] At least one team member with prior Stellar / Soroban activity (issue / Quest / Discord post)

Pillar 7 — Budget & Tranches
[ ] Right-sized — NOT max ask
[ ] Per-deliverable hour breakdown shown explicitly
[ ] Audit cost EXCLUDED (use Audit Bank instead)
[ ] First-deliverable budget = deployed-on-testnet artifact, not "design phase"
```

If any line is unchecked, **fix it before submitting** — don't rationalize.

---

## E. The "what to do today" tip distillation (3 lines)

For Pham (today, June 2):

1. **Submit the n-payment Interest Form on `communityfund.stellar.org/awards`.** Don't optimize the form text — the submission triggers the AI-prescreen + referrer pathway, which is the gating event.
2. **Complete Stellar Quest** at `quest.stellar.org`. 1-2 hours, free, completable today.
3. **Post in Stellar Dev Discord `#scf-general`** introducing n-payment. Reference Trustless Work + OpenZeppelin Channels integration in the post — those teams are likely watching that channel.

Three actions. Two hours combined. They unlock the rest of the SCF #44 pipeline.

---

## Cross-references

- Program anatomy: [`01-scf-v7-program-anatomy.md`](./01-scf-v7-program-anatomy.md)
- Deadlines + pipeline: [`02-deadlines-and-application-flow.md`](./02-deadlines-and-application-flow.md)
- Product mapping: [`04-product-mapping-and-track-selection.md`](./04-product-mapping-and-track-selection.md)
- Sequencing plan: [`05-three-round-sequencing-plan.md`](./05-three-round-sequencing-plan.md)
- Reference winners cited:
  - https://communityfund.stellar.org/projects/sorobix-scf-12
  - https://communityfund.stellar.org/projects/beans-app-scf-14
  - https://communityfund.stellar.org/projects/usesorobanapp-scf-12
- Stellar Quest: https://quest.stellar.org
- Stellar Dev Discord: https://discord.gg/stellardev
