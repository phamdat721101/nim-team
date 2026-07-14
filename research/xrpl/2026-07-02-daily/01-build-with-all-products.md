# 01 · Build with all current products — brainstorm from Thu Jul 2 signals

## The 5 signals we build against

| # | Signal | 1-line description | Cross-product build lever |
|---|---|---|---|
| **A** | 🚨 **XRPL Batch amendment (XLS-56) merged Jul 1** | Atomic multi-tx execution (up to 8 tx per batch, 4 modes) re-added to rippled after Feb 2026 security review; queued for validator voting | n-payment atomic swap composition primitive; OpenX workflow multi-step batching; Kinetic verdict-settlement atomic bundle |
| **B** | 🚨 **RLUSD 12% XRPL trading + 55% Q1 volume + "Swap Kid" formalized** | Evernorth data hardens RLUSD-strengthens-XRP thesis; XRP intermediates every RLUSD trade | n-payment `XRPFi corridor` skill positions XRPL RLUSD as the highest-utility settlement rail; Substack #17 leads with Evernorth data |
| **C** | 🚨 **MiCA post-transition — 83% EU firms failed compliance + USDT departed EEA** | ~10M EU users searching for MiCA-compliant stablecoin; Ripple in the 17% compliant | n-payment `@n-payment/ripple-payments-eu` adapter accelerated to Jul 28-Aug 4; OpenX PRD-M Stellar edition adds EU corridor via Ripple + Stellar; HyperMove EU-compliant demo landing |
| **D** | 🟡 **XLS-65 + XLS-66 validator vote stuck at 22.86% + 20% Day+6** | Stuck-vote uncertainty on mainnet activation; Devnet LIVE for Devnet-testable development | n-payment vault.ts + swap.ts Devnet smoke-tests via Bootcamp Stage 1 cohort; xrpl-builder MCP `xrpl_sav_deposit` + `xrpl_reserve_slot` tools ready |
| **E** | 🟡 **XRPL-vs-Stellar RWA positioning refined** | Stellar $3B tokenization + DTCC settlement; XRPL $330M tokenization; XRPL owns payments/ODL/ETF | n-payment position both chains complementarily; sui-memory / OpenX / Kinetic sustain their existing multi-chain strategy |

## 8-product build matrix

Each row = product; columns = which signal drives which build move.

### Product 1 — **n-payment** (payment SDK, v0.29.1 shipped Jun 21)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | **New v0.27.0 sub-module `src/xrpl/batch.ts` (~200 LOC)** — wrap XLS-56 batch tx construction; 4 execution mode enums (AllOrNothing / OnlyOne / UntilFailure / Independent); composes with `SwapClient` + `PayRouter` + `VaultClient` for atomic mint-swap-settle bundles | Waits for Batch amendment mainnet activation (validator-vote queue); scaffold NOW as Devnet-ready v0.27 candidate | ~8h |
| B ("Swap Kid") | v0.30 sprint Substack #23 messaging refresh: n-payment ships **7 RLUSD-utility surfaces** + XLS-547 AMM v2 XRP-bridge routing — validated by Evernorth $18.4B Q1 / 55% XRPL / 12% trading share | Aug 5-11 (documentation + positioning) | ~2h |
| C (MiCA) | **Accelerate `@n-payment/ripple-payments-eu` adapter from W6 (Aug 5-11) → W5 (Jul 28-Aug 4)** — capture EU stablecoin migration window; ships EIP-712-signed EMI-compliant tx envelope + RLUSD-preferred routing on 30 EEA countries | Jul 28-Aug 4 (accelerated 1 week) | ~14h |
| D (XLS-66 stuck) | Sustain `src/xrpl/vault.ts` Devnet-testable primitive; smoke-test with 3 seed sellers via Bootcamp Stage 1 | Continuous | ~3h |
| E (RWA position) | Update messaging to accurately name Stellar as DTCC settlement layer; XRPL as payments/ODL/ETF/institutional-Prime rail | Ongoing | ~1h |
| **Total v0.27 marginal** | 4 new features + 1 accelerated adapter | Jul 28-Aug 11 | **~28h** |

