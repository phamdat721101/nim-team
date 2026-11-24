# XRPL Daily Research — 2026-10-15

**Date:** 2026-10-15 (Thursday — intra-cadence ad-hoc; user-invoked between the Wed/Fri primaries)
**Topic:** [XRPL](../README.md)
**Prompt:** v4.63 → v4.64 (AM) → **v4.65** (PM; Rules #80–#84, 126 surfaces)
**Quality:** Gstack F2 **4 effective unlocks** (+1), Grade **A**
**Size:** L

---

## Headline takeaways

1. **XLS-75 delegation has a live hazard.** Delegating `PaymentBurn` can let a delegate *mint* issued tokens until `fixCleanup3_4_0` activates (earliest **Oct 23 09:34 UTC**, 26/32, majority since Oct 9).
2. **XLS-75 has no native spend limits or asset restrictions** (RippleX, via CryptoSlate). The policy layer is a protocol gap. This answers Oct 14's Privy question: someone must build it, and n-payment's `PolicyEngine` already exists.
3. **An AI agent (Veria Labs) found a 2015 bug that could mint XRP.** It was patched in `xrpld 3.4.1` without an amendment vote, a first. The $250K bounty is the largest reported for an AI-found vulnerability. A separate open `3.4.1` bug may drop validator votes after key rotation.
4. **RippleX collateral framework.** It uses 5 primitives: Delegation ✅, Batch ✅, ConfidentialTransfer 19/32, DynamicMPT 15/32, Sponsor <10. The flagship case is atomic MMF-for-RLUSD DvP, which fits openx-rollover's domain.
5. **RLUSD `chain=xrpl` is $1.0598B** (+$26.8M vs Oct 14, primary), a partial rebound from the −$110M drop.
6. **Zero code drift.** `xrpl@4.6.0` already exports `Batch`/`DelegateSet`, so no dependency bump is needed. `_brain/product-state.md` was regenerated this session.

### Evening extension (14:00 UTC): delta + OSS scan

7. **Cap enforcement in n-payment runs after payment.** In `src/client.ts:496-507`, `maxPerTransaction` is checked only after `adapter.pay()`. The pre-pay check uses `amount: 0n`. So "XLS-75 grant + `PolicyEngine` cap" does not bound spend yet; move the check before signing first → [`03`](./03-intraday-delta-and-policy-gap.md) §3.
8. **SDK drift is real:** `xrpl` `latest` = **5.3.0** (n-payment pins `^4.6.0`). 5.2.0 adds `fixCleanup3_4_0` signing prefixes; resolve before the Oct 23 activation.
9. **rippled #8557:** Batch inner Payments ignore `DeliverMax` (fix PR #8558 open). FixedPrecision lending/vault math landed before an RC, and LendingProtocol is still 17/32, so the Q4 "native credit" claims (Evernorth, Garlinghouse) are ahead of the chain.
10. **OSS targets (unclaimed):** dev-portal #4000 (agent-wallet skill: caps must bind `SendMax`), clio #3243 (the plan's Q4 "first Clio PR"), XRPL-Standards #661 (XLS-85 error-code text) → [`04`](./04-oss-contribution-scan.md).

## Files

| File | Type | Description |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | Synthesis | 3 KILLER signals, sustained signals, metrics, F2, actions, locked sentence |
| [`01-build-with-all-products.md`](./01-build-with-all-products.md) | Build | Grep-verified baseline, design deltas, 9-product matrix, `delegate.ts` gate sketch, Swell-timed sequence |
| [`02-evidence-ledger.md`](./02-evidence-ledger.md) | Evidence | Live RPC pulls, XRPScan tallies, RLUSD series, source classes, grep record |
| [`03-intraday-delta-and-policy-gap.md`](./03-intraday-delta-and-policy-gap.md) | Delta + Build | Evening signals, `xrpl` 5.x drift, `PolicyEngine` enforcement-order gap, B1–B6 moves |
| [`04-oss-contribution-scan.md`](./04-oss-contribution-scan.md) | Contribution | 8-repo XRPLF scan, ranked unclaimed targets, credibility gate, sequencing |
| [`05-clio-3243-implementation-guide.md`](./05-clio-3243-implementation-guide.md) | Contribution | Source-level implementation plan for clio #3243 (code, tests, build, PR) |
| [`PROMPT-UPGRADE-2026-10-15.md`](./PROMPT-UPGRADE-2026-10-15.md) | Spec | v4.63 → v4.64 (Rule #80 delegation hazard gate; Rule #81 out-of-band patch + vote-integrity tracker) + § v4.65 (Rules #82–#84: latest-tag drift, enforcement order, weekly OSS scan) |

## 4-state coverage

- **Context:** regenerated product state + repo grep + `PolicyEngine` location correction → [`01`](./01-build-with-all-products.md) §1
- **Signals:** [`00`](./00-tldr.md) §2–3
- **Impact:** [`01`](./01-build-with-all-products.md) §2, [`02`](./02-evidence-ledger.md) §1–4
- **Build-with-products:** [`01`](./01-build-with-all-products.md) §3–4

## Cross-references

- Previous session: [`2026-10-14-daily`](../2026-10-14-daily/README.md) (Privy × Ripple; Rule #79)
- Original build matrix: [`2026-10-12-daily`](../2026-10-12-daily/01-build-with-all-products.md)
- Canonical prompt: [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md)

## Locked sentence

*XRPL's new delegated keys shipped without spending limits, and the policy engine we planned to fill that gap checks its cap only after the money has moved, so the first build move is pre-sign enforcement that binds the real debit side, which is also the fix XRPLF's own agent-wallet skill is asking for.*
