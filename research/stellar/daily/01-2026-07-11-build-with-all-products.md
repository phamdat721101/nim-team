# Build with all products — Sat Jul 11 2026 Stellar signals

> **Source signals**: [`2026-07-11-stellar-briefing.md`](./2026-07-11-stellar-briefing.md) — DTCC × Stellar H1 2027 precision correction (Rule #11 REFINEMENT) + 3-vector institutional traction (DTCC + UNDP + MoneyGram) + RWA methodology disambiguation (Rule #14 NEW) + Protocol 27 Zipper LIVE + XLM two-sided/accumulation + Confidential Tokens testnet-only
> **Prompt version**: v4.6 ([`PROMPT-UPGRADE-2026-07-11.md`](./PROMPT-UPGRADE-2026-07-11.md))
> **Workspace roster**: 10 products (sui-memory + arb-loop + openloop removed 2026-07-09; roster unchanged since)
> **Q3-Q4 delta**: +$2-4K weighted uplift (narrow — narrative-precision + cross-workspace framing, not new pipeline)

---

## The one-line thesis for today

> **Today's value is accuracy, not a new signal: the DTCC × Stellar integration is a 2027 milestone (Stellar = DTCC's announced 2nd public chain), not part of tomorrow's Jul 13 DTCC launch — and getting that right protects the credibility of every Stellar-institutional claim we make in Substack #18 and partner-facing material.** The build synthesis is about wiring the *correct* DTCC framing + the confirmed 3-vector traction (commercial + humanitarian + remittance) into the products that touch Stellar rails.

---

## 10-product build matrix

### CORE (2)

**OpenX (fhe-ai-context)** — App Store for AI agents
- **Confidential Tokens (testnet-only) relevance**: OpenX-S PRD-M2 / OS-4 Confidential Listings & Bidding timing depends on Stellar Confidential Tokens reaching mainnet — sustained testnet-only caveat means that scope stays deferred until an explicit mainnet-activation announcement. No change today; correctly gated.
- **Marginal effort**: 0h.

**HyperMove (hypermove-app)** — iOS for AI agents / dApp platform layer
- No direct Stellar fit today. 0h.

---

### RAIL (1)

**n-payment SDK** — chain-agnostic payment rail — **★ primary Stellar-side product**
- **Protocol 27 Zipper LIVE relevance**: the delegated-auth primitive (SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES / _V2 + CAP-0071-01) is confirmed live on mainnet — the substrate for multi-signer AI-agent hire-flows in n-payment's 9-file Stellar surface (`wallet.ts` + `signer.ts` + `session.ts` + `escrow-manager.ts` + `trustless-work.ts` + ...). The delegate-bundle work is unblocked.
- **Cross-workspace analog (light-touch, NOT a rule)**: today's XRPL session's headline build is exposing `asset: 'XRP' | 'RLUSD'` settlement choice in the XRPL x402 adapter, driven by an observed native-XRP agentic rotation. The **Stellar analog** would be exposing `asset: 'XLM' | 'USDC' | 'MGUSD'` settlement choice in the Stellar adapter. **But there's no evidence of a Stellar-side agent settlement-asset rotation yet** — so this is a *design-parity idea to keep the adapters symmetric*, not a demand-driven build. Log it; don't sprint it.
- **Marginal effort**: 0h today (Protocol 27 delegate work already planned; the settlement-asset-choice parity idea is a design note, not a task).

---

### SDK (4)

**brain-skill** / **openx-builder-skill** — no direct Stellar fit today. 0h.

**payment-skill** — npx wrapper of n-payment
- Inherits the Stellar delegate-auth + (future) settlement-asset-choice flows once n-payment ships them. 0h today.

**agent-payment (v3.0.0)** — Web3 payment skill
- No direct Stellar fit today. 0h.

---

### LIGHTHOUSE (1)

**Kinetic (signal)** — no Stellar fit today. 0h.

---

### VARIANT (1)

**OpenX-S (Stellar-native fork)** — **★ most Stellar-exposed product**
- **DTCC H1 2027 correction relevance**: any OpenX-S positioning that leans on "DTCC is coming to Stellar" must now carry the **H1 2027, 2nd-public-chain** framing — it's a genuine institutional endorsement, but not a 2026-live event. Correct any planning docs.
- **3-vector traction relevance**: OpenX-S's strongest institutional narrative is the MGUSD remittance vector (500K locations / 60M users) + the humanitarian UNDP vector — both are *live now*, unlike DTCC (2027). Lead OpenX-S institutional pitches with MGUSD + UNDP (live) and cite DTCC as the 2027 upside, not the headline.
- **Confidential Tokens testnet-only**: OS-4 Confidential Listings & Bidding stays deferred until mainnet.
- **Marginal effort**: ~15min to correct DTCC framing in OpenX-S planning docs.

---

### EXAMPLE (1)

**test-payment (v1.0.0)** — reference dApp on n-payment SDK
- Could demo the Protocol 27 delegated-auth flow on Stellar once wired. 0h incremental today.

---

### Cross-cutting: Substack #18 (Stellar) + Vietnamese DevRel

