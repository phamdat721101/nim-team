# 04 — Action Checklist (synthesized tactical to-do)

**Generated:** 2026-05-27
**Use:** Print this. Tape it to your monitor. Update daily.

---

## The 4 decisions you need to make this week

These are the unblocking calls. Without them, nothing in the other three documents executes.

| # | Decision | Recommendation | Why this matters |
|---|---|---|---|
| 1 | **Build base:** n-payment-centric, TrustPay clean-sheet, or TrustPay built on n-payment? | TrustPay built on n-payment (best of both) | n-payment gives 80% of payment plumbing; TrustPay narrative gives differentiation across 7 hackathons |
| 2 | **Persona lock:** OFW remittance, SME B2B, or Telegram consumer? | OFW remittance | Morph + Stellar APAC + Celo all align on SEA worker corridor. Real persona = judges remember. |
| 3 | **Resource shape:** Solo, pair, or team? | At least 2 builders if all 7 win-target hackathons | Solo builder ships 3-4 max in 7 weeks. Pair ships 5-6. |
| 4 | **Outreach kickoff timing:** This week or after live demo? | This week — start with chain foundations only | Chain foundations are slow. Hackathon judges are fast. Run them in parallel. |

---

## Today (May 27, Wednesday — 60 minutes max)

In this order:

- [ ] **Read [`README.md`](./README.md)** to confirm you understand the structure.
- [ ] **Cut OKX and SoSoValue.** Mark them done in your head. Do not think about them again.
- [ ] **Send Morph build-in-public post #1.** Five minutes. Gets the 5% BiP weight compounding.
  - Sample text: *"Day 1: locking in for Morph Build In! Payments. Building a verifiable OFW remittance agent on the x402 Agentic Payments track. Every agent decision signed and audit-trailed. Goal: ship by June 1. #MorphBuildSprint #MorphBuildPH"*
