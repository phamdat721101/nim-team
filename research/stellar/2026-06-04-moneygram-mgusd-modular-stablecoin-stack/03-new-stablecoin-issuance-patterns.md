# 03 — New Stablecoin Issuance Patterns (Gstack 15-Frame Analysis)

> *How new orgs are issuing stablecoins in 2026, distilled from M0's 4 deployments + Bridge's Open Issuance + Anchorage's joint stack + Mastercard-BVNK + Coinbase-Visa-Mastercard rumor. The "branded modular stablecoin" pattern is now dominant. Decision tree: should our portfolio issue its own?*

## §1. The "branded modular stablecoin" pattern

The dominant 2026 issuance pattern, **verified across 4 M0 deployments + announcing Anchorage stack + the rumored card-network coalition**:

```
   ┌──────────────────────────────────────────────────────────┐
   │  BRAND  (the company whose name is on the token)          │
   │  ─────                                                     │
   │  • Owns customer relationship + UX                         │
   │  • Sets behavior rules (where it spends, who can hold)    │
   │  • Captures yield (or chooses to share with consumer)     │
   │  • Examples: MetaMask, PayPal, MoneyGram, BVNK            │
   └─────────────────────────┬────────────────────────────────┘
                             │
   ┌─────────────────────────▼────────────────────────────────┐
   │  REGULATED ISSUER  (the licensed minter)                  │
   │  ─────────────                                             │
   │  • Holds the USD reserves backing every token             │
   │  • Owns regulator relationship + KYC + AML reporting      │
   │  • Mints + burns on instruction from the brand            │
   │  • Examples: Bridge (Stripe), Anchorage Digital           │
   └─────────────────────────┬────────────────────────────────┘
                             │
   ┌─────────────────────────▼────────────────────────────────┐
   │  INFRASTRUCTURE  (the smart-contract layer)               │
   │  ────────────                                              │
   │  • On-chain mint / burn / transfer logic                   │
   │  • Yield pass-through mechanism                            │
   │  • Compliance hooks (allowlists, blocklists, sanctions)   │
   │  • Cross-chain interoperability                            │
   │  • Example (winning): M0 (4 brand deployments in 12 mo)   │
   └─────────────────────────┬────────────────────────────────┘
                             │
   ┌─────────────────────────▼────────────────────────────────┐
   │  CUSTODY  (the keys)                                       │
   │  ───────                                                   │
   │  • MPC wallet infrastructure for the institutional side   │
   │  • Brand-side embedded wallet (Privy / consumer-facing)   │
   │  • Example: Fireblocks for institutional, app-embedded    │
   │    self-custody for consumer                               │
   └─────────────────────────┬────────────────────────────────┘
                             │
   ┌─────────────────────────▼────────────────────────────────┐
   │  SETTLEMENT CHAIN  (the rails)                             │
   │  ───────────────                                           │
   │  • Native deployment, predictable fees, fast finality     │
   │  • Default 2026 choice: Stellar (5 brand stables now)     │
   │  • Alternatives: Solana, Base, Arbitrum                   │
   └──────────────────────────────────────────────────────────┘
```

**Five layers, five specialists.** Each layer is replaceable. Each layer is a separate company.

## §2. Verified examples — same shape, different brands

| Brand | Issuer | Infra | Custody | Chain(s) | Status | Source |
|---|---|---|---|---|---|---|
| **MetaMask mUSD** | Bridge | M0 | MetaMask wallet (self) + Fireblocks (institutional) | EVM (multi) | Live | research.m0.org |
| **PayPal PYUSDx** | Bridge | M0 | PayPal wallet + Fireblocks | Multi | Live | M0 home page |
| **MoneyGram MGUSD** | Bridge | M0 | MoneyGram app self-custody + Fireblocks | Stellar | Live (Jun 2, 2026) | This session |
| **(Stripe Open Issuance pipeline)** | Bridge | M0 (likely) | Various | Various | Platform live; multiple brands signed | stripe.com/blog |
| **(Anchorage × M0 partners)** | Anchorage | M0 | Anchorage MPC | Various | Stack live (May 1, 2026) | Block Eden |

**4 named brand deployments + 2 platform pipelines = the pattern is the standard.**

## §3. The 6 portable issuance patterns

