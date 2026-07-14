# Builder Playbook — Launching a New Project on Stellar

A condensed, action-oriented playbook for someone planning to apply to SCF and launch on Stellar. Structured as a 90-day sprint from "I have an idea" to "I'm pitching at Demo Day."

## Pre-week 0 — Position your idea

Before writing a single line of code or filling out the SCF interest form, validate against three filters:

### Filter A — Is this Stellar-native?
- Does USDC-as-default unit improve UX vs. another chain?
- Does Stellar's fintech partnership stack (Coinbase, Stripe, MoneyGram, Circle, MoneyGram) materially help your distribution?
- Are you making any of: stablecoins, FX, RWA, remittance, payments, embedded wallets, financial inclusion?

If yes to ≥2 → keep going. If no → consider another chain.

### Filter B — Pick your SCF Track
- **Integration Track** — you're plugging Stellar building blocks into an existing app/audience.
- **Open Track** — you're a new protocol/primitive.
- **Dev Tooling RFP** — you're solving SDF's published need.

### Filter C — Identify your Demo Day moment
What single, live, on-chain action will demo cleanly on stage in 5 minutes?
- "User scans QR → swaps NGN/USDC in WhatsApp" (Rates).
- "User taps passkey → smart wallet created on Soroban" (Socket Five).
- "User borrows on Stellar from a Solana wallet" (Paridot).

Write the demo before you write the architecture.

---

## Day 0–14 — Prep & apply

| Day | Action |
|---|---|
| 0 | Join Stellar Dev Discord. Lurk #scf, #soroban, #builders for 48 hours to absorb tone. |
| 1–3 | Read the SCF handbook end to end. Identify your track + (if applicable) your matching RFP. |
| 4–7 | Write a 1-page concept doc: problem, user, wedge, why Stellar, demo moment, milestones. |
| 7 | Submit the **interest form** (rolling). Don't wait for the perfect doc — they approve in batches. |
| 8–14 | Refine into the **full submission**. Hit the next round deadline. (SCF 44 = June 14, 2026.) |

## Day 14–45 — Build to alpha

Tranche 1 work. Aim to have a working alpha that does the demo moment end to end.

- **Stack defaults:**
  - Soroban smart contracts (Rust).
  - USDC on Stellar as unit of account.
  - Lobstr or similar wallet for testing.
  - Optional: Blend Capital integration if you need yield.
- **Auth pattern:**
  - Pick passkey (Socket Five style) or social/email login (Normal style).
  - Avoid seed-phrase UX.
- **Public traction beats:**
  - Push to GitHub publicly.
  - Tweet weekly devlog (Stellar community Twitter is small enough that it gets noticed).
  - Hit 1–2 hackathons in parallel to build the velocity story.

## Day 45–60 — Audit prep

- Reach out to **Halborn** early. The cohort treats Halborn as the default; SDF's Ecosystem Growth team can broker the intro.
- Saturna is a credible alternative, especially for stablecoin/financial-rail contracts.
- Budget: audits commonly consume one full SCF tranche. Plan it explicitly in the milestone doc.

## Day 60–80 — Pre-launch GTM

While the audit runs:

- **Line up partners.** Pick 2–3 from this default Stellar partnership list:
  - Fiat ramp: Coinbase Pay / Stripe / MoneyGram.
  - Stablecoin liquidity: Circle / CCTP / Link (NGNC) for African corridors.
  - Yield/lending: Blend Capital.
  - Wallet: Lobstr + your own embedded option.
  - RWA: August, Wave Digital, Figure, Ondo.
  - Cross-chain: Wormhole, LayerZero.
- **Plan distribution:**
  - Apply to launch a content pool with **Content DAO** for creator distribution.
  - Get listed on whatever Stellar discovery surfaces exist (community wiki, dev discord pinned threads).
- **Prep the deck:** the 6-point Demo Day template:
  1. Origin / pain story
  2. Market sizing with a real number
  3. Only-on-Stellar angle
  4. Audit completion
  5. Live mainnet demo
  6. Clear ask

## Day 80–90 — Mainnet & Demo Day

- Audit signs off → deploy to mainnet.
- Submit final tranche deliverables.
- Show up to Demo Day with:
  - A live URL.
  - A working demo video (don't rely on live hardware — Paridot/Joshua's mic glitch is a cautionary tale).
  - An ask: users, integrations, capital, partners.

## Day 90+ — Post-Demo-Day

- Open a strategic / seed round leveraging Demo Day visibility.
- Publish post-launch metrics weekly (active users, TVL, volume).
- Apply for a follow-on SCF Build Award if you're shipping a new layer or vertical (Alula's 3-layer roadmap is the template here).
- Mentor next-cohort applicants — community vote weight is real.

---

## Common failure modes (avoid these)

| Failure | Cause | Mitigation |
|---|---|---|
| Tranche slips past audit | Underestimated audit cost or audit delay | Engage Halborn week 1, not week 8 |
| Pitch sounds chain-agnostic | Built generic Web3, sprinkled "Stellar" on top | Use USDC as unit + Stellar-only partner stack from day 1 |
| Demo doesn't work live | Tried to present from local hardware | Pre-record demo video, narrate live |
| No one downloads the app | No distribution partner lined up | Lock in Content DAO content pool + 1 fiat ramp partner before mainnet |
| Built the wrong thing | Skipped the user pain story | Use the 6-point pitch template *backward* — design product to fit pitch |

## Pre-flight checklist (1 page version)

```
[ ] Joined Stellar Dev Discord
[ ] Read SCF handbook
[ ] Picked Track (Integration / Open / Dev Tooling RFP)
[ ] Written 1-page concept doc
[ ] Submitted SCF interest form
[ ] USDC-as-unit-of-account confirmed
[ ] Soroban contract architecture sketched
[ ] Auth pattern chosen (passkey / social / chat)
[ ] Halborn (or Saturna) intro request sent
[ ] At least 2 partner conversations started
[ ] Demo moment written down in 1 sentence
[ ] Hackathon entered in parallel for velocity signal
[ ] Public GitHub + weekly devlog Twitter cadence started
[ ] Demo Day pitch deck draft with the 6-point template
[ ] Post-Demo-Day fundraising plan drafted
```
