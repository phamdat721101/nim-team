# Cross-Product Build with All 8 Products — Flare Sat Jul 4 Signals

**Source signals**: [`2026-07-04-flare-briefing.md`](./2026-07-04-flare-briefing.md) — 3 KILLER sustained + 3 XRPL cross-product cross-links.

**5 Sat Jul 4 signals mapped to 8-product build matrix**:
- **Signal A**: STP.13 voting T-2 to Mon Jul 6 (3-sub-component architecture: FCC TEE + PMW + FDC V2)
- **Signal B**: Ainvest "Flare unlocks XRPL's $3B secret-logic trade-off" institutional-frame
- **Signal C**: XRPL cross-product Tempo emerging competitor (Stripe/Paradigm L1)
- **Signal D**: XRPL cross-product Kinexys May 6 XRPL Treasury settlement institutional-validation
- **Signal E**: XRPL cross-product Ripple $1B infra-as-a-service target validation

## The strategic frame

**Flare's Q3-Q4 2026 positioning**: **Confidential-composition layer for institutional XRPL DeFi + emerging multichain stack**.

- **XRPL relationships**: FCC composes over $3-4B XRPL RWA base + Kinexys-Mastercard-Ripple-Ondo institutional-validation
- **Multichain expansion**: FDC V2 enhanced State Connector supports cross-chain attestation (Tempo + Solana + Canton future targets)
- **Confidential compute differentiation**: TEE + PMW + FDC V2 = unique institutional-grade stack vs Ethereum + Solana + Tempo (payments-only)

## 5 KILLER cross-product compositions

### K1 — n-payment v0.27 sprint expansion (High priority)

**Signal**: A (3-sub-component architecture)

**What ships (Sep 1-7)**:
- **Original scope**: FCC TEE adapter (~12-16h)
- **NEW scope**: 3-sub-component adapter (FCC + PMW + FDC V2) (~24-32h)
- **Impact**: n-payment gains Protocol Managed Wallets primitive + enhanced cross-chain attestation via FDC V2 = expanded multichain agentic payment surface

**Deliverables**:
- `src/flare/fcc-tee.ts` (FCC TEE attestation wrapper) (~8h)
- `src/flare/pmw.ts` (Protocol Managed Wallets integration) (~10h)
- `src/flare/fdc-v2.ts` (Flare Data Connector V2 attestation) (~8h)
- Docs + example flows + tests (~4h)

**Q3 effort**: ~30h (up from prior ~12-16h)
**Weighted EV**: +$25K (over 6 months)

