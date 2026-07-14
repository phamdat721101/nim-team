# Build with all products — Sat Jul 11 2026 XRPL signals

> **Source signals**: [`00-daily-report.md`](./00-daily-report.md) — 2 KILLER (RLUSD→XRP agentic settlement-asset rotation · Mastercard Verifiable Intent official-source refinement) + 6 sustained + 1 sustained-contested (Ripple Prime/DTCC) + DTCC Jul 13 calendar note
> **Prompt version**: v4.10 ([`PROMPT-UPGRADE-2026-07-11.md`](./PROMPT-UPGRADE-2026-07-11.md))
> **Workspace roster**: 10 products (sui-memory + arb-loop + openloop removed 2026-07-09; roster unchanged since)
> **Q3-Q4 delta**: +$11-20K weighted uplift
> **Headline build signal**: the settlement-asset rotation directly implies a NEW n-payment primitive — settlement-asset choice (`asset: 'XRP' | 'RLUSD'`) in the XRPL x402 adapter

---

## The one-line thesis for today

> **The market just told us how agents want to pay on XRPL: in native XRP for high-frequency micropayments, not RLUSD.** Every product that touches XRPL settlement should expose *which asset* as a choice, and every narrative surface should tell the honest version of two stories — "agents are choosing XRP" (real, our advantage) and "Verifiable Intent is a portable Mastercard+Google standard XRPL integrated first" (honest, not a moat).

---

## 10-product build matrix

### CORE (2)

