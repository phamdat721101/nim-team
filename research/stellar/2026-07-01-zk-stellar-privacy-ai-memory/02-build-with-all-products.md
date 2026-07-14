# 02 — Build with all current products (cross-product matrix from Jul 1 Stellar signals)

> **How today's Stellar signals compose with each of Pham's 8 active products.** Each row is a concrete build move; each column is a product; each cell has hours + priority + Q3 fit.

## §1 Today's 5 Stellar catalysts (recap)

| # | Signal | Freshness | Impact |
|---|---|---|---|
| **A** | Protocol 27 "Zipper" mainnet vote SET FOR JULY 8 | T-7 today | HIGH (agentic wallet UX) |
| **B** | Stellar Confidential Tokens LIVE Jun 30 | T-1 yesterday | HIGH (unblocks PRD-L OS-4) |
| **C** | Circle CCTP live on Stellar (May 2026) | Missed in v1 baseline, caught today | MED (canonical USDC route) |
| **D** | Quantum Preparedness Plan (Jun 9, 2026) | Missed in v1 baseline, caught today | LOW-Q3 / HIGH-2027+ |
| **E** | DTCC production testing T-31 to Aug 1 | Sustained | HIGH (institutional narrative) |
| **F** | Meridian 2026 Lisbon Oct 28-29 confirmed | Locked | HIGH (Q4 partnership window) |

