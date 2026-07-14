# 03-cross-product-build-brainstorm.md — How Confidential Tokens supports 8 Pham products

## Product overview (verified Jul 4 2026)

Pham's 8 active + adjacent products (per workspace README):

1. **OpenX** — agent marketplace on Arbitrum + Fhenix CoFHE + Phala TEE + x402 USDC on Base
2. **OpenX-S** — Stellar-native OpenX (Jun 29 PRD-M) targeting Q3 2026 ship
3. **n-payment SDK** — v0.29.1 shipped (36 npm versions); 27 chains × 14 protocols × 5 stablecoin rails
4. **HyperMove** — WebMCP + paid-MCP portal branded from n-payment (Jun 24 PRD)
5. **Kinetic** — agentic-payments product at ../initia/signal (4 hackathons)
6. **OpenX Health VN** — Cần Thơ hospital vertical (Jun 25 v3 hospital plan)
7. **xrpl-builder MCP** — 27 tools XRPL developer surface
8. **bd-team** — workspace / research / narrative distribution (Substack + Vietnamese tutorials)

For each product, map Confidential Tokens integration + effort + priority + Q3 EV.

---

## Move 1 — OpenX-S OS-4 Confidential Listings & Bidding

**Status today**: Deferred to v1.1 per Jun 29 PRD-M. Now UNBLOCKED post Jun 30 Confidential Tokens launch.

**What ships**: 
- Sellers can list agents with **encrypted listing price** (only revealed to committed bidders)
- Auction dynamics with **confidential bids** (bid amount encrypted; bidder pool visible)
- Enterprise-tier private pricing (customer-specific rates without disclosure)

**Technical scope** (~12h):
- New Soroban contract: `openx_confidential_marketplace.rs` (~400 LOC) inheriting SEP-41Confidential + ERC7984Hooked
- Frontend: `<ConfidentialListingCard>` component (~120 LOC TSX) with "Reveal price" button (client-side FHE decrypt)
- Backend: `packages/api/src/services/confidentialListingsService.ts` (~250 LOC) — creates/manages Confidential listings
- Migration: `048_confidential_listings.sql` (~40 LOC SQL) — audit trail for who requested price reveals

**Ship window**: **Sep 15-21 (Week-10 per Jun 29 PRD-M)** — instead of Q1 2027 v1.1 deferral.

**Priority**: ⭐⭐⭐⭐⭐ (highest — unblocks core PRD-M scope)

**Q3 EV**: $15K weighted (Fhenix Buildathon Confidential integration + enterprise pilot conversation acceleration)

---

## Move 2 — n-payment v0.28 ConfidentialToken adapter

**Status today**: n-payment v0.29.1 shipping. v0.28 upcoming (per Jun 29 n-payment session).

**What ships**:
- New adapter `packages/sdk/src/adapters/stellar/confidential.ts` (~150 LOC)
- `fetchWithPayment(url)` gets `confidential: true` flag
- Supports 3 Confidential Stellar tokens: cMGUSD + cUSDC + cOUSD (Q4)
- Backward compatible (existing users unaffected)

**Technical scope** (~14h):
- Adapter code ~150 LOC
- Unit tests + integration tests ~100 LOC
- Documentation ~50 LOC (docs/confidential-payments.md)
- Example flow ~30 LOC (examples/confidential-agent-pay.js)
- Zama fhEVM client integration ~80 LOC (wrapping @zama/fhevm-client)

**Ship window**: Sep 29-Oct 5 (Week-11)

**Priority**: ⭐⭐⭐⭐⭐ (fills n-payment gap for privacy-preserving payments)

