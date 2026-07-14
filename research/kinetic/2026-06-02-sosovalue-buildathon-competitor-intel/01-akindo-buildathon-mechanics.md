# 01 — AKINDO SoSoValue Buildathon Mechanics

**Generated:** 2026-06-02
**Source:** Comment-thread evidence + AKINDO buildathon page header
**Lens:** `/competitive-teardown` (Gstack)

---

## TL;DR

A 5-criterion, multi-wave continuous buildathon with $10K USDC total grant ($7K pool). Judged by panels of 7-10 reviewers per project with score normalization. Built around SoSoValue + SoDEX + ValueChain + AI. Theme: *"Build Your One-Person On-Chain Finance Business."* The wave structure incentivizes shipping working code, not just narrative. Wave 1 reviewers will judge by Wave 2 standards (per the controversy in §3 below).

---

## A. Hackathon header (verbatim from page)

| Field | Value |
|---|---|
| **Title** | "Build Your One-Person On-Chain Finance Business with SoSoValue" |
| **Operator** | AKINDO (`app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA`) |
| **Sponsor** | SoSoValue + SoDEX + ValueChain |
| **Total Grant** | **10,000 USDC** |
| **Pool** | **7,000 USDC** |
| **Distribution Network** | Ethereum |
| **Build with** | SoSoValue, SoDEX, ValueChain, AI |
| **Category** | Tools |
| **GitHub repo (SSI Protocol)** | github.com/SoSoValueLabs/ssi-protocol |
| **Community Discord** | discord.gg/HQuGhhkhUW |

**$3K delta** between Total Grant ($10K) and Pool ($7K) — the difference funds operations, judging, partnership.

---

## B. The 5 judging criteria (with weights inferred from comment patterns)

The page lists 5 criteria. The comment thread gives strong hints at the relative weights based on what reviewers actually score.

| # | Criterion | Inferred weight | What reviewers actually look for |
|---:|---|:---:|---|
| 1 | **User Value & Practical Impact** | **30%** | Does the project actually help a target user? Is the use case concrete? Is there real demand? |
| 2 | **Functionality & Working Demo** | **25%** | Live demo URL? Demo video? GitHub repo with actual code? Submitted PR with implementation? |
| 3 | **Logic, Workflow & Product Design** | **20%** | Does the workflow flow from "research → signal → execution"? Is there end-to-end coherence? |
| 4 | **Data / API Integration** | **15%** | SoSoValue API integration depth? SoDEX integration? ValueChain testnet/mainnet contracts? |
| 5 | **UX & Clarity** | **10%** | Clean UI? Onboarding flow? Easy for a non-crypto user? |

**Weight evidence from comments:**

> *"Most teams will build dashboards / bots / simple analytics. AlphaMind AI feels like ✅ a real startup ✅ a usable product ✅ a complete financial workflow ✅ an AI-native trading platform. That combination is what judges usually reward most."* — Abuzaidkhan

> *"reviewing POD and for the feedback. We understand the 1-point score looks confusing. POD isn't just a demo page — we built the full Telegram bot flow, SoSoValue signal discovery, non-custodial execution logic, SoDEX integration, and testnet/on-chain transactions"* — BuhariSidra2026 reflecting on POD's score

The 1-point POD score is the strongest single signal in the comment thread: even projects with extensive integrations get crushed if the reviewer's first GitHub-glance reads as "demo page". **Submission Quality is implicitly the gate before any of the 5 criteria are even applied.**

---

## C. The wave structure (continuous buildathon)

Per AKINDO's WaveHack Protocol (linked in the page footer):

```
Wave 1 ──► Wave 2 ──► Wave 3 ──► Wave 4 ──► ...continuous
   │           │           │           │
   │           │           │           └─► Refine, scale, launch
   │           │           │
   │           │           └─► Production deployment, mainnet, real users
   │           │
   │           └─► Working code, live integrations, full execution
   │
   └─► Architecture validation, narrative lock, prototype direction
```

Each wave has its own evaluation window. Reviewers score per-wave; cumulative scoring determines reward distribution.

### Wave timeline (from comment evidence)

- **Wave 1 evaluation window:** May 13 → May 22, 2026 (extended from May 13 to accommodate "high-quality submissions")
- **Wave 2 starts:** May 17, 2026
- **Wave 1 results:** May 22, 2026
- **Wave 2 evaluation window:** ~May 22 → ~Jun 30 (estimated)
- **Wave 3:** ~July
- **Wave 4 (final pitch / Demo Day):** ~August

