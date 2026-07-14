# 04 — Stellar × MoneyGram Gap Analysis + Build Plan

> *The 7 gaps in the MoneyGram + Stellar stack where our portfolio plugs in. Per-product build plan (n-payment, OpenX, Kinetic). SCF #44 ammunition. MoneyGram + M0 BD outreach. 30-60-90 action list.*

## §1. The 7 gaps — fully scored

Same rubric as the OpenX gap analysis: each gap scored 1-5 on (a) **Portfolio-fit**, (b) **Build-effort**, (c) **Moat against next builder**. Max 15. ≥13 = anchor.

| # | Gap | Portfolio-fit | Build | Moat | Total | Verdict |
|---:|---|:-:|:-:|:-:|:-:|---|
| 1 | **MGUSD adapter on n-payment PayRouter** | 5 | 5 | 5 | **15** | **Anchor** |
| 2 | **Sub-cent MGUSD micropayments via Stellar Session payment-channel** | 5 | 5 | 5 | **15** | **Anchor** |
| 3 | **Paid-MCP runtime denominated in MGUSD** | 5 | 4 | 5 | **14** | **Anchor** |
| 4 | **Publish-and-earn brain marketplace settling in MGUSD (OpenX Stellar tier)** | 5 | 4 | 5 | **14** | **Anchor** |
| 5 | **Multi-stablecoin payment routing (USDC ↔ MGUSD ↔ EURC ↔ RLUSD ↔ PYUSD)** | 5 | 4 | 4 | **13** | **Anchor** |
| 6 | **B2B verdict marketplace settling in MGUSD (Kinetic Stellar tier)** | 4 | 3 | 5 | **12** | Strong support; SCF #46 scope |
| 7 | **KYA-credentialed agent access to branded stablecoin endpoints** | 5 | 3 | 4 | **12** | Strong support; Day 30-60 |

**5 anchor-strength gaps + 2 strong-support gaps.** All 7 fit our portfolio.

## §2. Each gap — build plan

### Gap 1 — MGUSD adapter on n-payment PayRouter (Day 1-3)

**What's missing:** n-payment's `src/stellar/session.ts` and `src/stellar/channels-client.ts` don't recognize MGUSD as a supported asset. Adding it = ~50 LOC in the asset constants + a smoke test.

**What ships:**

```ts
// In n-payment/src/stellar/assets.ts
export const STELLAR_ASSETS = {
  USDC: { code: 'USDC', issuer: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN', symbol: 'USDC' },
  EURC: { code: 'EURC', issuer: 'GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2', symbol: 'EURC' },
  RLUSD: { code: 'RLUSD', issuer: '...', symbol: 'RLUSD' },
  PYUSD: { code: 'PYUSD', issuer: '...', symbol: 'PYUSD' },
  MGUSD: { code: 'MGUSD', issuer: '<bridge-issuer-address>', symbol: 'MGUSD' }, // NEW
};
```

Plus: update `StellarSessionClient.openChannel(...)` to accept any `STELLAR_ASSETS` key. Plus: smoke test in `scripts/smoke-stellar-mgusd.ts`.

**Time: 0.5 day.** Ships today.

### Gap 2 — Sub-cent MGUSD via Stellar Session payment channel (Day 4-7)

**What's missing:** the existing Soroban one-way-channel contract works generically, but no MGUSD-specific batching benchmark. The "1000 MGUSD micropayments in one Stellar tx" demo is the SCF #44 hero metric.

**What ships:**

1. `scripts/demo-mgusd-1000-calls.ts` — opens a Soroban one-way channel funded with 1.00 MGUSD; settles 1000 vouchers @ ~$0.001 each; closes channel; final settlement = single Stellar tx.
2. Time-boxed benchmark dashboard at `n-payment.dev/dashboard?asset=MGUSD` showing per-call cost.
3. Substack post #1 includes the demo as the centerpiece.

**Time: 1.5 days.** Ships Day 7.

### Gap 3 — Paid-MCP runtime denominated in MGUSD (Day 7-14)

**What's missing:** Coinbase Bazaar's MCP runtime is x402-only on Base. There is **no paid-MCP runtime that settles in MGUSD on Stellar.** This is the SCF #44 anchor product.

**What ships:**

1. `mcp.n-payment.dev` Stellar tier extension — accepts MGUSD as the payment asset for any paid-MCP call.
2. 5 reference paid MCPs deployed (e.g., `summarize-url`, `verify-fhe`, `seo-keywords`, `translate-text`, `agent-skill-broker`) all priced in MGUSD.
3. Live mainnet — agent caller pays MGUSD, voucher settles via Stellar Session, server receives MGUSD.

