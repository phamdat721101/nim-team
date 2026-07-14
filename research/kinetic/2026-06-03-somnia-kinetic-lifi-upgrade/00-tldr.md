# 00 — TL;DR

## In three sentences

The Somnia × LiFi partnership went live **May 25 2026 (9 days ago)** — Somnia is now a fully supported LiFi chain. Kinetic already has 4 Somnia contracts shipped + a 5,816-prediction track record at 60.8% accuracy + an x402 backend rail; what's missing is the **mainnet deployment + LiFi Widget on `/somnia` + `CrossChainCardExecutor.sol` + Substack-grade public proof**. The 30-day commit ships all four and claims category leadership as **the first agentic-DeFi product on Somnia leveraging the May 25 LiFi partnership**.

---

## The asymmetric bet, Gstack-shaped

Applying the 15-frame playbook from [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/02-gstack-universal-playbook.md`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/02-gstack-universal-playbook.md):

| Frame | Score | Why |
|---|:-:|---|
| 1. Cash flow > narrative | 2 / 3 | 5,816 predictions + 60.8% accuracy public; **gap = no Somnia mainnet dashboard** |
| 2. Convergence of factors | **3 / 3** | LiFi partnership (live) + Somnia mainnet 2B+ tx + Agentic L1 repositioning + Dreamathon Cohort 2 + agentic-DeFi rotation = 5 factors |
| 3. Asymmetric "only X" | **3 / 3** | "The first agentic-DeFi product on Somnia leveraging the May 25 LiFi partnership for cross-chain swipe-to-trade execution." Literally true today. |
| 4. Leader in growing space | **3 / 3** | Per Somnia ecosystem page, no agentic-DeFi product in LIVE list. Claim leadership before DreamDEX (soon) ships |
| 5. Anti-establishment authenticity | 3 / 3 | MIT, public predictions, no VC bag |
| 6. Reflexive feedback loop | 2 / 3 | Verdict → trade → track record → Bazaar surfacing → buyer agents discover. **Gap = explicit one-page diagram** |
| 7. Macro context awareness | **3 / 3** | LiFi partnership is 9 days old. Riding the news cycle now is the highest-EV move |
| 8. Burden of proof | 2 / 3 | 5,816 receipts already on-chain. **Gap = mainnet `/somnia` page + Substack #2 with cross-chain demo** |
| 9. Tail-scenario optionality | 2 / 3 | Tail = Dreamathon Cohort 2 + LiFi Composer integration + Coinbase Bazaar listing. Articulated; needs commitment |
| 10. Forcing function | 2 / 3 | LiFi quote → CrossChainCardExecutor on Somnia is structural. **Gap = ship the contract** |
| 11. Convenience / always-on | 2 / 3 | Card-swipe UX shipped. **Gap = LiFi Widget on `/somnia` makes it 24/7 cross-chain** |
| 12. Composability | **3 / 3** | LiFi 60+ chains × Kinetic verdict marketplace × Somnia Agents × x402 rail. All composable |
| 13. Constrained surface | **3 / 3** | The B2B verdict marketplace contract on Somnia + LiFi cross-chain execution = unique surface |
| 14. Rebalancing as attention signal | **3 / 3** | Agentic-DeFi + cross-chain + DePIN-adjacent — all rotating-to |
| 15. Contrarian-but-defensible | 2 / 3 | "Agentic DeFi will be cross-chain composable, not single-chain native" — defensible because no chain has all liquidity |

**Total: 38 / 45.** Healthy is ≥30. **A score of 38 means this is a strong-shape project that needs three specific upgrades to become uncatchable: dashboard (Frame 1) + reflexive loop diagram (Frame 6) + cross-chain executor + Substack #2 (Frames 8, 10).** All three ship in 30 days.

---

## What's already shipped (the foundation)

| Surface | Status | Source |
|---|---|---|
| `SomniaSignalAgent.sol` (legacy + Agentathon batch path) | shipped May 28 | `signal/contracts/src/SomniaSignalAgent.sol` |
| `SomniaCardExecutor.sol` (whitelist + execute + ConvictionEngine + ProofOfAlpha integration) | shipped May 28 | `signal/contracts/src/SomniaCardExecutor.sol` |
| `SomniaAgentMarket.sol` (B2B verdict marketplace) | shipped May 28 | `signal/contracts/src/SomniaAgentMarket.sol` |
| `SomniaOracleAdapter.sol` | shipped May 27 | `signal/contracts/src/SomniaOracleAdapter.sol` |
| `Somnia.t.sol` (8+ Foundry tests) | shipped | `signal/contracts/test/Somnia.t.sol` |
| `somnia_payment.py` (x402 rail with 4 routes on chain 50312) | shipped May 28 | `signal/backend/app/somnia_payment.py` |
| 5,816 on-chain predictions @ 60.8% accuracy | shipped (live counter on `ai.overguild.com`) | live |
| README/docs naming Agentathon as design target | shipped | comments in `SomniaSignalAgent.sol` |

## What's NOT yet shipped (the 30-day work)

| Surface | Status | Why it matters |
|---|---|---|
| Somnia mainnet deployment (chain 5031) | testnet only | Mainnet signals seriousness; LiFi only routes to live mainnets in production |
| `/somnia` frontend page | not built | No consumer-facing surface for the cross-chain story |
| LiFi Widget integration | not wired | The single most visible artifact of the May 25 partnership |
| `CrossChainCardExecutor.sol` | not built | Drop-in match for LiFi quote shape `(target, data)` |
| `/somnia-api/lifi-quote` backend route | not built | Bundles Kinetic verdict + LiFi route into one response |
| Substack post #2 (post-LiFi) | not written | Rides the May 25 news cycle |
| Public Somnia mainnet dashboard | not built | Frame 1 (cash flow > narrative) gap |
| Dreamathon Cohort 2 application | open | Aug 31 deadline; Cohort 2 powered by Cracked Labs + Supafund |
| @SomniaEco BD outreach | open | First agentic-DeFi product on the LiFi rail = warm intro angle |

---

## The single sentence to repeat

> **"Kinetic — the first agentic-DeFi product on Somnia leveraging the May 25 LiFi partnership. Swipe a card on Base. Trade lands on Somnia mainnet. 5,816 predictions at 60.8% accuracy backing every verdict. Ships in 30 days."**

That's the pitch. Use it verbatim in:
- The Substack post
- The Dreamathon application
- The @SomniaEco DM
- The README rewrite
- The /somnia page hero
- Every BD conversation for the next 60 days

---

## The 30-day commit

| Day | Deliverable | Owner |
|---|---|---|
| 1-2 | Mainnet deploy of all 4 Somnia contracts (chain 5031) | Pham + helper |
| 3-4 | `/somnia` frontend page with hero + LiFi Widget embed | Pham |
| 5-6 | `CrossChainCardExecutor.sol` + Foundry tests | Pham |
| 7-8 | `/somnia-api/lifi-quote` backend route (proxy LiFi REST + attach verdict) | Pham |
| 9 | Demo video (45 sec) of cross-chain swipe-to-trade | Pham |
| 10 | Substack post #2 — "Kinetic on Somnia × LiFi: cross-chain agentic DeFi in 1 prompt" | Pham |
| 11-12 | Public Somnia mainnet dashboard at `kinetic.somnia.run/dashboard` | helper |
| 13-14 | DM @SomniaEco / @SomniaDevs / @LiFiProtocol with the live demo | Pham |
| 15-30 | 3 paid B2B verdict transactions through `SomniaAgentMarket` + Dreamathon application | Pham |

**Day 30 acceptance criteria:**
- `kinetic.somnia.run/dashboard` shows live mainnet verdict count + accuracy ticker + cross-chain volume routed
- 1+ Substack post live, ≥500 reads in first 7 days
- 1+ active partnership conversation (Somnia ecosystem team OR LiFi BD)
- 3+ B2B verdict transactions through `SomniaAgentMarket` on mainnet
- Dreamathon Cohort 2 application submitted

---

## The 60/90-day extension

**Day 60 milestones:**
- 50+ B2B verdict transactions cumulative
- 1+ named DeFi partner using the verdict marketplace
- LiFi Composer integration (multi-step cross-chain flow) — long-tail tail
- Dreamathon Cohort 2 admission OR Somnia ecosystem feature page

**Day 90 milestones:**
- 1,000+ mainnet verdict transactions
- 2+ named DeFi partners (DreamDEX integration if launched, others)
- Coinbase Bazaar listing inheritance from x402 rail
- $5K+ in cumulative verdict marketplace fees
- Updated cross-product session as a retro

---

## Reading order from here

- For the market intel: §01 (Somnia state, June 2026)
- For the engineering: §02 (Kinetic current state) + §04 (architecture changes)
- For the BD case: §03 (Gstack asymmetric bet) + §05 (sprint plan)
- For ongoing reporting: §06 (KPIs + pre-mortem)
