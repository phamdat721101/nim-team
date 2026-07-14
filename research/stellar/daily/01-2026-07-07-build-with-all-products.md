# Cross-Product Build with Tue Jul 7 Stellar Signals

> **Source**: Tue Jul 7 Stellar briefing at [`./2026-07-07-stellar-briefing.md`](./2026-07-07-stellar-briefing.md) + v4.2 patch at [`./PROMPT-UPGRADE-2026-07-07.md`](./PROMPT-UPGRADE-2026-07-07.md).
>
> **Mapping**: 3 KILLER Tue Jul 7 signals × 12 active workspace products = concrete build moves. **T-1 to Protocol 27 Zipper mainnet vote Wed Jul 8** = biggest single-day Stellar Q3 activation catalyst.

---

## The 3 KILLER Tue Jul 7 signals (recap)

| # | Signal | Source cluster | Q3-Q4 impact |
|---|---|---|---|
| **S1** | 🚨 Protocol 27 Zipper vote T-1 to Wed Jul 8 | 5-source Jul 6-7 (signalplus + cryptonews + crypto-economy + livebitcoinnews + ainvest) | n-payment v0.21.1 delegate-bundle hotfix + OpenX-S PRD-M Zipper path unlock |
| **S2** | 🔴 Stellar RWA $3.3B (up from $3B) + #1 RWA protocol per CMC | livebitcoinnews Jul 7 + ainvest Jul 7 + CMC RWA table | Substack #18 Pillar 2 anchor + institutional-BD narrative multiplier |
| **S3** | 🔴 Confidential Tokens SEP-41 wrapper pattern + OpenZeppelin v0.3 (7 extensions) + ERC7984ERC20Wrapper critical audit finding | SDF Jun 30 blog + OpenZeppelin changelog Jun 22 + GitLab GHSA-hqf9-8xv5-x8xw + m0.org/protocol/stellar canonical | OpenX-S PRD-M OS-4 wrapper-audit-gate + n-payment `@n-payment/mgusd-adapter` implementation reference |

**Sustained Mon Jul 6 (7)**: MoneyGram triple-chain + OUSD 5-chain + Circle CCTP LIVE + QPP + Meridian Oct 28-29 + x402 on Stellar + MGUSD Bridge/M0/Fireblocks stack.

---

## Product-by-product build matrix

### 1. `n-payment` SDK — LARGEST BENEFICIARY

**Current state**: v0.29.1 shipped Jun 21. XRPL surface ~41K LOC + Flare surface ~84K LOC. **Stellar surface expanding** for v0.28 sprint Sep 8-21.

**Tue Jul 7 build moves** (~14h marginal Q3):

- **NM1** (S1 anchor): Ship v0.21.1 **delegate-bundle hotfix** same-day as Protocol 27 vote approval (Wed Jul 8 or Thu Jul 9). Implement `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES` support in `src/stellar/session.ts` + `src/stellar/soroban-signer.ts` (~2h). **Ships within 24-48h of Zipper mainnet activation** — first agent-side SDK with Zipper-native delegated-signer support.
- **NM2** (S3 + MGUSD): v0.28 sprint (Sep 8-21) `@n-payment/mgusd-adapter` implementation grounded in m0.org/protocol/stellar canonical: SAC-based MGUSD + Minter Gateway Soroban contract calls for supply/yield/compliance. ~10h Q3.
- **NM3** (S3 + Confidential Token): Add v0.29 candidate `@n-payment/stellar-confidential-tokens` adapter — wraps SAC-based MGUSD (or USDC/EURC/YLDS) into Confidential Token via ERC-7984 pattern once mainnet ships. Defer until OpenZeppelin v0.3.1+ patch for wrap-safety finding. ~2h narrative refresh Q3, ~12h build Q4.

**Q3-Q4 weighted EV**: +$10-15K (Stellar Zipper first-mover advantage + MGUSD adapter positioning + Confidential Token composition candidate).

---

### 2. `OpenX-S` / OpenX PRD-M — DIRECT SIGNAL FIT

**Current state**: PRD-M package shipped Mon Jul 6 (PRD-M1 MGUSD × x402 buyer-hire + PRD-M2 BudgetVault Soroban contract; 5-week combined sprint Aug 4 - Sep 5). Currently blocks on: (a) MGUSD SEP-41 addresses (already resolved per Mon Jul 6 session — testnet TMGUSD SAC + mainnet MGUSD SAC published); (b) Protocol 27 Zipper delegated-signer support (Wed Jul 8 vote); (c) Confidential Token audit completion (deferred to v1.1).

