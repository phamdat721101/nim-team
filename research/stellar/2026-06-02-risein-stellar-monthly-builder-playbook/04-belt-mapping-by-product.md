# 04 — Per-Product Belt Mapping (Concrete Deliverables)

**Generated:** 2026-06-02
**Lens:** `/sprint-plan` (Gstack)

---

## TL;DR

Three products, six belts each, mapped to concrete artifacts that *also* satisfy SCF Build Award tranche requirements. n-payment leads the cohort (already at de-facto Yellow-Blue Belt thanks to v0.19 Stellar source code). OpenX and Kinetic start at White Belt for the Stellar tier specifically.

---

## A. n-payment (Open-Source Track) — already at Yellow-Blue Belt

### Why n-payment is ahead

Per [`02-n-payment-mcp-anatomy.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/02-n-payment-mcp-anatomy.md), n-payment v0.19 already ships:
- `src/stellar/session.ts` — Stellar Session payment channels
- `src/stellar/channels-client.ts` — OpenZeppelin Channels integration
- `src/stellar/trustless-work.ts` — Trustless Work escrow
- `StellarX402Adapter`, `StellarMppAdapter`, `KeypairStellarSigner`, `FreighterStellarSigner`

All Soroban-native, all MIT-licensed, all on a public GitHub. **Risein's White and Yellow Belt are already complete.**

### The 12-week n-payment belt progression

| Week | Belt | Deliverable | SCF tranche equivalence |
|---|---|---|---|
| 1-2 | **White Belt** ✅ | Stellar dev env + Soroban contracts deployed (already shipped in v0.19) | (pre-application) |
| 3 | **Yellow Belt** | Refactor `src/stellar/session.ts` for production. Multi-wallet event flow tested. | SCF #44 application Week 1 evidence |
| 4-5 | **Blue Belt** | `mcp.n-payment.dev/stellar` MVP deployed to testnet. 10 paid agent calls flowing through Stellar Session. Mentor approval = SCF #44 application accepted. | SCF #44 awarded; Tranche 0 (10%) released |
| 6-7 | **Black Belt** | 100+ paid calls settled. 5 reference paid MCP servers deployed. Demo video posted. | Tranche 1 — MVP review (20%) |
| 8-9 | **Purple Belt** | Stellar mainnet deployment. ERC-8004-compatible identity registry on Stellar. Sub-cent unit-economics demoed publicly. | Tranche 2 — Testnet review (30%) |
| 10-11 | **Black Belt — Infinite** | UX-readiness validated. Onboarding flow live. Documentation site at `docs.n-payment.dev`. | Tranche 3 — Mainnet + UX (40%) |
| 12 | Synthesis | Public Stellar Agentic Stack reveal post. Open-Source Track repo PRs to `stellar/soroban-examples` adding payment-channel reference impl. | SCF #44 complete; SCF #45 application opens |

### Open-Source Track contribution targets

Per the Risein program's Open-Source Track ("7-10 issues to track"), n-payment can simultaneously contribute to canonical Stellar repos:

| Upstream repo | What we contribute |
|---|---|
| `stellar/soroban-examples` | Payment-channel reference impl using `one-way-channel` |
| `stellar/js-stellar-sdk` | Client-side payment-channel helper APIs |
| `OpenZeppelin/stellar-contracts` | Generalized x402-on-Stellar reference contract |
| `trustlesswork/sdk` | n-payment integration sample |

---

## B. OpenX (Builder Track) — starts at White Belt for Stellar tier

### Why OpenX needs to start fresh on Stellar

Per [`research/openx/`](../../openx/), OpenX v3 is dual-tier (Standard EVM + Trustless Sui). The Stellar tier is a PRD-stage swap of `PayRouter` chain config + redeploy. **No Stellar deployment exists yet.**

### The 12-week OpenX belt progression

OpenX SCF #45 deadline is ~July 26, so the OpenX cycle starts ~6 weeks after n-payment. Sequence:

| Week (relative) | Belt | Deliverable | SCF/cohort note |
|---|---|---|---|
| 0-1 | **White Belt** | Stellar dev env, Soroban CLI installed; create OpenX-Stellar GitHub branch | Cohort registration / SCF #45 Interest Form (Jul 12) |
| 2 | **Yellow Belt** | First Soroban smart contract for brain-access-control deployed to testnet | Build Award submission window |
| 3-4 | **Blue Belt** | OpenX-Stellar MVP — 1 reference brain published, 10 paid queries flowing through n-payment Stellar Session integration. Mentor approval. | SCF #45 awarded |
| 5-6 | **Black Belt** | 100+ paying queries; 10 brains live; Trustless Work escrow integrated for buyer-protected queries; demo video | SCF #45 Tranche 1 |
| 7-8 | **Purple Belt** | Stellar mainnet deployment; per-brain Walrus Sites equivalent (or simpler hosted page); 5 publishers active | SCF #45 Tranche 2 |
| 9-10 | **Black Belt — Infinite** | UX-readiness validated; onboarding flow; OpenX-Stellar tier public launch | SCF #45 Tranche 3 |
| 11-12 | Synthesis | Cross-product integration: OpenX-Stellar brains queried by Kinetic agents using n-payment Stellar Session. Public stack reveal. | SCF #46 application opens |

### What makes OpenX-Stellar a strong Builder Track entry

- **Existing building blocks integration** = Integration Track for SCF + Builder Track for Risein (both reward "you didn't reinvent")
- **Direct Stellar primitive usage** = Soroban + Trustless Work + Stellar payments
- **User-onboarding metric** = brains-published × paying-queries — measurable, demoable
- **Cross-product story** = OpenX uses n-payment Stellar Session = compounding ecosystem narrative

---

## C. Kinetic (Builder Track) — starts ~12 weeks after n-payment

### Why Kinetic is sequenced last

Per the cross-product synthesis ([`../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/`](../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/)), Kinetic's June-July priorities are Hyperliquid rail #6 + xStock cards. Kinetic-on-Stellar starts after those land, around Week 9 of the n-payment cycle.

### The 12-week Kinetic belt progression

Aligned to SCF #46 (~Sept 6 deadline):

| Week (relative) | Belt | Deliverable | SCF/cohort note |
|---|---|---|---|
| 0-1 | **White Belt** | Soroban dev env for Kinetic; canonical fork of `SomniaSignalAgent.sol` design notes for Soroban port | Cohort/Interest Form |
| 2 | **Yellow Belt** | First Soroban verdict-registry contract deployed to testnet; emits 10 sample verdicts | Build Award submission |
| 3-4 | **Blue Belt** | `KineticStellarSignalAgent` MVP deployed; 100 verdicts emitted; 1 paying counterparty agent demonstrated; mentor approval | SCF #46 awarded |
| 5-6 | **Black Belt** | 1000+ verdicts; 5+ paying counterparties; Soroswap routing for verdict-driven execution; ERC-8004 reputation registry on Stellar | SCF #46 Tranche 1 |
| 7-8 | **Purple Belt** | Mainnet deployment; verdict-bond contracts (provider stakes on verdict, slashed if wrong); 10+ verdict providers | SCF #46 Tranche 2 |
| 9-10 | **Black Belt — Infinite** | UX-readiness; subscription tiers for B2B verdict consumers; full Kinetic-on-Stellar product live | SCF #46 Tranche 3 |
| 11-12 | Synthesis | Tri-product Stellar Agentic Stack mainnet showcase: n-payment + OpenX + Kinetic all live, interlinked. Joint Stellar SCF Demo Day pitch. | Demo Day, post-launch growth pathway |

### Why Kinetic on Stellar wins Builder Track

- **5,816 resolved predictions @ 60.8% accuracy** = the moat metric (not portable in <12 months)
- **Verdict-marketplace pattern** is **net-new on Stellar** — no analog
- **Cross-rail story** = same pattern shipped on Somnia + ValueChain + Hyperliquid + Stellar = ecosystem thesis writ large
- **Builder Track rewards** scale to user-count; Kinetic's verdict-consumer agents are inherently scalable

---

## D. The unified 12-week milestone calendar (all 3 products visible)

Reading horizontally = a single week's work across all 3 products.

```
Week    n-payment           OpenX (lag 6 wks)     Kinetic (lag 12 wks)    Public artifacts
─────   ────────────        ────────────────      ──────────────────       ───────────────
1-2     White Belt ✅       (planning)            (planning)               n-payment intro post; Discord intro
3       Yellow Belt         (planning)            (planning)               First Soroban testnet contract video
4-5     Blue Belt           (planning)            (planning)               n-payment Gateway MVP demo
6       Blue→Black          White Belt OpenX      (planning)               n-payment Black Belt blog post
7       Black Belt          White Belt OpenX      (planning)               OpenX Stellar branch Week 1
8-9     Purple Belt         Yellow→Blue OpenX     (planning)               Tri-monthly recap
10-11   Black-Infinite      Blue→Black OpenX      White Belt Kinetic       n-payment mainnet launch ⭐
12      Synthesis           Black Belt OpenX      Yellow Belt Kinetic      Stellar Agentic Stack reveal
```

By the end of Week 12 (~late August):
- **n-payment** = Black Belt Infinite, mainnet live, SCF #44 Tranche 3 collected
- **OpenX** = Black Belt, MVP+, SCF #45 Tranche 1-2
- **Kinetic** = Yellow Belt, first contract on Stellar testnet, SCF #46 application filed

---

## E. The "Featured Builder" finishing kit

If Risein opens Cohort 2 in August or September, the application materials Pham submits are *already produced* by the karate-belt cadence:

| Risein application field | What we already have |
|---|---|
| GitHub link | Three repos with 12 weeks of monthly milestone PRs |
| Demo video | One per Black Belt promotion (3 total) |
| Public profile | Twitter/X devlog stack + Stellar Discord post history |
| Track choice | n-payment = Open-Source; OpenX or Kinetic = Builder (pick one per Risein's "one track per person" rule) |
| Mentor references | Trustless Work team, OpenZeppelin Channels team, Stellar Ambassador APAC, n-payment SCF alumni status |
| Project impact | Live n-payment mainnet; OpenX MVP; Kinetic testnet; cross-product Agentic Stack story |

This is a **Featured Builder application without writing anything new** — every element comes from the cadence.

---

## F. The single most important action

**Submit one PR per product per week to its canonical GitHub repo, tagged with the belt level achieved.** The PR description includes:
- Belt level (`[Yellow Belt]`, `[Blue Belt]`, etc.)
- Stellar primitive used (Soroban one-way-channel, Trustless Work escrow, etc.)
- Demo link / testnet contract address
- Commit history visible

Three products × twelve weeks = ~36 tagged PRs. This is the public artifact stack that satisfies Risein judging, SCF reviewers, and SCF Pilot delegate referrers simultaneously.

---

## Cross-references

- Risein program teardown (canonical reference): [`01-risein-program-teardown.md`](./01-risein-program-teardown.md)
- Current state (Cohort 2 timing, alternative programs): [`02-current-state-risein-stellar.md`](./02-current-state-risein-stellar.md)
- Top-builder positioning playbook: [`03-top-builder-positioning-playbook.md`](./03-top-builder-positioning-playbook.md)
- SCF v7.0 biggest-grant playbook (the funding twin): [`../2026-06-02-scf-v7-biggest-grant-playbook/`](../2026-06-02-scf-v7-biggest-grant-playbook/)
- Cross-product synthesis (where Hyperliquid sits before Kinetic-Stellar): [`../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/`](../../cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/)