**OpenX (fhe-ai-context)** — App Store for AI agents
- **Signal 1 (rotation)**: OpenX agents that hire XRPL services (via the n-payment rail) should inherit the settlement-asset-choice primitive automatically once n-payment ships it — no OpenX-specific work, but the marketplace UX gains a "pay in XRP vs RLUSD" toggle for XRPL-settled hires downstream.
- **Signal 2 (Verifiable Intent)**: OpenX's ERC-8004 KYA + attestation model is the same *category* of primitive as Mastercard's Verifiable Intent — consent-bound, credentialed agent identity. The honest framing (Rule #31 refinement) actually *helps* OpenX's positioning: "the whole ecosystem, including Mastercard+Google, is converging on the consent-binding pattern OpenX already implements" is a stronger, more credible pitch than "XRPL has an exclusive moat."
- **Marginal effort**: 0h now. Narrative reinforcement for the PRD-U OAP v2 sprint (Aug 4-29).

**HyperMove (hypermove-app)** — iOS for AI agents / dApp platform layer
- **Signal 1 (rotation)**: HyperMove's `/registry` (Sprint-3 placeholder, carried from Jul 9-10) should present the XRPL AI Hub cohort with the *settlement-asset-preference* dimension included — showing which listed agents settle in XRP vs RLUSD is a differentiated data point no other registry surfaces.
- **Marginal effort**: ~4h — still the carried-over Sprint-3 registry build (not yet started; `src/app/registry/page.tsx` is a `<ComingSoon>` placeholder per the Jul 10 source-check). Not urgent this weekend; schedule into the actual Sprint 3.
- **Cross-product**: composes with the n-payment settlement-asset primitive (K1).

---

### RAIL (1)

**n-payment SDK** — chain-agnostic payment rail — **★ today's headline build**
- **Signal 1 (rotation) — the most actionable signal of the day**: n-payment's `src/xrpl/x402-scheme.ts` defaults to **RLUSD** as the XRPL settlement asset. The Jul 10-11 rotation (agent XRP +77% / RLUSD −32%) says the agent market is choosing native XRP for high-frequency micropayments — for sound structural reasons (no trustline, deterministic fee, deterministic finality). **Build: expose `asset: 'XRP' | 'RLUSD'` as a first-class per-call parameter in `fetchWithPayment()` for XRPL, defaulting intelligently by payment size/frequency** (small/high-frequency → XRP; larger/invoice-style → RLUSD). This is a genuinely new primitive, not a narrative tweak.
- **Signal 2 (Verifiable Intent)**: n-payment already speaks t54.ai's exact x402-on-XRPL wire spec (docblock cites `xrpl-x402.t54.ai/docs/xrpl-scheme`). The refined, honest Verifiable-Intent framing sharpens the t54 outreach: "we already speak your wire format; as Verifiable Intent is a portable Mastercard+Google standard, we'd like to explore attestation-pattern parity so n-payment agents interoperate with x402 Secure on any chain, not just XRPL."
- **Marginal effort**: ~1h today (write the v0.27 PRD note for the settlement-asset primitive) + the build itself (~6-10h) folds into the existing Sep 1-7 v0.27 sprint.
- **Q4 candidate (sharpened)**: v0.31 `@n-payment/xrpl-ai-hub-adapter` with `settleAs('XRP' | 'RLUSD')` + `heuristMesh()` / `askSurf()` wrappers, contingent on t54 partnership.

---

### SDK (4)

**brain-skill** — ingest primitive
- No direct build fit. 0h.

**openx-builder-skill** — AutoAgent loop + one-command OpenX publish
- **Signal 2 relevance**: the Verifiable-Intent convergence is one more data point that agent-onboarding tooling is standardizing on consent-binding — reinforces existing positioning. 0h.

**payment-skill (n-payment-skill)** — npx-installable wrapper of n-payment for 40+ agent hosts
- **Signal 1 relevance**: inherits the settlement-asset-choice primitive for free once n-payment ships it (K1). Add one docs line noting XRPL agents can now settle in XRP or RLUSD by choice. ~30min (deferred until n-payment ships the primitive).

**agent-payment (v3.0.0)** — Web3 payment skill / ERC-8004 / ClawUp
- **Signal 2 relevance**: agent-payment's ERC-8004 identity is a different-chain analog to Verifiable Intent's consent-bound identity. Narrative alignment only. 0h.

---

### LIGHTHOUSE (1)

**Kinetic (signal)** — prediction-card AI on Somnia
- No direct fit today. 0h. (Note: Kinetic remains flagged for an explicit deprioritize/reactivate/sunset decision per the Jul 9 EOD retro — unchanged by today's XRPL signals.)

---

### VARIANT (1)

**OpenX-S (Stellar-native fork)**
- **Cross-workspace note**: Stellar $3B vs XRPL $4B RWA comparison sustained (cryptonewsbytes Jul 6). No new Stellar-specific signal in today's XRPL sweep. The settlement-asset-choice pattern (K1) is worth mirroring on OpenX-S eventually (native XLM vs USDC/MGUSD for high-frequency Stellar agent payments) — logged as a Q4 cross-product idea, 0h today.

---

### EXAMPLE (1)

**test-payment (v1.0.0)** — reference dApp on n-payment SDK
- **Signal 1 relevance**: if/when the XRPL rail demo is added, it should demonstrate *both* settlement assets (XRP fast-lane + RLUSD invoice) to showcase the new primitive. 0h incremental today.

---

### Vietnamese DevRel (cross-cutting)

**sqrDAO + APAC DAO + Superteam VN + Risein** — 4 priority ambassador rooms
- **Signal 1 + Signal 2 + sustained-contested**: today produces two excellent anti-hype, trust-building Vietnamese content angles: (a) "Tại sao agent trên XRPL chọn XRP thay vì RLUSD" (why XRPL agents pick XRP over RLUSD — explains trustlines, deterministic fees, finality — genuinely educational); (b) "Verifiable Intent thực sự là gì (và không phải là gì)" (what Verifiable Intent actually is and isn't — a Mastercard+Google standard XRPL integrated first, not an XRPL invention). Both differentiate a serious DevRel voice from hype amplifiers.
- **Marginal effort**: ~2h for a combined Vietnamese explainer; folds into the tutorial pipeline.

---

## 5 KILLER cross-product compositions

### K1 — n-payment v0.27: XRPL x402 settlement-asset choice primitive — **the headline build of the day**
- **What**: add `asset: 'XRP' | 'RLUSD'` as a first-class per-call parameter to `fetchWithPayment()` on XRPL, with intelligent defaulting by payment size/frequency (small/high-frequency → native XRP; larger/invoice → RLUSD). Native-XRP settlement needs no trustline and carries a deterministic fee — mechanically better for the high-frequency machine payments the Jul 11 rotation shows agents prefer.
- **Why now**: the market signal is fresh, multi-sourced, and structural. n-payment is the only chain-agnostic SDK positioned to ship this cleanly since it already speaks t54's wire spec.
- **Effort**: ~1h PRD note today + ~6-10h build folded into the Sep 1-7 v0.27 sprint.
- **Weighted EV**: +$3-5K (sharpens n-payment's XRPL differentiation + t54 partnership hook).

### K2 — Substack #17 6-pillar → 7-pillar refresh (honest-framing double play)
- **What**: (a) add a NEW pillar — "agents are choosing XRP over RLUSD" — as the strongest evidence yet that XRPL agentic payments are *real* machine-to-machine behavior (directly rebuts the "episodic / human-touched traffic" skeptic framing), with the ClawBank driver explicitly caveated as unverified; (b) reframe the existing Mastercard pillar from "protocol-level trust integration no competitor has" → "XRPL first-integrator of the Mastercard+Google Verifiable Intent standard."
- **Why now**: Rule #31 refinement + Rule #33 both land in the same publish window (Sun Jul 20). The honest framing is more credible and more durable than the moat overstatement.
- **Effort**: ~40min editing.
- **Weighted EV**: +$2-4K.

### K3 — HyperMove `/registry` Sprint-3 XRPL AI Hub cohort with settlement-asset dimension
- **What**: when Sprint 3 builds the registry, populate the XRPL AI Hub cohort (Heurist Mesh / LucyOS / AskSurf) *with the settlement-asset-preference dimension* — showing which agents settle in XRP vs RLUSD, a data point no competing registry surfaces.
- **Why now**: carried from Jul 9-10; today adds the differentiated dimension. Not urgent this weekend (Sprint-3 placeholder), schedule into the real sprint.
- **Effort**: ~4h (the registry build itself, unchanged; the asset dimension is marginal).
- **Weighted EV**: +$2-4K.

### K4 — t54 warm-outreach ladder — two fresh hooks
- **What**: sharpen the carried t54 / XRPL Foundation outreach draft with (a) the settlement-asset-choice conversation ("we're adding XRP/RLUSD choice to our adapter, aligned with the rotation your Hub dashboard is showing") + (b) the Verifiable-Intent shared-interest hook ("as a portable Mastercard+Google standard, we'd like attestation-pattern parity so n-payment agents interoperate with x402 Secure").
- **Why now**: both hooks are grounded in today's signals + n-payment's existing wire-spec compatibility.
- **Effort**: ~20min to sharpen the draft (send remains approval-gated per communications.md).
- **Weighted EV**: +$3-5K.

### K5 — Vietnamese anti-hype explainer (trust-building DevRel)
- **What**: combined Vietnamese post covering "why XRPL agents pick XRP over RLUSD" + "what Verifiable Intent actually is (and isn't)" + a clean "what Ripple Prime's NSCC listing actually means vs the DTCC-doorway hype" section (Rule #32 material).
- **Why now**: three of today's signals (rotation, Verifiable Intent, Ripple Prime sustained-contested) each produce an educational, anti-hype angle — exactly what differentiates a serious Vietnamese DevRel voice.
- **Effort**: ~2h, folds into the tutorial pipeline.
- **Weighted EV**: +$1-2K.

---

## Pipeline summary

| Composition | Effort | Weighted EV |
|---|---|---|
| K1 — n-payment settlement-asset choice primitive | ~1h + sprint-folded | +$3-5K |
| K2 — Substack #17 7-pillar honest-framing refresh | ~40min | +$2-4K |
| K3 — HyperMove registry with asset dimension | ~4h (Sprint 3) | +$2-4K |
| K4 — t54 outreach ladder (2 fresh hooks) | ~20min | +$3-5K |
| K5 — Vietnamese anti-hype explainer | ~2h | +$1-2K |
| **Total** | **~8h net-new** | **+$11-20K weighted** |

- **Unified workspace pipeline**: sustained at prior baseline (~$1.26M floor / ~$2.86M with-pilots) + this session's +$11-20K incremental.
- **The durable win**: K1 is not narrative — it's a genuinely new product primitive (settlement-asset choice) that the market signal directly justified. That's the highest-value output of the day.

---

## Weekend / Day-1 execution list

1. **Write the n-payment v0.27 PRD note** for the XRPL settlement-asset-choice primitive (~1h) — K1, the headline.
2. **Verify ClawBank** via XRPScan/Bithomp before it appears in any external content (~15min) — Rule #33 needs-verification.
3. **Edit the Substack #17 draft**: add the XRP-rotation pillar + reframe the Mastercard pillar honestly (~40min) — K2.
4. **Sharpen the t54 outreach draft** with the two fresh hooks (~20min; send approval-gated) — K4.
5. **Prep the Sun Jul 13 briefing frame**: DTCC soft-launch report with XRPL's role explicitly bounded (Ripple Prime working-group seat, not settlement ledger; Canton/Digital Asset named) (~15min) — Rule #32 discipline for the week's biggest institutional-narrative risk.

---

## Cadence

- **Today**: Sat Jul 11 — off-cadence ad-hoc (user invocation)
- **Next briefing**: Sun Jul 13 weekly catch-up — DTCC soft-launch T0 + first Rule #33 weekly fire (does the XRP rotation persist past 24h?) + Rule #27 cohort sweep + STP.13 Flare cross-workspace
- **Sun Jul 20**: Substack #17 publish — now 7-pillar hero per K2
