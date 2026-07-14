# Mon Jul 6 — Build With All Products (Stellar cross-product brainstorm)

> Maps today's 5 KILLER new signals onto Pham's 8 active products with hours-per-move + Q3 sprint window + weighted EV. Cross-product only; per-product deep dives live in their own topic folders.

---

## 🎯 Today's signals → cross-product framework

| # | Signal | Products it touches | Q3 window |
|---|---|---|---|
| A | MoneyGram Solana validator LIVE (Jun 24-29) — triple-chain-operator | n-payment · OpenX-S · HyperMove · bd-team | Sep-Oct sprint |
| B | Tempo × MoneyGram (Stripe → MoneyGram treasury settlement) | n-payment · HyperMove · Kinetic | Q4 candidate |
| C | XLM +14% + Stablecoin TVL ATH + tokenization > XRP (ainvest Jul 3) | bd-team · OpenX-S · Substack #18 | Mon Jul 6 publish |
| D | eco.com Stablepedia canonical MoneyGram/MGUSD 8-article cluster | bd-team · brain-skill · payment-skill | today |
| E | Protocol 27 Zipper T-2 (mainnet vote Wed Jul 8) | n-payment v0.21.1 · OpenX-S PRD-M | Jul 8-9 sprint |

---

## 🔑 5 KILLER cross-product compositions

### K1 · **n-payment triple-adapter — MGUSD-Stellar + MGUSD-Tempo + MGUSD-Solana** ⭐⭐⭐⭐⭐

Extend the existing v0.28 Stellar sprint (Sep 8-21) with 2 fast-followers so `@n-payment/mgusd-adapter` becomes the **single agent-side entry point** that lets any AI agent settle in MGUSD on whichever chain the counterparty prefers.

- **v0.28 (Sep 8-21, ~28h)** — `@n-payment/mgusd-adapter` v0.1 — Stellar-native (existing plan sustained)
- **v0.29 fast-follower (Oct 1-7, ~14h)** — `@n-payment/mgusd-tempo` — hooks into Tempo's Stripe → MoneyGram settlement corridor via Bridge issuer API
- **v0.30 fast-follower (Oct 8-14, ~12h)** — `@n-payment/mgusd-solana` — Solana Developer Platform integration (institutional throughput lane)

**Killer positioning**: n-payment is the ONLY agent-side SDK where `fetchWithPayment(url, { asset: 'MGUSD' })` transparently routes across all 3 chains MoneyGram operates on — the agent picks the cheapest/fastest rail; the buyer never sees chain complexity.

**Q3 marginal**: ~54h engineering (28 sustained + 26 NEW). Q3 pipeline: +$8K Solana Foundation grant + $12K Tempo Foundation + $10K MoneyGram BD partnership (weighted 30%/25%/20%) = **+$18K weighted Q3-Q4**.

---

### K2 · **OpenX-S PRD-M expands to MGUSD triple-rail buyer flow** ⭐⭐⭐⭐

The `OpenX-S OS-2` MGUSD off-ramp module (already scoped in [PRD-M](../../openx/2026-06-29-stellar-native-openx-proposal/)) becomes **triple-chain-aware**:

- **OS-2a Stellar** — original SEP-24 anchor flow via MoneyGram Ramps (developer.stellar.org/docs/tools/ramps/moneygram)
- **OS-2b Tempo** — Stripe merchant-side deposit via Tempo → MoneyGram settlement corridor (fits regulated-vertical / hospital / SMB use cases where Stripe is the payer)
- **OS-2c Solana** — high-volume institutional deposits routed through Solana → MoneyGram cash-out (fits enterprise-treasury use cases)

**Buyer flow**: user in Berlin pays €45 SEPA/Apple Pay → OpenX-S concierge picks the cheapest MGUSD rail based on velocity/fee → hires agent → agent settles in MGUSD → recipient in Manila cashes out at MoneyGram retail location. Same-user experience, three different underlying rails.

**Q3 marginal**: ~10h backend (concierge routing logic) + ~4h UI (chain-selector dropdown) = 14h additive on top of existing OS-2 scope (Week-6, ~22h). **+$5K weighted Q3** (OpenX-S PRD-M unblocking via better MGUSD coverage).

---

### K3 · **HyperMove Sprint 1 hero refresh — 3-chain MoneyGram badge row** ⭐⭐⭐⭐

Extend the [HyperMove hero refresh play](../../xrpl/2026-07-06-daily/01-build-with-all-products.md) K2 with a triple-chain MoneyGram badge row:

```
Pay any x402 endpoint across 27 public chains + corporate L2s + MoneyGram's own multi-chain rails via one fetchWithPayment(url) call — settle in MGUSD on Stellar, Tempo, or Solana; recipient cashes out at any of 500K MoneyGram locations in 200+ countries.
```

Adds MoneyGram × 3-chain-rail as a hero use case alongside Robinhood Chain + Tempo + XRPL. **~1.5h Day-1 refresh** on hypermove.dev landing page. **+$2K weighted Q3** (HyperMove Sprint 1 co-marketing halo).

---

### K4 · **Substack #18 (Stellar) 6-pillar outline update — MoneyGram triple-chain-operator as 6th pillar** ⭐⭐⭐⭐

