# Flare Daily Research Prompt v3.15 — Patch (2026-07-13)

> **What changed vs v3.14 (Sun Jul 12)**: Mon Jul 13's in-cadence primary landed on STP.13's close-day. The decision-relevant catch is a governance-mechanism detail from the official Flare page: **the STP is rejection-based** — *"it passes unless the 75% quorum threshold is reached AND at least half of the votes are against it."* Absent an organized supermajority rejection (none observed), STP.13 approval is near-certain and the Songbird canary is imminent Jul 13-14. Reading the full page also canonicalized the FCC architecture.
>
> v3.15 ships a **Rule #13 refinement** (encode the rejection-based STP mechanism so future STP tracking reads the correct bar; near-certain-pass discipline) + **FCC architecture canonicalized** (Google-CC bootstrap + FDC V2 4 attestation types + PMW XRPL-only + builder TEE machines switched on later) + **FAssets T-18 refresh** + **2 NEW canonical surfaces**. No new rule (stays 23).
>
> **Adoption**: effective immediately. Next scheduled application: **Wed Jul 15** — the run that confirms the STP.13 result + Songbird canary *deployed* status.

---

## Summary of changes vs v3.14

| Action | Item | Rationale |
|---|---|---|
| **REFINE rule** | **Rule #13 — rejection-based STP mechanism + near-certain-pass discipline.** Encode that Flare STPs are *rejection-based*: an STP passes unless a 75% quorum turns out AND ≥50% of it votes against. Approval does NOT require an active supermajority *for* — it requires an active supermajority *to reject*, a high bar rarely cleared. Tracking discipline: on close-day, if no organized rejection campaign / high against-turnout is observed, read approval as **near-certain** and the downstream deployment (Songbird canary) as imminent — while explicitly flagging that the *confirmed* "PASSED + deployed" headline lands at the next run (do not fabricate it). | Official flare.network FCC page states the rejection-based mechanism verbatim; STP.13 closed Jul 13 with no rejection signal → near-certain pass + Songbird canary Jul 13-14. |
| **CANONICALIZE** | **FCC architecture (Rule #12 / #13 supporting facts).** Lock the 3-component Songbird deployment: (1) smart contracts (TEE-machine registration + instruction receipt + result verification); (2) data providers as relayers (relay client + FDC V2 verifier; TEE executes only on weighted-majority provider signatures); (3) TEE machines on **Google Confidential Compute run by the Flare Foundation** (bootstrap vendor; diversifies over time). **FDC V2** = 4 attestation types (TEE availability + PMW payment verification), per-request handling (drops ~90s round latency), available to all Flare builders. **PMW** = XRPL-only at launch, keys held in TEEs, sign on weighted-majority relay + optional cosigners. **Builder-deployed TEE machines / custom extensions** = in contracts from launch, switched on later in bootstrap. Rewarding = Flare-Foundation participation pool + attestation fees (no new emission). Canary ships before final audit; interim audits published as they come. | Full official page read; resolves fragmentary secondary-source claims into canonical form. |
| **REFRESH metric** | FAssets Incentive Program **T-18 to Jul 31** (was T-19). | Countdown. |
| **ADD canonical surface** | [flare.network — FCC votes to launch on Songbird (full architecture)](https://flare.network/news/flare-confidential-compute-votes-to-launch-on-songbird) (canonical architecture anchor — rejection-based mechanism + 3-component detail) | Rule #13 primary anchor. |
| **ADD canonical surface** | [dev.flare.network/fcc/overview](https://dev.flare.network/fcc/overview) (technical build guides for FCC / PMW / FDC V2) | Rule #12/#13 developer anchor for the n-payment v0.27 adapter scope. |

---

## v3.15 prompt (delta only — full text mirrors v3.14 + refinements below)

```
## ★ CALIBRATION RULES (UPDATED v3.15 — 23 rules; refinement to #13, FCC arch canonicalized)

Rules #1-#23 sustained from v3.14. Rule #13 refined; FCC architecture canonicalized.

★ v3.15 Rule #13 REFINE — rejection-based STP mechanism + near-certain-pass discipline:
  Flare STPs are REJECTION-BASED: an STP passes UNLESS a 75% quorum turns out AND >=50%
  of it votes against. Approval requires an active supermajority TO REJECT (a high bar),
  not an active supermajority FOR. On close-day, if no organized rejection campaign or
  high against-turnout is observed, read approval as NEAR-CERTAIN and the downstream
  deployment as imminent — BUT explicitly flag that the confirmed "PASSED + deployed"
  headline lands at the next run (never fabricate it).
  STP.13 (FCC on Songbird): closed Jul 13, no rejection signal → near-certain pass;
  Songbird canary Jul 13-14; confirmed report due Wed Jul 15.

★ v3.15 FCC ARCHITECTURE CANONICAL (supporting facts for #12/#13):
  Songbird deploys 3 components: (1) smart contracts (TEE registration + instruction
  receipt + result verification); (2) data providers as relayers (relay client + FDC V2
  verifier; TEE executes only on weighted-majority provider signatures); (3) TEE machines
  on Google Confidential Compute run by Flare Foundation (bootstrap; diversifies over time).
  FDC V2 = 4 attestation types (TEE availability + PMW payment verification), per-request
  (drops ~90s round latency), available to all builders.
  PMW = XRPL-only at launch; keys in TEEs; sign on weighted-majority relay + optional cosigners.
  Builder TEE machines / custom extensions = in contracts, switched on later in bootstrap.
  Rewarding = Flare-Foundation participation pool + attestation fees (no new emission).
  Canary ships before final audit; interim audits published as they come.
```

## Success criteria (updated v3.15)

Briefing is valid if v3.14 criteria + the following:
1. ★ NEW v3.15: Rule #13 rejection-based mechanism applied — STP.13 approval read as near-certain with the confirmed headline correctly deferred (not fabricated)
2. ★ NEW v3.15: FCC architecture reported in canonical form (3 components + Google-CC bootstrap + FDC V2 4 attestation types + PMW XRPL-only + builder TEEs later)
3. ★ NEW v3.15: Songbird canary reported as imminent Jul 13-14 with the confirmed-deployed report deferred to Wed Jul 15
4. ★ NEW v3.15: 2 NEW canonical surfaces (flare.network full-architecture page + dev.flare.network/fcc/overview)
5. ★ Sustained from v3.14: Rule #23 SWIFT-ledger first in-cadence sweep (thematic DTCC convergence; demand-validation, no escalation)

---

## What v3.15 does NOT change

- Rules #1-#12, #14-#23 unchanged in substance (only #13 refined; FCC arch canonicalized)
- Rule #23 SWIFT-ledger tracker unchanged — swept this session (DTCC thematic convergence noted, no escalation)
- Rule #22 XRPL→FXRP composability unchanged — light-touch tailwind hypothesis (no transmission data)

Total rule count: **23** (unchanged from v3.14; refinement only)

## Surface count after this session

- Canonical surfaces: **59** (up from 57 in v3.14; +2: flare.network full-architecture page + dev.flare.network/fcc/overview)
- Total rules: **23** (unchanged)

## Adoption plan

- **Immediate** (this session, Mon Jul 13): v3.15 active
- **Wed Jul 15**: first scheduled v3.15 application — confirmed STP.13 result + Songbird canary *deployed* status + Rule #4 flare-ai-kit release check + Rule #23 SWIFT sweep + FCC interim audit-report watch
- **Fri Jul 17**: in-cadence primary — v3.15 stabilized

## Cross-references

- Previous prompt version: [`./PROMPT-UPGRADE-2026-07-12.md`](./PROMPT-UPGRADE-2026-07-12.md)
- Session that authored v3.15: [`./2026-07-13-flare-briefing.md`](./2026-07-13-flare-briefing.md)
- Build brainstorm: [`./01-2026-07-13-build-with-all-products.md`](./01-2026-07-13-build-with-all-products.md)
- Cross-workspace: today's XRPL session (v4.12 — DTCC two-bucket discipline) + Stellar session (v4.8 — Protocol 27 live + XLM +6% + UNDP standing-capability) — all three ran the Mon Jul 13 in-cadence primary.
