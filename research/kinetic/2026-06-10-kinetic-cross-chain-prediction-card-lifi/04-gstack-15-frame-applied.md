# 04 — Gstack 15-Frame Scorecard for Kinetic v3

**Methodology:** 15 universal frames from `cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`. F15 merged into F5 per workspace convention. Max = 42.

---

## Per-frame scoring

### F1 — Cash flow > narrative · 3/3 ✅

- Each cross-chain swipe through `PredictionCardLiFiExecutor` carries a small Kinetic platform fee (configurable, ~0.1-0.5% of swipe stake) — direct margin.
- LiFi co-marketing co-promotes our cross-chain volume; LiFi's "AI agents on-chain" target listing makes us a featured reference.
- `/somnia-api/lifi-quote` paid endpoint adds a B2B cash flow ($0.001/call × N agents).
- Dreamathon Cohort 2 ($20K + Cracked Labs + Demo Day) is direct, non-equity cash.

### F2 — Convergence · 3/3 ✅

Five independent trends converge:
1. Somnia × LiFi partnership LIVE since May 25 2026 (16 days old)
2. KineticProphecyBridge shipped Jun 9 (1 day old)
3. v2 Somnia-Native Edition mainnet deploy Jul 3
4. Dreamathon Cohort 2 application deadline Aug 31
5. LiFi explicitly names "AI agents executing on-chain" as a target user (Jun 10 ingest)

### F3 — Asymmetric "only X" · 3/3 ✅

Three "first-and-only" claims locked:
- First Somnia DeFi agentic product with chain-abstracted prediction-card UX
- First atomic swipe + bridge + bet composable transaction
- First validator-consensus AI verdict on a cross-chain prediction-card swipe

No competitor on Somnia has any of these today.

### F4 — Leader-in-growing-space · 3/3 ✅

The agentic-prediction-market-on-Somnia category has two players: Prophecy.social (markets) + Kinetic (swipe UX layer on top). Kinetic leads the swipe-card subcategory unconditionally. Cross-chain UX × prediction-card is a brand-new niche we'd lead solo.

### F5 — Anti-establishment authenticity · 2/3 ⚠️

We're partner-aligned with Somnia DevRel + LiFi DevRel + Cracked Labs + Dreamathon. Authenticity comes from open-source contracts, transparent track-record (5 816+ on-chain resolved predictions, public 60.8% accuracy), and lighthouse-customer status (we eat our own dogfood). But the move is establishment-coordinated — partnership-driven. **2/3, not 3/3.**

### F6 — Reflexive loop · 3/3 ✅

```
User on Base → swipes prophecy card via LiFi Intent
   ↓
Intent locks USDC, calls SomniaCardExecutor on delivery
   ↓
Validator-consensus AI verdict + bet binds to Prophecy market
   ↓
ProofOfAlpha tier mints on win streak → user gets reputation NFT
   ↓
Reputation visible to other agents → social distribution
   ↓
More agents discover Kinetic via cross-chain UX → more swipes
   ↓
Feedback to v4 PRD priorities (which routes / chains drive most volume)
```

Reflexive: more swipes → more reputation → more discovery → more swipes.

### F7 — Burden of proof inverted · 3/3 ✅

After v3 ships, every other prediction-card / agentic-DeFi product on Somnia must explain why their swipe UX is *not* chain-abstract. We force the question.

### F8 — Tail optionality · 3/3 ✅

- Dreamathon Cohort 2 acceptance ($20K + Cracked Labs + Demo Day)
- LiFi Foundation grant (warm via DevRel partner DM — $10-50K)
- Somnia DevRel co-marketing (in-kind: Twitter Spaces / blog feature / ecosystem map placement)
- Cracked Labs brand alignment (post-Cohort 2 tail)
- `SomniaAgentMarket` extends to expose cross-chain verdicts at a markup → recurring revenue
- Vistara / Somnex consume our `PredictionCardLiFiExecutor` for their own products → B2B integration revenue
- v4 candidate: `PredictionCardLiFiExecutor` becomes a generic primitive other Somnia projects fork

### F9 — Structural forcing · 3/3 ✅

- Aug 31 Dreamathon deadline = hard forcing date
- Jul 3 v2 mainnet deploy = software forcing date (v3 must follow within ~1 week)
- Somnia × LiFi 30-day partnership window = narrative forcing
- Bullish: at least 3 forcing dates inside the next 90 days

### F10 — Convenience moat · 3/3 ✅

Convenience flow for the user:
- **Today**: hold USDC on Base → manually bridge to Somnia (5 min, 2-3 sigs, separate UI) → wait → approve USDC on Somnia → swipe → done. ~10 minutes, 4-5 actions.
- **After v3**: hold USDC on Base → swipe button → sign once → done. ~30 seconds, 1 action.

