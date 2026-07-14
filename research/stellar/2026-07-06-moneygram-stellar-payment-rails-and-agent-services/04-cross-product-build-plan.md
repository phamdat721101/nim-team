# 04 · Cross-Product Build Plan — Locked Moves + Q3-Q4 Sprint Window

**How Pham's 8 products compose against the MoneyGram × Stellar × Tempo × Solana payment stack. Locked build moves, sprint window, weighted EV.**

---

## 🎯 The 5 locked moves

| # | Move | Product surface | Effort | Ship window | Weighted Q3-Q4 EV |
|---|---|---|---|---|---|
| **M1** | `@n-payment/mgusd-adapter` v0.1 (Stellar-native) | n-payment SDK v0.28 | ~28h | Sep 8-21 | +$8K |
| **M2** | `@n-payment/mgusd-tempo` fast-follower | n-payment SDK v0.29 | ~14h | Oct 1-7 | +$12K |
| **M3** | `@n-payment/mgusd-solana` fast-follower | n-payment SDK v0.30 | ~12h | Oct 8-14 | +$8K |
| **M4** | OpenX-S PRD-M OS-2 triple-chain-aware MGUSD off-ramp | OpenX-S | ~14h | Sep 15-21 (concurrent w/ M1) | +$5K |
| **M5** | `moneygram-stellar-agent-kit` v0.2 skill upgrade | bd-team skill | ~6h | Oct 15 | +$2K |

**Total effort**: ~74h engineering + ~10h BD = ~84h across 6-week window (Sep 8 - Oct 15) = **~14h/week within 60h/week cap**.
**Weighted Q3-Q4 EV**: **+$35K** floor / **+$95K** with pilots (if hospital + Stripe SMB pilot inbound in Q4).

---

## 🏗️ M1 · `@n-payment/mgusd-adapter` v0.1 (Stellar-native)

**Sprint window**: Mon Sep 8 → Sun Sep 21 (14 days, ~28h engineering + ~4h BD).

**Deliverables**:
1. `packages/n-payment/src/adapters/mgusd-stellar.ts` (~450 LOC)
2. `packages/n-payment/src/chains/stellar.ts` extension for SEP-41 MGUSD contract address handling (~120 LOC)
3. `fetchWithPayment(url, { asset: 'MGUSD', chain: 'stellar' })` public API
4. Concierge routing logic: auto-selects MGUSD if x402 challenge accepts SEP-41 MGUSD contract; falls back to USDC if not
5. Integration test suite against Stellar testnet (Coinbase Facilitator + OpenZeppelin Relayer Facilitator both tested)
6. Substack #18 (Stellar) publish coincides with v0.28 tag (Sun Sep 21)

**Dependencies**:
- MGUSD SEP-41 contract address publication (currently NOT verified as of Jul 6; needs DM to MoneyGram / Bridge team)
- OpenZeppelin Relayer x402 Plugin v2 sustained (currently supported)
- SDF Anchor Platform SEP-24 documentation stable (sustained)

**Risk mitigations**:
- If MGUSD SEP-41 contract not published by Sep 8: fallback to USDC on Stellar for v0.28; ship MGUSD support as v0.28.1 hotfix within 7 days of address publication
- Testnet USDC contract available today: `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA` — validated in prior sprint

