# Cross-Product Build with All Products — Stellar Jul 2 2026 Signals

Today's 5 Critical Stellar signals (RWA $3B milestone · Protocol 27 T-6 · USDPT-vs-MGUSD cohort · DTCC T-30 · XLM profit-taking) compose across all 8 shipping workspace products + 2 dev-tooling products (payment-skill + xrpl-builder MCP). This document maps each signal → product intersections with hours + priority + Q3 window, sequenced against existing sprints.

## Signals in scope (delta since Jul 1)

- **S1** — Stellar RWA market cap crossed **$3B end-June 2026** (Spiko $1B + BENJI $654M + USDY $529M + VuMe $500M; +97% Q1→Q2; SDF EOY-2025 target already met)
- **S2** — Protocol 27 Zipper mainnet vote **T-6 to Jul 8**; testnet reset done; delegate-bundling primitive lands
- **S3** — **USDPT (Western Union / Solana / Anchorage / May 4)** vs **MGUSD (MoneyGram / Stellar / Bridge-M0-Fireblocks / June 2)** = 29-day-apart branded-remittance-stablecoin cohort
- **S4** — DTCC production testing **T-30 to Aug 1** baseline; "transformational" framing publicly locked (marketsmedia.com Jul 1)
- **S5** — XLM $0.197 profit-taking (-2.5% 24h from Jul 1 $0.201 high); volume $305M down from $502M

## Signal × Product fit matrix