That's a 20× UX improvement. Replicating it requires building the same `PredictionCardLiFiExecutor` + intent relay + frontend integration — easily 6-8 weeks for a competitor.

### F11 — Composability · 3/3 ✅

Composes with:
- Kinetic v2 Somnia-Native Edition (mainnet 5031 contracts) — uses `SomniaCardExecutor.batchExecuteFromQueue`
- KineticProphecyBridge (Jun 9, live) — calls `bindMarketToCard`
- prophecy_card_pipeline.py — extended via `prophecy_lifi_pipeline.py`
- Somnia x402 rail (somnia_payment.py) — adds `/somnia-api/lifi-quote` route
- Future v4: cross-product (n-payment v0.25 Celo fee abstraction; v0.26 Frax Aave V4 yield)

### F12 — Contrarian-defensible · 3/3 ✅

Contrarian view: *"Cross-chain UX is solved by LiFi alone. We don't need a Kinetic-specific contract."*

Defense: LiFi alone can route the *funds*; only `PredictionCardLiFiExecutor` performs the **atomic three-step composition** (bridge → validator-consensus AI swipe → prophecy bind) inside one user signature. Without it, the user signs 3 times and any leg can fail mid-flight, leaving partial state. **The contract is the composability glue.**

### F13 — Low-float (developer attention) · 2/3 ⚠️

Somnia ecosystem developer attention is mid-band (~50-200 active devs at any time, ~10-20 in the agentic-DeFi subset). Float gravity for the Cohort 2 announcement window is high.

### F14 — Rebalancing · 3/3 ✅

Capital is rebalancing from "manually-bridged DeFi" (high friction) to "intent-driven cross-chain" (low friction). Somnia is rebalancing from "EVM-clone L1" to "validator-consensus AI compute fabric" — Kinetic v3 sits exactly on the second arc.

### F15 — *(merged into F5)*

---

## Aggregate score

| Frame | Score |
|---|---:|
| F1 Cash flow | 3 |
| F2 Convergence | 3 |
| F3 Only-X | 3 |
| F4 Leader-in-growing-space | 3 |
| F5 Anti-establishment | **2** |
| F6 Reflexive loop | 3 |
| F7 Burden inverted | 3 |
| F8 Tail optionality | 3 |
| F9 Structural forcing | 3 |
| F10 Convenience moat | 3 |
| F11 Composability | 3 |
| F12 Contrarian-defensible | 3 |
| F13 Low-float | **2** |
| F14 Rebalancing | 3 |
| **TOTAL** | **40 / 42** |

---

## Workspace comparison

| Session | Gstack score |
|---|---|
| 2026-06-08 Kinetic v2 Somnia-Native Edition | 42/45 → 45/45 post-launch |
| 2026-06-08 Kinetic Prophecy Card Generator PRDs | 44/45 |
| 2026-06-03 Kinetic Somnia × LiFi upgrade | 38/45 |
| **2026-06-10 Kinetic v3 Cross-Chain Prediction Card** | **40/42 (= 42.9/45 normalized)** |

Ties n-payment v0.25 Celo + Frax cross-product Play A & C for **2nd-tier in workspace**, ranked just below the AI-as-employee 44/45 outlier. Ship-ready.

---

## Pessimistic-case re-score

Worst-case assumptions (Cohort 2 rejected, LiFi DevRel cold, ≤100 cross-chain swipes Day-30):

| Frame | Pessimistic |
|---|---:|
| F1 Cash flow | 2 (no grant, just per-swipe margin) |
| F8 Tail optionality | 2 (most tails miss) |
| F4 Leader-in-growing | 2 (category stays niche) |
| All others unchanged | |
| **TOTAL** | **37/42** |

Still ship-ready. The technical claims (one-signature cross-chain swipe + validator-consensus AI verdict + atomic prophecy binding) hold even in the pessimistic case.

---

## What would push to 42/42

- **F5 → 3:** Open-source `PredictionCardLiFiExecutor.sol` + contribute the LiFi-Intent pattern back to LiFi DevRel as a reference. Frame as "we shipped first; here's the open standard."
- **F13 → 3:** Structurally constrained by Somnia ecosystem size; accept 2/3 as ceiling.

So practical ceiling is **41/42**, achievable by Day-60 with the F5 push.

---

## Decision

v3 is **ship-ready at 40/42**. Sequence after v2 mainnet deploy (Jul 3) for an 8-day sprint Jul 9 → Jul 17. File 05 details the locked PRD outline.
