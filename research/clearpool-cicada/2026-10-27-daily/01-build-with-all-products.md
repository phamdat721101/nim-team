# Build With All Products — Clearpool / Cicada Daily, 2026-10-27

> Delta session on top of the [2026-09-24 session](../2026-09-24-daily/01-build-with-all-products.md)'s build matrix. The Sep 24 action checklist already proposed dual-ticker CPOOL/CLEAR scaffolding; today's findings mean that scaffolding needs re-pointing at a live swap plus two new disambiguation requirements.

## What's new since Sep 24

| # | Product | Move | Trigger | Size |
|---|---|---|---|---|
| 1 | **n-payment** | Re-scope the Sep 24 "dual-ticker support (CPOOL on Ethereum, CLEAR on XRPL/Ozean)" action: the migration is live, not pending, so the token registry needs both (a) CPOOL legacy + CLEAR live resolution, and (b) an explicit chain/contract tag so "CLEAR" never resolves against Everclear's unrelated token of the same ticker (Rule #03). | Migration live (Oct 5) + ticker collision | M |
| 2 | **OpenX / statement-tracking (APSD-L v2.1)** | Any statement that cites Clearpool TVL must carry a `defillama_slug` field (`clearpool` vs `clearpool-lending`) rather than a bare number, per new Rule #04. This is a schema-level fix, not a one-time correction. | TVL slug ambiguity | S |
| 3 | **OverGuild** | Vietnamese explainer: "CPOOL became CLEAR — and why there's a completely different, dead CLEAR you shouldn't confuse it with." A concrete, dated cautionary-tale piece that also teaches ticker-collision risk generally. | Ticker collision | S |
| 4 | **openx-deep-research-analyst** | Add Arf (Ripple's other RLUSD-on-XRPL credit partner, launched Oct 22) as a tracked competing/complementary entity alongside Clearpool/Cicada — the "Ripple RLUSD institutional credit on XRPL" narrative now has two live players, not one. | Arf partnership | S |

No new pipeline-dollar claims this session — all four moves are hygiene/schema fixes or content pieces, not new revenue-facing builds.

## Day-1 execution list (ordered)

1. **(S)** OpenX: add `defillama_slug` to any Clearpool-related APSD-L statement template.
2. **(M)** n-payment: scope the CLEAR/Everclear disambiguation field in the token registry before building the dual-ticker resolver the Sep 24 session proposed.
3. **(S)** openx-deep-research-analyst: add Arf to the Clearpool/Cicada topic's competitive-watch list.
4. **(S)** OverGuild: draft the CLEAR-vs-Everclear Vietnamese explainer.
