# Build with all products — Flare — 2026-07-27

## Decision

Build the **status and safety layer now**; defer confidential-execution claims and irreversible product workflows until FCC Songbird deployment is independently verified.

## K1 — Honest FCC status resource

**Products:** HyperMove + bd-team dashboard  
**Build:** expose a single source-labelled FCC status object with `proposal_window`, `outcome`, `deployment`, `builder_availability`, evidence URLs, and observation timestamp.

**Acceptance:** callers receive `status_unknown` rather than a synthetic “live” result when no verified deployment source is present.

## K2 — Dual-track XRPL–Flare architecture

**Products:** n-payment + HyperMove + OpenX  
**Build:** document and implement two explicit paths:

- **current path:** XRPL/XRP/RLUSD reads and settlement using already verified rails;
- **future path:** PMW/FCC execution, disabled until all availability checks pass.

This protects product users from conflating a strategic roadmap with a current signing capability.

## K3 — Evidence-first XRPFi content

**Products:** bd-team + payment-skill  
**Build:** update any Flare/XRPFi narrative to distinguish the official architecture from the CEO-attributed secondary rollout statement. Do not cite secondary FXRP issuance or six-month targets as KPI baselines.

## K4 — Capability-check contribution

**Products:** xrpl-builder + HyperMove  
**Build:** pair the XRPL `feature`-RPC gate with the Flare FCC status matrix. This creates a cross-chain “can this operation run?” preflight surface useful to agents and operators.

## Explicit non-actions

- No production FCC/PMW swap flow.
- No claim that STP.13 passed, failed, or deployed.
- No payment to access blocked research tools.

## Locked recommendation

*"The immediate Flare deliverable is an evidence-bearing capability check, not an FCC execution feature: it gives every product a safe current/future split, makes the XRPL–Flare story more credible, and turns a missing deployment proof into an explicit machine-readable state instead of an accidental promise."*
