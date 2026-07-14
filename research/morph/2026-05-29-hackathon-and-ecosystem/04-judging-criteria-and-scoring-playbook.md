# Judging Criteria & Scoring Playbook

A tactical breakdown of the **Build In! Payments** judging rubric, translated into concrete actions a builder can execute against. The official rubric is six-dimensional; this doc unpacks each dimension into score-maxing checkpoints.

## The official rubric (recap)

| # | Criterion | Weight |
|---|---|---|
| 1 | Technical Execution | **30%** |
| 2 | Real-World Use Case | **25%** |
| 3 | Product Design & UX | **15%** |
| 4 | Innovation | **15%** |
| 5 | Demo Quality & Presentation | **10%** |
| 6 | Build-in-Public Participation | **5%** |

Plus bonus consideration for: working integrations, deployment completeness, open-source quality, scalability potential.

## How to read the weights

- **Technical (30) + Use Case (25) = 55%.** Lock in these two and you have the math.
- **UX + Innovation = 30%.** This is where polished + novel teams pull ahead.
- **Demo + Build-in-Public = 15%.** Production value of the storytelling.

A team that scores 8/10 on Technical and 8/10 on Use Case but 5/10 on the rest still wins on basis points. Conversely, a team with only 5/10 on Technical can't be saved by the rest. **The order matters.**

## Criterion 1 — Technical Execution (30%)

### What max-score looks like
- Smart contracts deployed and verified on Morph **mainnet** (or, at minimum, Hoodi testnet with explicit acknowledgment).
- Backend live on a public URL, no logins.
- Real on-chain transactions during the demo. Show tx hashes.
- All code in a public repo. Linted. CI green.
- Latency: every interaction <2s.

### Score-maxing checklist
- [ ] Contract addresses listed in README with explorer links.
- [ ] One verified test transaction included in the demo video.
- [ ] At least one integration tests file passing.
- [ ] Deployment instructions reproducible (`make deploy` or equivalent).
- [ ] No `TODO` or `FIXME` in critical paths.
- [ ] Public repo has a `LICENSE` file.
- [ ] Architecture diagram (PNG / mermaid) in the README.

### Common point-leaks
- Demo shows a localhost URL (instant -2 points).
- "Coming soon" anywhere on the live demo (-3 points).
- README missing setup instructions (-1).
- Contracts unverified on the explorer (-1).

## Criterion 2 — Real-World Use Case (25%)

### What max-score looks like
- A specific PH/SEA persona with a real name, age, occupation, and corridor.
- A quantified pain in $ or % (not "users want cheap remittance" but "Maria loses 8.4% — $16.80 — on every $200 monthly transfer to Cebu").
- Sources cited (BSP, World Bank, IMF, Statista) for the market size.
- Direct mapping of every product feature to a beat in the persona's daily flow.

### Score-maxing checklist
- [ ] Persona slide in the deck/README: name + photo (stock OK) + 1-line bio.
- [ ] Cite at least one external data source for pain quantification.
- [ ] Show a side-by-side cost comparison (your product vs. status quo).
- [ ] Include a "day in the life" walkthrough — 5 steps, time-stamped.
- [ ] Address one explicit objection ("but they don't have crypto wallets" → "we use passkey, no seed phrase").

### Common point-leaks
- Generic "users" or "the market" framing (-3).
- No quantified pain (-2).
- Persona feels like a marketing prop, not a real user (-2).
- Solution is in search of a problem (-3).

## Criterion 3 — Product Design & UX (15%)

### What max-score looks like
- Web2-quality polish. Pixel-tight. Mobile-first.
- Onboarding takes <60 seconds, ideally <30 seconds.
- Zero seed-phrase UX. Email / Google / passkey only.
- Every error state has a copy-edited explanation, not a stack trace.
- Clear CTA at every screen.

### Score-maxing checklist
- [ ] Mobile responsive. Test on real iPhone / Android.
- [ ] Empty states designed (not blank screens).
- [ ] Error states designed (not red text dumps).
- [ ] Loading states < 1 second perceived.
- [ ] Typography consistent (one type scale).
- [ ] Color palette has primary + secondary + warning + success defined.
- [ ] Either passkey, email, or social-login auth.
- [ ] First-run experience is testable in <30 seconds.

### Common point-leaks
- Desktop-only UI (-3).
- Seed-phrase shown to user (-3).
- Untranslated console.log error in production (-1).
- Misaligned spacing (-1).

## Criterion 4 — Innovation (15%)

### What max-score looks like
- Either a **new mechanism**, a **new combination of mechanisms**, or a **new UX gesture** that no one else has shipped.
- A 1-sentence explanation a non-technical person can repeat.
- An honest acknowledgment of prior art with a clear "but we…"