### Product 2 — **payment-skill / n-payment-skills family** (splits shipping W1 Jul 3-11 per agent-skills upgrade session)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | Add **`n-payment-xrpfi` sub-skill** documentation for XLS-56 batch atomic-swap primitive; leading word `XRPFi corridor` extended to cover Batch composition | W1 Jul 3-11 (already planned in agent-skills upgrade session) | +1h |
| C (MiCA) | Add **`n-payment-eu-corridor` sub-skill** in W3 Jul 19-25 — RLUSD + EURC via Ripple EMI + CASP compliance-first onramp | W3 add-on | +3h |
| **Total marginal** | 2 skill enhancements | Additive to existing sprint | **~4h** |

### Product 3 — **agent-payment / ClawUp integration**

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | Update `SKILL.md` to document `paidTool({ batch: true })` primitive when Batch amendment activates; leading word `paidTool` extended to cover batch mode | Post-Batch mainnet activation (waits on validator vote) | ~2h |
| **Total marginal** | 1 doc update | Waits on Batch mainnet | **~2h** |

### Product 4 — **OpenX marketplace** (Arbitrum + Fhenix CoFHE + Phala TEE; PRD-K K1-K4 shipped Jun 29)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | **PRD-15 workflow runtime extension** — add "atomic-batch" execution mode that maps N workflow steps to a single Batch tx when the settlement chain is XRPL and the batch supports all step types; composes with PRD-S3 TRINITY roles from Sakana integration | Post-Batch mainnet activation; sub-add to Sakana W3 Jul 21-27 sprint | ~4h additive |
| C (MiCA) | **PRD-M OpenX-S Stellar edition** already covers EU regulated verticals; add Ripple EMI cross-corridor path for hospital/legal/finance sellers accepting EU buyer payments in RLUSD → Stellar settlement | Q3 sprint W10 (already planned) | ~2h additive |
| E (RWA position) | Nothing changes; OpenX marketplace is chain-agnostic + composable with both XRPL RLUSD + Stellar XLM settlement | N/A | 0h |
| **Total marginal** | 2 additive extensions | Additive to existing PRDs | **~6h** |

### Product 5 — **sui-memory** (Sui + Walrus + Seal + MemWal; OpenLoop v0.1 planned Jul 1-30)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | No direct XRPL dependency; sui-memory is Sui-native | N/A | 0h |
| B (Swap Kid) | Position OpenLoop as XRPL-agnostic; sui-memory serves as memory namespace regardless of settlement chain | Ongoing positioning | 0h |
| **Total marginal** | 0 | 0 | **0h** |

### Product 6 — **HyperMove / hypermove-app** (Bitcoin-backed agent-payments; Sprint 1 launches Aug 1)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | **hypermove.dev/demo/xrpl-batch** landing page in Sprint 1 H-06 — showcase atomic multi-step swap demo (RLUSD mint + swap + settle in single Batch tx) as **first agent-facing Batch amendment demo on the internet**; owns the "first-mover" narrative | Aug 1 launch H-06 slot | ~4h |
| C (MiCA) | Cross-link hypermove.dev/portal to `@n-payment/ripple-payments-eu` adapter for EU builders | Sprint 1 launch | ~1h |
| **Total marginal** | 2 landing page additions | Aug 1 launch | **~5h** |

### Product 7 — **Kinetic / signal** (Somnia + prediction cards + prophecy markets)

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | Q4 candidate: XRPL prediction-card settlement uses Batch amendment for atomic bet-place + result-record + payout in single tx (once Batch mainnet-activates); parallel to existing Somnia-native settlement | Q4 2026 candidate | ~10h if pursued |
| B (RLUSD utility) | Q4: RLUSD-denominated prediction-card bets on XRPL corridor | Q4 candidate | ~6h |
| **Total marginal** | 0 in Q3; Q4 candidate | Q4 | **~16h if pursued Q4** |

### Product 8 — **bd-team workspace / brain-skill**

