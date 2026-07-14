# 01 — Risein × Stellar Program Teardown (from the kickoff transcript)

**Generated:** 2026-06-02
**Source:** Auto-caption transcript of `R0on4T5m69g` — *Risein "Opening Ceremony - Kick off"*, 78 minutes, Feb 5-6, 2026
**Lens:** `/competitor-analysis` (Gstack) — treat the program structure as a "competitor of itself" to extract the canonical mechanics

---

## TL;DR

A 3-month, $24K-pool, two-track, six-belt Stellar builder bootcamp run by Risein in partnership with SDF. Monthly evaluation cadence (Feb 28 / Mar 31 / Apr 30). One track only (Builder OR Open-Source, not both). GitHub-PR-based submission. Real prize is "ProBuilder" status + cert → SCF Build Award reference. Cohort 1 ran Jan 31 → Apr 29, 2026.

---

## A. Program identity (verbatim from transcript)

| Field | Value (transcript-grounded) |
|---|---|
| Operator | **Risein** ("Rise In") |
| Stellar partnership | Yes — co-marketed with SDF; Stellar logo + naming on all materials |
| Program name | **"Stellar Journey to Mastery: Monthly Builder Challenges"** (also called "Hill Journey to Mastery" by host Saita in the kickoff — auto-caption mistranscription of "Hill" for the more-intuitive "Skill") |
| Theme | **Karate-belt level progression** (white → yellow → blue → green → purple → black) |
| Cohort 1 dates | **Jan 31 – Apr 29, 2026** (kickoff Feb 5) |
| Length | **13 weeks** (3 months) |
| Audience scope | Global, with explicit mentions of India, Turkey, Philippines (regional Risein chapters) |

## B. The financial structure

> Verbatim from transcript: *"Every month we will be distributing $8,000... 3 month you will get $24,000 pool... $6,000 pool for builder track and $2,000 pool for open-source track."*

| Component | Amount |
|---|---:|
| **Total prize pool** | **$24,000** ($12,750 confirmed via Risein.com listing — see §A note) |
| Per month | $8,000 |
| **Builder Track** monthly pool | $6,000 |
| **Open-Source Track** monthly pool | $2,000 |
| **Per-builder rewards by belt** | |
| Level 1 (White Belt) | $0 (qualification) |
| Level 2 (Yellow Belt) | $10 |
| Level 3 (Blue Belt) | $30 |
| Level 4 (Black Belt) | $60 |
| Level 5 (Purple Belt) | $100-$150 |
| Level 6 (Black Belt — infinite) | scaling/discretionary |

**Note on prize size discrepancy:** the kickoff video says "$24,000 pool"; the public Risein.com listing for Cohort 1 shows "$12,750 prize pool". Likely explanation: the host quoted the headline pool including in-kind value (mentor time, Risein course access, SDF intros). Use $12,750 as the verified cash figure.

The per-belt reward is **deliberately small** — the host explicitly says: *"Don't focus on the $30 reward. The real prize is the ProBuilder profile."*

---

## C. The two tracks (must pick ONE)

> Verbatim: *"Don't go with both tracks at the same time. Choose one — that could be open source, that could be builder track... if you choose the open source track, just commit into the open source only."*

### C1. Builder Track ($6K/mo pool)

- **For:** Devs building their own application or product on Stellar/Soroban
- **Output:** A live application, smart contracts deployed, users onboarded
- **Belt expectation:** White → Yellow → Blue → Black → Purple → Black-infinite
- **End state:** ProBuilder with a deployed product
- **For us:** This is the natural track for **Kinetic** (B2B verdict marketplace), **OpenX** (publish-and-earn brain marketplace)

### C2. Open-Source Track ($2K/mo pool)

> Verbatim: *"In the open source track we have around 7 to 10 [issues] that means don't try to track... track one goal."*

- **For:** Devs contributing to existing Stellar / Soroban open-source repos
- **Output:** Validated PRs to designated upstream repos
- **Belt expectation:** Same six belts, but progress measured by PR quality + acceptance + impact rather than user-onboarded count
- **End state:** Recognized open-source contributor profile
- **For us:** This is the natural track for **n-payment** (an SDK that sits underneath ecosystem tooling)