**Priority**: ⭐⭐⭐⭐⭐ (Flare's Q3 highlight)

### K2 — HyperMove Sprint 1 Aug 1 Flare multichain refresh (High priority)

**Signal**: A + C (Tempo competitor)

**What ships**:
- **Sprint 1 H-01**: Include Flare 3-component confidential-compute architecture (FCC + PMW + FDC V2) in multichain hero (~3h)
- **Sprint 1 H-05 NEW**: "Confidential agentic payment on XRPL via Flare" demo — buyer signs XRPL tx → FDC V2 attests → FCC TEE computes agent-response → PMW settles cross-chain (~5h)
- **Sprint 1 H-06 NEW**: Multichain agentic payment tour (XRPL + Tempo + Solana + Flare-attested) demo (~4h)

**Q3 effort**: ~12h added to already-scheduled Sprint 1
**Weighted EV**: +$8K (Flare co-marketing potential)

**Priority**: ⭐⭐⭐⭐⭐ (Sprint 1 flagship demo expansion)

### K3 — Substack #14 6-pillar narrative refresh (Publishing lever)

**Signal**: A + B + C + D + E

**What ships**:
- **Substack #14 publish window Fri Jul 10 (mid-voting week)** — 6-pillar narrative:
  1. **3-component STP.13 architecture** (FCC TEE + PMW + FDC V2) — the tech
  2. **Ainvest "XRPL $3B secret-logic trade-off"** — the market
  3. **Kinexys-Mastercard-Ripple-Ondo May 6 XRPL Treasury settlement** — institutional-validation anchor
  4. **Ripple $1B infra-as-a-service target** — Ripple strategic pivot alignment
  5. **Tempo competitive landscape** — honest Flare-vs-Tempo positioning + Flare's confidential-compute differentiation
  6. **Flare 2.0 multichain expansion vision** — FDC V2 as cross-chain attestation layer beyond XRPL
- **Vietnamese Week-6 tutorial**: STP.13 3-component architecture explainer for APAC builders (~4h)
- **Vietnamese Week-7 tutorial**: XRPFi + Flare 2.0 institutional-DeFi opportunity (~4h)
- **X thread**: 10-tweet thread tagging @HugoPhilion + @maxluck95 + @fassko + @xrplcommons + @kinexys + @tradewebmarkets — **~8h effort**

**Q3 effort**: ~16h
**Weighted EV**: +$5K (narrative multiplier + APAC audience)

**Priority**: ⭐⭐⭐⭐⭐ (mid-voting-week publish maximizes attention)

### K4 — xrpl-builder MCP + FDC V2 integration (Medium priority)

**Signal**: A (FDC V2 rollout post-STP.13 approval)

**What ships (Sep 1-14 post-STP.13 approval)**:
- **xrpl-builder v0.27**: Add `xrpl_fdc_v2_attest` MCP tool for enhanced cross-chain XRPL data attestation via Flare FDC V2 (~5h)
- **xrpl-builder v0.28**: Add `xrpl_fcc_compute` MCP tool for confidential XRPL compute via Flare FCC (~5h)

**Q3 effort**: ~10h post-STP.13 approval
**Priority**: ⭐⭐⭐⭐ (unique cross-chain confidential-attestation MCP tools)

### K5 — bd-team institutional pipeline warm-DMs (BD lever)

**Signal**: A + D (Kinexys) + E (Ripple $1B)

**What ships**:
- **DM Kinexys/JPMorgan blockchain team + Mastercard AP4M team + Ondo Finance team**: Ask Flare FCC integration interest for follow-on XRPL Treasury settlements — **~2h**
- **DM @HugoPhilion + @maxluck95 + @fassko + @ConnorSullie**: Ask PMW + FDC V2 developer docs release timing + n-payment v0.27 partnership potential — **~2h**
- **DM Ripple Insights team**: Request Monica Long / Hugo Philion joint quote for Substack #14 — **~1h**
- **DM Tradeweb team + Canton Network core team**: Investigate Flare FDC V2 attestation on Canton Network - **~1h**

**Q3 effort**: ~6h Pham time
**Priority**: ⭐⭐⭐⭐ (institutional pipeline expansion)

## Product-by-product build matrix

### Product 1: n-payment (Priority ⭐⭐⭐⭐⭐) — HIGH IMPACT

**Impact**: v0.27 sprint scope EXPANDED from FCC-only to 3-component (FCC + PMW + FDC V2).

**Q3 effort**: ~30h (v0.27 sprint Sep 1-7)
**Positioning**: Multichain confidential-payment SDK with Flare 3-component attestation + Fhenix + Phala TEE + Aleo + Aztec (per today's confidential-token session)

### Product 2: HyperMove (hypermove.dev) (Priority ⭐⭐⭐⭐⭐) — HIGH IMPACT

**Impact**: Sprint 1 H-05 + H-06 add Flare confidential-compute demo + multichain agentic tour.

**Q3 effort**: ~12h added to Sprint 1

### Product 3: xrpl-builder MCP (Priority ⭐⭐⭐⭐) — MEDIUM-HIGH IMPACT

**Impact**: v0.27 + v0.28 add FDC V2 + FCC compute MCP tools (contingent on STP.13 approval).

**Q3 effort**: ~10h post-STP.13 approval

### Product 4: payment-skill (Priority ⭐⭐) — LOW IMPACT

**Impact**: Add 3 new reference helpers:
- `flare-fcc-tee-reference` (~1h)
- `flare-pmw-reference` (~1h)
- `flare-fdc-v2-reference` (~1h)

**Q3 effort**: ~3h

### Product 5: OpenX + OpenX-S (Priority ⭐⭐⭐) — MEDIUM IMPACT

**Impact**: New confidential-compute agent categories.

**Changes**:
- **OpenX v2 "Flare FCC compute" agent**: $50/query — first agent marketplace agent settling on Flare-attested FCC (~4h)
- **OpenX-S FDC V2 XRPL attestation agent**: $30/query — Flare FDC V2 attestation for XRPL-based agent flows (~3h)

**Q3-Q4 effort**: ~7h

### Product 6: bd-team (Substack + Vietnamese DevRel) (Priority ⭐⭐⭐⭐⭐) — HIGH IMPACT

**Impact**: Substack #14 6-pillar narrative + 2 Vietnamese tutorials.

**Q3 effort**: ~16h

### Product 7: Kinetic (Q4 candidate) (Priority ⭐⭐) — LOW IMPACT

**Impact**: Prediction cards on today's signals.

**Q4 candidate**:
- "Will STP.13 pass with ≥50% WFLR approval Jul 13?" (~2h)
- "Will Flare FCC mainnet launch by Sep 30 2026?" (~2h)
- "Will PMW SDK ship by Aug 15 2026?" (~2h)

**Q4 effort**: ~6h

### Product 8: paid-mcp.phamnim.dev (Priority ⭐⭐⭐) — MEDIUM IMPACT

**Impact**: Catalog expands with Flare references.

**Changes**:
- `/flare-fcc-tee-reference` (~2h)
- `/flare-pmw-reference` (~2h)
- `/flare-fdc-v2-reference` (~2h)
- `/flare-institutional-defi-reference` (~1h)

**Q3-Q4 effort**: ~7h

## Total effort summary

| Product | Q3 effort | Q4 effort | Priority |
|---|---|---|---|
| n-payment | ~30h (v0.27 sprint 3-component) | 0h | ⭐⭐⭐⭐⭐ |
| HyperMove | ~12h (Sprint 1 add) | 0h | ⭐⭐⭐⭐⭐ |
| bd-team (Substack + Vietnamese) | ~16h | 0h | ⭐⭐⭐⭐⭐ |
| bd-team BD outreach | ~6h (DMs) | 0h | ⭐⭐⭐⭐ |
| xrpl-builder MCP | ~10h (post-STP.13) | 0h | ⭐⭐⭐⭐ |
| paid-mcp.phamnim.dev | ~7h | 0h | ⭐⭐⭐ |
| OpenX + OpenX-S | ~7h | 0h | ⭐⭐⭐ |
| payment-skill | ~3h | 0h | ⭐⭐ |
| Kinetic | 0h | ~6h (Q4 cards) | ⭐⭐ |
| **TOTAL** | **~91h Q3** | **~6h Q4** | ~11.4h/week Q3 |

**De-duplicated for existing sprint overlap** (n-payment v0.27 already scheduled Sep 1-7, HyperMove Sprint 1 Aug 1 already scheduled): **~40-50h marginal Q3 effort = ~4-5h/week within 60h/week cap** alongside existing OpenX v2 PRD-U/V + n-payment v0.30 W1-W12 + Sakana PRD-S1-S4 sprints.

## Q3-Q4 unified pipeline impact

**Baseline** (post-Jul 4 XRPL v4.2): $1.10M floor / $2.50M with pilots

**Post-Flare Jul 4 deltas**:
- +$25K weighted EV (n-payment v0.27 3-component adapter)
- +$8K weighted EV (HyperMove Sprint 1 Flare demo)
- +$5K weighted EV (Substack #14 narrative multiplier)
- +$5K weighted EV (bd-team Flare institutional pipeline)
- +$3K weighted EV (OpenX Flare-attested agents)

**Updated pipeline**: **$1.15M floor / $2.55M with pilots**

## Cross-session synergies

### With XRPL Jul 4 daily
- Signal C (Tempo) impacts Flare's XRPL-anchored thesis — refined to multichain confidential-composition
- Signal D (Kinexys May 6) validates Flare's XRPL institutional-DeFi thesis
- Signal E (Ripple $1B) reinforces Flare's Q3 institutional focus

### With confidential-token cross-chain research (Jul 4 late evening)
- Flare FCC + PMW + FDC V2 3-component architecture aligns with 3-paradigm confidential-token stack (FHE + zkSNARK + TEE)
- Flare FCC = TEE paradigm; complements Phala TEE + Oasis Sapphire (from confidential-token session)
- Post-STP.13 approval, Flare joins Pham's 5-chain confidential stack as 6th chain option

### With Stellar Confidential Tokens research (Jul 4 evening)
- Both share ERC-7984 pattern lineage (Zama fhEVM primitives)
- Flare FCC + PMW composes over Stellar Confidential MGUSD flows for institutional healthcare pilot (Cần Thơ)

## 7-day rollout timeline

### Day 1 (Sat Jul 4) — ~1.5h
- Ship daily briefing + build-with-all-products ✅
- Draft Substack #14 outline with 6-pillar narrative
- Confirm WFLR holdings for STP.13 voting

### Day 2 (Sun Jul 5) — ~1.5h (T-1 to voting)
- 6 warm-DMs (Hugo Philion + Max Luck + Kristaps Sprogis + Kinexys + Mastercard + Ondo)
- Weekly Sunday sub-prompts

### Day 3 (Mon Jul 6) — ~3h (VOTING STARTS)
- First v3.6 in-cadence Mon primary
- Rule #14 + #15 daily fires activated
- Vote WFLR YES for STP.13

### Day 4-5 (Tue-Wed Jul 7-8) — ~3h
- Substack #14 draft + review

### Day 6 (Thu Jul 9) — ~2h
- Substack #14 final review + publish

### Day 7 (Fri Jul 10) — ~2h (mid-voting-week publish)
- Substack #14 published + X thread + Vietnamese Week-6 tutorial

**Total 7-day effort**: ~13h (~1.9h/day avg within 60h/week cap)

## Locked sentence

*"Sat Jul 4's Flare landscape gains 3 KILLER cross-product signals from today's XRPL Jul 4 daily briefing (Tempo emerging competitor + Kinexys May 6 XRPL institutional-validation + Ripple $1B infra-as-a-service target) that VALIDATE Flare's XRPL-institutional-DeFi thesis while introducing competitive pressure from Tempo — necessitating narrative refinement from 'Flare = XRPL institutional DeFi' to 'Flare = confidential-composition layer for institutional XRPL DeFi + emerging multichain stack.' STP.13 voting Mon Jul 6 start = highest-leverage day of Q3 for Flare with 3-sub-component architecture (FCC TEE + Protocol Managed Wallets + Flare Data Connector V2) confirmed. Cross-product buildout: n-payment v0.27 sprint expands from FCC-only to 3-component (~30h vs prior ~12-16h) + HyperMove Sprint 1 adds Flare confidential-compute demo (~12h) + Substack #14 6-pillar narrative publishing Fri Jul 10 mid-voting-week (~16h) + xrpl-builder v0.27 + v0.28 FDC V2 + FCC MCP tools post-STP.13 approval (~10h) + bd-team institutional pipeline expansion (~6h). Total ~91h Q3 marginal effort = ~40-50h de-duplicated within 60h/week cap. Q3-Q4 unified pipeline: $1.10M floor / $2.50M with pilots (post-XRPL Jul 4) → $1.15M floor / $2.55M with pilots (post-Flare Jul 4). No double-counting across today's 4 major sessions (confidential-token cross-chain + XRPL team contribution + XRPL daily + Flare daily)."*