**Q3 EV**: $12K weighted (SCF #44 alignment if OpenX-S/n-payment applies + enterprise adoption)

---

## Move 3 — Cần Thơ hospital pilot Confidential Token integration

**Status today**: Per Jun 25 v3 hospital plan — 5-day Discovery Sprint offering pending. Confidential Token adds HIPAA-adjacent payment privacy.

**What ships**:
- Confidential MGUSD payment adapter for hospital → patient payment flows
- HIPAA-compliance report showing PHI-adjacent data (payment amounts) hidden by cryptography
- Substack #35 "Confidential Payments for Vietnamese Hospitals" (Vietnamese variant)
- Sales collateral for CMO / CFO in hospital

**Technical scope** (~8h):
- Adapter integration ~2h (uses Move 2 primitive)
- Compliance documentation ~3h
- Vietnamese-translated Substack ~2h
- Pilot proposal doc ~1h

**Ship window**: Oct 6-12

**Priority**: ⭐⭐⭐⭐ (accelerates hospital pilot from Q1 2027 to Q4 2026)

**Q3 EV**: $20K weighted (hospital pilot conversation acceleration + potential $25-50K Discovery Sprint sale)

---

## Move 4 — Substack #14 lead refresh + Confidential Tokens tutorial

**Status today**: Substack #14 outline exists (per Jun 26 briefing). Refresh with Confidential Tokens hero.

**What ships**:
- Substack #14 major update: *"Stellar shipped Confidential Tokens — 3 things that change for the agent economy"*
- Vietnamese tutorial #7 of 12 (per Jun 11 XRPL developer contribution pipeline): Confidential Tokens for Vietnamese devs
- X thread paired with Substack (10 tweets)
- LinkedIn Article cross-post

**Technical scope** (~5h):
- Substack #14 major revision ~3h
- Vietnamese tutorial ~1.5h
- X thread + LinkedIn ~30 min

**Ship window**: Aug 27 alongside Substack #29 launch OR Sep 22 alongside PRD-V flip

**Priority**: ⭐⭐⭐⭐ (narrative multiplier + Vietnamese tutorial cadence)

**Q3 EV**: $5K weighted (Substack subscriber growth + Vietnamese cohort awareness)

---

## Move 5 — xrpl-builder MCP cross-chain Confidential Token adapter

**Status today**: xrpl-builder at 27 tools (v0.26.0 Jun 30). New tool: `xrpl_pay_via_stellar_confidential`.

**What ships**:
- New MCP tool that lets XRPL-side agents settle payments in Stellar Confidential MGUSD
- Cross-chain via Wormhole NTT bridge (existing) + Stellar Confidential deposit
- Enables privacy-preserving XRPL → Stellar payment routing

**Technical scope** (~5h):
- New MCP tool `xrpl_pay_via_stellar_confidential` ~120 LOC
- Wormhole NTT integration ~80 LOC
- Unit tests ~50 LOC
- Documentation ~30 LOC

**Ship window**: Oct 13-19

**Priority**: ⭐⭐⭐ (cross-chain unique-in-market)

**Q3 EV**: $2K weighted (marginal xrpl-builder usage upside)

---

## Move 6 (contingent) — OpenX-S OS-1+2+3 acceleration

If OS-4 (Confidential Listings) unblocks Week-10, other OS work can be re-sequenced:

**Original PRD-M schedule** (per Jun 29):
- W1-W3: OS-1 Stellar-native marketplace core
- W4-W6: OS-2 MoneyGram fiat onramp
- W7-W9: OS-3 Stellar ZK privacy stack
- W10: OS-4 Confidential Listings (DEFERRED v1.1)
- W11: OS-5 EU Hospital vertical (Ripple Payments EU rail)
- W12: OS-6 Coexistence bridge + Substack #21

**Post-Confidential-Tokens update**:
- W1-W3: OS-1 (unchanged)
- W4-W6: OS-2 (unchanged)
- W7-W9: OS-3 (unchanged)
- **W10: OS-4 Confidential Listings** (NEWLY IN-SCOPE)
- W11: OS-5 EU Hospital (unchanged)
- W12: OS-6 Coexistence bridge + Substack #21 (unchanged)

**Net effect**: OS-4 promoted from v1.1 (Q1 2027) to v1.0 in-scope Week-10. **No additional PRD-M sprint time required** — replaces the 12h buffer built into PRD-M for Week-10.

---

## Cross-product synergies

Post the 5-move ship, cross-product wiring creates 3 killer combinations:

### Combo 1 — Vietnamese hospital pilot end-to-end

```
1. Cần Thơ patient scans QR code
2. n-payment v0.28 (Move 2) generates confidential-payment request
3. Payment settles in Confidential MGUSD (Move 3) — amount hidden
4. Hospital's OpenX-S agent (via OpenX-S OS-4 Move 1) processes claim
5. Insurance handled by another OpenX-S agent (privacy-preserving)
6. Vietnamese Substack (Move 4) writes up the case study
```

**Result**: First Vietnamese hospital using cryptographic amount-privacy for insurance workflow.

### Combo 2 — Cross-chain XRPL → Stellar Confidential

```
1. XRPL-side buyer hires XRPL agent (via xrpl-builder MCP)
2. Agent's revenue routes through Move 5 adapter
3. Payment settles in Confidential MGUSD on Stellar (Move 2)
4. XRPL agent's Stellar wallet holds confidential balance
5. XRPL agent later withdraws via cross-chain bridge to XRPL RLUSD
```

**Result**: Only agent-marketplace with cross-chain payment privacy (XRPL agents earn confidential Stellar balances).

### Combo 3 — OpenX-S Privacy Stack unique-in-market

Post Sep 28 Week-10 ship, OpenX-S has:
- **FHE** (Fhenix CoFHE) on Arbitrum for encrypted memory
- **TEE** (Phala TEE) for attested inference
- **ZK** (Notarion + Nethermind Privacy Pool + Stellar Confidential Tokens) for amount privacy
- **FHE-on-Stellar** (via ERC-7984 + Zama fhEVM) for amount privacy on-chain
- **Confidential MGUSD** for consumer payment privacy
- **Confidential MPP** for machine payment privacy

**Result**: Only agent-marketplace with 4-primitive privacy stack + Confidential MGUSD + Confidential MPP.

---

## Total Q3 additive impact

| Metric | Baseline | Post-Confidential-Tokens |
|---|---|---|
| Engineering effort Q3 additive | 0 | ~44h |
| Products with Confidential Token integration | 0 | 5 (OpenX-S + n-payment + Hospital + xrpl-builder + bd-team) |
| Unique-in-market moats added | 0 | 3 (Confidential Listings + Confidential Cross-Chain + 4-primitive Stack) |
| Q3 weighted pipeline EV additive | 0 | ~$50K |
| Extension to Q3 window | ~Sep 21 end | ~Oct 19 end (4 weeks) |

**No conflict with prior Q3 shipping** (PRD-U Aug 4-29 + PRD-V Sep 8-19 + outreach + XRPL contribution) — Confidential Tokens work sits in Sep 22-Oct 19 window.

---

## Sprint integration diagram

```
Q3 2026 Aug 4 → Oct 19 (11 weeks)
════════════════════════════════════════════════════════════════════════

Wk 1  Aug 4-8   │ PRD-U W1 (OpenX v2 protocol)
Wk 2  Aug 11-15 │ PRD-U W2 + mid-gate
Wk 3  Aug 18-22 │ PRD-U W3
Wk 4  Aug 25-29 │ PRD-U W4 + Ship Gate + Substack #29 + XRPL contribution start
Wk 5  Aug 30-Sep 5 │ PRD-U Soak + Prod Flip (Sep 3)
Wk 6  Sep 8-12  │ PRD-V W1 (Seller Portal)
Wk 7  Sep 15-19 │ PRD-V W2 + Ship Gate + Vietnamese Tutorial #3
Wk 8  Sep 22-26 │ PRD-V Prod Flip (Sep 24) + Substack #31
Wk 9  Sep 22-28 │ ★★★ Move 1: OpenX-S OS-4 Confidential Listings (12h)
Wk 10 Sep 29-Oct 5 │ ★★★ Move 2: n-payment v0.28 ConfidentialToken adapter (14h)
Wk 11 Oct 6-12  │ ★★★ Move 3: Cần Thơ hospital Confidential Token integration (8h)
                │ ★★  Move 4: Substack #14 lead refresh + Vietnamese tutorial (5h)
Wk 12 Oct 13-19 │ ★★  Move 5: xrpl-builder cross-chain adapter (5h)
                │ + Day-30 KPI retro Substack #32
════════════════════════════════════════════════════════════════════════
```

Total Q3 additive from Confidential Tokens: **~44h engineering + 5h Substack = 49h over 4 weeks (~12h/wk)**. Combined with existing PRD-V prod-flip soak + Day-30 monitoring in same window = manageable within 60h/wk cap.

---

## Locked cross-product sentence

*"Stellar Confidential Tokens (Jun 30 2026 LIVE via ERC-7984 + Zama fhEVM + OpenZeppelin + Nethermind) unblocks 5 concrete build moves across Pham's product family: (1) OpenX-S OS-4 Confidential Listings & Bidding promoted from v1.1 (Q1 2027) to Week-10 in-scope (Sep 15-21); (2) n-payment v0.28 ConfidentialToken adapter enables agents to pay in Confidential MGUSD via `fetchWithPayment(url, {confidential: true})`; (3) Cần Thơ hospital pilot adds HIPAA-adjacent cryptographic payment privacy at Discovery Sprint deliverable; (4) Substack #14 gets 3-in-1 hero (Confidential Tokens + Protocol 27 + OUSD) + Vietnamese tutorial cadence stays on track; (5) xrpl-builder MCP cross-chain Confidential Token adapter enables XRPL agents to settle in privacy-preserving Stellar balances. Total ~44h Q3 additive engineering = +$50K weighted Q3 EV additive. Post ship Sep 22-Oct 19, OpenX-S becomes the ONLY agent marketplace with 4-primitive privacy stack (Fhenix CoFHE + Phala TEE + Notarion + Stellar Confidential Tokens) — structural moat requiring 12-18 months for any competitor to replicate."*