**Tue Jul 7 build moves** (~6h marginal Q3):

- **OX1** (S1 anchor): Update PRD-M sprint plan to include **Zipper-compatibility path** for sub-agent hire flows using `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES` — reduces tx cost + simplifies simulation. ~2h narrative refresh + ~2h implementation spec in PRD-M2 BudgetVault. Ships Aug 4-15 window as PRD-M1.6.
- **OX2** (S3 + OS-4): Update PRD-M OS-4 (Confidential Listings & Bidding) status: **wrapper-audit-completion is the Q3 gate** — track weekly per Rule #10 refinement. If OpenZeppelin v0.3.1+ patch ships pre-Sep 5 PRD-M2 close, OS-4 moves from "deferred v1.1" to "Week-10 in-scope". ~2h research + status tracking.

**Q3-Q4 weighted EV**: +$15K (OS-4 unblock probability rises with each audit-patch shipment; Confidential Listings differentiate OpenX-S from every other Stellar marketplace).

---

### 3. `bd-team` (this workspace) — SUBSTACK + OUTREACH ANCHOR

**Current state**: Substack #18 (Stellar) Sun Jul 20 publish window locked. Vietnamese tutorial pipeline W1-W6 shipped.

**Tue Jul 7 build moves** (~4h marginal Q3):

- **BD1** (S1 + S2 + S3): **Substack #18 (Stellar) 6-pillar structure LOCKED** Sun Jul 20 publish:
  - **Pillar 1**: Protocol 27 Zipper mainnet activation (Wed Jul 8 outcome; native delegated-signer authentication)
  - **Pillar 2**: Stellar #1 RWA protocol ($3.3B, +10% 30d, $0.30-$0.75 EOY target)
  - **Pillar 3**: MoneyGram triple-chain-operator (Stellar consumer + Tempo settlement + Solana institutional throughput)
  - **Pillar 4**: OpenZeppelin ERC-7984 v0.3 stack (7 extensions + ERC7984Rwa compliance-checked confidential RWAs)
  - **Pillar 5**: MGUSD M0 canonical Stellar Asset Contract (SAC + Minter Gateway + compliance controls)
  - **Pillar 6**: Meridian 2026 Lisbon Oct 28-29 preview
  
  ~3h drafting (English 2500 words + Vietnamese 700-word summary tutorial).

- **BD2** (S2): Vietnamese tutorial Week-8 topic: "Stellar dẫn đầu tokenization RWA $3.3B — cách xây dựng agentic-payment với n-payment SDK và MGUSD" (Stellar leads RWA tokenization $3.3B — how to build agentic-payment with n-payment SDK and MGUSD). ~1h.

**Q3-Q4 weighted EV**: +$3-5K (Substack ad sponsor + Vietnamese community warmth + SDF DevRel warm outreach).

---

### 4. `xrpl-builder` MCP — INDIRECT (Stellar sister tool candidate)

**Tue Jul 7 build moves** (~0h Q3, Q4 candidate):

- **XB1** (Q4 candidate): Consider spinning out `stellar-builder` MCP as sister to `xrpl-builder` (~23 tools). Q4 candidate — reuses xrpl-builder patterns for Stellar. Deferred to Q4 2026 pending mcp-generator Sep 8-15 sprint completion.

**Q3-Q4 weighted EV**: $0 Q3 / $5K Q4 candidate.

---

### 5. `payment-skill` — SUPPORTING DISTRIBUTION

**Tue Jul 7 build moves** (~1h marginal Q3):

- **PS1** (S1 + S3): Add `n-payment-stellar-zipper-delegate-bundle` sub-skill (~50 lines) + `n-payment-stellar-mgusd` sub-skill covering SAC + Minter Gateway integration. Leading words: `zipperDelegateBundle` + `mgusdSAC`. ~1h.

**Q3-Q4 weighted EV**: +$500 (skill installs).

---

### 6. `HyperMove` (BD surface, GOAT-funded) — NARRATIVE ANCHOR

**Current state**: Sprint 1 kickoff Mon Jul 13 - Sun Aug 3.

**Tue Jul 7 build moves** (~2h marginal Q3):

- **HM1** (S2 + S3): Hero refresh add "Stellar #1 RWA protocol at $3.3B" as social proof anchor + "OpenZeppelin ERC-7984 v0.3 confidential-token stack" as institutional trust anchor. ~1.5h.
- **HM2** (S1): Add "Protocol 27 Zipper Wed Jul 8" as workspace-cross-product-trigger badge alongside STP.13 Flare Day-3 + XRPL DTCC T-5. ~30min.

