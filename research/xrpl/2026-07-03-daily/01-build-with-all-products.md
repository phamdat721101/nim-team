# 01 · Build with all current products — brainstorm from Fri Jul 3 signals

## The 5 signals we build against

| # | Signal | 1-line description | Cross-product build lever |
|---|---|---|---|
| **A** | 🚨 **Open USD (OUSD) launched Jun 30 by 140+ firms with Ripple as founding member** | Visa + Mastercard + Stripe + BlackRock + Coinbase + BNY + Google + Ripple + 130+ others; governed by Open Standard (Bridge CEO Zach Abrams); revenue-sharing model | n-payment `@n-payment/ousd-adapter` v0.28 candidate (contingent on OUSD chain-support decision); HyperMove multi-stablecoin routing demo; OpenX seller-side OUSD payment acceptance; Substack #17 4th-pillar OUSD dual-strategy narrative |
| **B** | 🚨 **RLUSD Evernorth data HARDENED to 10-source cluster** | $2.5B XRPL settlement + $900M RLUSD/XRP 6mo + 40x supply growth + 51% XRPL share + 12% trading share + 600K-1.1M monthly tx | n-payment "Swap Kid" positioning locked; Substack #17 leads with 5-metric validation; xrpl-builder MCP tools amplify RLUSD-XRP routing narrative |
| **C** | 🚨 **MiCA Day+2 KILLER REFINEMENT — Circle dual USDC+EURC compliance + BNY Digital Asset Custody** | Circle emerges as ONLY top-10 with dual-token compliance; BNY names USDC first stablecoin Jun 30; Ripple positioned as single-token + XRPL rail | `@n-payment/ripple-payments-eu` W5 accelerated confirmed; `@n-payment/circle-eu-adapter` v0.30 candidate; OpenX PRD-M Stellar edition dual-issuer support |
| **D** | 🚨 **XRPL Batch amendment (XLS-56) sustained state 3 (queued for validator vote)** | Merged Jul 1; queued for validator voting in next rippled release; atomic multi-tx primitive (8 tx per batch, 4 modes) | n-payment `src/xrpl/batch.ts` v0.27 scaffold ready; HyperMove first agent-side Batch demo Aug 1 sustained; OpenX PRD-15 atomic-batch workflow mode |
| **E** | 🟡 **XLS-65 SAV 22.86% + XLS-66d 20% stuck Day+7 + DTCC $150T scale refinement** | No new YES since XPMarket Jun 26; Devnet LIVE Day-4; DTCC 31% higher institutional TAM ($114T → $150T) | n-payment vault.ts Devnet-testable sustained; Bootcamp Stage 1 cohort Devnet smoke-test; Substack #17 institutional-tier hero narrative $150T |

## 8-product build matrix

Each row = product; columns = which signal drives which build move.

### Product 1 — **n-payment** (payment SDK, v0.29.1 shipped Jun 21)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | **v0.28 candidate PRD `@n-payment/ousd-adapter` (~200-350 LOC)** — contingent on OUSD chain-support decision. If OUSD confirmed to settle on XRPL: adapter routes payments via OUSD envelope. If Ethereum/Solana-only: adapter wraps OUSD on those chains with fallback routing to RLUSD-on-XRPL for EU corridor. Composes with existing SwapClient + PayRouter. | Waits on OUSD launch announcement (later 2026); scaffold PRD now | ~12h (contingent) |
| A (OUSD) | Substack #17 4th-pillar Open USD dual-strategy narrative + n-payment README refresh with multi-stablecoin routing capability | Fri Jul 3 (immediate) | ~2h |
| B ("Swap Kid" hardened) | n-payment README + landing update with 5-metric Evernorth cluster ($2.5B + $900M + 40x + 51% + 12%); position `fetchWithPayment(url)` as **the only agentic SDK routing through XRP-as-bridge** validated by Evernorth data | Fri Jul 3 | ~1h |
| C (MiCA Circle-Ripple) | Confirm `@n-payment/ripple-payments-eu` W5 sprint Jul 28-Aug 4 accelerated (v4.0 lock sustained); ADD v0.30 candidate PRD `@n-payment/circle-eu-adapter` — parallel Circle EURC + USDC support via Circle CCTP for dual-issuer EU-compliant flows | v0.30 sprint Aug 5-Sep 21 | ~10h additive |
| D (Batch) | **v0.27.0 sub-module `src/xrpl/batch.ts` (~200 LOC)** — wrap XLS-56 batch tx construction; 4 execution mode enums (AllOrNothing / OnlyOne / UntilFailure / Independent); composes with `SwapClient` + `PayRouter` + `VaultClient` for atomic mint-swap-settle bundles | Scaffold NOW as Devnet-ready v0.27 candidate; ships upon validator-vote-activation | ~8h |
| D (Batch) | Add Batch amendment section to n-payment docs highlighting atomic multi-corridor primitive; first agentic SDK to spec this | Fri Jul 3 | ~1h |
| E ($150T DTCC) | Substack #17 hero paragraph refresh with $150T institutional TAM (vs prior $114T tracked) | Fri Jul 3 | ~30min |
| E (XLS-66 stuck) | Sustain `src/xrpl/vault.ts` Devnet-testable primitive; continue Bootcamp Stage 1 seed smoke-test coordination | Continuous | ~2h |
| **Total v0.27+v0.28+v0.30 marginal** | 5 new features + 1 accelerated adapter + 1 conditional adapter | Jul 3-Sep 21 | **~37h** |

