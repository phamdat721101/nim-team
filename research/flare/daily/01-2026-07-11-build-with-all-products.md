# Build with all products — Sat Jul 11 2026 Flare signals

> **Source signals**: [`2026-07-11-flare-briefing.md`](./2026-07-11-flare-briefing.md) — STP.13 Day-6 (closes Jul 12) + Rule #21 RESOLVED (Firelight 65M FXRP) + NEW Rule #22 (cross-workspace XRPL native-XRP rotation → FXRP mint-demand tailwind) + Rule #12 complementary-trust-layer framing (FCC vs Verifiable Intent)
> **Prompt version**: v3.13 ([`PROMPT-UPGRADE-2026-07-11.md`](./PROMPT-UPGRADE-2026-07-11.md))
> **Workspace roster**: 10 products (sui-memory + arb-loop + openloop removed 2026-07-09; roster unchanged since)
> **Q3-Q4 delta**: +$2-4K weighted uplift (narrow — cross-workspace composability framing + narrative-sharpening, not new pipeline)

---

## The one-line thesis for today

> **Flare's headline Flare-native event (STP.13 result) is still 1 day out, but today's XRPL-side signal — agents rotating toward native XRP — is a demand-side tailwind that flows straight into Flare's FXRP/PMW stack, because FXRP *is* XRP on Flare.** The build synthesis is about wiring that cross-workspace link into the products that already touch FXRP + confidential compute.

---

## 10-product build matrix

### CORE (2)

**OpenX (fhe-ai-context)** — App Store for AI agents
- **Rule #12 framing relevance**: OpenX's own privacy stack (Fhenix CoFHE encrypted memory + Phala TEE attested inference) is the same *category* as Flare FCC's sealed box — private business logic + proof of correct execution. The complementary-trust-layer framing (FCC + Verifiable Intent are complementary, not competing) applies equally to OpenX: it composes above consent-binding trust layers rather than rivaling them. Narrative reinforcement for the multi-paradigm-privacy positioning.
- **Marginal effort**: 0h. Q4 candidate: OpenX Health v3 privacy stack could cite FCC (Sep 1 mainnet target) as a third confidential-compute paradigm alongside Fhenix + Phala.

**HyperMove (hypermove-app)** — iOS for AI agents / dApp platform layer
- **Rule #22 relevance**: HyperMove's `/registry` (Sprint 3) could surface FXRP/Firelight yield agents alongside the XRPL AI Hub cohort — the native-XRP rotation makes "bring your XRP on-chain as FXRP for yield" a timely agent-callable flow. Light, deferred to Sprint 3.
- **Marginal effort**: 0h today.

---

### RAIL (1)

**n-payment SDK** — chain-agnostic payment rail — **★ primary Flare-side build**
- **Rule #22 relevance (the main move)**: n-payment ships ~84K LOC of production Flare code at `src/flare/` (bridge + direct-minting + gasless + x402 + state + client + abis). The **v0.27 FCC/PMW/FDC-V2 adapter sprint (Sep 1-7)** gains a demand-side narrative from today's cross-workspace signal: *native-XRP agentic demand on XRPL → FXRP mint demand on Flare*. The sprint's premise (compose with FCC's 3 sub-components once STP.13 passes) is confirmed verbatim by the official flare.network FCC architecture post; today adds the demand-side "why now."
- **Cross-link with XRPL K1**: today's XRPL session's headline build is exposing `asset: 'XRP' | 'RLUSD'` settlement choice in n-payment's XRPL x402 adapter. That primitive and the Flare FXRP-minting path are two ends of the same XRP-native flow — an agent that prefers native XRP settlement (XRPL) is the same agent that would mint FXRP for yield (Flare). Worth designing the two adapters to share XRP-native assumptions.
- **Marginal effort**: ~15min today (add the demand-side note to the v0.27 sprint PRD); build folds into the existing Sep 1-7 sprint, gated on STP.13 passing.

---

### SDK (4)

**brain-skill** — ingest primitive. No direct fit. 0h.

**openx-builder-skill** — AutoAgent loop + OpenX publish. No direct fit. 0h.

**payment-skill** — npx wrapper of n-payment for 40+ agent hosts
- **Rule #22 relevance**: inherits the Flare FXRP + XRP-settlement flows once n-payment ships them. 0h today.

**agent-payment (v3.0.0)** — Web3 payment skill / ERC-8004 / ClawUp / GOAT Network
- **Rule #12 framing relevance**: agent-payment's ERC-8004 attested identity is the consent-binding half (like Verifiable Intent); FCC would be the confidential-execution half. Two-layer trust narrative applies. 0h today.

---

### LIGHTHOUSE (1)

**Kinetic (signal)** — prediction-card AI on Somnia
- No Flare fit today. 0h. (Deprioritize/reactivate/sunset decision still pending per Jul 9 EOD retro.)

---

### VARIANT (1)

**OpenX-S (Stellar-native fork)**
- Cross-workspace note only: no Flare-specific fit. The complementary-trust-layer framing is portable to OpenX-S's Stellar confidential-token work. 0h today.

---

### EXAMPLE (1)

**test-payment (v1.0.0)** — reference dApp on n-payment SDK
- Could add an FXRP-mint demo once the v0.27 Flare adapter ships. 0h incremental today.

---

### Cross-cutting: AgenticFAssets hackathon (this weekend's Flare sprint) + Vietnamese DevRel