### Score-maxing checklist
- [ ] One-sentence "this is the first ____" claim.
- [ ] Honest "vs. existing approaches" table (A is novelty, B is prior art).
- [ ] At least one technical primitive is genuinely new (a hook, a contract pattern, an SDK, a settlement strategy).
- [ ] Architecture diagram makes the novelty visible.

### Common point-leaks
- "We built a wallet on Morph" — too generic (-2).
- Innovation claim that's just a re-skin (-2).
- Overclaiming (e.g., "first-ever blockchain remittance app" — false) (-3).

## Criterion 5 — Demo Quality & Presentation (10%)

### What max-score looks like
- 2-minute video, 1920×1080, 16:9.
- 30 seconds problem (the persona's pain, with a real face / scene).
- 60 seconds product (live, not slides; show actual tx hashes).
- 30 seconds "what's next" (roadmap, accelerator-investable framing).
- Clean audio. No background music drowning the voice.
- Branded thumbnail, accurate title, full description with links.

### Score-maxing checklist
- [ ] Video is exactly 2 minutes ± 5 seconds.
- [ ] Resolution + aspect ratio = spec.
- [ ] Subtitles burned in (accessibility + non-English judges).
- [ ] Show at least one live on-chain confirmation in the 60s product section.
- [ ] Public link works, no age-gate.
- [ ] Posted on YouTube **and** X (cross-post = bonus visibility for Community Choice).

### Common point-leaks
- Localhost URL on screen (-3).
- Off-spec dimensions (-1).
- Screen recording with notification banners visible (-1).
- Voice quality poor (-1).

## Criterion 6 — Build-in-Public Participation (5%)

### What max-score looks like
- 5–7 build-diary posts (floor is 3, but more wins Community Choice).
- Daily cadence during the build period.
- Each post: a screenshot or short clip + a sentence on what you shipped that day.
- Use **`#MorphBuildSprint` AND `#MorphBuildPH`** in every post.
- Tag `@MorphNetwork`.

### Score-maxing checklist
- [ ] Day 1: "We're building X for Y" with persona + screenshot.
- [ ] Day 3: First on-chain tx hash shared.
- [ ] Day 5: First user (even if internal) finishing the flow.
- [ ] Day 7: Demo video preview.
- [ ] Day 10: Architecture diagram drop.
- [ ] Day 12: Final demo + thank-you to organizers.

### Common point-leaks
- Posts using only one of the two required hashtags (-1).
- All posts on the last day (looks fake) (-1).
- No tags / mentions of organizers (-1).

## Bonus signals (uncapped)

These aren't graded directly but inform how judges weigh ties:

| Bonus | What it says |
|---|---|
| **Working integrations** | Connected to OSL Pay / Alchemy Pay / Paydify / Aeon / Bitget Wallet / x402 / Skill Hub. |
| **Deployment completeness** | Mainnet, monitoring, logs, error tracking, sanctions checks. |
| **Open-source quality** | Real LICENSE, real CONTRIBUTING.md, issues template, semantic versioning. |
| **Scalability potential** | Architecture supports 10× users without re-architecture. Numbers shown. |

## A score-projection sheet for Kinetic-shaped submissions

| Criterion | Default Kinetic score | Floor with no extra work | Ceiling with this playbook |
|---|---|---|---|
| Technical Execution (30) | 24 | 22 | **29** (mainnet contracts + verified tx + clean repo) |
| Real-World Use Case (25) | 16 | 14 | **23** (named OFW persona + quantified pain + sourced numbers) |
| Product Design & UX (15) | 12 | 11 | **14** (mobile + passkey + empty/error states) |
| Innovation (15) | 13 | 12 | **15** (Card-Summon DeFi already novel; just frame it crisply) |
| Demo Quality (10) | 7 | 6 | **9** (rerecord at 1920×1080 with subtitles) |
| Build-in-Public (5) | 2 | 1 | **5** (start posting today, 5 daily diaries) |
| **Total** | **74 / 100** | **66** | **95 / 100** |

A baseline Kinetic submission scores ~74. With the playbook applied, it ceilings at 95. The delta is mostly **storytelling, persona work, demo polish, and build-in-public hygiene** — not new code.

## The Pareto-optimal effort allocation

If you have ~24 hours total:

| Hours | Activity | Score lift |
|---|---|---|
| 6h | Persona doc + market sizing + cost-comparison | +6 (Use Case) |
| 6h | Demo video (script, record, edit, upload) | +3 (Demo) |
| 4h | UX polish: mobile, passkey, error states | +2 (UX) |
| 4h | README + architecture diagram + tx hash list | +5 (Technical) |
| 2h | Build-diary posts (5×) | +3 (Build-in-Public) |
| 2h | Submission form + cross-link everything | +1 (catch-all) |

Total: **+20 points** in 24 hours. From 74 → 94.

This is the gstack "boil the lake" insight: **AI compresses the marginal cost of completeness to near-zero.** A team that allocates 24 hours intelligently against this rubric outscores a team that adds 24 more hours of code.