Existing outline had 5 pillars (SDF Confidential Tokens + XLM +14% rally + MoneyGram multichain-operator status + RWA methodology + SCF #44 window). Add 6th pillar today:

> **Pillar 6 — MoneyGram picked Stellar to *issue* its dollar. It picked Tempo to *settle*. It picked Solana to *scale*. Three chains. One remittance company. And one agent-side SDK — n-payment — where an AI agent can call any of the three through a single `fetchWithPayment(url)` call.**

**Publish window**: Sun Jul 20 (closes 3-chain narrative trifecta from XRPL Wed Jul 8 + Flare Fri Jul 10). **~4h drafting** additive to existing plan. **+$2.5K weighted** (ad-sponsored on phamnim.substack.com).

---

### K5 · **bd-team `moneygram-stellar-agent-kit` skill v0.2 upgrade — triple-chain aware** ⭐⭐⭐

The workspace already ships `moneygram-stellar-agent-kit` (at `~/.kiro/skills/moneygram-stellar-agent-kit/SKILL.md`) as the agent-facing surface for MoneyGram-on-Stellar off-ramp. Upgrade to v0.2:

- Add `chain: 'stellar' | 'tempo' | 'solana'` parameter to `mgusd_offramp_quote()` + `mgusd_offramp_execute()` tools
- Add `mgusd_pick_optimal_chain(amount, corridor)` — routes based on velocity/fee/liquidity
- Ship as `openx-memory-skill`-style MIT Anthropic Skill via `npx github:phamdat721701/moneygram-stellar-agent-kit setup`

**~6h** (small skill upgrade). Distribution channel = Anthropic Skills Catalog (149K stars). **+$2K weighted Q3** (Substack #18 attach + bd-team lighthouse hire from Sakana Fugu cohort if PRD-S1 lands).

---

## 📊 Total Q3-Q4 marginal effort

| Move | Hours | Weighted Q3 EV |
|---|---|---|
| K1 n-payment triple-adapter | 26h NEW (+28h sustained) | +$18K |
| K2 OpenX-S PRD-M triple-rail | 14h | +$5K |
| K3 HyperMove Sprint 1 hero refresh | 1.5h | +$2K |
| K4 Substack #18 6th pillar | 4h | +$2.5K |
| K5 bd-team skill upgrade | 6h | +$2K |
| **Total** | **~52h** (over 12 weeks = ~4.3h/week) | **+$29.5K weighted Q3-Q4** |

Fits within existing 60h/week Pham cap. De-duplicated across sister workspaces (XRPL v4.4 K1-K5 + Flare v3.8 K1-K5 + Stellar Jul 5 K1-K5).

---

## 🎯 Day-1 kickoff (Mon Jul 6, ~2h execution today)

1. **10:00 UTC** — Ship K3 (HyperMove hero refresh) — 3-chain MoneyGram badge row + copy tweak (~1.5h)
2. **12:00 UTC** — Draft Substack #18 pillar 6 outline (K4, ~30 min)
3. **14:00 UTC** — DM Anthony Soohoo (MoneyGram CEO) via LinkedIn + Luke Tuttle (Chief Product Officer) — 1-liner: *"congrats on the Solana validator launch; one q: any public timeline for the MGUSD SEP-41 contract address on Stellar? we're shipping @n-payment/mgusd-adapter Sep 8-21 as part of a 27-chain agentic-payment SDK"*
4. **15:00 UTC** — DM Tempo partners@ + Bridge team via Stripe crypto BD — position n-payment as agent-side complement to the Stripe-Tempo-MoneyGram settlement corridor
5. **17:00 UTC** — Ship this session's docs to git + update workspace README + daily/INDEX

---

## 🔒 Cross-workspace narrative coherence

Mon Jul 6 closes a **workspace-wide 4-chain-family multichain-operator pattern**:

| Chain family | Corporate-chain-land-grab signals | Multichain-operator signals |
|---|---|---|
| **XRPL** (v4.4 Rule #24 + Rule #25) | Robinhood Chain + Morpho + Steakhouse + Ethena + Maple | Ripple multichain thesis (Monica Long) |
| **Flare** (v3.7 Rule #16) | Tempo + Base + Circle Arc + corporate chains | Anthropic dual-positioning (Tempo design partner) |
| **Stellar** (v4.1 Rule #9 refined) | Corporate L2s adjacent | **MoneyGram triple-chain (Stellar + Tempo + Solana)** ← today |
| **GOAT** | Bitcoin-secured differentiation | HyperMove × GOAT funded (chain-agnostic MCP) |

The cross-workspace insight: **every major regulated-payment operator is now positioning as chain-agnostic multichain-operator**. The single agent-side rail that captures value across all 4 chain families is `n-payment` — that's the moat.

---

## 📎 See also

- **Deep-dive same-day** — [`../2026-07-06-moneygram-stellar-payment-rails-and-agent-services/`](../2026-07-06-moneygram-stellar-payment-rails-and-agent-services/) — the full MoneyGram × Stellar payment-rails + agent-services deep-dive (5-file session)
- **Yesterday's baseline** — [`01-2026-07-05-build-with-all-products.md`](./01-2026-07-05-build-with-all-products.md)
- **Sister sessions** — XRPL v4.4 [`build-with-all-products.md`](../../xrpl/2026-07-06-daily/01-build-with-all-products.md) + Flare v3.8 (this Mon)

---

**End of Mon Jul 6 cross-product brainstorm.**