### Product 2 — **payment-skill / n-payment-skills family** (splits shipping W1 Jul 3-11 per agent-skills upgrade session)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | Add **`n-payment-ousd` sub-skill placeholder** (contingent on chain-support decision) with leading word `OUSD corridor`; scaffold docs now, ship on OUSD launch | W1 Jul 3-11 (already planned in agent-skills upgrade session) | +1h |
| C (Circle-Ripple EU) | Add **`n-payment-eu-corridor` sub-skill** in W3 Jul 19-25 — RLUSD + EURC + USDC via Ripple EMI + CASP compliance-first onramp with dual-issuer support | W3 add-on (already planned) | +3h |
| D (Batch) | Add **`n-payment-xrpfi` sub-skill** documentation for XLS-56 batch atomic-swap primitive; leading word `XRPFi corridor` extended to cover Batch composition | W1 Jul 3-11 (already planned) | +1h |
| **Total marginal** | 3 skill enhancements | Additive to existing sprint | **~5h** |

### Product 3 — **agent-payment / ClawUp integration**

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | Prepare `SKILL.md` update to document `paidTool({ stablecoin: 'OUSD' })` when OUSD chain-support decision confirmed; ClawUp positioning as multi-stablecoin native | Post-OUSD chain decision | ~2h |
| D (Batch) | Update `SKILL.md` to document `paidTool({ batch: true })` primitive when Batch amendment activates; leading word `paidTool` extended to cover batch mode | Post-Batch mainnet activation | ~2h |
| **Total marginal** | 2 doc updates | Waits on chain decisions | **~4h** |

### Product 4 — **OpenX marketplace** (Arbitrum + Fhenix CoFHE + Phala TEE; PRD-K K1-K4 shipped Jun 29)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | **Seller-side OUSD payment acceptance** in OpenX marketplace — extend existing PRD-K K1 Coinflow onramp to include OUSD alongside USDC when OUSD launches (contingent). Buyer pays in OUSD (fiat-onramped or crypto); seller receives OUSD via smart-account settlement. | Contingent Q4 candidate | ~6h |
| C (Circle-Ripple EU) | **PRD-M OpenX-S Stellar edition** already covers EU regulated verticals; ADD dual-issuer support (Circle EURC + Ripple RLUSD) for hospital/legal/finance sellers accepting EU buyer payments in either stablecoin | Q3 sprint W10 (already planned) + 2h dual-issuer addition | ~2h additive |
| D (Batch) | **PRD-15 workflow runtime atomic-batch mode extension** — add "atomic-batch" execution mode that maps N workflow steps to a single Batch tx when settlement chain is XRPL; composes with PRD-S3 TRINITY roles from Sakana integration | Post-Batch mainnet activation; sub-add to Sakana W3 Jul 21-27 sprint | ~4h additive |
| **Total marginal** | 3 additive extensions | Additive to existing PRDs | **~12h** |

### Product 5 — **sui-memory** (Sui + Walrus + Seal + MemWal; OpenLoop v0.1 planned Jul 1-30)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | No direct XRPL dependency; sui-memory is Sui-native. If OUSD adds Sui support (unlikely near-term): mention in cross-marketplace narrative | N/A | 0h |
| B (RLUSD "Swap Kid") | Position OpenLoop as XRPL-agnostic; sui-memory serves as memory namespace regardless of settlement chain | Ongoing positioning | 0h |
| **Total marginal** | 0 | 0 | **0h** |

