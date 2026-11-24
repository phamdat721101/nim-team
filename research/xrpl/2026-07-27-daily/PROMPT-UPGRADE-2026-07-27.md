# XRPL prompt upgrade — v4.25

**Date:** 2026-07-27  
**Change type:** evidence-quality correction and Rule #28 refinement  
**Starting point:** v4.24 (37 rules)

## Why this patch is necessary

The Jul 27 public `feature` RPC observation at ledger 105877913 shows 92 enabled amendments but no `fixCleanup3_2_0` and no enabled amendment name matching lending/vault. Earlier bundles carried a scheduled activation narrative. A calendar forecast is not a deployment proof.

## Rule #28 — replace the activation test

**Old operational risk:** infer production readiness from a reported vote percentage, proposed date, or article recap.

**New mandatory mainnet gate:**

1. Query a public rippled `feature` endpoint on the reporting day.
2. Read amendment **names** from each response value, not map keys.
3. Classify each protocol dependency as:
   - `enabled` — exact feature name appears with `enabled: true`;
   - `not_enabled` — the named feature is absent from the enabled set;
   - `unknown` — RPC unavailable, incompatible, or feature mapping uncertain.
4. Only `enabled` permits the language “mainnet-ready.” `not_enabled` and `unknown` require an explicit gate in the report and product recommendation.
5. Distinguish the live enabled set from vote progress, software adoption, and scheduled activation. They are different metrics.

**Canonical live surface:** `POST https://s2.ripple.com:51234/` with `{"method":"feature","params":[{}]}`.

**Jul 27 baseline:** ledger 105877913; 92 enabled; `MPTokensV1`, `PermissionedDEX`, `PermissionedDomains`, and `fixCleanup3_1_3` visible; `fixCleanup3_2_0` absent; no enabled amendment name matching lending/vault.

## Rule #30 — time-box agentic commerce metrics

Any cumulative payment, merchant, or provider-concentration number must display its source capture date. A previously captured index snapshot is a baseline, not “current” data. If a fresh primary counter cannot be retrieved, say so and do not calculate deltas.

## Source hierarchy update

| Claim class | Required proof | Jul 27 disposition |
|---|---|---|
| Amendment enabled | Same-day `feature` RPC | Verified |
| x402 volume/merchant count | Dated primary index or facilitator evidence | Historical snapshot only |
| CEO roadmap statement | Original post or clearly-labelled secondary report | Secondary / monitoring only |
| FCC/PMW readiness | Official announcement plus verifiable deployed surface | Not established |

## Required next-run queries

- Public `feature` RPC, including raw ledger index.
- XRPL Hub/facilitator metric source with capture date.
- Official Flare news, proposal, developer documentation, and explorer evidence before making any FCC availability statement.

## Effect

v4.25 retains 37 rules. It adds one canonical live-RPC surface and makes the production-readiness language of Rule #28 mechanically testable.
