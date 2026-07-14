# 01 — How today's findings get built with all current products

> **Date:** 2026-06-16 (companion to `00-daily-report.md`)
> **Question:** today's 1 Critical-adjacent + 8 Important findings — how do they actually turn into shipped product across the bd-team portfolio, and what's the integrated build plan?

---

## 0 · The 10 active product surfaces (recap)

| # | Surface | Status | Where it touches XRPL today |
|---|---|---|---|
| 1 | **n-payment SDK** | v0.25 shipped (Celo + x402 + ERC-8004) | `src/xrpl/` 9 files (client, payments, swap, treasury, vault, oracle, utils, connection, wallet) + `src/adapters/xrpl.ts` + `src/flare/` 8 files (FXRP cross-chain) |
| 2 | **xrpl-builder** | 23 MCP tools | wraps n-payment XRPL surface as agent tools |
| 3 | **payment-skill** | npx-installable | distribution channel |
| 4 | **XLS-x402-on-XRPL** | draft (Anchor A of 2026-06-11) | standards authoring — empty space we own |
| 5 | **\*.phamnim.dev** | 3 sites planned | Tequ-style utility cluster |
| 6 | **OpenX** | cognitive marketplace on Sui | x402 + RLUSD listing rail |
| 7 | **OpenLoop** | Sui-native agentic-loop marketplace | per-iter Coin\<USDC>; can settle in RLUSD via cross-chain |
| 8 | **arb-loop** | Arbitrum-native sister | EVM x402; can route to XRPL via Wormhole NTT |
| 9 | **Kinetic** | prediction-card on Somnia | RLUSD as verdict-settlement (per Frax cross-product session) |
| 10 | **bd-team** | BD/research workspace | distribution + DM templates + Substack |

---

## 1 · Finding-to-product mapping (full matrix)

| # | Today's finding | Product touched | Concrete deliverable | Effort | Slot |
|---|---|---|---|---|---|
| C-1 | **XRPL v3.2.0 / xrpld** activated Jun 15 | n-payment + xrpl-builder + payment-skill | CI test pass against a 3.2.0 node; `package.json` peer-dep range bump if needed; one-line release note | 2 h | **Wed Jun 17** |
| I-1 | **t54 `xrpl-x402-facilitator` PyPI** = ref impl | n-payment `src/adapters/xrpl.ts` + XLS-x402-on-XRPL spec | one-pager interop note proving wire-format equivalence; **submit as PR to xrpl.org/docs/agents** | 4 h | Thu Jun 18 |
| I-2 | **Coindesk:** 120 M x402 txns / 14 chains, USDC dominant | n-payment + Substack | Substack #14 *"Why Multichain x402 Beats USDC-Only"* + landing-page refresh | 3 h | Tue Jun 23 publish |
| I-3 | **t. Rowe Price 15-token spot ETF** approved | bd-team pitch deck | Add ETF flow chart to DTCC outreach deck | 1 h | Wed Jun 24 |
| I-4 | **XLS-66d formal-verify complete** | n-payment v0.26 + xrpl-builder | Lock test fixtures vs Common Prefix spec; add `xrpl_lend_into_vault` MCP tool to xrpl-builder | 6 h | Within v0.26 sprint Sep 1-7 |
| I-5 | **Tokenized Treasuries 8× YoY → $418.5 M** | xrpl-builder + OpenX | New paid OpenX agent: "T-bill yield calc" — queries RWA data, prices position, demos via x402 | 8 h | Sep 8-10 (post v0.26) |
| I-6 | **Swell + Apex MERGED** Oct 27-29 NYC | bd-team | DM @xrpl_commons by Mon Jun 22; travel/budget decision Aug 1 | 1 h DM + decision later | Mon Jun 22 |
| I-7 | **Mastercard AP4M with RippleX + RLUSD** | n-payment + xrpl-builder | Reference "AP4M-style" agent demo paying via XRPL+RLUSD through `fetchWithPayment` | 6 h | Slot in v0.26 release demo (Sep 7) |
| I-8 | **XRPL stablecoin supply +22 % WoW → $762 M** (top-15) | All landing pages | One copy-edit pass across n-payment landing, x402.phamnim.dev, OpenX hero, Substack header | 1 h | Wed Jun 17 |

**Total marginal effort: ~32 h spread Jun 17 – Sep 10.** Fits inside existing v0.26 sprint without displacing the locked Sep 1-7 window.

---

## 2 · The integrated demo — *one build that composes all 10 products*

The strongest move today is to design **one ride-along demo** that closes 6 of the 8 Important findings simultaneously and serves as the reference implementation for our XLS-x402-on-XRPL standards authoring. Working name: **"agentic-treasury-loop"**.

### 2.1 The demo in one sentence

