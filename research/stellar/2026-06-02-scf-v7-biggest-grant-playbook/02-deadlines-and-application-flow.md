# 02 — Deadlines + Application Pipeline

**Generated:** 2026-06-02
**Source:** `communityfund.stellar.org/awards` (live), SCF Handbook
**Lens:** `/sprint-plan` against the live calendar

---

## TL;DR

**SCF #44 deadline = June 14, 2026 (12 days from today).** Rounds run every 6 weeks → next 3 deadlines projected: Jul 26, Sep 6, Oct 18. The Interest Form is rolling and gates everything else — submit ASAP. AI-prescreen filters low-quality submissions before human review. Verified referrals from alumni / ambassadors / accelerators / partners give faster review + higher trust signal.

---

## A. The live round calendar

Per `communityfund.stellar.org/awards` (fetched 2026-06-02):

| Round | Status | Submission Deadline |
|---|---|---|
| **SCF #44** | **Submission OPEN** | **June 14, 2026** ⏰ |
| SCF #43 | Panel Review (in progress) | April 26, 2026 (closed) |
| SCF #42 | Ended | March 15, 2026 |
| SCF #41 | Ended | February 8, 2026 |
| SCF #40 | Ended | November 9, 2025 |
| SCF #39 | Ended | September 21, 2025 |
| SCF #38 | Ended | August 11, 2025 |
| SCF #37 | Ended | July 6, 2025 |

**Rounds run every ~6 weeks.** Projected next 3 deadlines:

| Projected round | Estimated deadline |
|---|---|
| **SCF #45** | **~July 26, 2026** |
| **SCF #46** | **~September 6, 2026** |
| **SCF #47** | **~October 18, 2026** |

These are estimates from the 6-week cadence on the live page. Confirm exact dates on `communityfund.stellar.org/awards` ~2 weeks before each target.

---

## B. The full application pipeline

Per `communityfund.stellar.org/awards` Timeline section, each round has a 5-step process:

```
[ Start ]──► Interest Form ──► Build Award ──► Prescreen + ──► Community Vote ──► Info Collection
            (rolling)         Submission       Panel Review     (Open Track)
            ◄─────── 2 weeks ────────►◄──── 1 week ────►◄─── 1 week ────►◄─ 1 week ─►
```

### Step 1 — Interest Form (rolling, gates everything)

- **Where:** `communityfund.stellar.org/awards` → click "Get Started" or the active round
- **Format:** Short form. Project name, team, brief problem statement, track preference, link to deck/code
- **Gating:** **Submitting the Interest Form ASAP is the single most important action.** It triggers the AI-prescreen + verified-referral pathway. Eligible teams are then invited to submit the full Build Award application.
- **Action for us:** Submit n-payment Interest Form **today** (June 2). OpenX and Kinetic Interest Forms in subsequent rounds.

### Step 2 — Build Award Submission (2-week window)

- **What:** Full submission with all 7 review-pillar fields filled
- **Sections (typical):**
  - Project description
  - Track selection (Open / Integration / RFP)
  - Problem + target user
  - Architecture + Stellar integration plan
  - Team bios + prior experience
  - Roadmap (deliverables + tranche milestones)
  - Budget (with engineering-hours justification)
  - Demo / GitHub / process maps
- **Per Submission Best Practices blog:** include process maps, technical specs, GitHub link, demo video.

### Step 3 — Prescreen + Panel Review (1 week)

- **AI-prescreen (new in v7.0):** filters low-signal submissions (incomplete, off-topic, no Stellar integration plan, generic Web3-with-Stellar-sprinkle).
- **Human panel review:** SCF Pilot delegates. Each delegate scores against the 7 review pillars.
- **Outcome:** advance to community vote (Open Track) or panel decision (Integration / RFP Track).

### Step 4 — Community Vote (1 week, Open Track only)

