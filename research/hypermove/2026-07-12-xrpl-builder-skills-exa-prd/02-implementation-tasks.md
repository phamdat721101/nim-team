# 02 — Implementation tasks + acceptance + ship-gate

> Execution-ready task list for whoever implements in `hypermove-app`. This workspace does not modify the app repo. All behind `FEATURE_XRPL_SKILLS=false`.
> **Est. total ~48h (~1 week solo).** Small because the infra is shipped (see 00-prd §5 reuse map).

## Task list (T-01 → T-11)

| ID | Task | File(s) target | Est | Acceptance |
|---|---|---|---|---|
| T-01 | XRPL source allowlist | NEW `src/lib/mcp/xrpl-sources.ts` | 2h | 7 sources enumerated + typed; unit test asserts allowlist shape |
| T-02 | `xrpl_search` skill def + wire to shipped `search.ts` | `src/lib/skills/catalog.ts` + `mcp/search.ts` | 4h | Tool returns ≥5 ranked results from ≥2 sources; 0 Exa calls |
| T-03 | (optional) index XRPL corpus into pgvector | `mcp/vector-store.ts` + `embeddings.ts` | 6h | Semantic re-rank improves top-3 relevance vs lexical on 10 test queries |
| T-04 | Exa provider adapter | NEW `src/lib/mcp/providers/exa.ts` (wraps `exa-js`) | 6h | `deep-lite` + highlights + summary + `output_schema` returns schema-valid JSON; cost logged |
| T-05 | `xrpl_research_pro` skill def + harness wrap | `skills/catalog.ts` + `lib/harness/*` | 5h | output-enforcer validates schema; deep-reasoning gated; 402 when no entitlement |
| T-06 | Extend entitlement per-call → 30-day time-boxed | `mcp/paywall.ts` + `pro_entitlement` store | 6h | Mint on payment; `expires_at`=+30d; idempotent on `payment_tx` |
| T-07 | RLUSD/x402 payment method | `mcp/npayment-rails.ts` + n-payment `rlusd-exact` | 6h | 402 envelope = 5 RLUSD on XRPL; settlement verified on testnet |
| T-08 | Pro monthly Exa-query cap counter | `mcp/rate-limit.ts` | 3h | 200/mo cap enforced per entitlement; reset at `cap_reset_at` |
| T-09 | Upgrade UX + pricing copy | `components/UpgradeModal.tsx` + `app/pricing` | 4h | Shows RLUSD $5/mo + expiry + re-up; BTC-on-GOAT alt visible |
| T-10 | Smoke test (full E2E) | `tests/xrpl-skills.test.ts` | 4h | free search → 402 → RLUSD pay → 30-day unlock → Exa query → cap enforced |
| T-11 | `/tools` catalog + `.well-known` listing | `.well-known/hypermove-skills.json` + `app/tools` | 2h | Both skills discoverable + installable one-command |

Sequence: T-01→T-02 (free skill live) → T-04→T-05 (pro skill) → T-06→T-07→T-08 (payment+entitlement+cap) → T-09→T-11 (UX+listing) → T-10 (E2E gate). T-03 optional/parallel.

## Sprint calendar (indicative, 1 week)
- **Day 1**: T-01 + T-02 → free `xrpl_search` live behind flag.
- **Day 2**: T-04 + T-05 → `xrpl_research_pro` returns schema-valid results (unpaid path stubbed).
- **Day 3**: T-06 + T-07 → RLUSD/x402 → 30-day entitlement on XRPL testnet.
- **Day 4**: T-08 + T-09 → cap counter + Upgrade UX.
- **Day 5**: T-11 + T-10 → catalog listing + full E2E smoke; ship-gate review.
- (T-03 pgvector index folded in where time allows.)

## Test plan
- **Unit**: allowlist shape (T-01); Exa response schema-validation (T-04); entitlement idempotency on `payment_tx` (T-06); cap increment/reset (T-08).
- **Integration**: 402 → RLUSD settlement (testnet) → entitlement mint → Pro tool allowed (T-07/T-06).
- **E2E smoke** (T-10): the full free→402→pay→unlock→query→cap chain, asserting 0 Exa calls on the free path and margin-safe cost on the paid path.
- **Margin check**: run 200 deep-lite queries against Exa test key; assert aggregate cost ≤ $2.40.

## Ship-gate (before flag-on)
1. Exa margin model positive at the 200-query cap (T-04 + margin check) ✅ (pricing resolved: $0.007/query Search).
2. Exa ToS caching clause confirmed → keep TTL-24h cache OR switch to live-query (residual open item from 00-prd §10.5).
3. RLUSD 402 → 30-day unlock E2E green on XRPL testnet.
4. Monthly cap enforced; idempotent entitlement.
5. Both skills listed in `/tools` + `.well-known/hypermove-skills.json`; installable one-command.
6. Master flag flips both directions (byte-identical rollback verified).

## KPIs (Day-30)
- ≥1 free `xrpl_search` DAU; ≥5 Pro RLUSD payments; Exa cost/user < $2 (margin ≥60%); 0 margin-negative months; ≥1 external builder installs the skill from `/tools`.