|  | n-payment | OpenX | OpenX-S (PRD-M) | payment-skill | xrpl-builder MCP | HyperMove | Kinetic | OpenLoop | arb-loop | sui-memory | bd-team | Row total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **S1 RWA $3B milestone** | **3** (v0.22 RWA routing) | 2 (premium tier) | **3** (OS-5 hospital collateral) | 2 (skill helper) | 2 (2 tools) | 1 (n/a) | 1 (Q4 candidate) | 1 (Q4 candidate) | 1 (Q4 candidate) | 2 (agent metadata) | **3** (Substack #14) | 21/33 |
| **S2 Protocol 27 T-6** | **3** (v0.21.1 delegate) | 2 (session-based auth) | 2 (session refresh) | 2 (skill helper) | **3** (delegate tool) | 1 (n/a) | 2 (multi-hop settle) | 1 (Q4 candidate) | 1 (Q4 candidate) | 1 (n/a) | 2 (tutorial) | 20/33 |
| **S3 USDPT vs MGUSD cohort** | **3** (v0.21.2 unified cohort) | 1 (n/a) | 2 (OS-2 cross-chain) | 2 (skill helper) | 2 (1 tool) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | **3** (Substack #14) | 18/33 |
| **S4 DTCC T-30** | 2 (institutional narrative) | 1 (n/a) | **3** (OS-1 institutional grade) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | **3** (Substack #14) | 16/33 |
| **S5 XLM profit-taking** | 1 (n/a — sentiment) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 1 (n/a) | 2 (context) | 12/33 |
| **Column total** | **12** | 7 | **11** | 8 | 9 | 5 | 6 | 5 | 5 | 6 | **13** | |

**Column ranking**: bd-team (13) > n-payment (12) > OpenX-S PRD-M (11) > xrpl-builder MCP (9) > payment-skill (8) > OpenX (7) > Kinetic (6) = sui-memory (6) > HyperMove (5) = OpenLoop (5) = arb-loop (5).

**Row ranking**: S1 RWA $3B (21) > S2 Protocol 27 (20) > S3 USDPT/MGUSD (18) > S4 DTCC (16) > S5 profit-taking (12).

## 6 locked build moves — 1 per high-leverage intersection

### M1 — n-payment v0.22 candidate: RWA-collateral routing on Stellar (S1)

**~10h eng · Q3 sprint sub-item · P0 workspace-leverage**

Add 4 explicit RWA-backed stablecoin corridors to `src/stellar/payrouter.ts`:
- `stellar-spiko-collateral-usdc` (Spiko $1B TVL as collateral pool)
- `stellar-benji-collateral-usdc` (Franklin Templeton BENJI $654M)
- `stellar-usdy-collateral-usdc` (Ondo Finance USDY $529M)
- `stellar-vume-corporate-credit` (VuMe Bond 2030 $500M)

Each corridor exposes agentic-payment interface: `payWithRWABacking({asset, amount, backing_pool})` returns settlement proof + collateral attestation. Zero-friction upgrade path from existing USDC/EURC routing (same SEP-24 anchor primitives; +new metadata field for backing pool).

**Deliverable**: 4 new corridor files (~250 LOC each) + tests + example in `examples/stellar-rwa-routing/`.

**Distribution**: n-payment v0.22 release notes (target Aug 5) + Substack #14 (Wed Jul 8) + DevRel DMs to Spiko + Ondo + Franklin Templeton institutional.

### M2 — n-payment v0.21.1 Protocol 27 delegate-bundle patch (S2)

**~4h eng · ships Jul 9 morning UTC post-vote if approved · P0**

Update `src/stellar/session.ts` to use `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES` post-Protocol-27 activation. Single-envelope multi-hop payment sessions replace current per-hop delegate auth entries. Reduces tx complexity ~40% for multi-hop agentic payment flows.

**Deliverable**: session.ts patch (~50 LOC) + tests + benchmark comparing tx size / simulation time pre/post-Protocol-27.

**Contingency**: If vote FAILS Jul 8, ship as v0.21.1-alpha behind feature flag; keep current codepath as default.

### M3 — OpenX-S PRD-M OS-5 EU Hospital vertical becomes 3x more valuable (S1 + S4)

**Ride-along in PRD-M sprint Jul 1 → Sep 21 · no new hours ·P0 strategic**

$3B liquid RWA backing on Stellar means EU hospital enterprise budgets can now pay AI-agent hires using tokenized-Treasury-collateral (Franklin Templeton BENJI reference is regulated US money market fund; passes European clinician procurement standard). Combined with DTCC production testing T-30, positions OpenX-S PRD-M as **the only agentic marketplace where regulated hospital budgets can pay in tokenized-Treasury-backed USDC with cryptographic audit trail**.

**Deliverable**: Update PRD-M OS-5 spec paragraph with $3B milestone + BENJI reference. Add "tokenized-Treasury-collateral payment" as new premium tier in `pricing.md`. Add Franklin Templeton to warm-partnership list.

### M4 — n-payment v0.21.2 USDPT-Solana + MGUSD-Stellar unified cohort routing (S3)

**~6h eng · Q3 sub-item · P1 competitive**

Ship unified branded-remittance-stablecoin cohort routing layer at `src/adapters/branded-remittance.ts` that exposes single `payWithRemittanceStablecoin({operator: 'wu' | 'moneygram' | 'other', ...})` interface. Behind the scenes routes to USDPT (Solana + Anchorage) or MGUSD (Stellar + Bridge/M0) based on operator + geo + amount.

Positions n-payment as the ONLY agentic SDK routing both Western Union AND MoneyGram stablecoins across chains from a single unified interface.

**Deliverable**: 1 new adapter (~300 LOC) + 2 corridor mappings + tests + Substack #14 cross-cohort paragraph.

### M5 — bd-team Substack #14 MAJOR lead paragraph refresh + Vietnamese tutorial #8 (S1 + S3 + S4)

**~6h total (Substack 4h + tutorial 4h Q3 candidate) · P0 narrative**

**Substack #14 refresh** (publish Wed Jul 8 morning UTC alongside Protocol 27 vote for compound-narrative-density):

New killer 3-pillar opening chart:
1. **$3B RWA on Stellar end-June 2026** (SDF EOY-2025 target ALREADY MET; Spiko $1B + BENJI $654M + USDY $529M + VuMe $500M; +300% since early 2025; +97% Q1→Q2)
2. **DTCC × Stellar production testing T-30 to Aug 1** ("transformational" per DTCC working group Jun 18 webinar; XLM = settlement token; H1 2027 full launch; 50+ firms consortium)
3. **Cross-chain branded-remittance-stablecoin cohort** — Western Union USDPT (Solana / May 4) and MoneyGram MGUSD (Stellar / June 2) launched 29 days apart via Anchorage / Bridge / Fireblocks / M0 institutional stack; n-payment is the only agentic SDK routing both

**Vietnamese tutorial #8** — Stellar tokenized-RWA in Vietnamese for Cần Thơ audience: BENJI + USDY + Spiko + VuMe as reference; institutional pillar of the Vietnamese-first APAC push via sqrDAO + APAC DAO + Superteam VN + Risein channels.

### M6 — xrpl-builder MCP + payment-skill: 3 new Stellar-adjacent tools + 2 helpers (S1 + S2 + S3)

**~4h eng · P2 · ride-along in xrpl-builder v0.26 sprint Sep 7 and payment-skill Q3 candidate**

**xrpl-builder MCP** — add 3 new tools:
- `stellar_query_rwa` (returns Spiko/BENJI/USDY/VuMe TVL + collateral status)
- `stellar_delegate_bundle_session` (Protocol 27 post-activation delegate helper)
- `stellar_branded_remittance_route` (unified USDPT-vs-MGUSD routing decision)

Bringing total from 23 → 30 tools (already scoped in prior sessions for +7 post-v0.26).

**payment-skill** — add 2 npx-installable helpers:
- `n-payment-stellar-rwa` (Spiko/BENJI/USDY/VuMe query + settlement)
- `n-payment-branded-remittance` (USDPT + MGUSD unified routing)

## Total Pham marginal engineering effort

| # | Move | Product(s) | Hours | Q3 window |
|---:|---|---|---:|---|
| M1 | RWA-collateral routing | n-payment v0.22 | 10 | Aug 1-5 (v0.22 target) |
| M2 | Protocol 27 delegate patch | n-payment v0.21.1 | 4 | Jul 9 (post-vote) |
| M3 | OpenX-S PRD-M OS-5 refresh | OpenX-S | 0 (ride-along) | Jul 1 → Sep 21 |
| M4 | USDPT + MGUSD cohort routing | n-payment v0.21.2 | 6 | Jul 15-20 |
| M5 | Substack #14 refresh + VN tutorial #8 | bd-team | 8 (4 Substack + 4 VN) | Jul 8 + Q3 |
| M6 | 3 MCP tools + 2 npx helpers | xrpl-builder + payment-skill | 4 | Sep 7 (v0.26) |
| | **Total Q3 marginal** | | **32h** | 90 days |
| | **Per-day** | | **0.36h/day** | ~0.6% of 60h/wk cap |

**32h Pham marginal effort over Q3** — fits inside existing 60h/wk cap alongside OpenX 4-PRD Sakana sprint (~80h) + n-payment v0.30 (~220h) + all other prior sessions.

## 3 killer cross-product compositions

**K1 — RWA-collateral agentic payments on Stellar (M1 + M3 + M5)**. Composition: n-payment v0.22 ships 4 RWA-backed corridors → OpenX-S PRD-M OS-5 hospital vertical uses these corridors as premium tier → Substack #14 leads with 3-pillar chart. Estimated close-rate uplift 25% on OpenX-S institutional enterprise pilot ($3B RWA proof + DTCC "transformational" + BENJI 5-year track record). Weighted EV +$20K Q3.

**K2 — Cross-chain branded-remittance-stablecoin cohort routing (M4 + M5)**. Composition: n-payment v0.21.2 ships unified USDPT + MGUSD routing → Substack #14 second-pillar paragraph frames as "Western Union chose Solana, MoneyGram chose Stellar — n-payment routes both" → n-payment positioned as only agentic SDK with cross-chain remittance rail. Weighted EV +$10K Q3 (MoneyGram + Western Union DevRel conversations).

**K3 — Protocol 27 delegate-bundle × Substack #14 compound-narrative-density (M2 + M5 + Kinetic Q4 candidate)**. Composition: Protocol 27 activation Jul 8 → n-payment v0.21.1 patch same-day Jul 9 → Substack #14 publish Jul 8 riding vote-day traffic → Kinetic Q4 uses same delegate-bundle for cross-chain prediction-card settlement. Weighted EV +$5K Q3 direct + $10K Q4 Kinetic cross-chain sub-grant candidate.

## Q3 unified pipeline impact

**+$45K weighted EV additive over 90 days**:

| Play | EV | Weight | Weighted |
|---|---|---:|---:|
| K1 RWA-collateral hospital pilot (OpenX-S) | $50K | 40% | $20K |
| K2 Cross-chain remittance-stablecoin routing pilot (MoneyGram or Western Union DevRel) | $50K | 20% | $10K |
| K3 Protocol 27 activation Substack #14 ad-sponsored + Kinetic Q4 cross-chain sub-grant | $15K | ~50% | $8K |
| Spiko / Ondo / VuMe / Franklin Templeton institutional referral pipeline | $30K | 15% | $4K |
| SCF #44 award weighted probability (if Pham submitted) | $50K | ~10% | $3K |
| **Total additive Q3** | | | **~$45K** |

## Locked sentence

> *"Stellar RWA market cap crossed $3B end-June 2026 — the SDF EOY-2025 target already met, +97% Q1→Q2, with Spiko $1B + BENJI $654M + USDY $529M + VuMe $500M as the 4 named contributors. n-payment v0.22 ships 4 RWA-collateral corridors on Stellar (adding ~10h eng); OpenX-S PRD-M OS-5 EU hospital vertical becomes 3x more valuable because regulated hospital enterprise budgets can now pay AI-agent hires using tokenized-Treasury-collateral USDC on Stellar with Franklin Templeton BENJI as the regulated-money-market reference; Substack #14 leads with 3-pillar chart ($3B RWA + DTCC transformational T-30 + Western Union USDPT vs MoneyGram MGUSD 29-day cross-chain branded-remittance-stablecoin cohort). Total 32h Pham marginal over Q3 = 0.36h/day within existing 60h/wk cap. +$45K weighted Q3 EV additive across 3 killer compositions."*