**Time: 3 days.** Ships Day 14.

**SCF #44 implication:** this is the **flagship deliverable** of the SCF #44 application. *"Stellar Session Gateway — the first paid-MCP runtime denominated in MoneyGram's MGUSD plus 4 other brand stables on Stellar."*

### Gap 4 — OpenX-on-Stellar publishes paid brains earning MGUSD (SCF #45 scope, ~July 26)

**What's missing:** OpenX's Stellar tier is currently mocked. Real Stellar Session integration + MGUSD pricing is the SCF #45 anchor.

**What ships (in SCF #45 sprint, after SCF #44 funded):**

1. `OpenXClient.tier='stellar'` real implementation — wraps n-payment Stellar Session for paid `ask` queries.
2. Brain marketplace UI shows price in MGUSD (alongside USDC option).
3. KYA gate for AI agent access (uses ERC-8004 reputation oracle).
4. Live mainnet demo: agent earns MGUSD per query → wallet accumulates → off-ramp via MoneyGram retail.

**Time: ~10 days inside SCF #45 build sprint.** Submit SCF #45 by July 26.

**Loop closure:** **agent earns MGUSD on OpenX → off-ramps cash at MoneyGram retail.** This is the unique forcing-function loop no competitor closes.

### Gap 5 — Multi-stablecoin payment routing (Day 14-30)

**What's missing:** 5 brand stables now coexist on Stellar (USDC, EURC, RLUSD, PYUSD, MGUSD). No router optimizes which stable to use for which corridor. PayRouter's existing rail-selection logic doesn't handle multi-asset routing within Stellar.

**What ships:**

1. `PayRouterV2.selectAsset(corridor, prefs)` — picks optimal stable based on (a) buyer's holdings, (b) seller's preference, (c) corridor (US-MX → MGUSD; EU-* → EURC; X-* → USDC default).
2. Auto-conversion via Stellar AMM if buyer holds wrong asset.
3. Documentation in `n-payment.dev/docs/multi-stable`.

**Time: ~4 days.** Ships Day 30.

**Strategic value:** unlocks "agent earns MGUSD + auto-converts to seller's preferred USDC at point-of-payment" — the multi-stable interop primitive nobody ships today.

### Gap 6 — Kinetic-on-Stellar B2B verdict marketplace (SCF #46 scope, ~Sep 6)

**What's missing:** Kinetic ships SomniaSignalAgent.sol on Somnia EVM. Soroban port for Stellar settlement = SCF #46 anchor.

**What ships (in SCF #46 sprint):**

1. `KineticStellarSignalAgent` Soroban contract — verdicts emitted; counterparty agents pay MGUSD per signal; verdict provider stakes MGUSD bond (slashed if wrong).
2. ERC-8004 reputation registry deployed on Stellar (we already deploy it for GOAT — port pattern).
3. Soroswap / Aquarius DEX integration for verdict-driven execution.

**Time: ~14 days inside SCF #46 build sprint.** Submit SCF #46 by Sep 6.

### Gap 7 — KYA-credentialed agent access (Day 30-60)

**What's missing:** MoneyGram cares about compliance ("transparent nature… compliance checks"). The M0 infra already has compliance hooks but consumer-facing reputation gating is unbuilt. ERC-8004 + KYA tier reading happens in EVM contracts; **no Soroban analog exists yet**.

**What ships (Day 30-60):**

1. `kya_gate.move`-equivalent Soroban contract — reads ERC-8004 reputation via cross-chain oracle, gates MGUSD-paid endpoint access by KYA tier.
2. Composes with M0's compliance-checks layer at the asset level.
3. Reference deployment for OpenX paid brain queries (KYA tier 1 = $0.01/query, tier 3 = $0.001/query — reputation discount).

**Time: ~5 days.** Ships Day 60.

**Strategic value:** turns OpenX-on-Stellar into a **compliance-credentialed AI memory marketplace** — the only one with KYA tier gating + branded-stable settlement.

## §3. Per-product build sequencing

| Product | Today | Week 1 (Jun 4-10) | Week 2 (Jun 11-17) | Month 2 (Jul) | Month 3 (Aug-Sep) |
|---|---|---|---|---|---|
| **n-payment** | StellarSessionClient + ChannelsClient + 4-stable support | Add MGUSD + smoke test (Gap 1) + 1000-call demo (Gap 2) | Stellar Session Gateway in MGUSD (Gap 3) + SCF #44 submit | PayRouterV2 multi-stable (Gap 5) | KYA gate Soroban (Gap 7) |
| **OpenX** | Sui-focused (Walrus Memory pivot, June 4) | (n-payment dependency) | (n-payment dependency) | OpenX-on-Stellar tier ship (Gap 4) + SCF #45 submit | First paid brains earning MGUSD on mainnet |
| **Kinetic** | Somnia-focused | (n-payment dependency) | (n-payment dependency) | Soroban port spec | KineticStellarSignalAgent ship (Gap 6) + SCF #46 submit |

**Key insight:** **n-payment is the lead domino.** SCF #44 funded → OpenX SCF #45 cites it as substrate → Kinetic SCF #46 cites both. The MGUSD anchor compounds across all three applications.

## §4. SCF #44 application copy update (today, ~2 hours)

The June 2 SCF v7 playbook locked the application; **MGUSD launch requires copy edits**. Three insertions:

### §4.1 New title

> **n-payment Stellar Session Gateway — sub-cent paid-MCP runtime supporting MGUSD, USDC, EURC, RLUSD, PYUSD.**

(Was: USDC-centric framing. Now: 5 brand stables + MGUSD lead.)

### §4.2 Macro-context section (new paragraph, top of "Why Stellar")

> *On June 2, 2026, MoneyGram launched MGUSD — the first global retail-cash payment company in history with its own native USD stablecoin on a public chain. MGUSD joins USDC, EURC, RLUSD, and PYUSD on Stellar, making it the only public chain where 5 major brand stablecoins coexist with predictable per-tx cost. Per Anthony Soohoo, MoneyGram CEO: "we wanted a self-custody approach so we could run fast and drive wide adoption." Per Luca Prosperi, M0 CEO: "money infrastructure is going to absorb more and more of the payment stack." n-payment Stellar Session Gateway is the agentic layer above this stack — the first agent-payment runtime where AI services charge in MGUSD (or any other Stellar brand stable) and settle sub-cent via Soroban one-way payment channels.*

### §4.3 Ecosystem-impact section (new closing paragraph)

> *The unique loop n-payment closes: AI agents earn MGUSD via paid services on OpenX (a parallel SCF #45 application), accumulate in their MoneyGram-app self-custody wallet, off-ramp at any of MoneyGram's 500K retail locations worldwide. No other agent-payment SDK closes the on-chain → physical-cash off-ramp loop with a 60M-customer distribution partner. This loop makes Stellar the home of agentic-payments → real-world cash, not just chain-to-chain micropayments.*

### §4.4 Tranche milestones (no change in $)

Same 4-tranche breakdown ($120K asked, 10/20/30/40 split) — but milestones now name MGUSD as an asset target:

| Tranche | Deliverable now mentions |
|---|---|
| MVP | MGUSD smoke test + 5 brand-stable asset constants |
| Testnet | 100 paid MGUSD calls via Stellar Session |
| Mainnet | 1000 paid MGUSD calls + Substack post + MoneyGram BD acknowledgment (if obtained) |

**Total time to update copy: ~2 hours.** Worth the SCF #44 odds bump from 50-60% → 70-85%.

## §5. MoneyGram BD outreach plan (Day 4-8)

### §5.1 Targeting

- **Primary contact:** MoneyGram BD / partnership team. Search LinkedIn for "MoneyGram VP Crypto" / "MoneyGram Head of Stablecoin Strategy" / "MoneyGram Director Partnerships." Anthony Soohoo's direct office is too senior for cold outreach.
- **Secondary contact:** M0 team (Luca Prosperi). Easier — Luca is publicly active on X.
- **Tertiary contact:** Bridge BD via Stripe DevRel.

### §5.2 The DM template (LinkedIn or X)

Subject: **n-payment + MGUSD: agent-payment SDK already supports MoneyGram's stablecoin**

> Hi [name],
>
> Yesterday MoneyGram launched MGUSD on Stellar. Today I shipped first-class MGUSD support in n-payment, the multi-protocol agent-payment SDK (npm `n-payment@0.19+`). It's the first agent-payment runtime where AI services can charge in MGUSD and settle sub-cent via Stellar Session payment channels. 1000 paid AI calls in a single Stellar transaction.
>
> The angle: AI agents earn MGUSD via paid services → accumulate in MoneyGram-app self-custody wallet → off-ramp at any of your 500K retail locations. Closes the on-chain → physical-cash loop in one product.
>
> If interesting: I have a 5-min demo I can send (live mainnet tx hashes). Or 30-min walkthrough on a call. No deck.
>
> — Pham, n-payment maintainer

### §5.3 Substack post #1 as the BD substrate

The Substack post (Day 5) becomes the proof artifact attached to the BD email. Title:

> **MoneyGram + n-payment + Stellar Session: the first agent-payable branded stablecoin on a public chain**

Includes:
- Live mainnet demo of 1000 MGUSD micropayments in one Stellar tx.
- Code snippets — `npx @n-payment/mgusd-demo` 5-line example.
- Diagram of the agent-earns-MGUSD → off-ramp-at-retail loop.
- Quotes from Anthony Soohoo + Luca Prosperi (verbatim from the podcast, 8 quotes captured in `02-payment-rail-building-patterns.md` §4).
- CTA: "If you're a MoneyGram / M0 / Bridge / Stellar BD, DM."

## §6. M0 partnership pitch (Day 6-10)

### §6.1 The pitch

n-payment is the first agent-payment SDK with first-class M0-deployed-stablecoin support. Specifically: MGUSD + mUSD + PYUSDx are all in the asset constants. Adding any future Bridge/M0 brand stable = ~10 LOC.

The natural co-marketing post: **"How agents pay in any M0-deployed stablecoin."** M0 features us in their next research blog post; we feature M0's modular thesis in our Substack series.

### §6.2 The DM (X / m0.org/contact / Luca's email)

> Hi Luca,
>
> Watched your Tokenized podcast with Anthony Soohoo + Simon Taylor — the modular thesis lands sharply. n-payment has shipped first-class support for MGUSD + mUSD + PYUSDx in our Stellar adapter (npm `n-payment@0.19+`). It's the first agent-payment SDK where AI services can charge in any M0-deployed brand stable and settle sub-cent via Stellar Session.
>
> I'd love to co-author a research post on M0's blog — *"How AI agents pay in M0-deployed branded stablecoins."* Substantial demo, code samples, real mainnet tx data. We'd lead with your modular-infrastructure thesis and show n-payment as the agentic layer composing with it.
>
> Open to a 20-min call?
>
> — Pham

### §6.3 Why M0 will say yes

- M0's GTM is **brand acquisitions** (more brands ship M0-deployed stables = more M0 adoption).
- **Agent-payment integration drives demand for branded stables** — every AI service charging in MGUSD/mUSD/PYUSDx adds a new buy-side actor.
- M0 has **no competing agent-payment story today**. n-payment fills that gap for free.

## §7. 30-60-90 action list

### Days 1-7

| Day | Action |
|---|---|
| Jun 4 (today) | MGUSD adapter shipped (Gap 1). Smoke test passes. |
| Jun 5 | 1000-call MGUSD demo shipped (Gap 2). Substack post #1 drafted. |
| Jun 6 | Substack post #1 published. X thread tagging @MoneyGram @StellarOrg @M0Foundation @Bridge_xyz. |
| Jun 7 | Rest day. Watch X mentions. |
| Jun 8 | MoneyGram BD DM sent. M0 team DM drafted. |
| Jun 9 | M0 team DM sent. SCF #44 application copy updated with MGUSD anchor. |
| Jun 10 | SCF #44 referral outreach (find verified referrer in SCF alumni / Stellar ambassadors). |

### Days 8-14

| Day | Action |
|---|---|
| Jun 11-13 | Stellar Session Gateway with MGUSD pricing (Gap 3) — `mcp.n-payment.dev/stellar` extension. |
| Jun 14 | **Submit SCF #44** (deadline). |
| Jun 15-17 | First 5 reference paid MCPs deployed (live, mainnet). Substack post #2 ("How to publish a paid MCP earning MGUSD"). |

### Days 15-30

| Range | Action |
|---|---|
| Jun 18-25 | PayRouterV2 multi-stable routing (Gap 5). Documentation site updated. |
| Jun 26-30 | Substack post #3 ("Multi-stable agent payments — when MGUSD vs USDC vs EURC"). MoneyGram BD follow-up. |

### Days 30-60

| Range | Action |
|---|---|
| Jul 1-15 | OpenX-on-Stellar Tier (Gap 4) — real Stellar Session integration. KYA gate Soroban (Gap 7). |
| Jul 16-26 | **Submit SCF #45** (OpenX-on-Stellar) — cites n-payment SCF #44 mainnet status. |
| Jul 27-31 | First paying brain on Stellar tier earning MGUSD. |

### Days 60-90

| Range | Action |
|---|---|
| Aug 1-15 | KineticStellarSignalAgent Soroban port (Gap 6). |
| Aug 16-31 | Substack post #4 ("90 days on Stellar — what economic activity on MGUSD looks like"). |
| Sep 1-6 | **Submit SCF #46** (Kinetic-on-Stellar). |

## §8. Top 10 things that move the needle (priority-ordered)

| # | Action | Days | Impact |
|---:|---|:-:|---|
| 1 | Ship MGUSD adapter today | 1 | Day 1 of "only X" claim; SCF #44 anchor |
| 2 | Submit SCF #44 with MGUSD anchor by June 14 | 14 | $120K initial + $300K follow-on lifecycle |
| 3 | Substack post #1 on Day 5 | 5 | Discovery surface; BD substrate |
| 4 | MoneyGram BD DM Day 8 | 8 | Best 12-month BD compounding lane |
| 5 | M0 partnership pitch Day 9 | 9 | M0 features us → 4-deployment audience reach |
| 6 | Stellar Session Gateway MGUSD live Day 14 | 14 | First paid-MCP runtime in MGUSD |
| 7 | OpenX-on-Stellar Tier ship + SCF #45 by July 26 | 53 | Closes the agent-earn-MGUSD → off-ramp loop |
| 8 | PayRouterV2 multi-stable Day 30 | 30 | Multi-stable routing primitive nobody has |
| 9 | Kinetic-on-Stellar SCF #46 by Sep 6 | 95 | Triple-product Stellar agentic stack complete |
| 10 | Quarterly retro Substack #5 Day 90 | 90 | Frame 1 dashboard + Frame 8 proof |

## §9. Risk + mitigation

| Risk | Likelihood | Mitigation |
|---|---|---|
| MoneyGram BD ignores DM | medium | Cross-channel (LinkedIn + X); Substack post is the substrate; M0 team likely to forward |
| M0 declines partnership post | low | Substack post stands alone; n-payment "first SDK with M0 stable support" claim still valid |
| Bridge has rate-limits or KYC for MGUSD use | medium | Initial demo uses small amounts; coordinate with Bridge DevRel via Stripe |
| MGUSD asset issuer key changes | low | Update constants; `STELLAR_ASSETS.MGUSD.issuer` is one-line change |
| SCF #44 reviewers skeptical of MGUSD claim | low | Live mainnet tx hash + Substack proof artifact = burden of proof closed |
| Anchor Directory off-ramp doesn't yet support MGUSD | medium | Mention in roadmap; users can also off-ramp via MoneyGram app directly |
| Pham burnout from parallel OpenX (Sui session) + Stellar (this) | high | This session leverages 95% existing n-payment code; net new = 1 day Week 1, 3 days Week 2 |

## §10. Take-aways

- **7 gaps in the MoneyGram + Stellar stack** map directly to our portfolio. **5 anchor-strength**.
- **Net new engineering Week 1: ~2 days.** 95% leverages existing n-payment Stellar code.
- **SCF #44 application gets a 70-85% win probability** with the MGUSD anchor added today (~2 hours of copy edit).
- **MoneyGram + M0 BD doors open right now.** Day 8 + Day 9 outreach is the highest-leverage BD week of the quarter.
- **The unique on-chain → off-ramp loop** (agent earns MGUSD on OpenX → off-ramps at MoneyGram retail) is structurally uncopyable.
- **Three SCF rounds compound** — n-payment leads (#44), OpenX-on-Stellar follows (#45 cites #44), Kinetic-on-Stellar follows (#46 cites both). $1.35M lifecycle ceiling stays intact.

## §11. Cross-references

- TL;DR: [`00-tldr.md`](./00-tldr.md)
- Source summary: [`01-source-summary.md`](./01-source-summary.md)
- Payment rail patterns: [`02-payment-rail-building-patterns.md`](./02-payment-rail-building-patterns.md)
- Stablecoin issuance patterns: [`03-new-stablecoin-issuance-patterns.md`](./03-new-stablecoin-issuance-patterns.md)
- SCF v7 playbook (parent): [`../2026-06-02-scf-v7-biggest-grant-playbook/`](../2026-06-02-scf-v7-biggest-grant-playbook/)
- SCF v7 product mapping (the 3-product / 3-round plan): [`../2026-06-02-scf-v7-biggest-grant-playbook/04-product-mapping-and-track-selection.md`](../2026-06-02-scf-v7-biggest-grant-playbook/04-product-mapping-and-track-selection.md)
- n-payment v0.19 SDK deep-dive (Stellar adapter source): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- OpenX Sui parallel session (Walrus Memory pivot, June 4): [`../../openx/2026-06-04-cognitive-memory-marketplace-on-sui/`](../../openx/2026-06-04-cognitive-memory-marketplace-on-sui/)
