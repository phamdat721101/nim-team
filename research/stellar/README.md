# Stellar — Research Topic

Research on the **Stellar network**: Stellar Community Fund (SCF), Soroban smart contracts, RWA lending, stablecoin rails, fintech partnerships (Coinbase, Stripe, MoneyGram, Circle), and project building patterns.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| **2026-07-10** | **Regional market strategy — which markets, which regions, why** | [`2026-07-10-regional-market-strategy.md`](./2026-07-10-regional-market-strategy.md) | Surfaced primary-source Foundation blog post naming a dedicated 6-region Market Development team (Latin America / Brazil carved out separately / Europe / Africa / Middle East / APAC), each led by an executive hired directly from the incumbent institutions/regulators in that region. 3 strategic logics identified: deepen-where-rails-already-connect (LatAm's SPEI/PIX, APAC), move-fast-where-regulation-leads (Europe MiCA, UAE/Saudi), win-on-financial-inclusion-economics (Africa). Cross-references UNDP's 5 live pilot countries (Haiti, Syria, Kenya, Guatemala, The Gambia) and MoneyGram's stated corridor focus (Sub-Saharan Africa, Central America, South Asia, Southeast Asia) — both concentrate in the same Africa+LatAm geography as the regional team's mandate. Meridian conference location history (Rio 2025, Madrid 2023, Rome 2022, Lisbon 2026) corroborates the emerging-market rotation pattern. |
| **2026-07-10** | **Daily briefing (Fri, in-cadence) + v4.5 patch + ecosystem/trending-use-case deep-dive** | [`daily/`](./daily/) + [`2026-07-10-ecosystem-and-trending-use-cases.md`](./2026-07-10-ecosystem-and-trending-use-cases.md) | 4 KILLER new signals: UNDP + SDF extend blockchain-aid-payments partnership through 2027 across 17 researched countries (Hamburg Sustainability Conference Jul 6; NEW humanitarian/NGO-rail institutional vector distinct from DTCC/MoneyGram commercial-rail) + self-corrected price/volume-divergence framing (Jul 9's "303% volume surge = bullish" was one-sided; XLM was actually in a 5-day price correction with a death-cross + $139.6M short liquidations) + Confidential Tokens confirmed **testnet-only** (audits underway, corrects "LIVE" framing since Jul 1) + Zipper identified as Stellar's 3rd major protocol upgrade of 2026. Also surfaced: Stellar Foundation's own falsifiable 2026 KPI ("15 enterprises signed / 5 deployed") + 2,000+ weekly active Stellar developers (Electric Capital). **v4.5 patch** ships Rule #13 NEW (UNDP humanitarian-rail cohort tracker) + Rule #12 framing-correction discipline + testnet-only correction. **Cross-product wedge**: "AI-agent-verified aid disbursement" combining OpenX-S + n-payment's existing 9-file Stellar surface (`escrow-manager.ts` + `trustless-work.ts` + `moneygram-stellar-agent-kit`, zero new engineering) + bd-team outreach to UNDP AltFinLab. **Separate ecosystem analysis**: Stellar's 2026 center of gravity has shifted from "cheap cross-border payments" to "compliance-first tokenization + settlement layer," with 5 ranked trending use cases (RWA tokenization #1 by evidence density, branded stablecoins #2, compliant privacy #3 emerging-not-live, institutional settlement #4 dual commercial+humanitarian, agentic/x402 payments #5 present-but-not-differentiating). Workspace 28th prompt patch overall (9th Stellar patch); Stellar surface count 42; rules 13. |
| 2026-06-26 | **FIRST daily Stellar briefing + v1 prompt baseline** | [`daily/`](./daily/) | 6 Q2 2026 institutional signals stacked (DTCC × SDF × tokenization H1 2027 / MGUSD Jun 2 live / x402-on-Stellar LIVE / Anchorage × M0 / Protocol 27 Zipper / Pi Stellar Core v23). XLM $0.175497; Stellar TVL $229.4M; RWA $1.52B (+91% Q1 2026). **First Stellar Gstack F2 = 5/5 with 8 active unlocks**. v1 prompt baseline shipped with 18 surfaces + 5 mandatory daily queries + 4 calibration rules + 2 weekly Sunday sub-prompts + 1 calendar-triggered T-30/T-7/T-1 to DTCC production testing window (~Aug 1 2026). 3 files (~558 lines). 16th workspace prompt patch overall. |
| 2026-06-04 | **MoneyGram MGUSD on Stellar — modular stablecoin stack + agentic build plan** | [`2026-06-04-moneygram-mgusd-modular-stablecoin-stack/`](./2026-06-04-moneygram-mgusd-modular-stablecoin-stack/) | brain-skill ingest of Tokenized podcast (Simon Taylor + Luca Prosperi M0 + Anthony Soohoo MoneyGram, 14.6KB transcript). MGUSD launched June 2 — 5-layer stack (MoneyGram + Bridge/Stripe + M0 + Fireblocks + Stellar). Gstack 15-frame analysis: portfolio scores 45/45 on rail-building patterns + 44/45 on issuance patterns. **7 gaps + 5 anchor-strength build plan.** SCF #44 application copy edit (~2h) bumps win odds 50-60% → 70-85%. Locked: *"MoneyGram built the rails. M0 built the infrastructure. Stellar built the settlement. n-payment + OpenX + Kinetic build the agentic layer."* |
| 2026-06-02 | **Risein × Stellar "Hill Journey to Mastery" — top-builder positioning playbook** | [`2026-06-02-risein-stellar-monthly-builder-playbook/`](./2026-06-02-risein-stellar-monthly-builder-playbook/) | Source: 1694-line transcript of Risein Cohort 1 kickoff (Feb 5 2026, archived). Cohort 1 closed Apr 29 — Cohort 2 TBA. 6-belt karate framework + monthly $24K pool. Dual-track plan: internal cadence + Cohort 2 readiness. 12-week per-product belt mapping. Compounds with SCF playbook. |
| 2026-06-02 | **SCF v7.0 biggest-grant playbook (3-product, 3-round, $1.35M lifecycle ceiling)** | [`2026-06-02-scf-v7-biggest-grant-playbook/`](./2026-06-02-scf-v7-biggest-grant-playbook/) | Full SCF v7.0 program anatomy + live deadlines (SCF #44 = Jun 14) + canonical tips + 3-product mapping (n-payment Open / OpenX Integration / Kinetic Open|Integration) + 24-week sequencing plan. Action: submit n-payment Interest Form today. |
| 2026-05-29 | SCF May 2026 Mainnet Demo Day deep dive | [`2026-05-29-scf-may-demo-day/`](./2026-05-29-scf-may-demo-day/) | 6 SCF projects analyzed (Content DAO, Normal, Rates, Socket Five, Paridot, Alula) + builder playbook |

## Working hypotheses (evolving)

- **Stellar's strategic identity = the stablecoin chain.** USDC is the unit of account in every cohort project. XLM is mostly gas/collateral.
- **Stellar's 2026 center of gravity has shifted from "cheap cross-border payments" to "compliance-first tokenization + settlement layer"** — DTCC (commercial-finance RWA) + UNDP (humanitarian aid, extended through 2027) now run as two simultaneously active, structurally distinct institutional-rail cohorts on the same base layer (per Jul 10 session).
- **Report volume/price signals two-sided, not headline-only.** The Jul 9 "303% volume surge" briefing initially framed as pure bullish validation; a fuller sweep revealed a concurrent 5-day price correction + death-cross + $139.6M in short liquidations. Always pair volume-delta with price-delta before publishing externally.
- **Confidential Tokens are testnet-only as of Jul 2026** — audits in progress, no mainnet date. Do not describe as "live" in partner-facing or Substack material until a mainnet announcement is captured.
- **The cohort launch sequence is standardized**: SCF apply → build → Halborn audit → mainnet at Demo Day → seed/strategic round.
- **>$1.5B in tokenized RWAs already on Stellar** (Figure, Ondo) — institutional credit infrastructure on top is a real opportunity.
- **Three SCF tracks**: Integration, Open, Dev Tooling RFPs. New builders should pick before pitching.
- **UX rule for 2026**: invisible Web3 (passkey, social login, chat-native). Seed-phrase UX is a credibility-killer.

## Open research questions

These are queued for future sessions:

1. What are the **6 live SCF Dev Tooling RFPs** specifically? (Highest-conversion track, demand pre-validated by SDF.)
2. **Halborn audit cost and timeline** for a Soroban project — for tranche budgeting.
3. Who are the top 5 SCF community voters and what do they prioritize? (Pitch tuning.)
4. SCF acceptance rate by track — informs Track choice.
5. Are there Stellar-native **agentic / x402-style payment** projects in earlier rounds? None of the May 2026 cohort target M2M commerce.
6. **Stellar APAC hackathon** (Risein) — submission strategy for n-payment / TrustPay build.

## Cross-references

- **n-payment topic** — Stellar APAC is one of the targeted hackathons in [`../n-payment/2026-05-27-sdk-and-hackathons/02-hackathon-strategy-n-payment.md`](../n-payment/2026-05-27-sdk-and-hackathons/02-hackathon-strategy-n-payment.md).
- **External**: communityfund.stellar.org, Stellar Dev Discord, [SDF YouTube](https://www.youtube.com/@StellarOrg).

## How to add a session here

1. New folder: `research/stellar/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. If the session changed any working hypothesis, update the **Working hypotheses** list.