- [ ] **Email Mantle DevRel** asking for the exact contract interface for "on-chain agent decision recording." Their reply shapes Mantle Week 3 work.
- [ ] **Update the Notion `N-Payment Solution` page** to match codebase reality. Use the table from [`01-n-payment-sdk-analysis.md`](./01-n-payment-sdk-analysis.md) §A2 as the "Capabilities" section.
- [ ] **Lock the persona** (Decision #2 above). Recommendation: OFW remittance.

---

## This week (May 28 – June 3) — Week 1 of the sprint

### Build tasks
- [ ] Build core agent skeleton with policy engine
- [ ] Build decision logger SDK (signs decisions, hashes, posts on-chain, stores on Walrus)
- [ ] Build Fhenix CoFHE adapter (encrypted amounts/recipients)
- [ ] Polish canonical 90-second demo video v1 (multi-chain agent payment flow)
- [ ] Set up public live demo URL with explorer links to each on-chain tx

### Submission tasks
- [ ] **June 1: Submit Fhenix Wave 1** (AKINDO platform)
- [ ] **June 1: Submit Morph Build In! Payments**
  - 200-word writeup
  - Public demo URL
  - Public repo
  - 2-min demo video
  - Minimum 3 build-in-public posts (#MorphBuildSprint #MorphBuildPH)
  - Architecture diagram (bonus)

### BD outreach (parallel track)
- [ ] **Send chain-foundation outreach #1:** XRPL Foundation BD (n-payment angle)
- [ ] **Send chain-foundation outreach #2:** Stellar Development Foundation
- [ ] **Send chain-foundation outreach #3:** GOAT Network team

Templates in [`01-n-payment-sdk-analysis.md`](./01-n-payment-sdk-analysis.md) §C2.

---

## Week 2 (June 4 – June 10)

### Build
- [ ] Build Sui adapter (Move + PTB integration)
- [ ] Add Walrus storage adapter for `PaymentEvent` audit logs
- [ ] Add Mantle chain config (~4 hours)
- [ ] Add Celo chain config + cUSD as default token (~2 hours)
- [ ] Investigate Encode Agentathon (open URL, read tracks, decide)

### Submission
- [ ] **June 4: Morph awards.** Watch results.
- [ ] **June 6: Submit Tatum × Walrus** (17:00 UTC deadline)
- [ ] **June 8: Submit Encode Agentathon** (if requirements fit)

### BD outreach
- [ ] **Send chain-foundation outreach #4:** Morph Network DevRel
- [ ] **Send web3-project outreach #5-6:** Virtuals Protocol BD, Theoriq team

---

## Week 3 (June 11 – June 17) — Triple submission week

### Build
- [ ] Arbitrum mainnet deploy with reference paid API
- [ ] Mantle Agentic Wallets demo with on-chain decision recording
- [ ] Celo Telegram Mini-App with cKES routing + ERC-8004 reputation grinding

### Submission
- [ ] **June 14: Submit Arbitrum Open House Buildathon** (Agentic AI track)
- [ ] **June 15: Submit Mantle Turing Test** (AI DevTools + Agentic Wallets)
- [ ] **June 15: Submit Celo Onchain Agents** (all 3 tracks: Best Agent, Most Tx, 8004scan Rank)

### BD outreach
- [ ] **Send web3-project outreach #7-8:** Halliday team, Olas/mech.market

---

## Week 4 (June 18 – June 24)

### Build
- [ ] Sui multi-agent atomic workflow runner via PTB
- [ ] Walrus integration polish
- [ ] Demo: 2+ agents collaborating with atomic settlement

### Submission
- [ ] **June 20: Submit Sui Overflow** (Programmable Payments + Trusted AI tracks)

### BD outreach
- [ ] **Send adjacent outreach #9-10:** Skyfire/Crossmint partnership lead, Coinbase CDP / agentic.market editorial team
- [ ] First grant application drafted (recommended: Stellar SDF)

---

## Weeks 5-7 (June 25 – July 15) — Stellar APAC + recovery + 1.0 release

### Build
- [ ] Trustless Work escrow integration on Stellar
- [ ] APAC SME milestone payment demo (or OFW remittance regional flavor)
- [ ] Polish all canonical assets
- [ ] Cut **n-payment 1.0 release** (or polish v0.11.x to be press-ready)

### Submission
- [ ] **July 15: Submit Stellar APAC Hackathon**

### BD outreach
- [ ] First foundation grant secured (target: $25K)
- [ ] First production integration with a web3 project (target: revenue share live)
- [ ] Co-marketing post with at least 1 chain foundation
- [ ] Notion page rewrite shipped + linked from outreach emails

---

## Hackathon submission checklist (use for each one)

For every submission, confirm:

- [ ] Public demo URL works on a fresh browser without login
- [ ] Public repo with clear README + architecture diagram
- [ ] Demo video uploaded to YouTube and X (length per hackathon spec)
- [ ] Writeup matches hackathon's word count (Morph: 200, others: check)
- [ ] All required hashtags / mentions per hackathon (Morph: #MorphBuildSprint #MorphBuildPH; OKX: @XLayerOfficial; Tatum: @Tatum_io @WalrusFoundation @SuiNetwork)
- [ ] Build-in-public posts (count varies, Morph requires 3 minimum for Community Choice eligibility)
- [ ] Submission form URL identified and form fields drafted
- [ ] Backup demo deployed (avoid single-host risk during judging)
- [ ] Explorer links to on-chain transactions in the demo

---

## BD outreach checklist (use for each cold email)

For every cold outreach:

- [ ] Subject line is specific, not generic ("Make your chain x402-native this week" beats "Partnership opportunity")
- [ ] First sentence references something specific in their public materials (not "I came across your project")
- [ ] Concrete deliverable proposed (not "let's chat")
- [ ] Proof point linked (live demo URL, GitHub repo, on-chain transaction)
- [ ] Time window proposed ("30-min call this week" beats "let me know when works")
- [ ] Tracker row created in your Notion BD board with status, date, response

---

## What good looks like at 30 / 60 / 90 days

| Outcome | 30 days (June 26) | 60 days (July 26) | 90 days (Aug 25) |
|---|---|---|---|
| Hackathons submitted | 6 | 9 | 9 (final) |
| Hackathons placed top 5 | 1-2 | 3-4 | 4-6 |
| Foundation grants secured | 0 | 1 ($25K) | 2 ($50K total) |
| Web3 project integrations | 0 | 1 reference | 3 in production |
| Routed transaction volume | 100 | 1,000 | 10,000+ |
| Co-marketing posts | 1 | 3 | 5 |
| Notion page rewrite shipped | yes (week 1) | — | — |
| n-payment 1.0 release | no | yes | yes |

If you hit 3+ of those at the 60-day mark, you're winning.
If you hit 0-1 at the 60-day mark, the messaging or persona is wrong. Stop and re-investigate.

---

## Failure modes to watch

| Sign | What it means | What to do |
|---|---|---|
| You're polishing instead of submitting | Perfectionism trap | Submit the 80% version. Iterate via Wave 2 / re-submission. |
| Three hackathons piling up before one is done | Context-switching cost is killing you | Cut one. Commit the saved time to the other two. |
| No one is responding to outreach | Subject lines are too generic OR no proof point linked | Add live demo URL to next batch. Rewrite subject lines per §C2. |
| You can't articulate why your demo wins in one sentence | Narrative is fuzzy | Re-read [`03-ecosystem-gaps-and-trustpay.md`](./03-ecosystem-gaps-and-trustpay.md) §1 and pick one Gap to lead with. |
| Build-in-public posts feel performative | You're optimizing for hackathon points, not real signal | Post about real progress and real bugs, not just wins. Authenticity wins more votes. |

---

## Cross-references

- Index: [`README.md`](./README.md)
- BD outreach detail: [`01-n-payment-sdk-analysis.md`](./01-n-payment-sdk-analysis.md)
- n-payment-centric hackathon plan: [`02-hackathon-strategy-n-payment.md`](./02-hackathon-strategy-n-payment.md)
- Clean-sheet TrustPay recommendation: [`03-ecosystem-gaps-and-trustpay.md`](./03-ecosystem-gaps-and-trustpay.md)