**Substack #18 (Stellar), Sun Jul 20 publish** — **★ the main place today's corrections matter**
- **DTCC pillar**: must say "Stellar is DTCC's announced 2nd public chain for institutional tokenization, H1 2027 timeline" — NOT "DTCC × Stellar live in 2026." A technically literate reader will know the Jul 13/Oct 2026 DTCC launch doesn't include Stellar; getting this wrong would undercut the whole piece's credibility.
- **RWA pillar**: cite SDF's $3B (canonical) with the +300% YTD growth; if mentioning the $6.93B KuCoin ranking, label it as broader-methodology. Note Stellar's +21%/mo RWA growth (vs XRPL −18%/mo) as the momentum story, with the methodology caveat.
- **3-vector pillar**: DTCC (2027 commercial) + UNDP (live humanitarian) + MGUSD (live remittance) — lead with the two live vectors.
- **XLM pillar**: two-sided (Protocol 27 delivered on schedule; market reaction was a volatility event now in an accumulation/compression phase, breakout needs confirmation).
- **Confidential Tokens**: testnet-only, audits underway.
- **Marginal effort**: the corrections are ~30min of edits to the existing outline; net-negative risk-avoidance (prevents an inaccurate publish).

**Vietnamese DevRel** (sqrDAO + APAC DAO + Superteam VN + Risein)
- Clean anti-hype explainer angle: "DTCC × Stellar — điều gì thực sự xảy ra và khi nào" (what actually happens and when — 2027, 2nd public chain, not the Jul 2026 launch). Same trust-building, precision-over-hype DevRel positioning used in the XRPL Vietnamese explainer today. ~2h, folds into the tutorial pipeline.

---

## Cross-product compositions

### K1 — Substack #18 DTCC-precision + RWA-methodology corrections (risk-avoidance, high-value)
- **What**: correct the DTCC pillar to H1-2027/2nd-public-chain framing + the RWA pillar to source-labeled figures (SDF $3B canonical). Lead the institutional narrative with the *live* vectors (MGUSD + UNDP), cite DTCC as 2027 upside.
- **Why now**: Substack #18 publishes Sun Jul 20; the DTCC Jul 13 event is the moment a wrong framing would be most visible. Getting it right = credibility with a technically literate audience.
- **Effort**: ~30min edits.
- **Weighted EV**: +$1-2K (credibility protection + sharper institutional narrative).

### K2 — n-payment Stellar adapter settlement-asset-choice design-parity note
- **What**: log a design note to keep the Stellar adapter symmetric with the XRPL adapter's new `asset` settlement-choice primitive (XLM | USDC | MGUSD), *if/when* Stellar-side agent settlement-asset preference data appears. Not a sprint item today (no demand signal yet).
- **Why now**: cross-workspace design consistency; cheap to note, avoids divergent adapter APIs later.
- **Effort**: ~15min design note.
- **Weighted EV**: +$0-1K (design hygiene).

### K3 — OpenX-S institutional-pitch reframe (lead with live vectors)
- **What**: reframe OpenX-S institutional positioning to lead with MGUSD (live, 500K locations) + UNDP (live humanitarian), citing DTCC as the 2027 upside rather than a current-state headline.
- **Why now**: the DTCC correction changes what's honestly claimable now vs later.
- **Effort**: ~15min planning-doc update.
- **Weighted EV**: +$1-2K (accurate, more durable institutional pitch).

---

## Pipeline summary

| Composition | Effort | Weighted EV |
|---|---|---|
| K1 — Substack #18 DTCC + RWA corrections | ~30min | +$1-2K |
| K2 — n-payment Stellar settlement-asset design-parity note | ~15min | +$0-1K |
| K3 — OpenX-S institutional-pitch reframe (live vectors first) | ~15min | +$1-2K |
| **Total** | **~1h net-new** | **+$2-4K weighted** |

- **Unified workspace pipeline**: sustained at ~$1.26M floor / ~$2.86M with-pilots + this session's narrow incremental.
- **Honest framing**: today is a light-signal off-cadence Stellar day. The value is precision (DTCC H1 2027 correction + RWA methodology discipline) that protects the credibility of the institutional narrative — the highest-leverage output is *not shipping an inaccurate Substack #18*.

---

## Day-1 / weekend execution list

1. **Ship v4.6** (done in-flight) — Rule #11 REFINEMENT (DTCC H1 2027) + Rule #14 NEW (RWA methodology) + 2 surfaces.
2. **Correct the Substack #18 outline**: DTCC → H1 2027 / 2nd public chain; RWA → SDF $3B canonical + labeled sources; lead with MGUSD + UNDP live vectors (~30min).
3. **Update OpenX-S planning docs**: DTCC = 2027 upside, not 2026-live; lead institutional pitch with MGUSD + UNDP (~15min).
4. **Log the n-payment Stellar settlement-asset-choice design-parity note** (XLM | USDC | MGUSD symmetry with the XRPL adapter) (~15min).
5. **Prep Mon Jul 13 frame**: report the DTCC Jul 13 soft-launch with Stellar's role correctly bounded (2027, 2nd public chain — NOT in the Jul 13 event) + first Rule #14 RWA-disambiguation application + Rule #13 UNDP weekly Monday fire.

---

## Cadence

- **Today**: Sat Jul 11 — off-cadence ad-hoc (user invocation)
- **Next briefing**: Mon Jul 13 first v4.6 in-cadence Mon primary — DTCC Jul 13 event (Stellar role bounded to 2027) + Rule #14 first application + Rule #13 UNDP fire + SCF #44 window check
- **Sun Jul 20**: Substack #18 (Stellar) publish — with the DTCC-H1-2027 + RWA-methodology + XLM-two-sided + Confidential-Tokens-testnet-only corrections
- **Oct 28-29**: Meridian 2026 Lisbon
