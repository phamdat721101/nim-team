# Proposed Robinhood Chain research prompt upgrade

Canonical `v1.09`. Proposed `v1.10` overlay extends the [November 19 candidate](../2026-11-19-daily/PROMPT-UPGRADE-2026-11-19.md). Adoption requires owner approval.

| Area | Proposed check |
| --- | --- |
| Instrument identity | Keep issuer token address, raw equity quote, ERC-8056 amount and adjusted oracle value separate. Attach market session, source as-of and actor eligibility. |
| Credit readiness | Record `chain=4663`, market type, listed filter, actual depth, and operator status. A supported API chain can have zero active listed markets. |
| Distribution watch | Track cohort deadline and development terms as distribution evidence, separately from live protocols and deployment status. |

Use the resources in the [network brief](./00-tldr.md) and the source controls in the [shared AutoResearch overlay](../../all-defi-protocol/2026-11-20-daily/06-prompt-proposal.md).