| Signal | Build move | Sprint window | Effort |
|---|---|---|---|
| A (Batch) | Substack #17 (already planned) leads with **3-milestone amendment cascade** narrative: (1) Ripple Jun 29 blog-endorsement + (2) Devnet LIVE Jun 29-30 + (3) Batch merged back Jul 1 = ecosystem momentum | W1 pre-existing | +1h documentation |
| B (RLUSD utility) | Substack #17 second-pillar refresh with Evernorth 12%/55%/$18.4B/Swap Kid data | W1 pre-existing | +1h documentation |
| C (MiCA) | Vietnamese tutorial Week-6 pipeline covers EU MiCA + Ripple compliance for VN builders targeting EU corporate customers | W3 Jul 19-25 pre-existing | +2h |
| E (RWA position) | Substack #17 include honest disambiguation: Stellar tokenization / XRPL payments | W1 pre-existing | 0h (already accurate) |
| **Total marginal** | 3 doc enhancements | Additive to existing Substack + tutorial pipeline | **~4h** |

---

## Aggregate marginal effort

| Product | Marginal Q3 hours |
|---|---:|
| n-payment | 28 |
| payment-skill family | 4 |
| agent-payment | 2 |
| OpenX | 6 |
| sui-memory | 0 |
| HyperMove | 5 |
| Kinetic | 0 (Q4 candidate ~16h) |
| bd-team | 4 |
| **Total additive Q3** | **~49h** |
| **Q4 candidates** | ~16h |

Fits comfortably within Pham's 60h/week cap over Q3 (~4h/week extra for 12 weeks = 48h).

---

## 5 KILLER cross-product compositions unlocked by Thu Jul 2 signals

### K1 — Batch amendment × n-payment × OpenX = the "one-signature agentic multi-corridor" primitive

**Today**: Agentic payment flows require N separate txs (mint RLUSD + swap USDC→RLUSD + send to seller + record settlement). Any step can fail; buyer needs manual retry.