Each wave allows new submissions and refined existing ones. **Builders can keep building during judging but must NOT push to remote repository during the active judging window** (notmartin's quote).

### What changes between waves

| Wave | What's expected |
|---|---|
| Wave 1 | Architecture, narrative, prototype, basic integration |
| Wave 2 | Working code, live integrations, full execution flow, demo video |
| Wave 3 | Production deployment, real users, partner integrations |
| Wave 4 | Mainnet, scaled traction, pitch-ready deck, Demo Day |

---

## D. The judging panel structure

Per fxscalpersignals' question (`May 22 22:24`) and BuhariSidra2026's response (`May 22 22:17`):

> *"The number of judges assigned per project depends on the track and the number of submissions. Some tracks had more judges available, so projects in those tracks got 10 reviews, while others got 7. The scoring system normalizes this so every project is evaluated fairly regardless of the number of judges."*

**Key facts:**
- **7 judges per project minimum**, up to 10 in heavily-judged tracks
- Scores **normalized** across judge-count differences
- Some judges are SoSoValue/SoDEX team members (Grant, lyle, notmartin); some are SCF-style community delegates
- **A project getting only 6 judges by mistake triggered builder complaints** (NovaBuild, fxscalpersignals) — fairness perception matters

### Implication for our submission

- **Be present in Comments and Discord** so judges see our project repeatedly during their review week
- **Don't expect 10 judges** — design the submission for the median 7-judge case
- **Anticipate 1 hostile judge** — make sure the README + Demo Video survive a skeptical first-glance read

---

## E. The "submission quality" implicit pre-screen

POD's 1-point score (despite extensive integrations) reveals an *implicit pre-screen* that's not in the published rubric. From multiple comment threads, the pre-screen filters for:

| Signal | Pass | Fail |
|---|---|---|
| GitHub README quality | Detailed README with arch + usage + demo links | "README only" repo |
| Live demo URL | Hosted, working, accessible | localhost / not deployed |
| Demo video | Clear narration, working features visible | Unclear, broken, low-quality |
| Code in repo | Real implementation visible | Empty repo / placeholder commits |
| Multiple submissions same person | Single canonical project | Confusion (rheyankaj's "Airdrops BMW = ShadowAlpha" issue) |

**Practical implication:** before any reviewer scores us on the 5 criteria, they glance at GitHub. If GitHub looks weak, they round down on every criterion. **GitHub README + repo quality is the hidden 6th criterion.**

---

## F. Withdrawal and reward distribution

Per lyle (May 25): minimum withdrawal = **$10**. Withdrawals at `app.akindo.io/account/withdrawal`. Reward distribution timeline confirmed by BuhariSidra2026 (May 21):

> *"The grant distribution timeline is handled by the Akindo/SoValue team after the judging phase is complete. They will announce the dates and process via email and the official project channels once the results are out."*

This means: **rewards land per-wave AFTER judging closes for that wave.** Builders should plan cash flow accordingly (wave 1 reward arrives ~early June if Wave 1 closed May 22).

---

## G. The "One-Person Business" theme as a judging vector

The hackathon title is *"Build Your One-Person On-Chain Finance Business with SoSoValue."* Every project is implicitly judged on whether it could be operated by a single person and still produce real value.

This is an **explicit competitive advantage for our submission** — Pham *is* a solo operator with a shipped product (`ai.overguild.com`, 5,816 resolved predictions, 5 chain rails). The "One-Person" theme is autobiographically true for Kinetic, while many competitor submissions are framed as multi-team product visions.

> Verbatim from `Sulebz` comment (May 1): *"That idea is powerful—but it's also easy to underestimate how much structure you need to make it real. 'One person running a finance company with AI' is possible in pieces today, but it only works if you design a tight, modular stack instead of chasing hype."*

Frame our submission as: *"This is what the One-Person On-Chain Finance Business actually looks like — built solo, shipping live, 5,816 verified predictions on-chain, 60.8% accuracy."* That's the literal answer to the hackathon prompt.

---

## H. Summary — the rules in 7 lines

1. $10K USDC total grant, $7K USDC pool, Ethereum-distributed
2. 5 weighted criteria: User Value (30%) + Functionality (25%) + Workflow (20%) + Integration (15%) + UX (10%)
3. Multi-wave continuous structure: Wave 1 (May 13-22) → Wave 2 (~May 22-Jun 30) → Wave 3-4
4. 7-10 judges per project with score normalization
5. Implicit 6th criterion: GitHub README quality (POD's 1-point lesson)
6. Wave reviewers score by *next-wave* standards, not the published wave description
7. Theme: "One-Person On-Chain Finance Business" — solo / small-team execution rewarded

These 7 facts shape every product decision in `04-kinetic-upgrade-plan.md`.

---

## Cross-references

- 16-competitor teardown: [`02-sixteen-competitor-teardown.md`](./02-sixteen-competitor-teardown.md)
- Winning archetypes + judging signals: [`03-winning-archetypes-and-judging-signals.md`](./03-winning-archetypes-and-judging-signals.md)
- Kinetic upgrade plan: [`04-kinetic-upgrade-plan.md`](./04-kinetic-upgrade-plan.md)
- Source archive: [`_ingest/2026-06-02-akindo-sosovalue-buildathon-comments/source.md`](../../../_ingest/2026-06-02-akindo-sosovalue-buildathon-comments/source.md)
- AKINDO Buildathon page: https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA
