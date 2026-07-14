# 2026-06-04 — n-payment v0.21 PRD package: Stellar + MoneyGram MGUSD integration

**Topic:** n-payment
**Date:** 2026-06-04
**Slug:** v021-stellar-mgusd-prds
**Owner:** Pham (BD/builder)
**Methodology:** AutoResearch + Gstack `create-prd` 8-section template — 6-PRD package targeting v0.21.0 release before SCF #44 deadline (June 14)
**Trigger:** User request to *"make detailed PRDs to integrate latest update of Stellar & MoneyGram into n-payment SDK from latest version v0.20."* MGUSD launched June 2, 2026; SCF #44 deadline June 14; this is the canonical agentic-MGUSD wedge.

## Why this session is just a pointer

Per project convention, n-payment PRDs live at `/Users/phamdat/payment/n-payment/docs/PRD-*.md` (see `PRD-flare-agentic-payments.md`, `PRD-morph-hoodi-facilitator.md`, `PRD-creditcoin-spacerouter-wedge.md`, etc.). The BD-team workspace tracks **strategy** + **research** but not engineering PRDs.

This session is a thin pointer to the 6 PRDs that were just shipped to the n-payment repo, plus the strategic context that justifies the v0.21 ship.

## The 6 PRDs (in n-payment/docs/)

| File | Purpose | Effort |
|---|---|---|
| [`PRD-v021-master-stellar-mgusd.md`](../../../../payment/n-payment/docs/PRD-v021-master-stellar-mgusd.md) | Master orchestrator. Problem, objectives, segments, value props, sub-PRD index, release plan, glossary. ~260 lines. | Doc only |
| [`PRD-mgusd-asset-registry.md`](../../../../payment/n-payment/docs/PRD-mgusd-asset-registry.md) | **PRD-A** — `STELLAR_ASSETS` registry primitive (USDC + EURC + RLUSD + PYUSD + MGUSD). Bridge issuer placeholder + env override. Single source of truth for downstream sub-PRDs. | ~4h (Day 1) |
| [`PRD-mgusd-stellar-session.md`](../../../../payment/n-payment/docs/PRD-mgusd-stellar-session.md) | **PRD-B** — Asset-aware `StellarSessionClient` + 1000-call MGUSD benchmark example. Sub-cent micropayments via Soroban one-way channels. SCF #44 hero metric. | ~8.5h (Day 2) |
| [`PRD-multi-brand-stable-payrouter.md`](../../../../payment/n-payment/docs/PRD-multi-brand-stable-payrouter.md) | **PRD-C** — PayRouter v2 `selectAsset(...)` with corridor heuristics + Stellar AMM auto-convert path. US-MX → MGUSD; EU-* → EURC; APAC → USDC. | ~9h (Day 5) |
| [`PRD-moneygram-anchor-offramp.md`](../../../../payment/n-payment/docs/PRD-moneygram-anchor-offramp.md) | **PRD-D** — Real SEP-24 + SEP-31 client (replaces mock MoonPay). Default registry: MoneyGram, Vibrant, LOBSTR, Cowrie. SEP-10 JWT auth wired. MoneyGram-first preference for MGUSD. | ~8.5h (Day 6) |
| [`PRD-kya-gated-mgusd-endpoint.md`](../../../../payment/n-payment/docs/PRD-kya-gated-mgusd-endpoint.md) | **PRD-E** — `StellarKyaGate` server middleware + `StellarKyaCredentialFetcher` buyer helper. ERC-8004 + Skyfire-compatible. Off-chain oracle in v0.21; on-chain Soroban Move-policy port deferred to v0.22. | ~7h (Day 6, parallel) |
| [`PRD-v021-release-and-scf44-submission.md`](../../../../payment/n-payment/docs/PRD-v021-release-and-scf44-submission.md) | **PRD-F** — CHANGELOG template, README rewrite, npm publish, SCF #44 application copy edits, Substack post outline, BD outreach templates (MoneyGram + M0). | ~10.5h (Days 8-10) |

**Total engineering: ~37 hours over 10 days.** Plus ~10 hours docs / BD / submission. Fits inside the June 4 → June 13 window before SCF #44 deadline.

## TL;DR

1. **Target:** ship n-payment **v0.21.0** to npm by June 11; submit SCF #44 by June 13.
2. **Locked positioning sentence (per the master PRD §1 and the bd-team Stellar × MoneyGram research):**

   > **MoneyGram built the rails. M0 built the infrastructure. Stellar built the settlement. n-payment + OpenX + Kinetic build the agentic layer that pays AI agents in MGUSD on Stellar — sub-cent paid-MCP runtime, publish-and-earn brain marketplace, B2B verdict commerce.**

3. **5 brand stables on Stellar** now: USDC, EURC, RLUSD, PYUSD, **MGUSD** (launched June 2). v0.21 is the first agent-payment SDK with day-1 support for all 5.
4. **Unique on-chain → off-ramp loop:** agent earns MGUSD via paid services on n-payment Stellar Session Gateway → off-ramps at any of MoneyGram's 500K retail locations via SEP-24 anchor adapter. No competitor closes that loop.
5. **SCF #44 odds bump from 50-60% → 70-85%** with the MGUSD anchor + verbatim Tokenized podcast quotes added to the application copy (~2h edit per PRD-F §3.3).
6. **Net new code = ~5.25 days of engineering** + ~1.5 days docs/release + ~1 day BD. Backward-compatible strict superset of v0.20.

## The 7 gaps closed by v0.21 (per the bd-team research session)

These map 1:1 from the 7-gap matrix in [`../../stellar/2026-06-04-moneygram-mgusd-modular-stablecoin-stack/04-stellar-moneygram-gap-analysis-and-build-plan.md`](../../stellar/2026-06-04-moneygram-mgusd-modular-stablecoin-stack/04-stellar-moneygram-gap-analysis-and-build-plan.md):

