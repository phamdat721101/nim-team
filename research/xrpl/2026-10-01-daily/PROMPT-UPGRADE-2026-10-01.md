# Prompt upgrade — v4.58 → v4.59

> **Change type:** evidence and activation discipline. **Rules:** 73 → 74. **Surfaces:** 102 → 106.

## Rationale

The prior briefing contained operationally meaningful claims whose primary evidence was not present in the session: an XLS-75 activation time, native XRPL RLUSD allocation, ETF-flow totals, and corporate-treasury deployment details. Meanwhile, current primary sources establish a narrower but more useful truth: Batch has a pending security-sensitive amendment path; Sponsor is not Mainnet-active; RLUSD total reserves are attested; and a distribution event is scheduled.

## Rule #74 — evidence ladder and activation quarantine

1. Classify every time-sensitive claim as one of: `primary-current`, `primary-historical`, `live-observation`, `secondary`, or `unverified`.
2. A Mainnet transaction capability requires `primary-current` or `live-observation` evidence from the relevant protocol surface, collected close to send time. A source release or standard proposal alone is insufficient.
3. Never infer one of the following from a total or a prior session: amendment activation, chain-specific RLUSD supply, yield, ETF flow, corporate-treasury deployment, or an event outcome.
4. If evidence is missing, emit `unknown` and a next verification URL. The UI must prefer a simulation path over a broadcast path.

## New surfaces

| Surface | Purpose |
|---|---|
| `xrpl.release.3_4_1` | Current security release and Batch compatibility notes. |
| `xrpl.security.xls_68_sponsor` | Sponsor remediation and Mainnet activation status. |
| `ripple.rlusd.transparency` | Attested circulating supply and reserve funds. |
| `ripple.events.swell_apex_ubri` | Builder/institutional distribution-window evidence. |

## Adoption test

- A report that says an amendment is active must include the observed source and timestamp.
- A build plan that mentions sponsored fees must label it `simulation-only` until Mainnet activation is verified.
- A metric table must distinguish total RLUSD from any chain-specific allocation.