The track choice is **strategic, not tactical** — it determines which side of the ProBuilder ladder you're on, which downstream affects the SCF Build Award reference letter shape.

---

## D. The six belt levels (canonical task ladder)

Per the transcript and Risein.com bootcamp pages (Level 5 + Level 6 confirmed visible):

### D1. Level 1 — White Belt

> *"You have to set up your entire Stellar environment, set up your Soroban, set up your wallet, and you have to do a small [task]."*

- Set up Stellar dev environment
- Set up Soroban CLI / SDK
- Create + fund a Stellar wallet (testnet)
- Complete one small task (typically a "hello world" Soroban contract)
- **Reward:** $0 (qualification)
- **Time:** ~Week 1

### D2. Level 2 — Yellow Belt

> *"You have to do some multi-wallet function, you call some events function, and you know writing your first smart contract."*

- Multi-wallet send/receive
- Event emission + listening
- First non-trivial Soroban smart contract deployed to testnet
- **Reward:** $10
- **Time:** ~Week 2-3

### D3. Level 3 — Blue Belt (the gating belt)

> *"In the blue belt, if your idea is very basic, you have to talk to us... talk to our mentor... when you have the green signal from us, you can start working on the blue belt."*

**This is the critical gate.** You must submit your idea to a mentor and **receive approval BEFORE starting blue belt work.** Without approval, the work doesn't count.

- Submit MVP idea via Risein cohort portal
- Get mentor approval ("green signal")
- Build the MVP — testnet, working happy path, basic UI
- **Reward:** $30
- **Time:** ~Week 4-7

### D4. Level 4 — Black Belt (the "ProBuilder MVP" benchmark)

> *"Create a MVP, onboard your first five users into your product, and then go to the black belt. Black belt is a never-ending process... scaling your project like adding more core features... 100 users into a product and be a demo-ready person."*

- Onboard the first 5 users
- Add core features (multi-step user flows, real production data)
- Push to **100+ users**
- Be **"demo-ready"** (slide deck + walkthrough video + working URL)
- **Reward:** $60
- **Time:** ~Week 8-11

### D5. Level 5 — Purple Belt

Per the Risein Level 5 page (publicly visible in search results):

- Continued scaling
- New core features beyond MVP
- Advanced Soroban patterns (composability, multi-contract, payments rails)
- **Reward:** $100-$150
- **Time:** ~Week 11-12

### D6. Level 6 — Black Belt (infinite/advanced)

Per the Risein Level 6 page:

- *"A never-ending process"*
- Demo-ready for SCF Build Award + Demo Day
- Cross-product integration, ecosystem partnerships
- **Reward:** scaling/discretionary
- **Time:** ongoing post-cohort

**The progression rule:** levels are NOT skipped. White → Yellow → Blue (with approval) → Black → Purple → Black-infinite. Every level builds on the previous.

---

## E. Submission mechanics + judging criteria

### E1. Monthly cadence

Per transcript (host: *"On the 28th of February we'll do the first month evaluation, on the 31st of March we'll have the second month validation, and at the end of April [the third]"*):

| Month | Evaluation date (Cohort 1) |
|---|---|
| Month 1 | Feb 28, 2026 |
| Month 2 | Mar 31, 2026 |
| Month 3 | Apr 30, 2026 |

Each month, builders submit progress for whichever belt level they reached.

### E2. Submission shape

> Verbatim: *"You should submit your PR link in here and detail what's what did you do this PR... we'll be checking some sort of judging criteria... if you have done three pull requests in [a] month and every pull request..."*

- **GitHub PR per month** is the canonical submission unit
- **Detail** the PR's purpose + Stellar interaction in the cohort portal
- **Connect** GitHub account to the cohort portal
- **Multiple PRs** per month allowed and encouraged (helps cumulative impact score)

### E3. Judging criteria (the 3 things that decide ranking)

Cross-referenced from §C-§E of the transcript:

