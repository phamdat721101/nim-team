# Build with all products — XRPL — 2026-08-12

## Decision frame

**A security + institutional-go-live day.** The Aug 12 sweep adds two things that *change what to
build* rather than just *how loudly*: a **concrete, dated bridge/relayer security incident**
(Coreum's XRPL bridge lost ~200K XRP to a deposit-verification logic flaw) that raises
bridge-relayer deposit-custody to a first-class rail concern, and an **institutional settlement
layer visibly moving to production** (RLUSD borrowable as on-chain collateral, bank pilots going
live via ZILO/Licuido, Mastercard framing its stablecoin credential as a "compliance passport").
The **ETF/derivatives weakness is a framing discipline item, not a build change** — it reinforces
unchanged build anchoring to vote + usage metrics.

## The lane (what the latest state means)

The XRPL rail story now has a security dimension: the **L1 is not the attack surface — the relayer
/bridge layer is.** Any multi-chain payment rail (n-payment moves RLUSD across 27 chains) inherits
the exact deposit-verification bug class Coreum hit. Meanwhile the institutional side gives the
workspace dated, quotable proof that **regulated RLUSD settlement + compliance identity is
absolutely the direction** (not speculative) — the "compliance passport" framing is directly
borrowable for the x402 identity play. The build stance: **harden the deposit path (K7), press the
institutional narrative (K8), keep the XLS-65/66 vote as the countdown (K1), and treat the XRP
ticker/ETF tape as noise for the build thesis.**

## Products-in-play (how the latest state supports current products)

| Product | Role | Aug 12 support |
|---------|------|---------------|
| **n-payment** (RAIL) | 27-chain payment + yield rail | **K7:** bridge-relayer deposit-verification audit on the RLUSD cross-chain path (Coreum flaw as acceptance test); **K1 carry:** XLS-65/66 vote-% KPI |
| **HyperMove** (CORE) | iOS-for-agents (connectivity + platform) | **K8:** fold Mastercard "compliance passport" + RLUSD-as-collateral + bank-pilots into the x402 identity + regulated-settlement positioning |
| **OpenX** (CORE) | App Store for agents (marketplace) | **K8:** RLUSD-as-collateral is a new listable primitive (a "borrow-vs-yield agent" on RLUSD) — but keep gated until XLS-65/66 / real liquidity; **K2 carry:** EU MiCA CASP RLUSD settlement narrative |
| **payment-skill** (SDK) | One-line integration | Document the bridge-relayer deposit-verification best practice (K7) as a note in XRPFi-adjacent docs so integrators know the L1-vs-bridge security boundary |
| **bd-team content / Substack** (misc) | Distribution | Two clean narrative threads: (1) "what actually gets attacked on XRPL — the bridge layer, not the L1" (security explainer, credibility-building), (2) "XRP ETF outflows don't mean the protocol stalled — here's what actually matters" (positioning-vs-fundamentals) |
| **OpenX-S** (VARIANT) | Stellar-native fork | No delta; backburner unchanged |

## Killer compositions (K-priority matrix)

| Priority | Composition | Products | Status | Timeline |
|----------|------------|----------|--------|----------|
| **K7** 🌟 | **Bridge-relayer deposit-verification audit** (Coreum logic-flaw pattern as acceptance test) | n-payment + payment-skill | NEW — review RLUSD cross-chain deposit custody; doc the L1-vs-bridge boundary | this-2 weeks |
| **K8** 🌟 | **x402 "compliance passport" narrative** (Mastercard credential + RLUSD-as-collateral + bank-pilots) | HyperMove + OpenX + bd-team | NEW — dated institutional talking points for x402 identity + regulated settlement | this week |
| **K1** | **XLS-65/66 validator-vote % weekly tracker** (carry) | n-payment | CARRY from Aug 11 — no fresh %; keep weekly cadence | ongoing |
| **K6** | **XRPL Grants Fall 2026 window evaluation** (Brinc HFIP + Tenity SFIP) (carry) | n-payment + HyperMove | CARRY from Aug 11 — still open | evaluate this week |
| **K2** | EU MiCA CASP RLUSD rail (carry) | n-payment + OpenX | CARRY from Aug 8 — no new delta | carry |
| **K5/45** | CLARITY Act de-rated to soft/slidable (refine) | bd-team content | NEW — stop leading with CLARITY momentum; pair with usage metrics | ongoing |
## Day-1 execution list

| # | Action | Owner | Due |
|---|--------|-------|-----|
| 1 | Kick off the n-payment bridge-relayer deposit-verification review (K7): map the RLUSD cross-chain deposit path, run the Coreum self-payment-as-deposit scenario as a threat model | n-payment | Aug 14 |
| 2 | Draft the x402 "compliance passport" one-pager (K8) citing Mastercard credential + RLUSD-as-collateral + bank-pilots (ZILO/Licuido), dated Aug 5-12 | HyperMove + OpenX + bd-team | Aug 13-15 |
| 3 | Update the XLS-65/66 vote-% weekly tracker with the "positioning ≠ fundamentals" ETF row (K1 + Rule #46) | n-payment | Aug 14 |
| 4 | Re-run the `fixCleanup3_2_0` `feature` JSON-RPC POST (proper body) — resolves the v4.34 tooling limitation | research | Aug 12-13 |
| 5 | Continue XRPL Grants Fall 2026 fit evaluation (Brinc HFIP + Tenity SFIP); decide go/no-go | Pham decision | Aug 15 |

## Product-by-product brainstorm

1. **n-payment (RAIL):** the Coreum bridge flaw is the closest concrete analog to a failure an
   RLUSD cross-chain rail could hit. A deposit-verification audit (K7) turns a one-off news item
   into a shipped hardening step — and doubles as a credibility talking point ("we audited the exact
   bug class that just cost Coreum ~$200K").
2. **HyperMove (CORE):** the "compliance passport" framing is a natural x402 identity upgrade —
   agentic payments need a verifiable, credential-carrying identity layer; Mastercard's framing
   legitimizes that exact concept.
3. **OpenX (CORE):** RLUSD-as-collateral gives a new listable primitive (a "lend-yield vs borrow"
   agent on RLUSD), but keep it gated until XLS-65/66 + real lending liquidity exist; today it's a
   narrative asset, not a build.
4. **payment-skill (SDK):** one documentation block on the L1-vs-bridge security boundary protects
   any integrator from assuming the rail is attack-proof at the bridge layer.
5. **bd-team content (K8 + security):** two rigorous, dated threads — the bridge-security explainer
   and the "ETF outflows vs protocol fundamentals" piece — both position the workspace's XRPL
   content as more precise than the headline crowd.
6. **OpenX-S (VARIANT):** no delta; unchanged backburner status.

## What NOT to build

- Do **not** build lending/vault dApp logic on mainnet until XLS-65/66 cross the 80%-for-2-weeks
  bar — continue building against DevNet/spec only (unchanged, K1 discipline).
- Do **not** let XRP ETF/derivatives weakness re-frame the build thesis — those are positioning,
  not protocol fundamentals; do not lead pitches with the ticker.
- Do **not** claim "XRPL is attack-proof" without scoping to the L1 — the Coreum incident shows the
  bridge/relayer layer is the real attack surface.
- Do **not** rebuild the whole bridge stack unilaterally — K7 is an audit/hardening review, not a
  from-scratch rewrite; scope tightly.
- Do **not** lead outbound content on CLARITY Act momentum — the date is sliding and recession-grave
  risk is real; pair any mention with usage metrics.

## Locked recommendation

*"Aug 12 adds a security dimension and an institutional-go-live dimension to the XRPL build: a new
K7 bridge-relayer deposit-verification audit (the Coreum ~200K-XRP relayer logic flaw is the exact
deposit-custody bug class an RLUSD cross-chain rail must defend against), a new K8 x402 'compliance
passport' narrative play (Mastercard's credential framing + RLUSD now borrowable as on-chain
collateral + Ripple bank-pilots going live via ZILO/Licuido give dated, quotable institutional
ammunition), and a discipline refine that de-rates the CLARITY Act Sept 15 checkpoint to a
soft/slidable date with recession-grave risk. The XRP ETF/derivatives weakness (Canary -$81.6M,
Bitwise -$3.58M, 6-month-low open interest) is explicitly *not* a protocol signal — build anchoring
stays on the XLS-65/66 vote (~40%/>37%) and usage metrics, not the ticker. K1 vote tracking, the
XRPL Grants Fall-2026 window evaluation (K6), the EU MiCA CASP RLUSD rail (K2), and the
fixCleanup3_2_0 `feature`-RPC re-run all carry forward, with the L1-vs-bridge security boundary
now documented for integrators."*