**Q3-Q4 weighted EV**: +$2-3K (Sprint 1 conversion multiplier via 3-chain event convergence).

---

### 7. `HyperMove × GOAT` (cross-product v0.2 candidate) — Q4 CANDIDATE

**Tue Jul 7 build moves** (~0h Q3):

- **HG1** (Q4 candidate): HyperMove Sprint 2 (Aug 4-Sep 5 window) could add Stellar-native MGUSD paywall support alongside GOAT Bitcoin-lending. Aligns with n-payment v0.28 sprint. Deferred to Sprint 2 planning.

---

### 8. `Kinetic` (prediction cards on Somnia + LiFi cross-chain) — INDIRECT

**Tue Jul 7 build moves** (~0h Q3): no direct Stellar fit.

---

### 9. `mcp-generator` (sprint Sep 8-15) — DIRECT COMPOSITION

**Tue Jul 7 build moves** (~2h marginal Q3):

- **MG1** (S1 + S3): Add Stellar Zipper + Soroban Confidential Token templates to generator (Delegated-signer bundle scaffold + ERC-7984 wrapper scaffold). ~2h.

**Q3-Q4 weighted EV**: +$1K.

---

### 10. `OWS` wallet v0.27 (sprint Sep 22-28) — INDIRECT

**Tue Jul 7 build moves** (~0h Q3): OWS v0.27 Stellar adapter benefits from Zipper delegated-signer narrative; no code change until Zipper ships mainnet.

---

### 11. `OpenLoop` (Sui) + `arb-loop` (Arbitrum) — INDIRECT

**Tue Jul 7 build moves** (~0h Q3): no direct Stellar fit.

---

### 12. `brain-skill` / `sui-memory` / `openx-memory-skill` — INDIRECT

**Tue Jul 7 build moves** (~0h Q3): no direct Stellar fit.

---

## Summary: Q3-Q4 marginal effort + pipeline delta