Plus 2 sustained ecosystem context (SCF #44 results pending + XLM +14.42% since Jun 26).

## §2 Product-by-product build matrix

### Product 1 — **n-payment SDK**

Already ships v0.21 Stellar Session + PayRouter v2 (5 stablecoins: USDC + EURC + YLDS + MGUSD + RLUSD-planned).

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| A | v0.21.1 Protocol 27 delegate-bundle patch (`src/stellar/session.ts`) — behind `STELLAR_PROTOCOL_27_DELEGATES=false` pre-vote; flip on Jul 9+ | 4h eng | HIGH | Jul 9 |
| B | v0.22 Confidential-Amount transfers adapter (`src/stellar/confidential.ts` wrapping SEP-41 confidential extension for MGUSD/USDC/EURC) | 14h eng | HIGH | Aug 15 (Q3) |
| C | v0.21 `cctp-stellar` corridor as PRIMARY USDC route in PayRouter v2 (replace `stellar-usdc` fallback) | 4h eng | MED | Jul 15 |
| D | v0.28 post-quantum signature roadmap doc + `ML-DSA-44` support scaffolding in `src/stellar/quantum.ts` | 8h eng (research + scaffolding only) | LOW | Q4 |
| E | v0.21 release-notes + landing page refresh with "n-payment: only agentic SDK on the DTCC settlement chain" positioning | 2h docs | HIGH | This week |
| F | Pham travels to Meridian 2026 Lisbon (Oct 28-29) → n-payment booth / talk pitch | ~40h travel + prep | MED | Oct |

**Total for n-payment**: ~72h engineering + 40h travel Q3-Q4 = ~112h. Within existing 60h/week budget.

### Product 2 — **OpenX** (+ OpenX-S)

Existing PRDs from Jun 29:
- **PRD-L** OpenX × Stellar ZK v0.1 (4 sub-products; 12-week sprint Jul 1 → Sep 21)
- **PRD-M** OpenX-S Stellar-Native v1.0 (6 sub-products; 12-week sprint same window)

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| B | **PRD-L OS-4 (Confidential Listings & Bidding) unblocked** → moved from `deferred v1.1` to `Week-10 in-scope`. Ships confidential listing prices + confidential bidding amounts | 14h eng | HIGH | Aug 26 - Sep 2 (W10 of sprint) |
| A | Post-Protocol-27 (Jul 9+): PRD-M OS-2 (Anchor + MoneyGram fiat onramp) uses delegate-bundle for buyer→USDC→MGUSD in 1 signature | -2h eng (savings via simpler flow) | MED | Aug 4-11 (W6) |
| B | PRD-L OS-1 (ZK-Attested Privacy Memory) uses `stellar-zk-risc0` crate → cuts eng ~40% (28h → 17h) | -11h eng (savings) | HIGH | Jul 1-19 (W2 instead of W3) |
| B | PRD-M OS-3 (Stellar ZK Privacy Stack) benefits from Confidential Tokens as native primitive → simpler Privacy Pool implementation | -6h eng (savings) | HIGH | Aug 11-25 (W7-W9) |
| E | Substack #21 (Confidential Hospital Agent EU Edition) opens with "DTCC + Confidential Tokens + MoneyGram + Ripple MiCA CASP = single-signature EU-compliant AI agent payment corridor" positioning | 3h docs | HIGH | Aug 15 |
| F | Meridian 2026: OpenX-S demo booth pitch (product showcase for privacy-AI on Stellar) | 6h prep + travel | MED | Oct |
| C | PRD-M OS-6 coexistence bridge: use CCTP for cross-chain USDC between Arbitrum-OpenX ↔ Stellar-OpenX-S | 4h eng | MED | Sep 15-21 (W12) |

**Total OpenX**: ~30h eng net + 6h docs + 6h Meridian prep. **Net savings ~15h** vs Jun 29 PRDs due to Confidential Tokens + `stellar-zk-risc0` availability. Frees capacity for OS-4 acceleration.

### Product 3 — **Kinetic** (agentic prediction cards)

Currently deployed on Somnia testnet + Prophecy.social composability.

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| A | Kinetic × Stellar cross-chain verdict settlement via Protocol 27 delegate bundling — buyer on Somnia bets, Stellar attests verdict via Confidential Token payout in MGUSD | 12h eng | MED | Q4 candidate |
| B | Kinetic prediction-card metadata privacy: use SEP-41 Confidential Tokens to hide bet amounts on Stellar side | 6h eng | LOW | Q4 candidate |
| E | Substack cross-product post: "Prediction markets need DTCC settlement rails — Kinetic × Stellar × Prophecy" | 3h docs | LOW | Q3 (post Jul 8) |

**Total Kinetic**: ~21h Q3-Q4 candidate; low priority relative to Somnia v2 mainnet ship.

### Product 4 — **OpenLoop** (Sui-native agent-loop marketplace, Jul 1-30 sprint)

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| B | Cross-chain ZK-attested IterationReceipt: OpenLoop generates receipt on Sui; secondary attestation posted to Stellar via `stellar-zk-groth16` for institutional buyers demanding regulated-chain settlement | 15h eng | LOW-MED | Q4 candidate |
| E | Substack: "OpenLoop iterations settled on DTCC's chosen chain" cross-product post | 2h docs | LOW | Q4 |

**Total OpenLoop**: ~17h Q4 candidate. Not critical-path; the Sui-side sprint continues as-is.

### Product 5 — **arb-loop** (Arbitrum-native agent-loop sister; Aug 1-30 sprint)

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| C | arb-loop × Stellar cross-chain: buyer holds USDC on Arbitrum → CCTP burn/mint → USDC on Stellar → hire an OpenX-S agent → attest via Groth16 → return receipt via CCTP | 12h eng | LOW-MED | Q4 candidate |

**Total arb-loop**: ~12h Q4 candidate. Composition opportunity only.

### Product 6 — **xrpl-builder MCP** (currently 23 → 27 tools)

Adjacent product; primarily XRPL-focused, but the MCP is our cross-chain builder toolkit.

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| B | Add `stellar_confidential_token_deploy` + `stellar_confidential_transfer` tools (2 NEW → 29 total) | 6h eng | MED | Aug 1-7 (Q3) |
| A | Add `stellar_delegate_bundle_sign` tool (post-Protocol-27) | 3h eng | MED | Jul 15-22 |
| C | Add `stellar_cctp_transfer` tool for cross-chain USDC to/from Stellar | 3h eng | MED | Aug 1-7 |

**Total xrpl-builder additions**: 3 NEW Stellar tools (~12h eng); MCP grows 23 → 30.

### Product 7 — **payment-skill** (npm-installable payment skill for LLM agents)

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| B | Add `stellar-confidential-payment` helper: 1-line paid API call via Confidential Token | 3h eng | MED | Q3 |
| C | Add `stellar-cctp-payment` helper | 2h eng | LOW | Q3 |
| A | Add `stellar-delegated-session` helper (post Protocol 27) | 2h eng | LOW | Jul-Aug |
| E | Substack tutorial: "Pay for an AI agent on the DTCC settlement chain in 3 lines" | 3h docs | MED | Aug |

**Total payment-skill**: ~10h eng + 3h docs. Cross-marketing for n-payment SDK.

### Product 8 — **brain-skill / bd-team workspace**

| Signal | Build move | Hours | Priority | Ship window |
|---|---|---|---|---|
| Any | Cross-product Substack #14 lead paragraph refresh with 9-pillar institutional thesis (was 6-pillar; add Protocol 27 + Confidential Tokens + Quantum Preparedness Plan) | 3h docs | HIGH | Wed Jul 8 (aligned with Protocol 27 vote day) |
| F | Vietnamese tutorial #8: "Stellar ZK Soroban 15-minute walkthrough" (Vietnamese-first content for VN builder cohort) | 8h docs (research + write + translate) | MED | Sep |
| E | Update workspace README with Q3 Stellar pipeline forecast: $95K floor / $180K with pilots (from combined n-payment + OpenX PRD-L + OpenX-S PRD-M + hackathon + Meridian booth revenue potential) | 1h docs | HIGH | Today |

**Total bd-team**: ~12h docs Q3.

## §3 Aggregate summary — hours + priority

### Q3 2026 (Jul 1 - Sep 30) commitments

| Product | Eng hours Q3 | Doc hours Q3 | Priority split |
|---|---|---|---|
| n-payment SDK | ~30h (net) | 2h | HIGH-MED |
| OpenX + OpenX-S | ~15h (net, savings from crate + Confidential Tokens) | 3h | HIGH |
| xrpl-builder | ~12h | 0h | MED |
| payment-skill | ~7h | 3h | MED |
| brain-skill / bd-team | 0h | ~12h | HIGH |
| Kinetic | 0h (Q4 candidate) | 3h | LOW |
| OpenLoop | 0h (Q4 candidate) | 0h | LOW |
| arb-loop | 0h (Q4 candidate) | 0h | LOW |
| **Q3 total** | **~64h eng** | **~23h docs** | **~87h Q3 additive** |

Q4 candidate additions: Kinetic × Stellar + OpenLoop × Stellar + arb-loop × Stellar cross-chain compositions (~50h eng combined).

### Q3 pipeline impact (weighted EV)

| Line | Weighted EV | Reasoning |
|---|---|---|
| PRD-L OS-4 unblocking (Confidential Tokens Jun 30 launch) | +$15K | Enables enterprise + regulated verticals Q3 |
| n-payment v0.22 confidential-amount adapter | +$8K | Enterprise pilot fit; MGUSD/EURC hidden-fee flow |
| Substack #14 refresh (9-pillar thesis) | +$4K | Sponsored ad + increased reach |
| Circle CCTP corridor upgrade | +$3K | Circle DevRel co-marketing candidate |
| Meridian 2026 booth (early registration) | in-kind | +Q4 pipeline |
| Post Protocol-27 v0.21.1 patch | +$5K | Positioning as "first agentic SDK with delegate bundling" |
| SCF #44 result (if awarded) | +$25-50K | 40% probability | Weighted +$10-20K |
| **Q3 Stellar-specific pipeline** | **+$45-55K floor / +$95K with SCF award** | |

Combined with prior Q3 Stellar pipeline ($60-120K from PRD-L + PRD-M sessions) = **~$105-215K weighted Stellar Q3 EV**.

## §4 Cross-product synergies (5 killer moves)

1. **PRD-L OS-4 acceleration** (Confidential Tokens Jun 30 launch) — unblocks enterprise/regulated vertical, adds 1 sub-product to Sep 21 sprint without adding time

2. **n-payment v0.22 shares code with PRD-L OS-4** — one `confidential-transfers` primitive serves both products; ~30% code savings vs building independently

3. **9-pillar Substack #14 institutional thesis** — publishes Wed Jul 8 (aligned with Protocol 27 vote day); becomes the reference document Pham cites for all Stellar-related BD conversations Q3

4. **Meridian 2026 becomes the Q3 climax moment** — Oct 28-29 Lisbon = DTCC production-testing window closes + Protocol 27 activated + n-payment v0.22 shipped + OpenX-S live. Full product family demo. Position for institutional inbound

5. **Post-quantum roadmap positions Pham as long-horizon-aware** — Quantum Preparedness Plan Stage 1 in 2026 aligns with n-payment v0.28 post-quantum roadmap. Rare category (most agentic SDKs don't have this on roadmap). Institutional buyer differentiator

## §5 Sprint calendar (Jul 1 - Oct 30, aligned with existing product plans)

```
JUL 1  [Wed] ─ Today: Stellar daily briefing + v2 patch + this deep-dive shipped
JUL 3  [Fri] ─ Next Stellar daily briefing (in-cadence primary)
JUL 5  [Sun] ─ SCF #44 results window opens (Rule #4 daily fire)
JUL 8  [Wed] ─ Protocol 27 mainnet VOTE + same-day retro briefing
JUL 9  [Thu] ─ IF Protocol 27 passes: n-payment v0.21.1 ships (delegate bundle)
JUL 10 [Fri] ─ Substack #14 (9-pillar institutional thesis) publish target
JUL 15 [Mon] ─ n-payment CCTP corridor upgrade ships
JUL 19 [Fri] ─ PRD-L W2 checkpoint: OS-1 (ZK-Attested Memory) via stellar-zk-risc0 ships
AUG 1  [Fri] ─ DTCC production testing baseline T-0 (Rule #2 T-0 fires)
AUG 7  [Fri] ─ xrpl-builder MCP 30-tool expansion complete
AUG 14 [Fri] ─ Meridian 2026 early-bird deadline (Pham registers before)
AUG 15 [Sat] ─ n-payment v0.22 (Confidential-Amount transfers) ships
AUG 26 [Tue] ─ PRD-L W10 checkpoint: OS-4 (Confidential Listings) ships
SEP 21 [Sun] ─ PRD-L Sprint 12 END: 4 shippable sub-products live; Substack #21 published
SEP 30 [Wed] ─ Q3 retro; Meridian 2026 travel prep
OCT 28-29     ─ Meridian 2026 Lisbon — Pham demos + BD conversations
NOV-DEC       ─ Q4 sprint: Kinetic × Stellar + OpenLoop × Stellar + arb-loop × Stellar cross-chain composition
```

## §6 Locked sentence

> **Today's Stellar signals (Protocol 27 Jul 8 vote + Confidential Tokens Jun 30 + Circle CCTP + Quantum Plan) compose with all 8 Pham products in the same quarter: n-payment ships 3 patches (v0.21.1 + v0.22 + CCTP corridor); OpenX + OpenX-S accelerate PRD-L by unblocking OS-4 and saving 15h via stellar-zk-risc0 crate; xrpl-builder gains 3 Stellar tools (23 → 30); payment-skill adds 3 helpers; bd-team publishes Substack #14 9-pillar institutional thesis on Jul 8 (Protocol 27 vote day); Kinetic + OpenLoop + arb-loop become Q4 cross-chain candidates. Total Q3 additive effort: ~87h within existing 60h/week budget. Weighted pipeline: $45-55K floor / $95K with SCF #44 award. Meridian 2026 Oct 28-29 Lisbon becomes the climax moment — full product family live on the same chain DTCC picked for institutional securities settlement.**

## §7 Forward links

- **ZK privacy AI memory on Stellar deep-dive**: [`01-zk-privacy-ai-memory-on-stellar.md`](./01-zk-privacy-ai-memory-on-stellar.md)
- **Daily briefing that surfaced today's signals**: [`../stellar/daily/2026-07-01-stellar-briefing.md`](../stellar/daily/2026-07-01-stellar-briefing.md)
- **v2 prompt patch**: [`../stellar/daily/PROMPT-UPGRADE-2026-07-01.md`](../stellar/daily/PROMPT-UPGRADE-2026-07-01.md)
- **PRD-L reference**: [`../openx/2026-06-29-stellar-zk-integration-proposal/`](../openx/2026-06-29-stellar-zk-integration-proposal/)
- **PRD-M reference**: [`../openx/2026-06-29-stellar-native-openx-proposal/`](../openx/2026-06-29-stellar-native-openx-proposal/)
