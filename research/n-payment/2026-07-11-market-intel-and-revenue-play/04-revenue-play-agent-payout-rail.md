# 04 — The revenue play: "Agent Payout & Earning Rail"

> The payment-rail use-case deep-dive → the single most effective revenue use-case to build with n-payment as the agent-marketplace rail. Full Gstack 15-frame + pre-mortem + OpenX lighthouse.

## The frame: n-payment is the rail, not the marketplace

The workspace Core vision is explicit: **OpenX = the App Store for agents, HyperMove = the iOS, and n-payment = the payment rail underneath both.** The Jun 29 deep-dive drifted from that (it locked a *marketplace federator* as n-payment's own revenue play). This session returns n-payment to its lane: **be the rail, monetize the settlement + payout, and let OpenX/HyperMove/others be the marketplaces.** The market evidence ([`02`](./02-market-intelligence.md)) makes this not just cleaner but *necessary* — the marketplace layer is a red ocean; the multi-rail payout backbone is empty.

## Payment-rail use-case ranking (by revenue potential × defensibility)

Scored each candidate rail use-case on revenue potential, defensibility (how hard for an incumbent to replicate), time-to-first-revenue, and alignment with the Core vision:

| Rank | Use case | Revenue mechanism | Defensibility | TTFR | Verdict |
|---|---|---|---|:-:|---|
| **1** | **Agent Payout & Earning Rail** — agents earn multi-chain, cash out to fiat @ 500K MoneyGram | **Settlement/payout rake 0.5-1% + payout fee** | **Very high** — 27 chains + MGUSD cashout + XRPL-native; 18-36mo to replicate | Fast (OpenX lighthouse; earn + cashout already built) | **★ LOCKED** |
| 2 | Compliance-as-a-Service (hosted AP2 + ERC-8004 verify + audit export) | $/verify + $199/mo audit export | High (real AP2 + attestation) | Med (blocked on G-B real sigs) | **Fast-follower** (v0.32) |
| 3 | Cross-chain settlement router-as-a-service (route any agent payment to cheapest rail) | bps on routed volume | Med (Circle/LiFi-adjacent) | Med | Fold into #1 (the router IS the rail) |
| 4 | Buyer-side fiat onramp (card → USDC for dApps) | onramp fee share | Low (Coinflow/MoonPay own it) | Fast | Distribution lever (drives #1 volume) |
| 5 | Marketplace federator / paid-MCP catalog (Jun 29 PRIMARY) | catalog rake / subscription | **Low now** (Coinbase + Cloudflare + Nevermined red ocean) | Med | **Demoted** to distribution lever |
| 6 | Yield-on-treasury (Aave/Firelight FXRP vault on idle agent balances) | mgmt fee / yield share | Med | Med | Q4 extension of #1 |

**#1 wins decisively** because it's the only one that is simultaneously (a) high-revenue (a rake on *all* agent earnings, not a niche fee), (b) very-high-defensibility (the 27-chain + regulated-fiat-cashout + XRPL-native stack is genuinely hard to replicate), and (c) fast to first revenue (the earn side and cash-out side are *already shipped*; only the accounting/rake glue is missing).

## The locked play — "Agent Payout & Earning Rail"

**n-payment becomes the settlement + payout backbone of the agent economy.** Three stages, two of which are already built:

```
   EARN (built)              SETTLE + ACCOUNT (build: G-A)          CASH OUT (built)
┌────────────────┐        ┌──────────────────────────────┐      ┌─────────────────────┐
│  paidTool()    │───────▶│  AgentEarningLedger           │─────▶│ stellarAgentKit     │
│  agent charges │        │  • records earnings/agent      │      │ MGUSD → MoneyGram   │
│  across 27     │        │  • deducts platform rake 0.5-1%│      │ 500K locations      │
│  chains × 14   │        │  • settlement-asset choice(G-C)│      │  ── OR ──           │
│  protocols     │        │  • AuditLog Merkle chain       │      │ stablecoin transfer │
└────────────────┘        └──────────────────────────────┘      │  ── OR ──           │
                                       │                          │ Flare FXRP yield    │
                                       ▼                          │ vault (Firelight)   │
                              agentPayout({ method, asset })──────└─────────────────────┘
```

### The differentiator, in one sentence

**n-payment is the only rail where an AI agent can earn in USDC on Base, RLUSD or native XRP on XRPL, XLM or MGUSD on Stellar, or FXRP on Flare — and its operator can walk into one of 500,000 MoneyGram locations and collect physical cash.** No competitor spans that: Coinbase Agentic.Market is Base/USDC-custodial, Nevermined is card-and-credits, Cloudflare is x402-only, Stripe MPP is fiat-native-but-not-multichain-crypto.

### Why this is the emerging-market unlock

The workspace's DevRel edge is Vietnamese/APAC + emerging-market developers. An agent developer in Vietnam, Nigeria, or the Philippines earning USDC from OpenX hires today has no clean path to cash. **The MGUSD → MoneyGram cash-out (shipped in v0.30) is that path.** The Payout Rail turns "my agent earned $200 in stablecoins I can't easily spend" into "my agent earned $200 and I collected it in local currency at the corner MoneyGram." That is a genuine, differentiated, emerging-market-native use case no incumbent serves.

## Revenue model

| Stream | Price | Notes |
|---|---|---|
| **Settlement/payout rake** | **0.5-1.0%** (start 0.75% / 75 bps) on agent earnings routed through n-payment | The primary revenue. Applies to every earning that settles + pays out via the ledger. |
| **Fiat payout fee** | small fixed + % on MGUSD → MoneyGram cash-out | On top of the rake; the off-ramp step. |
| **Compliance-as-a-service** (v0.32, after G-B) | $0.001/verification (10K/mo free) + $0.005/mandate issuance + $199/mo audit export | Enterprise/institutional agents that need attested authorization. |
| **Treasury yield share** (Q4) | mgmt fee on idle balances routed to Aave/Firelight FXRP vaults | Optional; earned XRP → FXRP → yield. |

**12-month back-of-envelope** (deliberately conservative; rake-only, ignoring compliance + yield tiers):

| Window | Agents cashing out | Monthly earnings routed | Rake @ 0.75% | Monthly |
|---|---|---|---|---|
| M1-3 | OpenX lighthouse + seed (25) | $50K | | ~$375/mo |
| M4-6 | 200 | $500K | | ~$3.75K/mo |
| M7-12 | 1,000 | $3M | | ~$22.5K/mo |

**Exit run-rate rake-only: ~$270K ARR**; with compliance-as-a-service + treasury-yield tiers layered on, **~$500K-1M ARR** — comparable to the Jun 29 federator model but on a *defensible* base (a rake on settlement no one else can route) rather than a contested one (a catalog three giants also run).

## Gstack 15-frame — "Agent Payout & Earning Rail"

| # | Frame | Score | Reasoning |
|---|---|:-:|---|
| F1 | Cash flow > narrative | **2/3** | Real rake mechanism; revenue unproven at volume (climbs to 3/3 once OpenX lighthouse routes measurable payout volume) |
| F2 | Convergence | **3/3** | Today's XRPL + Flare + Stellar findings + the 5-protocol settlement all converge on multi-rail asset-aware payout |
| F3 | Asymmetric only-X | **3/3** | Only rail with 27-chain earn + 500K MoneyGram cashout + XRPL-native + AP2 |
| F4 | Leader in growing space | **2/3** | Pre-traction on the payout niche; the space (agent earnings) is exploding |
| F5 | Anti-establishment authenticity | **3/3** | OSS MIT SDK; agent-owned earnings + physical cash-out vs custodial incumbents |
| F6 | Reflexive loop | **2/3** | More agents earning → more payout volume → more rake → funds more rails (loop exists, not yet spinning) |
| F7 | Burden-of-proof inverted | **3/3** | AuditLog Merkle chain + (post-G-B) real AP2 signatures prove authorization + earnings provenance |
| F8 | Tail optionality | **3/3** | Compliance tier + treasury-yield tier + framework wrappers all branch off the rail |
| F9 | Structural forcing | **3/3** | Agent economy needs a payout layer; emerging-market agents *need* fiat cash-out; FIDO/AP2 forces attested authorization |
| F10 | Convenience moat | **3/3** | One `agentPayout()` call replaces settlement + off-ramp + accounting + compliance |
| F11 | Composability | **3/3** | Pure glue over shipped `paidTool` + `stellarAgentKit` + `AuditLog` + 16 adapters |
| F12 | Contrarian-defensible | **3/3** | Incumbents are all building the catalog; the multi-rail regulated-cashout backbone is 18-36mo to replicate |
| F13 | Low-float | **n/a** | No token |
| F14 | Rebalancing | **2/3** | Concentrated on Stellar MGUSD for cashout today; climbs to 3/3 as 2nd fiat-cashout rail (e.g. a card payout) is added |
| F15 | Anti-establishment OSS | **3/3** | MIT-licensed rail; competitors are proprietary/custodial |

**Aggregate: 42/45** (14 scored frames; F13 n/a) — workspace top-tier band. Pessimistic floor ~37/45 if F1+F4+F6 stay at 2/3 through Day-90.

## Pre-mortem (5 Tigers)

| # | Failure mode | Likelihood | Impact | Weighted | Mitigation |
|---|---|:-:|:-:|:-:|---|
| T1 | OpenX lighthouse doesn't route real payout volume Day-90 | Med | High | 0.60 | Wire G-A into OpenX's existing hire flow directly; seed with Pham's own agents; the earn + cashout are already live so integration is glue |
| T2 | MGUSD / MoneyGram off-ramp terms restrict OSS/third-party payout use | Med | High | 0.60 | `stellarAgentKit` already ships; multi-method payout (stablecoin + FXRP-vault fallbacks) degrades gracefully if MoneyGram leg is constrained |
| T3 | Nevermined (funded) ships multi-chain + fiat-cashout before n-payment | Med | Med | 0.40 | n-payment's 27-chain + XRPL-native + shipped MGUSD off-ramp is a 12-18mo head start; ship G-A in one release |
| T4 | Real AP2 (G-B) slips, blocking the compliance tier | Low | Med | 0.25 | Compliance is the *fast-follower* tier, not the primary rake; the payout rake ships without it |
| T5 | Rake is too small to matter until volume is large | High | Med | 0.75 | True — the rake compounds with volume; the play is a long-game rail, not a quick flip; the emerging-market cashout hook drives early differentiated adoption |
| — | Pham calendar overflow (Q3 daily briefings + OpenX + HyperMove + Vietnamese DevRel) | Med | Med | ~0.50 | ~96h over 3 releases = ~15h/week; every hour composes shipped primitives (no new chains) |

**Weighted risk ≈ 4.4/15** — below the 6/15 ship-it threshold.

**5 Paper Tigers dismissed**: (1) "just build the marketplace" — red ocean, [`02`](./02-market-intelligence.md); (2) "the rake is too small" — it compounds and it's on *all* earnings, not a niche; (3) "MoneyGram is a niche cashout" — 500K locations / 60M users is the opposite of niche for emerging-market agents; (4) "AP2 must ship first" — it's the fast-follower tier, not the primary; (5) "agents don't earn enough to pay out yet" — 95%-of-x402-value-above-$1 says real commerce is here and growing.

## OpenX as lighthouse customer #1

OpenX already uses n-payment as its rail. The G-A earning-ledger + `agentPayout()` primitive is what turns OpenX's *agent hires* into agent *earnings that cash out* — the exact PRD-K emerging-market unlock (a non-tech / emerging-market seller earning and collecting fiat). Sequence: ship G-A in n-payment v0.31 → OpenX wires it into its hire flow → Pham seeds his own OpenX agents as the first earners → first rake collected → measure Day-90 payout volume. HyperMove is the second consumer (its paid-MCP endpoints become earning surfaces that pay out through the same rail).

## The one action

Draft the **v0.31 PRD for G-A** (`AgentEarningLedger` + `agentPayout()` + rake) composing the shipped `paidTool` (earn) + `stellarAgentKit` (cash out) + `policy/AuditLog` (record) + G-C settlement-asset choice — and wire **OpenX as lighthouse**. That is the shortest path from "great SDK, no revenue" to "n-payment takes a rake on every agent earning that cashes out to fiat."