> *"A buyer agent on **OpenX** receives the task 'park $100 of idle USDC into tokenized US Treasuries with auto-yield', signs once, and the loop runs: **n-payment** routes the USDC → RLUSD via Wormhole NTT, **t54 facilitator** settles the x402 paywall, **XLS-547 AMM v2** swaps RLUSD → tokenized-T-bill MPT, **XLS-65 vault + XLS-66d Lending** stake the MPT for yield, **xrpl-builder MCP** exposes the position to other agents, **payment-skill** wraps it as one `npx` command, **arb-loop** mirrors the loop on EVM via the Arbitrum-side adapter, and **\*.phamnim.dev** serves the live demo at `xls-x402-mpt.phamnim.dev`."*

### 2.2 Wire flow

```
                                              ┌──────────────────────────┐
                                              │  OpenX listing            │
                                              │  "Agentic T-bill yield"   │
                                              │  $0.50/call, paid in USDC │
                                              └──────────┬───────────────┘
                                                         │
                                                         ▼
[buyer agent] ──fetchWithPayment(url, {chain:'xrpl'})──► [n-payment SDK v0.26]
                                                         │
                                       ┌─────────────────┼─────────────────┐
                                       ▼                 ▼                 ▼
                              ┌───────────────┐ ┌──────────────┐ ┌─────────────────┐
                              │  t54 x402      │ │ src/xrpl/    │ │ src/xrpl/       │
                              │  facilitator   │ │ swap.ts      │ │ vault.ts        │
                              │ (wire-format   │ │ (XLS-547     │ │ (XLS-65         │
                              │  interop)      │ │  AMM v2)     │ │  → MPT issuance │
                              │                │ │              │ │  → XLS-66d lend)│
                              └───────────────┘ └──────────────┘ └─────────────────┘
                                       │                 │                 │
                                       └─────────────────┼─────────────────┘
                                                         ▼
                                              ┌──────────────────────────┐
                                              │  Settled position state   │
                                              │  MPTokenIssuanceID: X     │
                                              │  Vault: V, Yield: 4.2%    │
                                              └──────────┬───────────────┘
                                                         │
                  ┌──────────────────────────────────────┼──────────────────────────────────────┐
                  ▼                                      ▼                                      ▼
        ┌──────────────────┐                  ┌──────────────────┐                  ┌──────────────────┐
        │ xrpl-builder MCP │                  │ payment-skill    │                  │ XLS-x402 demo    │
        │ tool:            │                  │ wrapper:         │                  │ at *.phamnim.dev │
        │ xrpl_treasury_   │                  │ npx              │                  │ (Substack #14    │
        │ position(agent)  │                  │ @phamnim/n-pay   │                  │  narrates this)  │
        │                  │                  │ treasury init    │                  │                  │
        └──────────────────┘                  └──────────────────┘                  └──────────────────┘
                  │                                      │                                      │
                  └──────────────────────────────────────┼──────────────────────────────────────┘
                                                         ▼
                                          ┌──────────────────────────────┐
                                          │  arb-loop EVM mirror         │
                                          │  (same agent, Permit2 sig,    │
                                          │   USDC.e on Arbitrum,         │
                                          │   bridges via Wormhole NTT    │
                                          │   to XRPL → same loop)        │
                                          └──────────────────────────────┘
```

### 2.3 What each product contributes

| Product | Contribution to the demo | New code | Existing code re-used |
|---|---|---|---|
| **n-payment SDK** | The whole rail. v0.26 ships the MPT primitive that's the load-bearing layer. | `src/xrpl/mpt.ts` (~280 LOC, planned for Sep 7) + 2 new methods on `vault.ts` | `client.ts`, `payments.ts`, `swap.ts` (XLS-547), `treasury.ts`, `oracle.ts`, `connection.ts`, `wallet.ts` (all 9 files) + `adapters/xrpl.ts` |
| **xrpl-builder** | One new MCP tool: `xrpl_treasury_position(agent_addr)` returns position state + yield. Plus `xrpl_lend_into_vault(asset, amount)` to drive the XLS-66d primitive. | 2 new tools (~120 LOC) | the other 23 MCP tools (catalog, etc.) |
| **payment-skill** | One new sub-skill: `treasury` mode. `npx @phamnim/n-pay treasury init --asset USDC --amount 100 --target tbills`. | `treasury/skill.md` + entrypoint (~80 LOC) | the existing skill scaffold |
| **XLS-x402-on-XRPL** | This demo IS the reference implementation cited in the standard. Provides the worked example for the Memo + receipt + AMM-routing sections of the spec. | spec doc updates (~600 lines) | the v1 draft from 2026-06-11 |
| **\*.phamnim.dev** | New site: `xls-x402-mpt.phamnim.dev` — paste an XRPL address, see live treasury position + yield, "trade with this agent" button via x402. | new Vercel deploy (~400 LOC TSX) | the same template as `x402.phamnim.dev` and `amm-v2.phamnim.dev` |
| **OpenX** | New agent listing: *Agentic T-bill yield calc* at $0.50/call. Lighthouse demo for the marketplace. Also: the buyer surface that drives the whole flow. | 1 manifest YAML + 1 backend endpoint (~150 LOC) | the v1 marketplace + concierge + paid-call ledger |
| **arb-loop** | EVM mirror of the same loop — proves portability claim. Buyer signs Permit2 on Arbitrum, USDC.e bridges to XRPL via Wormhole NTT, same loop runs. | 1 cross-chain adapter on `arb-loop` runner (~250 LOC) | full v0.0 spec (Jul 15 ship) |
| **OpenLoop** | Optional: same loop runs as a multi-iter Sui-native job. Day-3 ride-along, not blocking. | 1 cross-chain adapter Move call (~200 LOC) | full v1 spec (Jul 30 ship) |
| **Kinetic** | Optional: a "T-bill yield prediction card" — swipe to bet on the next 30-d yield curve. **Defer to v3.2 post-Aug.** | n/a | n/a |
| **bd-team** | Substack #14 + Vietnamese tutorial Week 6 + DM templates to t54 + XRPLF + DTCC + 50+ DTCC participants reference list. | 4 markdown files (~800 lines) | research workspace |