| Product | Q3 hours | Q3-Q4 weighted EV |
|---|---|---|
| n-payment (v0.21.1 hotfix + v0.28 sprint MGUSD-adapter) | ~14h | +$10-15K |
| OpenX-S / OpenX PRD-M (Zipper-compat + OS-4 wrapper-audit-gate) | ~6h | +$15K |
| bd-team (Substack #18 + Vietnamese tutorial W8) | ~4h | +$3-5K |
| HyperMove (hero refresh + workspace-cross-product-trigger badge) | ~2h | +$2-3K |
| mcp-generator (Stellar Zipper + Confidential Token templates) | ~2h | +$1K |
| payment-skill (Zipper delegate-bundle + MGUSD sub-skills) | ~1h | +$500 |
| xrpl-builder / OWS / OpenLoop / arb-loop / Kinetic / brain-skill / sui-memory / openx-memory-skill | 0h | 0 Q3 / $5K Q4 candidate (xrpl-builder → stellar-builder sister tool) |
| **TOTAL** | **~29h Q3** | **+$31-40K Q3 + $5K Q4** |

**~29h Q3 marginal effort over ~12 weeks = ~2.4h/wk additional** within Pham's 60h/wk cap. Overlaps with today's earlier XRPL v4.6 (~38h) + Flare v3.9-interim (~38h) sessions — actual **de-duplicated combined marginal effort** across all 3 workspace sessions Tue Jul 7 is ~70-80h Q3 (many hours are shared work refining n-payment v0.27 + v0.28 + Substack #14 + #17 + #18 in parallel).

**Combined workspace unified pipeline (post-Tue Jul 7 XRPL + Flare + Stellar sessions)**: **~$1.30-1.35M floor / ~$2.90M with-pilots** Q3-Q4 2026 (up from $1.25M / $2.85M Mon Jul 6 close via combined Tue Jul 7 signal-density peak).

---

## 5 KILLER cross-product compositions (Tue Jul 7 Stellar-anchored)

### K1 — n-payment v0.21.1 delegate-bundle hotfix ships within 24-48h of Zipper mainnet

**Play**: If Protocol 27 approved Wed Jul 8, n-payment v0.21.1 hotfix ships Thu Jul 9 or Fri Jul 10 with `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES` support in Stellar session module. **First agent-side SDK with Zipper-native delegated-signer support** = 24-48h window to claim first-mover positioning before other SDKs implement.

**Weighted EV**: +$8K (first-mover BD narrative + Substack #18 Pillar 1 anchor).

### K2 — OpenX-S PRD-M Zipper-compatibility path unlocks sub-agent hire flow

**Play**: PRD-M2 BudgetVault Soroban contract implements Zipper-compatibility for sub-agent hire flows where buyer + agent + oracle + escrow all bundle authorization in single tx via `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES`. Reduces tx cost + simplifies simulation. **PRD-M1.6 ships Aug 4-15 window.**

**Weighted EV**: +$12K (PRD-M path enhanced + Q3 institutional pilot conversion multiplier).

### K3 — Substack #18 6-pillar Stellar narrative (Sun Jul 20 publish)

**Play**: 6-pillar Sun Jul 20 publish anchored on: (1) Zipper activation; (2) $3.3B RWA #1 rank; (3) MoneyGram triple-chain; (4) OpenZeppelin ERC-7984 v0.3 stack; (5) MGUSD M0 canonical; (6) Meridian 2026 preview. Perfect narrative-density moment for Q3 Stellar peak.

**Weighted EV**: +$3-5K (ad sponsor + conversion multiplier on other lines).

### K4 — SDF DevRel + MoneyGram Digital Assets warm-outreach cascade

**Play**: 3-step cascade this week:
1. Cold DM SDF DevRel (@stellarorg + @NicolasCami Nicolas Cami Head of Ecosystem) — Substack #18 6-pillar preview + n-payment v0.28 sprint plan
2. If SDF response: request warm intro to MoneyGram Digital Assets team (via SDF → Bridge → MoneyGram lineage)
3. If MoneyGram BD chat lands: pitch OpenX-S PRD-M as "institutional agentic-marketplace atop MoneyGram-anchor rail" (500K agent locations + MiCA-adjacent regulated stack)

**Weighted EV**: +$5-10K weighted (each step ~40% conversion; MoneyGram BD pilot $50K annualized × 15%).

### K5 — Cross-workspace triple-trigger day Wed Jul 8

**Play**: Wed Jul 8 = quadruple-workspace-trigger day (Protocol 27 Zipper T0 + STP.13 Flare Day-3 + XRPL DTCC T-5 + Robinhood Chain Day+7). **HyperMove Sprint 1 Mon Jul 13 kickoff rides all 4 signal-density peaks** in one coordinated 5-day window.

**Weighted EV**: +$3-5K weighted (Sprint 1 conversion uplift from workspace-wide narrative-density).

---

## Day-1 actions Tue Jul 7 (~2h)

1. **~15 min**: Draft cold DM to SDF DevRel (@stellarorg) + Nicolas Cami (Head of Ecosystem)
2. **~15 min**: Prepare n-payment v0.21.1 delegate-bundle hotfix PR draft (ready to ship Wed Jul 8 or Thu Jul 9 upon Zipper approval)
3. **~1h**: Draft Substack #18 6-pillar outline for Sun Jul 20 publish
4. **~30 min**: Update OpenX-S PRD-M sprint plan README with Zipper-compatibility path (PRD-M1.6 stub)

**Cadence**: Tue Jul 7 = intra-cadence. Wed Jul 8 = **Protocol 27 Zipper mainnet vote T0** (biggest single-day Stellar Q3 event) + first v4.2 in-cadence + quadruple-cross-product-trigger day. Sun Jul 20 = Substack #18 publish window.

---

## Locked cross-product sentence (Tue Jul 7)

*"Tue Jul 7 is T-1 to the biggest single-day Stellar event of Q3 2026 — Protocol 27 'Zipper' mainnet vote Wed Jul 8 introducing native delegated-signer authentication. 3 killer signals + m0.org/protocol/stellar canonical MGUSD tech spec surfacing turn ~29 marginal Q3 hours across 6 workspace products (n-payment + OpenX-S PRD-M + bd-team + HyperMove + mcp-generator + payment-skill) into 5 killer compositions: (K1) n-payment v0.21.1 delegate-bundle hotfix ships within 24-48h of Zipper mainnet = first-mover SDK positioning; (K2) OpenX-S PRD-M Zipper-compatibility path unlocks sub-agent hire flow via bundled Soroban authorization; (K3) Substack #18 Sun Jul 20 6-pillar narrative peak; (K4) SDF DevRel + MoneyGram Digital Assets warm-outreach cascade; (K5) Wed Jul 8 workspace quadruple-trigger day (Zipper + STP.13 + DTCC + Robinhood Chain). Q3-Q4 weighted EV +$31-40K Q3 + $5K Q4. Combined workspace unified pipeline post-Tue Jul 7 XRPL + Flare + Stellar: $1.30-1.35M floor / $2.90M with-pilots (up from $1.25M / $2.85M Mon Jul 6 baseline)."*