### Product 6 — **HyperMove / hypermove-app** (Bitcoin-backed agent-payments; Sprint 1 launches Aug 1)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | **hypermove.dev multi-stablecoin routing demo** — showcase agent-side flow paying in OUSD/USDC/RLUSD via single interface (contingent on OUSD launch) | Aug 1 Sprint 1 H-04 slot (contingent) | ~3h |
| C (Circle-Ripple EU) | hypermove.dev/portal EU-compliance demo landing showcasing dual-issuer Ripple RLUSD + Circle EURC routing | Sprint 1 launch | ~2h |
| D (Batch) | **hypermove.dev/demo/xrpl-batch** landing page in Sprint 1 H-06 — showcase atomic multi-step swap demo (RLUSD mint + swap + settle in single Batch tx) as **first agent-facing Batch amendment demo on the internet**; owns the "first-mover" narrative | Aug 1 launch H-06 slot | ~4h |
| E ($150T DTCC) | hypermove.dev landing hero refresh with $150T institutional TAM narrative | Sprint 1 launch | ~30min |
| **Total marginal** | 4 landing page additions | Aug 1 launch | **~9.5h** |

### Product 7 — **Kinetic / signal** (Somnia + prediction cards + prophecy markets)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | Q4 candidate: OUSD-denominated prediction-card bets on XRPL corridor (contingent on OUSD XRPL support) | Q4 2026 candidate | ~6h |
| B (RLUSD utility) | Q4: RLUSD-denominated prediction-card bets on XRPL corridor (sustained from Jul 2 candidate) | Q4 candidate | ~6h |
| D (Batch) | Q4 candidate: XRPL prediction-card settlement uses Batch amendment for atomic bet-place + result-record + payout in single tx | Q4 2026 candidate | ~10h |
| **Total marginal** | 0 in Q3; Q4 candidates | Q4 | **~22h if pursued Q4** |

### Product 8 — **bd-team workspace / brain-skill**

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (OUSD) | Substack #17 4th-pillar Open USD dual-strategy narrative: Ripple RLUSD flagship + OUSD founding-member optionality = "the only stablecoin issuer with dual-strategy across compliant + consortium tracks" | W1 pre-existing | +1h |
| B (RLUSD hardened) | Substack #17 leads with Evernorth 5-metric cluster ($2.5B + $900M + 40x + 51% + 12%) as **the load-bearing quantitative validation of the "Swap Kid" thesis** | W1 pre-existing | +1h documentation |
| C (Circle-Ripple EU) | Substack #17 3rd-pillar refresh with Circle dual-token vs Ripple single-token + XRPL settlement rail differentiation | W1 pre-existing | +30min |
| C (Circle-Ripple EU) | Vietnamese tutorial Week-7 candidate: Open USD explainer + EU stablecoin competitive landscape for APAC builders targeting EU corporate customers | W3 Jul 19-25 pre-existing pipeline | +2h |
| E ($150T DTCC) | Substack #17 hero refresh with $150T institutional TAM (31% higher than prior $114T) | W1 pre-existing | +30min |
| **Total marginal** | 5 doc enhancements | Additive to existing Substack + tutorial pipeline | **~5h** |

---

## Aggregate marginal effort

| Product | Marginal Q3 hours |
|---|---:|
| n-payment | 37 |
| payment-skill family | 5 |
| agent-payment | 4 (contingent) |
| OpenX | 12 |
| sui-memory | 0 |
| HyperMove | 9.5 |
| Kinetic | 0 in Q3 (~22h Q4 candidate) |
| bd-team | 5 |
| **Total additive Q3** | **~72.5h** |
| **Q4 candidates** | ~22h |

Fits comfortably within Pham's 60h/week cap over Q3 (~6h/week extra for 12 weeks = 72h). **Overshoots the Thu Jul 2 estimate (~49h) by ~24h** primarily due to Open USD scaffolding + Circle EU adapter + additional dual-issuer support work.

---

## 5 KILLER cross-product compositions unlocked by Fri Jul 3 signals

### K1 — Open USD × n-payment × HyperMove = the "multi-stablecoin agentic routing" primitive

**Today (Jul 3)**: Open USD (OUSD) launched by 140+ firms with Ripple as founding member. OUSD launches "later this year" with revenue-sharing model. Chain-support decision pending.