**Post-Batch activation**: One EIP-712 signature triggers XRPL Batch tx with 4 inner txs; either all succeed (settlement + receipt + memo + refund-nonce set) or all revert (buyer's USDC intact).

**n-payment's `fetchWithPayment(url)` composes to invisibly bundle N settlement steps into 1 atomic Batch on XRPL** — first agentic SDK with atomic multi-corridor primitive on XRPL. **Q3 unified pipeline impact**: +$8K weighted (competitive moat vs Coinbase MPP + Stripe ACS on multichain settlement).

### K2 — MiCA fallout × Ripple EMI × n-payment = the "EU stablecoin refuge" corridor

**Today**: 10M EU crypto users lost access to USDT overnight; 5000+ EU banks need a compliant onramp; ~200 firms hold MiCA CASP.

**Post-`@n-payment/ripple-payments-eu` W5 (Jul 28-Aug 4)**: Any Vietnamese/APAC seller can accept EU buyer payments via RLUSD on XRPL, with n-payment routing through Ripple EMI's compliance-approved rail on 30 EEA countries. First non-EU agentic SDK positioned for MiCA arbitrage.

**Cross-product with OpenX PRD-M Stellar edition**: sellers publish EU-compliant listings; buyers pay via RLUSD (XRPL) or EURC (Stellar) with automatic MiCA-eligible receipt. **Q3 pipeline impact**: +$15K weighted (targets top 500 European corporate customers).

### K3 — 3-milestone amendment cascade × Substack #17 × Vietnamese tutorial = the "XRPL is shipping" narrative moment

**Today**: 3 milestones in 4-day window (Ripple Jun 29 blog + Devnet LIVE Jun 30 + Batch amendment merged Jul 1). No competing L1 has this shipping density.

**Substack #17 Jul 3 refresh** leads with the cascade + Evernorth "Swap Kid" data + MiCA compliance-only-Ripple narrative = single strongest XRPL narrative moment of Q3 2026. Vietnamese tutorial Week-6 (published Jul 24) rides the momentum for APAC builder cohort.

**Q3 pipeline impact**: +5-10% close-rate uplift on existing $267K floor / $830K with-pilots pipeline via compound narrative density.

### K4 — Bootcamp Stage 1 × n-payment vault.ts × XLS-65 SAV Devnet = the "first 100 Devnet builders" cohort

**Today**: Bootcamp Stage 1 LIVE (per prior workspace sessions); n-payment vault.ts returns MPTokenIssuanceID = Devnet-testable now for XLS-65 SAV; validator vote stuck at 22.86% but Devnet developer testing is unblocked.

**Bootcamp cohort deployment**: Pham runs Devnet smoke-test with 3-5 seed sellers using vault.ts against XRPL Devnet; harvests first-mover credibility for mainnet activation once validator vote clears. First public agent-payment SDK with Devnet-integrated vault primitive.

**Q3 pipeline impact**: +$5-10K weighted (Bootcamp cohort distribution amplifies n-payment npm downloads + Vietnamese DevRel credibility).

### K5 — HyperMove/OpenX/Kinetic × Batch amendment × Coinbase x402 = the "first cross-chain agentic multi-corridor demo" positioning

**Today**: Coinbase x402 165M cumulative agentic tx sustained; Batch amendment merged into rippled Jul 1; XRPL is now positioned as the only L1 where agentic settlement is atomic + multi-step + composable + sub-cent-gas.

**HyperMove Sprint 1 (Aug 1) H-06 demo**: agent-side one-click flow that mints RLUSD, swaps via XLS-547 AMM v2, and settles to XRPL seller in a single Batch tx — payable via Coinbase x402 envelope on the initiating chain (Base). Publicly-demonstrable first-mover artifact.

**Q3 pipeline impact**: +$10K weighted (HyperMove distribution + first-mover narrative + cross-marketplace inbound leads).

---

## Q3 XRPL unified pipeline post-Jul 2

| Component | Weighted EV |
|---|---:|
| Prior baseline (v3.9 Jul 1) | $267K floor / $830K with-pilots |
| +Batch amendment 5 cross-product compositions | +$48K |
| +MiCA EU corridor n-payment adapter accelerated | +$15K |
| +Substack #17 3-milestone cascade close-rate uplift | +5-10% multiplier |
| **Post-Jul 2 aggregate** | **~$310K floor / ~$880K with-pilots** |

---

## Ship priority (locked)

1. **Fri Jul 3** — Substack #17 refresh + DM @dangell7 congratulations + Ripple Insights congratulations
2. **W1 (Jul 7-13)** — n-payment `src/xrpl/batch.ts` scaffold (~8h) + Bootcamp Stage 1 cohort smoke-test (~3h)
3. **W5 (Jul 28-Aug 4)** — Accelerated `@n-payment/ripple-payments-eu` adapter (~14h)
4. **Sprint 1 launch (Aug 1)** — HyperMove hypermove.dev/demo/xrpl-batch landing page (~4h)
5. **W6-W12** — Continue prior Q3 sprints (n-payment v0.30 federator + Sakana integration + OpenX Sakana PRDs + Venice v0.27 Sep)
6. **Q4** — Kinetic × XRPL prediction-card settlement (candidate ~16h)

**No sprint reprioritization needed** — all Thu Jul 2 signals compose additively with existing Q3 shipping plan.

---

## Locked sentence

*"Thu Jul 2 surfaces 5 signals that don't reprioritize the Q3 shipping plan but add ~49 hours of marginal cross-product build over 12 weeks. XRPL Batch amendment merged Jul 1 is the killer unlock — n-payment's fetchWithPayment(url) becomes the first agentic SDK with atomic multi-corridor primitive on XRPL, HyperMove ships the first agent-side Batch demo Aug 1, OpenX PRD-15 workflows gain atomic-batch mode via TRINITY roles from the Sakana integration, and Kinetic banks a Q4 prediction-card settlement candidate. RLUSD's Evernorth-validated 'Swap Kid' thesis + MiCA post-transition Ripple advantage compound the narrative for Substack #17 into the strongest XRPL positioning moment of Q3 2026. Q3 unified pipeline: $267K floor / $830K with-pilots → $310K floor / $880K with-pilots post-Jul 2."*