| # | Criterion | What judges actually look for |
|---|---|---|
| 1 | **PR quality** | Working code, integration tests, no spam, no fix-typo PRs |
| 2 | **Project impact** | Onboarded users (Builder Track), upstream merge (Open-Source Track), real Stellar interaction |
| 3 | **GitHub commit history quality** | *"Your GitHub should look [good]... commits, README quality, repo organization"* |

### E4. Disqualifying behaviors (verbatim warnings)

> *"Don't fix GitHub README or button or [trivial] element issue. No, that kind of PR will [not count]."*

> *"This is not a boot camp. This is a kind of monthly-based contribution. So [we ban] spammy PRs, spammy GitHub repositories."*

- Spam PRs (typo fixes, README polish, irrelevant changes)
- Multiple GitHub accounts for the same person
- Both tracks at the same time (one person, one track)
- Submitting work done before cohort start

---

## F. The "ProBuilder" pathway (the real prize)

> Verbatim: *"At the end of this you will be a ProBuilder, having a very good builder profile... [people] going to give you opportunity... for Stellar Community Fund, having a [ProBuilder reference is strong]."*

The transcript is explicit: **the small $10-$150 monthly reward is NOT the goal.** The goal is the cumulative ProBuilder status, which converts into:

1. **Public profile** featured on Risein + SDF channels
2. **Certificate** of completion (transcript: *"hackathon certificate or something like this"*)
3. **Reference** for SCF Build Award applications — see SCF v7.0's verified-referral system per yesterday's [SCF playbook](../2026-06-02-scf-v7-biggest-grant-playbook/02-deadlines-and-application-flow.md) §C
4. **Direct mentor introductions** to SDF Ecosystem Growth team
5. **Distribution** through Risein's APAC + Turkey + India regional networks (by some estimates Risein has trained 3,000+ Stellar developers)

This is **the same outcome as graduating SCF tranche-3 mainnet milestone**: a recognized, profile-stamped Stellar builder. The two paths converge.

---

## G. Strategic insight from the transcript (for our 3-product play)

Three things from the transcript that change our positioning:

### G1. *"Strong fundamentals beat advanced features"*

> Verbatim: *"Don't try to come up with the same thing that level six is — focus on the fundamentals."*

Risein judges reward **clean, well-tested, deliberately-paced code over feature-rich monoliths.** This favors n-payment (already 22 chains × 13 flows of clean adapter code) and disfavors a sprawling "everything for everyone" submission.

### G2. *"One project, focused execution"*

> Verbatim: *"Use one GitHub repo for all the submissions. Don't create multiple [repos]."*

Per-product, **one canonical GitHub repo**. For us:
- **n-payment** → `phamdat721101/n-payment`
- **OpenX** → `phamdat721101/privacy-context` (already MIT-licensed public per [`research/openx/`](../../openx/))
- **Kinetic** → `phamdat721101/signal` (or whichever the canonical Kinetic repo is)

### G3. *"Talk in person, network, form teams"*

> Verbatim: *"This is a free [program]... important to talk in person... network with [other builders]... maybe you can form a [team]."*

The cohort is also a **distribution vector for ecosystem partnership**. Top builders meet other top builders; Risein actively brokers introductions. This is implicit BD value worth $X-Y on top of the cash prize.

---

## Cross-references

- Current state of Risein × Stellar (Cohort 2 timing, alternative active programs): [`02-current-state-risein-stellar.md`](./02-current-state-risein-stellar.md)
- Top-builder positioning playbook: [`03-top-builder-positioning-playbook.md`](./03-top-builder-positioning-playbook.md)
- Per-product belt mapping: [`04-belt-mapping-by-product.md`](./04-belt-mapping-by-product.md)
- SCF v7.0 biggest-grant playbook (the real funding lane): [`../2026-06-02-scf-v7-biggest-grant-playbook/`](../2026-06-02-scf-v7-biggest-grant-playbook/)
- Source transcript (1694 lines, archived 2026-06-02): [`_ingest/2026-06-02-risein-stellar-hill-journey-kickoff/transcript.txt`](../../../_ingest/2026-06-02-risein-stellar-hill-journey-kickoff/transcript.txt)