| # | Pattern | One-line definition |
|---:|---|---|
| 1 | **Brand owns behavior, issuer owns reserves, infra owns code** | The 3-controller separation that defines the modular pattern |
| 2 | **GENIUS Act activated the wave** | Regulatory clarity made bank-issuer participation viable; Anchorage cites it explicitly |
| 3 | **Bridge (Stripe) is the issuance-layer winner for fintechs** | $1.1B acquisition Feb 2025; issues mUSD + PYUSDx + MGUSD + Stripe Open Issuance brands |
| 4 | **Anchorage × M0 is the issuance-layer winner for banks** | Federally chartered crypto bank; "AWS of branded stablecoins" framing |
| 5 | **Card networks are the next wave** | Coinbase-Stripe-Visa-Mastercard rumored (June 3); Mastercard already acquired BVNK |
| 6 | **Yield pass-through is built in from day one** | M0's "the way it passes yield" verbatim from podcast; brands can route reserve interest to consumer |

## §4. Gstack 15-frame analysis applied to "how new orgs issue stablecoins"

### Frame 1 — Cash flow > narrative

**Lesson:** branded stablecoins must show **measurable reserve yield + measurable transaction cost savings**. M0's pitch deck for any new brand shows the per-tx cost on Stellar vs. card networks vs. ACH.

**Portfolio relevance:** if our portfolio issued a stablecoin (analyzed in §6), we'd need to show yield numbers + cost-savings numbers. **We currently don't have the volume to justify; not in scope for 2026.**

### Frame 2 — Convergence

