# Prompt Upgrade — v1.01 → v1.02 (2026-10-27)

**Date:** 2026-10-27 (Tue — off-cadence ad-hoc, 33-day gap since v1.01)
**Topic:** [Clearpool / Cicada Partners](../README.md)
**Status:** Live & Enforced
**Upgrade Magnitude:** 2 new rules (3 → 4 total), closing a hygiene gap this topic's prompt lacked relative to its Aave/Morpho siblings.

---

## 1. Upgrade Summary

- **Prior Version:** `v1.01` (2 rules, 14 surfaces, set 2026-09-24)
- **New Version:** `v1.02` (**4 rules, 14 surfaces** — surface list unchanged pending a full refresh next session)
- **Key Additions:**

### Rule #03 (CLEAR-Ticker Disambiguation Gate): NEW
**Trigger case:** Everclear — a completely unrelated bridging/settlement protocol — shut down this month, and its own token, also ticker **CLEAR**, collapsed 48% to ~$0.0002332. Clearpool's new CLEAR (the CPOOL migration target, live since Oct 5) is a different token on a different chain for a different protocol. Without this rule, a naive price/news lookup for "CLEAR" could misattribute Everclear's collapse to Clearpool, or vice versa.
1. Every CLEAR-ticker claim must name the issuing protocol, chain, and (where available) contract/issuer address — never cite "CLEAR" bare.
2. Any automated token-registry or price-feed client built against Clearpool's CLEAR must key on chain+contract, not ticker string, to avoid silent collision with Everclear's CLEAR or any other same-ticker token that may appear later.
3. If a future session finds a CLEAR-ticker headline, check which protocol it refers to **before** adding it to this topic's findings.

### Rule #04 (DefiLlama-Slug TVL-Scope Gate): NEW
**Trigger case:** DefiLlama tracks Clearpool-related TVL under at least two different slugs — `clearpool` (ATH $51.13M Jan 5 2026, ATL $256,248 Apr 21 2026) and `clearpool-lending` (ATL $200,042 Oct 16 2026) — with histories that do not reconcile against each other or against the Sep 24 session's $21.08M figure without a live chart pull.
1. Every Clearpool TVL citation must name the exact DefiLlama slug used.
2. If two slugs produce different numbers for a claim, report both explicitly rather than picking the more favorable one.
3. This mirrors the TVL-scope discipline Aave (`00-daily-research-prompt.md` evidence-tier column) and Morpho (Rule #02, listed vs unlisted + TVL scope) already enforce — Clearpool's prompt lacked it until today.

## 2. Rules Full Text

```markdown
### Rule #03 (CLEAR-Ticker Disambiguation Gate)
1. Name the issuing protocol, chain, and contract/issuer address for every CLEAR-ticker claim — never cite the bare ticker.
2. Key any token-registry or price-feed integration on chain+contract, not ticker string.
3. Verify which protocol a CLEAR headline refers to before adding it to a Clearpool/Cicada briefing.

### Rule #04 (DefiLlama-Slug TVL-Scope Gate)
1. Name the exact DefiLlama slug (`clearpool`, `clearpool-lending`, or any future slug) behind every Clearpool TVL citation.
2. If slugs disagree, report both numbers explicitly rather than selecting one.
3. Treat any un-scoped "Clearpool TVL" figure from a prior session (including this topic's own Sep 24 session) as needing re-verification, not as ground truth.
```

## 3. Mandatory Query Added

*"Does this claim name the specific CLEAR-issuing protocol/chain/contract (not just the ticker), and does every Clearpool TVL figure name its exact DefiLlama slug?"*

## 4. Why This Upgrade

The 33-day gap since the inaugural session meant the biggest tracked event (the governance vote) completed without a session to catch it, and two citation-hygiene gaps — a ticker collision and a TVL-slug ambiguity — surfaced in the same catch-up sweep. Both gaps are the kind of thing that compounds silently (a misattributed price crash, an un-scoped TVL number repeated across sessions) if not fixed at the prompt level now.

## 5. Adoption plan

- Apply Rules #03/#04 starting the next Clearpool/Cicada session.
- Resolve the open total-supply-figure conflict (1.125B vs 1.429B across sources) and the TVL-slug reconciliation next session via a live DefiLlama pull — both are flagged, not resolved, in today's session.
- Consider bumping cadence: a 33-day gap on a topic undergoing its biggest-ever governance event is too wide; recommend adding this topic to the Mon/Wed/Fri rotation alongside Aave/Morpho rather than leaving it fully ad-hoc.