- **Where:** Soroban Governor (on-chain voting via SCF Pilot governance contract)
- **Voters:** Stellar community members holding voting tokens (delegated stakers)
- **What matters:** Public visibility — Discord engagement, Twitter/X traction, demo video quality, partnership signals
- **Strategic implication:** between Submission and Vote, run a 1-week public-facing campaign — Twitter thread, Discord posts in `#scf-general`, ambassador outreach.

### Step 5 — Info Collection (1 week)

- KYC / KYB compliance
- Tax residency forms (W-8/W-9 equivalents)
- Wallet address verification (the project's Stellar payTo address for tranche disbursements)
- Final agreement signing
- **Strategic implication:** have all KYC docs ready *before* applying. The 1-week window is hard.

---

## C. The verified-referral system (NEW in v7.0)

> Per the SCF v7.0 blog: *"Submissions can be strengthened through verified referrals from trusted ecosystem actors (alumni, ambassadors, accelerators, partners). Referred teams get stronger trust signals and faster reviews, while referrers earn recognition and financial incentives tied to team success."*

### Who can refer

| Referrer category | Examples |
|---|---|
| **SCF Alumni** | Past SCF Build Award winners — see `communityfund.stellar.org/projects` |
| **Stellar Ambassadors** | Regional chapter leaders — list on Stellar Discord and Stellar Ambassadors program page |
| **Accelerators** | Stellar-affiliated accelerators (e.g., past Demo Day partners, Cracked Labs equivalents) |
| **Partners** | Anchor Network partners, ecosystem infrastructure providers (Coinbase, Circle, Stripe, Anchorage, Trustless Work, Blend Capital, Soroswap, Aquarius) |

### How to acquire a referral

1. **Identify 3-5 viable referrers per application** before submitting Interest Form.
2. **Reach out via Stellar Dev Discord** (`#scf-general`, `#scf`, `#builders`) — most ecosystem actors hang out there.
3. **Brief them with a 1-page concept doc** — they need to vouch for technical quality, not market potential.
4. **Make it easy to refer** — write a 2-sentence referral template they can paste verbatim.

### The financial incentive for referrers

> *"Referrers earn recognition and financial incentives tied to team success."*

The exact incentive isn't fully published, but it appears to be a small % of the referred team's award (likely 1-3%). **Practical implication:** referrers have skin in the game now. Quality referrals = real signal.

### Our referral targets per product

| Product | Target referrer 1 | Target referrer 2 | Target referrer 3 |
|---|---|---|---|
| **n-payment** | Trustless Work team (Stellar escrow infra; we already integrate them via `TrustlessWorkClient` in `src/stellar/trustless-work.ts`) | Open-zeppelin Channels team (Stellar one-way-channel contract; we use it in `StellarChannelsClient`) | A past SCF DeFi-infra winner — likely Blend Capital alumni |
| **OpenX** | Stellar Ambassador APAC chapter (agentic-AI commerce thesis) | n-payment (us — once funded, we can refer) | A past SCF AI/ML winner |
| **Kinetic** | n-payment (us) | OpenX (us) | A past SCF DeFi/trading winner |

The compounding effect: **once n-payment lands SCF #44, we become a verified referrer for OpenX in #45 and Kinetic in #46.** This is the real lead-domino logic.

---

## D. The AI-prescreen — what gets you filtered

The v7.0 blog mentions the AI-prescreen but doesn't publish the exact rubric. From comparing rejected v6 submissions (visible on `communityfund.stellar.org/projects`) to winning ones, the AI-prescreen likely filters for:

| Signal | What it checks |
|---|---|
| **Stellar specificity** | Does the submission mention Soroban / Stellar by name in the architecture section, or is it generic "we'll use blockchain"? |
| **Code linkage** | Is there a public GitHub URL? |
| **Architecture clarity** | Are there process maps, sequence diagrams, or block diagrams? |
| **Team plausibility** | Are team members linked to LinkedIn / GitHub with prior shipping history? |
| **Budget defensibility** | Is the budget justified by hour-rate × hours, or is it a single number with no breakdown? |
| **First deliverable concreteness** | Is Tranche 1 a "design document" (weak) or "deployed Soroban contract on testnet with X integration tests passing" (strong)? |

**Practical implication:** before submitting, run our own draft through this checklist. If any answer is "no" or "weak", fix it.

---

## E. Three deadlines, three actions, today

| Deadline | What to do today (June 2) |
|---|---|
| **SCF #44 — June 14 (12 days)** | Submit n-payment **Interest Form** TODAY. Open the application portal at `communityfund.stellar.org/awards`. |
| **SCF #45 — ~July 26 (54 days)** | Lock OpenX-on-Stellar concept doc by July 5. Submit Interest Form by July 12. |
| **SCF #46 — ~September 6 (96 days)** | Lock Kinetic-on-Stellar concept doc by August 16. Submit Interest Form by August 23. |

**The single highest-priority task today:** submit the n-payment Interest Form. Everything else can wait 12 hours.

---

## F. The 12-day path to SCF #44 (n-payment)

| Day | Date | Action | Output |
|---:|---|---|---|
| 1 | Jun 2 (today) | Submit Interest Form. DM 3 referrers via Discord. Read SCF Handbook end-to-end. | Interest Form submitted; referrer pipeline opened |
| 2 | Jun 3 | Write 1-page concept doc. Share with referrers for feedback. | Concept doc v1 |
| 3 | Jun 4 | Receive Interest Form approval (typical 24-48h turnaround). Begin full Build Award draft. | Build Award draft skeleton |
| 4-5 | Jun 5-6 | Architecture section + Stellar integration plan with process maps + GitHub links | Draft v1 |
| 6 | Jun 7 | Demo video recording (1000 sub-cent paid calls settled in one Stellar Session transaction) | Demo v1 |
| 7 | Jun 8 | Roadmap + tranche deliverables. First deliverable = Proof of Intent. | Roadmap section |
| 8 | Jun 9 | Budget breakdown — hours × rate × deliverable. Right-sized, NOT max ask. | Budget section |
| 9 | Jun 10 | Internal red-team review against the 7 pillars. Score each pillar 1-5; fix anything <4. | Reviewed draft |
| 10 | Jun 11 | Referrer review + final edits. | Final draft |
| 11 | Jun 12 | Submit. **Do not wait until Jun 14.** | Submission filed |
| 12 | Jun 13-14 | Buffer day. Run public visibility — Twitter thread + Discord post in `#scf-general`. | Submission visible |

---

## G. What if we miss SCF #44?

**Backup plan:** if June 14 isn't realistic, target **SCF #45 (July 26)** for n-payment.

**Cost:** 6 weeks of delay. Total lifecycle ceiling unchanged ($1.35M), but the entire 3-product sequence shifts by 6 weeks (#46 → ~Oct 18 instead of Sep 6).

**The 6-week shift isn't a disaster** — it actually gives more time for the v1.0 SDK refactor (per `n-payment/2026-06-01-sdk-v019-deep-dive/03-architecture-security-upgrade.md`). The trade-off is: better-prepared application vs. earlier funding.

**Decision rule:** if by Jun 7 the n-payment concept doc + GitHub link + demo video aren't all production-quality, **target #45 instead**. Half a strong application is the kill condition; a polished application 6 weeks later is the right move.

---

## Cross-references

- Program anatomy (tracks, tranches, lifecycle): [`01-scf-v7-program-anatomy.md`](./01-scf-v7-program-anatomy.md)
- Tips from canonical sources: [`03-tips-from-canonical-sources.md`](./03-tips-from-canonical-sources.md)
- Product mapping: [`04-product-mapping-and-track-selection.md`](./04-product-mapping-and-track-selection.md)
- 3-round sequencing plan: [`05-three-round-sequencing-plan.md`](./05-three-round-sequencing-plan.md)
- Primary sources:
  - https://communityfund.stellar.org/awards
  - https://stellarcommunityfund.gitbook.io/scf-handbook
  - https://stellar.gitbook.io/scf-handbook/scf-awards/official-rules-for-submissions
- Stellar Dev Discord: https://discord.gg/stellardev