**AgenticFAssets** — the ~15h Flare Summer Signal hackathon submission (Fri Jul 10 - Sun Jul 12, per [`../2026-07-09-hackathon-agentic-fassets/`](../2026-07-09-hackathon-agentic-fassets/))
- **Rule #22 relevance (timely)**: the submission's thesis is an autonomous agent that mints FXRP → deposits into Firelight → accrues yield → redeems via PMW/FSA → cross-chain settles. Today's native-XRP agentic rotation on XRPL is **live evidence the thesis is timely** — agents are actively transacting in native XRP, which is exactly the asset AgenticFAssets brings on-chain as FXRP. Cite it in the demo/BUIDL write-up (with the honest caveat that the rotation is a 24h spike, ClawBank-attributed, needs-verification).
- **Rule #21 relevance**: use **65M FXRP** as the Firelight cap figure in the submission (not 60.17M) — the resolution matters here because AgenticFAssets' vault-deposit step references the cap utilization.
- **Marginal effort**: ~15min to update the BUIDL write-up copy; folds into the Sun Jul 12 submission tasks.

**Vietnamese DevRel** (sqrDAO + APAC DAO + Superteam VN + Risein)
- **Rule #12 + Rule #22 relevance**: two clean explainer angles — (a) "Flare FCC vs Chainlink CC vs Mastercard Verifiable Intent — three different trust layers, not three competitors" (educational, anti-hype); (b) "Tại sao agent XRPL chọn XRP, và điều đó có ý nghĩa gì cho FXRP trên Flare" (why XRPL agents pick XRP, and what it means for FXRP on Flare). Folds into the tutorial pipeline. ~2h, deferred.

---

## Cross-product compositions

### K1 — n-payment v0.27 FCC/PMW/FDC-V2 adapter sprint — demand-side narrative reinforced
- **What**: the Sep 1-7 sprint premise is confirmed by the official FCC architecture post; today adds the demand-side "why now" (native-XRP agentic rotation → FXRP mint demand). Design the Flare FXRP-minting path to share XRP-native assumptions with the XRPL settlement-asset-choice primitive (XRPL K1).
- **Gated on**: STP.13 passing (result due Sat Jul 12; reportable Sun Jul 13).
- **Effort**: ~15min today (PRD note); build in the existing sprint.
- **Weighted EV**: +$1-2K (narrative reinforcement of an already-planned sprint).

### K2 — Substack #14 gains two pillars
- **What**: (a) **complementary-trust-layer pillar** — FCC (private business logic + proof) + Verifiable Intent (consent-binding) + ERC-8004 (attested identity) are complementary layers of the agentic-trust stack, not competitors; (b) **FXRP-mint-demand pillar** — native-XRP agentic demand on XRPL is a tailwind for FXRP on Flare.
- **Effort**: ~35min editing.
- **Weighted EV**: +$1-2K.

### K3 — AgenticFAssets submission timeliness hook
- **What**: cite the native-XRP agentic rotation as live evidence the FXRP treasury-automation thesis is timely (honest caveat: 24h spike, needs-verification); use 65M FXRP as the Firelight cap figure.
- **Effort**: ~15min into the Sun Jul 12 submission tasks.
- **Weighted EV**: folds into the AgenticFAssets pipeline (already +$14-50K weighted from the Jul 9 session); this is a sharpening, not new EV.

---

## Pipeline summary

| Composition | Effort | Weighted EV |
|---|---|---|
| K1 — n-payment v0.27 demand-side narrative | ~15min + sprint-folded | +$1-2K |
| K2 — Substack #14 two new pillars | ~35min | +$1-2K |
| K3 — AgenticFAssets timeliness hook | ~15min | folds into existing AgenticFAssets EV |
| **Total** | **~1h net-new** | **+$2-4K weighted** |

- **Unified workspace pipeline**: sustained at ~$1.26M floor / ~$2.86M with-pilots + this session's narrow incremental.
- **Honest framing**: today is a light-signal Flare day (STP.13 result still 1 day out). The value is (a) resolving the Firelight cap open item, (b) formalizing the cross-workspace XRPL→FXRP composability link, and (c) sharpening the complementary-trust-layer framing — not new pipeline. The real Flare-native catalyst (STP.13 result + Songbird canary) lands tomorrow/Sunday.

---

## Day-1 / weekend execution list

1. **Ship v3.13** (done in-flight) — Rule #21 RESOLVED + Rule #22 NEW + Rule #12 framing note.
2. **Update Substack #14 draft**: use 65M FXRP as the Firelight cap; add the complementary-trust-layer pillar + the FXRP-mint-demand pillar (~35min).
3. **AgenticFAssets submission (Sun Jul 12)**: cite the native-XRP rotation as timeliness evidence (with caveat) + use 65M cap figure (~15min into existing submission tasks).
4. **n-payment v0.27 PRD note**: add the demand-side narrative + the shared-XRP-native-assumptions design note with XRPL K1 (~15min).
5. **Prep Sun Jul 13 frame**: STP.13 result + Songbird canary Jul 13-14 is the week's fresh Flare-native signal + first Rule #22 weekly check (did FXRP mint / Firelight utilization move with the XRPL rotation?).

---

## Cadence

- **Today**: Sat Jul 11 — off-cadence ad-hoc (user invocation)
- **Next briefing**: Sun Jul 13 weekly catch-up — STP.13 result + Songbird canary Jul 13-14 + first Rule #22 weekly check
- **Fri Jul 31**: FAssets Incentive Program deadline T0
- **Sep 1 / Q3 2026**: FCC mainnet target