### 2.4 The "first-and-only" claims this demo locks

1. **First agentic SDK with full XRPL agentic-treasury loop** — RLUSD ↔ MPT ↔ XLS-66d vault auto-composing in production code, not just spec.
2. **First XLS-x402-on-XRPL reference implementation cited in xrpl.org/docs/agents** — alongside (not replacing) t54's facilitator.
3. **First cross-chain agentic-treasury-loop** — same loop runs on Sui (via OpenLoop adapter) and Arbitrum (via arb-loop adapter), proving the rail-portability claim.
4. **First marketplace listing whose underlying compute is RWA-yielding** — OpenX seller earns the per-call royalty AND the buyer's idle balance accrues yield while the call is in flight.

---

## 3 · Sprint slot — where this lands in the calendar

The integrated demo is a **ride-along** on the already-locked v0.26 MPT sprint (Sep 1-7), not a new sprint. Here's the day-by-day:

| Day | Existing v0.26 task | Ride-along demo task | Hours |
|---|---|---|---|
| **Wed Jun 17** | (none — v0.26 sprint hasn't started) | C-1 CI test against xrpld v3.2.0 + I-8 landing-page copy update | 3 h |
| **Thu Jun 18** | (none) | I-1 t54 interop note draft | 4 h |
| **Mon Jun 22** | (none) | I-6 DM @xrpl_commons + I-2 substack #14 outline | 2 h |
| **Tue Jun 23** | (none) | I-2 Substack #14 publish | 1 h |
| **Wed Jun 24** | (none) | I-3 DTCC outreach deck refresh | 1 h |
| **Mon Sep 1** | v0.26 PRD-A: `src/xrpl/mpt.ts` core | also build the `xrpl-x402-mpt` demo backend on top | +3 h on top of 6 h |
| **Tue Sep 2** | v0.26 PRD-B: vault.ts → MPT issuance | drive the demo wire — `treasury.lendIntoVault(mpt)` path | +2 h |
| **Wed Sep 3** | v0.26 PRD-C: AMM v2 routing in swap.ts | reuse for demo's RLUSD→tbill leg | 0 h marginal |
| **Thu Sep 4** | v0.26 PRD-D: x402 envelope w/ MPT asset | demo's payment leg lands here | 0 h marginal |
| **Fri Sep 5** | v0.26 release docs | + xls-x402-mpt.phamnim.dev deploy + Substack #15 (release post + Vietnamese tutorial) | +5 h |
| **Sat Sep 6** | smoke tests | + arb-loop EVM mirror adapter | +6 h |
| **Sun Sep 7** | v0.26.0 npm publish + grant submissions (Wave 9 alpha submitted Aug 25) | demo goes live, DM blast: t54 + Vito Tumas + Mastercard DevRel + DTCC participants list (50+ orgs) | +3 h |

**Marginal effort across the demo: ~30 h** (vs 32 h estimate above; tighter because PRDs C and D are demo-aligned by design).

**Total v0.26 sprint hours:** ~52 h (locked) **+ 30 h ride-along = 82 h** Sep 1-7. Avg 11.7 h/day. **Tight** — need a Sun Sep 7 buffer day.

---

## 4 · Gstack score for the ride-along

15-frame self-score for the integrated demo specifically (not v0.26 in general):

| Frame | Score | Why |
|---|---|---|
| F1 cash-flow > narrative | 3/3 | $0.50/call OpenX listing demo + DTCC outreach hook ($25 K-$200 K weighted enterprise pilot) |
| F2 convergence | 3/3 | 7 unlocks active today, all touched by this demo |
| F3 only-X | 3/3 | First agentic SDK with MPT + XLS-66d + AMM v2 + x402 composing in one wire |
| F4 leader-in-growing-space | 3/3 | XRPL agentic + RWA tokenization both growing >100 % YoY |
| F5 anti-establishment auth. | 2/3 | XLS-x402-on-XRPL not yet voted-in; we're authoring not yet authored |
| F6 reflexive loop | 3/3 | Buyer's idle balance accrues yield → buyer pays more calls → seller earns more royalty |
| F7 tail optionality | 3/3 | Cross-chain ride to OpenLoop (Sui) + arb-loop (EVM) is the L4 portability claim |
| F8 burden-of-proof inverted | 3/3 | The demo IS the proof — no white-paper-only claims |
| F9 structural forcing | 3/3 | DTCC Jul soft-launch (6 weeks out) + Mastercard AP4M + RLUSD $1.64B all force the timing |
| F10 convenience moat | 3/3 | One `npx` command (payment-skill) installs the whole loop |
| F11 composability | 3/3 | Composes all 10 products by design |
| F12 contrarian-defensible | 3/3 | Forking requires 6 protocol-level integrations (XLS-65, XLS-66d, XLS-89 MPT, XLS-547 AMM v2, x402, ERC-8004) |
| F13 low-float | 2/3 | RLUSD float is $1.64B — not low — but tokenized-T-bill float on XRPL is still <$500M (low-float side bet) |
| F14 rebalancing | 3/3 | Same code path on n-payment SDK works on 6 RLUSD chains today (XRPL + 5 EVM via Wormhole NTT); rebalance trivial |
| F15 distribution moat | 3/3 | OpenX listing + Substack + Vietnamese tutorial + xrpl-builder MCP catalog + payment-skill npm registry — 5 distribution surfaces |

**Aggregate: 43 / 45.** Workspace 2nd-tier, ties Venice v0.27 + arb-loop heavy + MPT P4 demo. Pessimistic floor 38/45 if t54 interop note is rejected from xrpl.org/docs PR + Wave 9 application slips.

---

## 5 · The reverse view — what we *do not* build today

To stay disciplined, three things explicitly NOT in scope:

1. **Authoring XLS-66d-related amendments ourselves** — we're a consumer of the formal-verified spec, not a co-author. Comment on the XLS thread once the demo ships, but don't gate the demo on protocol-level authorship.
2. **Pioneering XLS-0101 ContractCall** — per the 2026-06-15 smart-contract builder analysis, S2 is at 37/45 (just shipped Apr 6 2026); we monitor for 90 d, then decide. Today's demo does NOT depend on it.
3. **Solidity dApp on XRPL EVM Sidechain (S4)** — moat is liquidity, not VM; we cite arb-loop as the EVM-side proof and don't dual-build.

---

## 6 · The single decision today (Tue Jun 16)

**Approve or veto:** start the ride-along plan above tomorrow Wed Jun 17 with the 3-h C-1 + I-8 slot, on the explicit understanding that the rest lands inside the locked v0.26 sprint Sep 1-7 plus 6 h of pre-sprint substack/DM work spread Jun 18 – 24.

| Option | Outcome |
|---|---|
| **Approve** (default-to-action) | Start Wed Jun 17. Net cost ~3 h this week, ~30 h ride-along Sep 1-7. Closes 6/8 Important findings + the 1 Critical-adjacent. |
| **Defer ride-along** | Just take the 3-h C-1 + I-8 slot Wed; revisit ride-along when v0.26 sprint starts Sep 1. Risk: Sep 1 sprint is locked at 52 h; adding 30 h then is harder than starting now. |
| **Veto** | Just do C-1 (CI test, 2 h) + DM-1 to @xrpl_commons (1 h Mon Jun 22). Findings I-1/2/3/5/7 lapse this cycle. |

**Recommendation: Approve.** The work is small, decomposable, fits inside existing slots, and the demo is the shape of the win we've been building toward across 5 prior XRPL sessions.

---

## 7 · Locked one-line

> *"Today's 9 findings turn into one ride-along demo that composes all 10 active products into the first end-to-end XRPL agentic-treasury loop — buyer agent on OpenX → n-payment SDK v0.26 → t54 x402 facilitator wire → XLS-547 AMM v2 → XLS-89 MPT issuance → XLS-65 vault + XLS-66d lending → xrpl-builder MCP exposure → payment-skill npx wrapper → cross-chain mirror on arb-loop + OpenLoop → live demo at xls-x402-mpt.phamnim.dev — shipping Sun Sep 7 alongside v0.26.0, four weeks after DTCC's July soft-launch and seven weeks before Swell + Apex Oct 27-29 NYC."*