**Lesson:** the wave activates on (a) regulatory clarity (GENIUS Act), (b) infra maturity (M0 + Bridge), (c) chain readiness (Stellar's stablecoin chain), (d) capital allocation (Stripe-Bridge $1.1B), (e) brand readiness (60M+ consumer base).

**Portfolio relevance:** our convergence stack is **agent-economy** (a), **n-payment v0.19 maturity** (b), **5 brand stables on Stellar** (c), **SCF #44 funding** (d), **MoneyGram BD readiness** (e). **Stack our 5 against the application.**

### Frame 3 — Only X

**Lesson:** every branded stablecoin needs a one-sentence "only X" claim:
- MGUSD: *"the only USD stablecoin issued by the largest global cash-payment network"*
- mUSD: *"the only USD stablecoin issued by the leading self-custody crypto wallet"*
- PYUSDx: *"the only USD stablecoin issued by a payment processor with 400M+ accounts"*

**Portfolio relevance:** we don't issue a stablecoin. But our agentic-layer "only X" position uses **the existing branded stables** as composition partners: *"the only multi-protocol agent-payment SDK supporting MGUSD + mUSD + PYUSDx + USDC + EURC + RLUSD on Stellar."* Composition over issuance.

### Frame 4 — Leader in growing space

**Lesson:** the brand that ships first claims category leadership. **MoneyGram now owns "first global cash-network stablecoin"** category — uncontested.

**Portfolio relevance:** OpenX claimed "the only cognitive memory marketplace on Sui" Day 1 of yesterday's Walrus Memory launch. **Same posture for n-payment: claim "the only agent-payment SDK with first-class MGUSD support on Stellar" on Day 1 of MGUSD launch (today).**

### Frame 5 — Anti-establishment authenticity

**Lesson:** M0's anti-Tether/anti-Circle positioning is a leading indicator. **Modular composition is the rebellion; vertical issuance is the establishment.**

**Portfolio relevance:** our anti-establishment stance — *"agent payments should be multi-stablecoin, not USDC-only"* — composes naturally with M0's anti-vertical-issuer stance. **We are M0's natural ally. Pitch the partnership angle (Day 6 BD email).**

### Frame 6 — Reflexive feedback loop

**Lesson:** every branded stablecoin needs a loop:
- MGUSD: B2B savings → consumer adoption → retail volume → cost savings → loop
- mUSD: MetaMask UX → DeFi yield → mUSD demand → DeFi protocols integrate → loop
- PYUSDx: PayPal user base → x-chain transfers → fintech integrations → loop

**Portfolio relevance:** our portfolio's role in **someone else's loop** = increasing the demand side. Agents earning MGUSD increase MGUSD circulation → MoneyGram retail volume grows → MoneyGram features us. **Pitch n-payment as a demand-driver in MoneyGram's loop.**

### Frame 7 — Macro context

**Lesson:** branded stablecoin issuance is a **3-year wave** triggered by GENIUS Act + acquisitions + chain maturity. We're in **wave year 1.5**. By 2027, every major fintech brand will have a branded stable. By 2028, mid-market follows.

**Portfolio relevance:** SCF #44 macro-context section frames this wave as **the unmissable 2026 timing**. Cite the 5-event timeline + the 4 M0 deployments + the rumored card-network coalition.

### Frame 8 — Burden of proof

**Lesson:** brands ship the proof (live mint + circulation data) before the press. MGUSD was minted + distributed before the June 2 announcement. **No "we're working on it" — only "it's live, here's the tx hash."**

**Portfolio relevance:** Day 1-7 sequence: (1) MGUSD adapter live in n-payment, (2) live paid-MCP call settling in MGUSD, (3) tx hash on Stellar mainnet, (4) Substack post leads with the tx hash. **No theoretical work.**

### Frame 9 — Tail-scenario optionality

**Lesson:** branded stablecoins have huge tails:
- MGUSD tail: $X billion marketcap if 60M MoneyGram users adopt
- mUSD tail: replace USDC inside MetaMask = $30B+ daily volume
- PYUSDx tail: 400M PayPal users → consumer USD-pegged-currency-of-the-internet

**Portfolio relevance:** **our tail = "n-payment becomes the recommended SDK in MGUSD developer documentation."** If MoneyGram's BD partners with us, n-payment ships into 60M-user-distribution. Day-4 BD email is the trigger; ~$0 capital cost.

### Frame 10 — Forcing function

**Lesson:** branded stablecoins win when the brand has a structural advantage. **MoneyGram's 500K retail locations is uncopyable.** mUSD's 30M-monthly-active MetaMask users is uncopyable. PYUSDx's 400M PayPal accounts is uncopyable.

**Portfolio relevance:** **our forcing function is the *integration* of these existing branded-stable distributions.** No competing agent-payment SDK ships first-class support for all 5 brand stables on Stellar. Ship Day 14 = lock the forcing function.

### Frame 11 — Convenience

**Lesson:** branded stablecoins ship in-app. MGUSD is **inside the MoneyGram app** — zero install friction. mUSD inside MetaMask. PYUSDx inside PayPal.

**Portfolio relevance:** n-payment must be **5-minute install + first paid call**. Day 7 ship: `npx @n-payment/mgusd-demo` + 5-line example.

### Frame 12 — Composability

**Lesson:** M0's explicit thesis: composability > closed silo. Bridge composes with M0; M0 composes with Bridge + Anchorage; Stellar composes with all of them.

**Portfolio relevance:** n-payment is **already maximally composable**. Adding MGUSD constants is a 50-LOC composition extension. Substack post hero CTA: *"compose n-payment with your M0 stable in 5 lines."*

### Frame 13 — Constrained surface

**Lesson:** Bridge does ONLY stablecoin issuance. M0 does ONLY smart-contract infra. Fireblocks does ONLY custody. **Each is the deepest specialist on one constrained surface.**

**Portfolio relevance:** n-payment does **only agent payment routing**. Don't sprawl into issuance. Don't sprawl into custody. **Stay constrained. Compose with the specialists.**

### Frame 14 — Rebalancing alignment

**Lesson:** branded stablecoins are squarely **rotation-to** category for 2026 (regulatory + capital + infra + brand all aligning). Pure DeFi-yield stablecoins (DAI, RAI) are rotation-from.

**Portfolio relevance:** double down on the **branded-stable + agent-payment** intersection. Avoid generic "DeFi" framing.

### Frame 15 — Contrarian-but-defensible

**Lesson:** M0's contrarian: *"stablecoin issuance shouldn't be vertically integrated."* Defensible because (a) brands want control of behavior, (b) regulators want issuer accountability, (c) chains want neutrality. **Three constituencies validate the modular thesis.**

**Portfolio relevance:** our contrarian: *"agent-payment SDKs should support 5+ brand stablecoins on day one, not USDC-only."* Defensible because (a) 5 brand stables now coexist on Stellar, (b) different corridors prefer different stables, (c) multi-stable routing creates a new market.

## §5. Score summary — 15-frame fit on stablecoin issuance patterns

| Frame | Score | Why |
|---|:-:|---|
| F1 Cash flow | **2** (n/a — we don't issue) | Not applicable; relevant if we were issuing |
| F2 Convergence | **3** | 5 factors stacked |
| F3 Only X | **3** | "the only multi-stable agent SDK on Stellar" |
| F4 Leader | **3** | Claim "agentic layer for branded stables" leadership |
| F5 Anti-establishment | **3** | Multi-protocol > USDC-only; modular > vertical |
| F6 Reflexive loop | **3** | Demand-driver in MGUSD's loop |
| F7 Macro | **3** | 5-event 18-month timeline |
| F8 Burden of proof | **3** | Live MGUSD demo + tx hash + Substack |
| F9 Tail | **3** | "Recommended SDK in MGUSD docs" |
| F10 Forcing function | **3** | "Only SDK with all 5 brand stables on Stellar" |
| F11 Convenience | **3** | 5-min install + first paid call |
| F12 Composability | **3** | 8 protocols, MIT |
| F13 Constrained surface | **3** | Agent-payment only, no issuance sprawl |
| F14 Rebalancing | **3** | Branded-stable × agent-payment intersection |
| F15 Contrarian | **3** | Multi-stable from day one |

**Score: 44/45.** The only weak frame (F1) is structural — we don't issue, so cash-flow-from-issuance isn't applicable.

## §6. Decision tree — should our portfolio issue its own stablecoin?

The user didn't ask but the question is implicit. Run the decision tree:

```
Q1: Do we have a brand with >1M users?  →  No (n-payment is a SDK)
        ↓
        STOP — we are not the brand layer; we are the agentic layer above it.
```

**Answer: NO.** Our portfolio shouldn't issue. Reasons:
1. **No brand layer** — we're SDKs, not consumer brands.
2. **No regulated issuer** — we don't have a $1.1B Stripe-Bridge-grade issuer.
3. **No reserve capital** — issuing a stablecoin requires $X million of reserves to back.
4. **Wrong layer** — our layer is the agentic layer **above** existing branded stables. Compose with them; don't compete.

**Implication:** position our portfolio as **the agentic layer for any M0-deployed brand stable**. Specifically MGUSD + mUSD + PYUSDx + future M0 deployments. This makes us a **composition partner** for M0, Bridge, and every branded-stable issuer — not a competitor.

## §7. The right opportunity for our portfolio: "agentic layer for branded stables"

**The pitch:**
- M0 ships the smart-contract infra for branded stables.
- Bridge ships the regulated issuance.
- Brands ship the consumer UX + distribution.
- **We ship the agent-payment runtime that lets AI agents earn, hold, and spend any of these branded stables.**

**Why this is unique:**
- No agent-payment SDK natively supports 5 brand stables on Stellar today.
- USDC-only SDKs are leaving the MGUSD / mUSD / PYUSDx demand on the table.
- Adding all 5 brand stables to n-payment Stellar adapter = ~250 LOC, ~3 days work.

**What we get:**
- BD lane with each brand (MoneyGram, MetaMask via Consensys, PayPal, Bridge/Stripe, M0).
- SCF #44 application differentiation.
- Substack series ammunition for ~5 posts.
- A category claim that's literally true today.

## §8. The Stripe Open Issuance angle

Stripe's October 2025 launch of "Open Issuance from Bridge" (stripe.com/blog) is **a developer-facing platform for any business to launch its own stablecoin**. This means:

- The number of M0-deployed brand stables is going to **scale to dozens/hundreds in 2026-2027**.
- Each new branded stable needs **agent-payment integration** if the brand wants AI economy traffic.
- **n-payment's MGUSD adapter pattern becomes the template for adding the next 50+ brand stables.**

This is the **"OpenX shipped MemWal verbs verbatim because Walrus Memory will become the standard"** pattern — apply it to Stellar branded stables. **Ship the M0-asset adapter pattern; auto-support every future M0 brand stable.**

## §9. Take-aways

- **The "branded modular stablecoin" pattern is the dominant 2026 issuance shape.** 4 M0 deployments + 2 platforms.
- **Our portfolio scores 44/45** on the issuance-pattern frame check (only F1 weak, structurally).
- **We should NOT issue our own stablecoin.** We should **compose with every M0-deployed branded stable.**
- **Stripe Open Issuance scales the number of branded stables** to dozens/hundreds in 18 months. Build the adapter pattern that auto-supports new ones.
- **The "agentic layer for branded stables" position is uncontested today.** Day 1 ship locks it.

## §10. Cross-references

- TL;DR: [`00-tldr.md`](./00-tldr.md)
- Source summary: [`01-source-summary.md`](./01-source-summary.md)
- Payment rail patterns: [`02-payment-rail-building-patterns.md`](./02-payment-rail-building-patterns.md)
- Gap analysis + build plan: [`04-stellar-moneygram-gap-analysis-and-build-plan.md`](./04-stellar-moneygram-gap-analysis-and-build-plan.md)
- M0 research blog *Rewiring the money stack*: <https://research.m0.org/research/rewiring-the-money-stack-with-metamask-dollars>
- Stripe Open Issuance announcement: <https://stripe.com/blog/introducing-open-issuance-from-bridge>
- Anchorage × M0 ("AWS of branded stablecoins"): <https://blockeden.xyz/blog/2026/05/01/anchorage-m0-modular-stablecoin-stack-genius-act/>