**Post-OUSD launch (contingent, likely Q4 2026)**:
- If OUSD settles on XRPL: n-payment `@n-payment/ousd-adapter` (~200 LOC) becomes **first agentic SDK with OUSD-on-XRPL settlement**; competitive moat via Ripple founding-member relationship
- If OUSD settles Ethereum/Solana-only: n-payment wraps OUSD on those chains + fallback routing to RLUSD-on-XRPL for EU corridor
- HyperMove Sprint 1 demo showcases agent-side flow paying in OUSD/USDC/RLUSD via single `fetchWithPayment(url)` interface — **positioning as multi-stablecoin infrastructure vs single-stablecoin competitors** (t54.ai RLUSD-only + Injective USDC-only)

**Q3-Q4 pipeline impact**: +$25K weighted (Ripple partnership via founding-member relationship uplift; multi-stablecoin narrative differentiation vs competitors).

### K2 — Circle-vs-Ripple EU competitive dynamic × n-payment dual-adapter = the "MiCA optionality" corridor

**Today (Jul 3)**: Circle emerges as ONLY top-10 stablecoin issuer with dual USDC + EURC MiCA compliance + BNY Digital Asset Custody validation. Ripple positioned as single-token + XRPL settlement rail moat.

**Post-`@n-payment/ripple-payments-eu` W5 (Jul 28-Aug 4) + `@n-payment/circle-eu-adapter` v0.30 (Aug 5-Sep 21)**:
- Any Vietnamese/APAC seller can accept EU buyer payments via **either** RLUSD-on-XRPL (Ripple EMI compliance) **or** EURC/USDC-on-EVM (Circle MiCA dual-token compliance)
- n-payment becomes the **only agentic SDK with dual-stablecoin-issuer EU-compliance routing** — customer optionality regardless of which issuer wins MiCA regulatory dominance
- OpenX PRD-M Stellar edition dual-issuer support adds Circle EURC alongside Ripple RLUSD

**Q3 pipeline impact**: +$20K weighted (targets both Circle-preferring and Ripple-preferring EU corporate customers; hedges regulatory dominance uncertainty).

### K3 — Evernorth 5-metric cluster × Substack #17 × Vietnamese tutorial = the "Swap Kid" narrative peak

**Today (Jul 3)**: RLUSD Evernorth data hardened to 10-source cluster with 5 concrete metrics ($2.5B + $900M + 40x + 51% + 12%). Timestabloid Jul 2: *"RLUSD accounted for less than 1% of trading activity on the XRP Ledger at the start of 2026. Evernorth showed that this figure has climbed to roughly 12%."*

**Substack #17 Jul 3 refresh** leads with the 5-metric validation of Ripple's "Swap Kid" thesis (XRP intermediates every RLUSD trade → RLUSD growth benefits XRP directly). Combined with Batch amendment + MiCA compliance + Ripple Jun 29 blog-endorsement + Devnet LIVE = single strongest XRPL narrative moment of Q3 2026. Vietnamese tutorial Week-6 (published Jul 24) rides Evernorth momentum for APAC builder cohort.

**Q3 pipeline impact**: +5-10% close-rate uplift on existing pipeline via **hard quantitative validation** of the thesis competitors cannot dispute.

### K4 — Bootcamp Stage 1 × n-payment vault.ts × XLS-65 SAV Devnet = the "first 100 Devnet builders" cohort

**Today**: n-payment vault.ts returns MPTokenIssuanceID = Devnet-testable now for XLS-65 SAV; validator vote stuck at 22.86% but Devnet developer testing is unblocked. Ripple Vet public delay-explanation = positive governance signal.

**Bootcamp cohort deployment (sustained from Jul 2)**: Pham runs Devnet smoke-test with 3-5 seed sellers using vault.ts against XRPL Devnet; harvests first-mover credibility for mainnet activation once validator vote clears. First public agent-payment SDK with Devnet-integrated vault primitive.

**Q3 pipeline impact**: +$5-10K weighted (sustained from Jul 2).

### K5 — HyperMove/OpenX × Batch amendment × $150T DTCC narrative = the "first agent-side atomic multi-corridor demo at institutional scale" positioning

**Today**: Coinbase x402 165M cumulative agentic tx sustained + Apify 20K+ tools integrated Jul 2; Batch amendment merged into rippled Jul 1 sustained state 3; DTCC $150T post-trade inventory Jul 13 soft launch; XRPL positioned as the only L1 where agentic settlement is atomic + multi-step + composable + sub-cent-gas + institutional-scale ($150T TAM).