| Gap | PRD | Status |
|---|---|---|
| 1. MGUSD adapter on PayRouter | PRD-A | Closed by v0.21 |
| 2. Sub-cent MGUSD via Stellar Session | PRD-B | Closed by v0.21 |
| 3. Paid-MCP runtime denominated in MGUSD | PRD-B + PRD-C | Closed by v0.21 |
| 4. Publish-and-earn brain marketplace settling in MGUSD | (OpenX SCF #45 scope, July) | Out of v0.21 scope; uses v0.21 SDK |
| 5. Multi-stablecoin payment routing | PRD-C | Closed by v0.21 |
| 6. B2B verdict marketplace settling in MGUSD | (Kinetic SCF #46 scope, September) | Out of v0.21 scope; uses v0.21 SDK |
| 7. KYA-credentialed agent access | PRD-E | Closed by v0.21 (off-chain oracle proxy; on-chain Move policy v0.22) |

**5 of 7 gaps closed in v0.21.** Gaps 4 + 6 ride the v0.21 substrate via separate SCF rounds.

## The 10-day sprint plan (per master PRD §7)

| Day | Date | Deliverable |
|---|---|---|
| 1 | Wed Jun 4 | PRD-A asset registry shipped + smoke test |
| 2 | Thu Jun 5 | PRD-B Stellar Session asset-aware extensions; 1000-call benchmark |
| 3 | Fri Jun 6 | (Tatum × Walrus parallel ship — separate sprint) |
| 4 | Sat Jun 7 | Rest day |
| 5 | Sun Jun 8 | PRD-C PayRouter v2 multi-stable selection logic + tests |
| 6 | Mon Jun 9 | PRD-D SEP-24 anchor client + PRD-E KYA gate (parallel) |
| 7 | Tue Jun 10 | Tests pass; lint pass; build pass; v0.21 release candidate |
| 8 | Wed Jun 11 | npm publish v0.21.0; README rewrite; Substack post #1 published |
| 9 | Thu Jun 12 | SCF #44 application copy update; MoneyGram BD DM + M0 partnership pitch |
| 10 | Fri Jun 13 | SCF #44 final review + **submit before 17:00 UTC** |
| 11 | Sat Jun 14 | **SCF #44 submission deadline** (safety: submitted Day 10) |

## Cross-references

### n-payment repo (the engineering)

- [`docs/PRD-v021-master-stellar-mgusd.md`](../../../../payment/n-payment/docs/PRD-v021-master-stellar-mgusd.md) — master orchestrator
- 5 sub-PRDs A-E + release packaging PRD-F (linked above)
- Source files affected:
  - **New:** `src/stellar/assets.ts`, `src/stellar/asset-router.ts`, `src/stellar/amm-path.ts`, `src/stellar/kya.ts`, `src/offramp/stellar-anchor.ts`, `examples/stellar-mgusd-1000-calls.ts`, `examples/stellar-mgusd-offramp-demo.ts`, `examples/stellar-mgusd-kya-demo.ts`, `skills/pay-stellar-mgusd.sh`, `tests/stellar-assets.test.ts`, `tests/stellar-mgusd-session.test.ts`, `tests/stellar-asset-router.test.ts`, `tests/stellar-anchor.test.ts`, `tests/stellar-kya.test.ts`
  - **Extended:** `src/index.ts`, `src/chains.ts`, `src/errors.ts`, `src/middleware.ts`, `src/client.ts`, `src/stellar/session.ts`, `src/adapters/stellar-x402.ts`, `src/adapters/stellar-mpp.ts`, `src/offramp/index.ts`, `package.json`, `README.md`, `CHANGELOG.md`

### bd-team workspace (the strategy)

- **MGUSD research substrate (the source of these PRDs):** [`../../stellar/2026-06-04-moneygram-mgusd-modular-stablecoin-stack/`](../../stellar/2026-06-04-moneygram-mgusd-modular-stablecoin-stack/)
- **SCF v7 playbook (the funding context):** [`../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/`](../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/)
- **Risein × Stellar (the builder cadence):** [`../../stellar/2026-06-02-risein-stellar-monthly-builder-playbook/`](../../stellar/2026-06-02-risein-stellar-monthly-builder-playbook/)
- **Cross-product Gstack universal playbook:** [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Brain-skill ingest (Tokenized podcast source):** [`../../../_ingest/2026-06-04-www-youtube-com-watch/`](../../../_ingest/2026-06-04-www-youtube-com-watch/)

### External primary sources

- MoneyGram MGUSD launch (PRNewswire, June 2, 2026): <https://finance.yahoo.com/markets/crypto/articles/moneygram-launches-mgusd-stablecoin-power-090000985.html>
- Tokenized podcast (Simon Taylor + Luca Prosperi + Anthony Soohoo): <https://www.youtube.com/watch?v=UnqgxqRaz8Q>
- M0 modular stablecoin thesis: <https://research.m0.org/research/rewiring-the-money-stack-with-metamask-dollars>
- Stellar SCF v7.0: <https://www.stellar.org/blog/ecosystem/introducing-scf-v7>
- n-payment v0.20.0 on npm: <https://www.npmjs.com/package/n-payment>

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Verify n-payment v0.20 current on npm | ✅ done — version 0.20.0 published 2026-06-03 | Pham |
| Read n-payment Stellar source code (session.ts, channels-client.ts, stellar-x402.ts, stellar-mpp.ts) | ✅ done | Pham |
| Read MGUSD research substrate | ✅ done | Pham |
| Write 6 PRDs in n-payment/docs/ | ✅ done — PRDs A-E + master + release packaging | Pham |
| Write this BD-team pointer session | ✅ done | Pham |
| Update bd-team workspace README + n-payment topic README | TODO this session | Pham |
| Begin v0.21 sprint Day 1 (PRD-A asset registry) | TODO immediately | Pham |
| Submit SCF #44 with MGUSD anchor | TODO June 13 | Pham |