**Q3 pipeline attribution**:
- Direct: $8K weighted Q3 (5 lighthouse OpenX-S paid hires via MGUSD adapter × $500 pilot bounty from SDF Ecosystem Grants @ 20% probability = $500; Substack #18 ad sponsor $2K @ 50% = $1K; MoneyGram BD partnership warm-relationship signal $10K @ 30% weighted = $3K; Bridge/Stripe crypto BD warm-relationship signal $10K @ 20% = $2K; SCF #45 grant application $15K @ 25% probability = $3.75K; total = ~$10.25K rounded down to $8K conservative)

---

## 🏗️ M2 · `@n-payment/mgusd-tempo` fast-follower

**Sprint window**: Wed Oct 1 → Tue Oct 7 (7 days, ~14h engineering + ~2h BD).

**Deliverables**:
1. `packages/n-payment/src/chains/tempo.ts` — new chain adapter with Tempo native token support (~180 LOC)
2. `packages/n-payment/src/adapters/mgusd-tempo.ts` — MGUSD-on-Tempo adapter (contingent on Bridge issuing MGUSD on Tempo Q4)
3. Stripe → MoneyGram settlement corridor helper: `settleToMoneyGram(amount, corridor)` (~140 LOC) — leverages Tempo's Stripe onchain settlement primitive
4. Test suite against Tempo testnet
5. Documentation update on hypermove.dev + Substack #18 addendum

**Dependencies**:
- Bridge issues MGUSD on Tempo (public announcement not yet made as of Jul 6; probability HIGH given: Bridge issues USDB natively on Tempo already, Stripe/Paradigm are Tempo co-incubators, and MGUSD is a Bridge-branded variant)
- Tempo mainnet is production-ready (currently in launch mode; Stripe settlement corridor operational per May 20 blog)
- Tempo API stable (docs at tempo.xyz/developers)

**Risk mitigations**:
- If MGUSD not yet on Tempo by Oct 1: ship as USDB-on-Tempo adapter first (Bridge's own stablecoin); refactor to MGUSD when it lands
- Tempo API rate limits + fee structure: negotiate with Tempo partners@ team via early BD conversation (Day-1 action Mon Jul 6)

**Q3-Q4 pipeline attribution**:
- Direct: $12K weighted Q4 (Tempo Foundation partnership grant $25K @ 30% = $7.5K; Stripe crypto BD partnership $15K @ 25% = $3.75K; Bridge/M0 warm-relationship $5K @ 25% = $1.25K; total ~$12.5K rounded down to $12K)

---

## 🏗️ M3 · `@n-payment/mgusd-solana` fast-follower

**Sprint window**: Wed Oct 8 → Tue Oct 14 (7 days, ~12h engineering + ~2h BD).

**Deliverables**:
1. `packages/n-payment/src/chains/solana.ts` — Solana chain adapter (leverages @solana/web3.js; ~200 LOC)
2. `packages/n-payment/src/adapters/mgusd-solana.ts` — MGUSD-on-Solana adapter (contingent on Bridge issuing MGUSD on Solana Q4)
3. USDC-on-Solana fallback support (well-established rail; already popular for x402)
4. Test suite against Solana devnet
5. Documentation update + Substack #18 addendum

**Dependencies**:
- Bridge issues MGUSD on Solana (probability MEDIUM — Bridge does have Solana capability but MoneyGram's Solana positioning is validator-focused vs Stellar's consumer-focused; MGUSD on Solana likely Q1 2027 or later)
- Solana Developer Platform API access (currently open per MoneyGram Jun 24-29 launch quote)

**Risk mitigations**:
- If MGUSD not on Solana by Oct 8: ship as **USDC-on-Solana adapter** (validated, popular). Position n-payment as chain-agnostic multichain-payment SDK. Refactor to MGUSD-on-Solana when it lands.
- Solana Developer Platform access barrier: apply as bd-team + n-payment as reference agentic-SDK developer

**Q3-Q4 pipeline attribution**:
- Direct: $8K weighted Q4 (Solana Foundation grant $15K @ 30% = $4.5K; Solana Developer Platform showcase $5K @ 50% = $2.5K; enterprise SMB Solana pilot $10K @ 15% = $1.5K; total ~$8.5K rounded down to $8K)

---

## 🏗️ M4 · OpenX-S PRD-M OS-2 triple-chain-aware MGUSD off-ramp

**Sprint window**: Mon Sep 15 → Sun Sep 21 (concurrent with n-payment v0.28 Week 2, ~14h).

**Deliverables**:
1. Extend `OpenX-S PRD-M OS-2` (MGUSD off-ramp via Stellar Anchor SEP-24) from Stellar-only to triple-chain-aware
2. Add `chain: 'stellar' | 'tempo' | 'solana'` parameter to concierge intent handler
3. Chain-selection logic: default to Stellar for consumer flow; route to Tempo for Stripe-merchant flow; route to Solana for institutional-throughput flow
4. UI: chain-selector dropdown in `/hire-agent` flow (optional; hidden by default for consumer users, exposed for merchant/institutional flows)
5. SEP-24 anchor call unified across chains (uses SDF Anchor Platform standard)

**Dependencies**:
- OpenX-S PRD-M OS-2 already in-scope for Week-10 (per prior [Jul 4 Confidential Tokens session](../2026-07-04-stellar-confidential-tokens/) sprint plan)
- MoneyGram Ramps developer surface at developers.stellar.org (SDF-official)
- Bridge/M0/Fireblocks stack stability (sustained since Jun 2 launch)

**Q3-Q4 pipeline attribution**:
- Direct: $5K weighted Q3 (OpenX-S PRD-M unblocking via better MGUSD coverage → 2-3 EU/LatAm clinic-level SMB conversations $20K @ 10% weighted = $2K; SCF #45 grant applicability $15K @ 20% = $3K; total = $5K)

---

## 🏗️ M5 · `moneygram-stellar-agent-kit` v0.2 skill upgrade

**Sprint window**: Oct 15 (1 day, ~6h).

**Deliverables**:
1. Update SKILL.md with new triple-chain-aware capability
2. Add `mgusd_pick_optimal_chain(amount, corridor)` tool — returns optimal rail based on velocity/fee/liquidity
3. Add `chain: 'stellar' | 'tempo' | 'solana'` parameter to `mgusd_offramp_quote()` + `mgusd_offramp_execute()`
4. Ship as MIT Anthropic Skill via `npx github:phamdat721701/moneygram-stellar-agent-kit setup`
5. Publish to Anthropic Skills Catalog (149K stars audience)
6. Cross-post on skillsmp.com (2M+ skills catalog)

**Dependencies**:
- M1 + M2 + M3 all shipped (needs the underlying `n-payment` adapters to route to)
- Anthropic Skills Catalog acceptance (typically 7-14 days)

**Q3-Q4 pipeline attribution**:
- Direct: $2K weighted Q4 (Substack #18 attach $2K @ 50% = $1K; Anthropic Skills Catalog placement halo $2K @ 50% = $1K; total = $2K)

---

## 📊 Total Q3-Q4 impact

| Metric | Value |
|---|---|
| **Total engineering effort** | ~74h (over 6-week window Sep 8 - Oct 15) |
| **Total BD/comms effort** | ~10h |
| **Total Pham time** | ~84h at ~14h/week (within 60h/week cap) |
| **Direct weighted Q3-Q4 EV** | **+$35K floor** |
| **With enterprise pilot uplift** | **+$95K with-pilots** |
| **Structural moat window** | **12-24 months** first-mover on regulated multichain MGUSD-agent-adapter |

**Combined workspace unified Q3-Q4 pipeline post-Mon Jul 6 session shipping**:
- Baseline (Sun Jul 5): $1.28M floor / $2.80M with-pilots
- + Mon Jul 6 delta (this session): +$35K floor / +$95K with-pilots
- **Post-Mon Jul 6 total**: **~$1.32M floor / ~$2.90M with-pilots** Q3-Q4 2026

---

## 🎯 Day-1 execution list (Mon Jul 6)

**Effective today, 2-3 hours of BD work to set up the Q3-Q4 sprint window:**

1. **10:00 UTC** — Ship this deep-dive session's 5 files to git + update INDEX + workspace README (all Mon Jul 6 deliverables locked)
2. **12:00 UTC** — Post lightweight Twitter/X thread teasing the triple-chain-operator thesis (drives readership to Substack #18 outline)
3. **14:00 UTC** — LinkedIn DM Anthony Soohoo (MoneyGram CEO): "congrats on the Solana validator launch; we're building `@n-payment/mgusd-adapter` Sep 8-21 as agent-side MGUSD integration for OpenX-S; would love a 30-min chat on cross-chain MGUSD roadmap"
4. **14:15 UTC** — LinkedIn DM Luke Tuttle (MoneyGram CPTO): same message with technical framing — "any public timeline for MGUSD SEP-41 contract address publication on Stellar?"
5. **14:30 UTC** — Email partners@tempo.xyz + Stripe crypto BD (via Coinflow warm-intro path from OpenX PRD-K K1 Jun 29 shipping): "we're the agent-side SDK for the Stripe→MoneyGram Tempo settlement corridor"
6. **15:00 UTC** — X reply to @moneygram_io + @tempo_xyz + @solana public accounts congratulating the multichain build; tag @stellar + @stripe + @paradigm (creates 5-chain narrative echo)
7. **17:00 UTC** — Ship v4.1 patch to git (PROMPT-UPGRADE-2026-07-06.md — already done above)
8. **20:00 UTC** — Substack #18 (Stellar) outline advance to draft-1 with 6-pillar structure (SDF Confidential Tokens + XLM +14% + MoneyGram triple-chain + RWA methodology + SCF #44 + MoneyGram triple-chain-operator kicker)

---

## 🗺️ Sprint milestones

| Date | Milestone |
|---|---|
| **Mon Jul 6** | This deep-dive session shipped + Day-1 execution list complete |
| **Wed Jul 8** | Protocol 27 Zipper mainnet vote T0 (Rule #6 T0 fire) |
| **Fri Jul 10** | Substack #18 outline complete; ready for Sun Jul 20 publish |
| **Sun Jul 20** | Substack #18 (Stellar) publish |
| **Aug 4** | Sprint prep: verify MGUSD SEP-41 contract published; if not, escalate BD outreach |
| **Mon Sep 8** | v0.28 sprint kickoff |
| **Sun Sep 21** | v0.28 ships + OpenX-S PRD-M OS-2 triple-chain-aware in-scope + M1 + M4 shipped |
| **Wed Oct 1** | v0.29 (Tempo) sprint kickoff |
| **Tue Oct 7** | v0.29 ships + M2 shipped |
| **Wed Oct 8** | v0.30 (Solana) sprint kickoff |
| **Tue Oct 14** | v0.30 ships + M3 shipped |
| **Wed Oct 15** | Skill v0.2 ships + M5 shipped |
| **Tue Oct 21** | Substack #19 retro on full triple-adapter suite ship + Q3-Q4 pipeline post-mortem |
| **Tue-Wed Oct 28-29** | Meridian 2026 Lisbon — full product family live on Stellar |

---

## 🔒 The locked cross-product sentence

*"By Oct 15 2026, `n-payment` SDK ships the world's first agent-side triple-adapter for MoneyGram's MGUSD across Stellar (consumer), Tempo (settlement), and Solana (institutional). OpenX-S PRD-M OS-2 becomes the first agentic marketplace with triple-rail MGUSD off-ramp integrated into a hire flow. The `moneygram-stellar-agent-kit` skill v0.2 becomes the first MIT-licensed agent-facing surface for automatic chain-selection across all 3 rails. Combined stack = 12-24 month structural moat window before any competitor could ship equivalent regulated + multichain + cash-out-enabled + agent-native infrastructure. Q3-Q4 pipeline impact: +$35K floor / +$95K with-pilots. And every hire on the platform can — if the buyer chooses — settle in a stablecoin whose recipient can walk into any of 500,000 physical retail locations across 200 countries and cash out in local currency."*

---

## 📎 Session close

- **Total files shipped this session**: 5 (README + 00-tldr + 01 + 02 + 03 + 04)
- **Total lines**: ~950 across 5 files
- **Session folder**: `/Users/phamdat/biz-team/bd-team/research/stellar/2026-07-06-moneygram-stellar-payment-rails-and-agent-services/`
- **Cross-references**: [Daily briefing](../daily/2026-07-06-stellar-briefing.md) · [v4.1 patch](../daily/PROMPT-UPGRADE-2026-07-06.md) · [Cross-product build](../daily/01-2026-07-06-build-with-all-products.md)
- **Next action**: update daily/INDEX.md + workspace README.md with this session (see Task #5 in workspace todo)

**End of `04-cross-product-build-plan.md`.**