**HyperMove Sprint 1 (Aug 1) H-06 demo**: agent-side one-click flow that mints RLUSD, swaps via XLS-547 AMM v2, and settles to XRPL seller in a single Batch tx — payable via Coinbase x402 envelope on the initiating chain (Base). Cross-listed on OpenX PRD-M for hospital/legal/finance EU-compliant listings. Publicly-demonstrable first-mover artifact positioned at $150T institutional TAM.

**Q3 pipeline impact**: +$15K weighted (up from Jul 2's $10K estimate; scale-refresh amplifies institutional narrative).

---

## Q3 XRPL unified pipeline post-Jul 3

| Component | Weighted EV |
|---|---:|
| Prior baseline (v4.0 Jul 2) | $310K floor / $880K with-pilots |
| +Open USD 5 cross-product compositions (K1) | +$25K |
| +Circle-Ripple EU dual-adapter (K2) | +$20K |
| +Evernorth 5-metric close-rate uplift (K3) | +5-10% multiplier |
| +$150T DTCC scale-refresh institutional narrative (K5) | +$5K |
| **Post-Jul 3 aggregate** | **~$360K floor / ~$950K with-pilots** |

---

## Ship priority (locked)

1. **Fri Jul 3 (TODAY)** — Substack #17 refresh with Evernorth 5-metric + Open USD 4th-pillar + Circle-Ripple 3rd-pillar + $150T DTCC hero (~4h)
2. **Fri Jul 3 (TODAY)** — DM @zebrams (Zach Abrams) with Ripple/XRPL settlement chain intro ask + DM @dopplerfi / @xpmarket re Evernorth amplification (~30min)
3. **W1 (Jul 7-13)** — n-payment `src/xrpl/batch.ts` scaffold (~8h) + Bootcamp Stage 1 cohort smoke-test (~3h) + payment-skill splits ship (~5h from agent-skills sprint)
4. **W3 (Jul 19-25)** — Vietnamese tutorial Week-7 Open USD explainer (~2h) + `n-payment-eu-corridor` sub-skill ship (~3h)
5. **W5 (Jul 28-Aug 4)** — Accelerated `@n-payment/ripple-payments-eu` adapter (~14h) — sustained from Jul 2 lock
6. **Sprint 1 launch (Aug 1)** — HyperMove hypermove.dev/demo/xrpl-batch (~4h) + multi-stablecoin routing demo (~3h) + EU-compliance dual-issuer landing (~2h)
7. **v0.30 (Aug 5-Sep 21)** — `@n-payment/circle-eu-adapter` (~10h) + OUSD adapter scaffold ready (~12h contingent)
8. **W6-W12** — Continue prior Q3 sprints (n-payment v0.30 federator + Sakana integration + OpenX Sakana PRDs + Venice v0.27 Sep)
9. **Q4** — Kinetic × XRPL prediction-card settlement + OUSD Sui support if announced (candidate ~22h)

**No sprint reprioritization needed** — all Fri Jul 3 signals compose additively with existing Q3 shipping plan.

---

## Locked sentence

*"Fri Jul 3 in-cadence primary surfaces 5 signals with the KILLER unlock: Open USD (OUSD) launched Jun 30 by 140+ firms with Ripple as founding member = first multi-firm stablecoin consortium challenging USDT/USDC issuer economics. Combined with Evernorth 5-metric quantitative validation of RLUSD "Swap Kid" thesis ($2.5B XRPL settlement + $900M RLUSD/XRP 6mo + 40x supply growth + 51% XRPL share + 12% trading share), MiCA Day+2 Circle-vs-Ripple competitive refinement, Batch amendment sustained state 3, and DTCC $150T institutional scale-refresh — Q3 unified pipeline: $310K floor / $880K with-pilots (v4.0 Jul 2 baseline) → $360K floor / $950K with-pilots post-Jul 3 with ~72.5 hours of marginal cross-product build over 12 weeks. Ripple's dual-stablecoin strategy (RLUSD flagship + OUSD founding-member optionality) becomes the defining institutional narrative of Q3-Q4 2026 — and n-payment is positioned as the only agentic SDK that can route buyers through both, along with Circle's dual-token EU compliance (USDC + EURC), all through a single fetchWithPayment(url) interface backed by XRPL's atomic Batch primitive."*
