# 01 — Tequ deep-dive (the playbook to copy)

> Who Tequ is, what he ships, why his pattern works on XRPL specifically, and the one-to-one mapping from Tequ's artifacts to our equivalents. This is the load-bearing reference for the rest of the session — the three anchors in PRDs 05/06/07 are derived directly from this mapping.

## Who Tequ is

| Field | Value |
|---|---|
| Name | tequ ({X}🪝) |
| GitHub | [tequdev](https://github.com/tequdev) |
| X (Twitter) | [@_tequ_](https://x.com/_tequ_) |
| Personal site | [tequ.dev](https://tequ.dev/) |
| Self-described role | "XRP Ledger Protocol Ecosystem Developer" |
| Location | Japan |
| X joined | September 2017 |
| Followers (as of 2026-06-11) | 4 834 |
| Posts | 9 504 |
| Following | 517 |
| GitHub repos | 171 |
| GitHub followers | 83 |
| GitHub orgs | **XRPLF** (the canonical XRPL standards/code org) **+ Xahau** (XRPL sidechain) |

Tequ is **the** indicator-citizen for the XRPL community — a non-Ripple-employee developer who has earned a seat at the protocol level through a multi-year compounding loop of small, focused contributions.

## What Tequ ships

### Pinned GitHub repos (5)

1. **[XRPSwap](https://github.com/tequdev/XRPSwap)** — XRP Ledger token swap UI (TypeScript)
2. **[xrpl-wallet-standard](https://github.com/tequdev/xrpl-wallet-standard)** — XRP Ledger wallet library based on XLS-72d (TypeScript, **12 stars / 6 forks**) — a *standard reference implementation*
3. **[jshooks-template](https://github.com/tequdev/jshooks-template)** — XRPL JS Hooks templates with test code (TypeScript, 3 stars) — public template
4. **[hooks-schema](https://github.com/tequdev/hooks-schema)** — ABI standard for XRP Ledger Hooks (TypeScript, 2 stars)
5. **[chooks-template](https://github.com/tequdev/chooks-template)** — XRPL Hooks C templates with test code (C) — public template

### Standards authored

- **[XLS-30d — Native AMM proposal](https://github.com/XRPLF/XRPL-Standards/discussions/78)** (Jun 30 2022) — became the **canonical AMM amendment** that's now enabled on mainnet. This is the single most important credit on Tequ's record: he authored an XLS that became canonical XRPL.

### Protocol-level contribution (rippled C++)

- **NFTokenMintOffer amendment** (announced Feb 15 2025) — Tequ's **first** feature implementation in `XRPLF/rippled` (C++). His tweet: *"This is my first feature implementation in the XRP Ledger! It's also the first time I've written C++ since briefly experimenting with it for a few hours back in university."* The amendment was activated on mainnet via the standard governance process.

### Personal-domain utility cluster (`*.tequ.dev`)

| URL | What it does | Launched |
|---|---|---|
| **xrpl-tax.tequ.dev** | Outputs XRPL transactions in [Cryptact](https://www.cryptact.com/) format for Japanese tax filing | Sep 2021 |
| **jed.tequ.dev** | Real-time monitor of [Jed McCaleb](https://en.wikipedia.org/wiki/Jed_McCaleb)'s XRP balance (FUD-control utility — community used it to track when Jed's release would complete) | Dec 2020; reached 0 on Jul 17 2022 |
| **trustline-checker.tequ.dev** | Trust line validity checker (built with @ShiningMan0925 / Honda-san; flags scam or inactive issuers in red/yellow) | Dec 2021 |
| **xrpeasynft.com** | Japan-focused XRP Ledger NFT issuance + marketplace, **0% platform fee** | Oct 2022 |

Each utility solves **exactly one** specific pain for one specific user segment. None tries to be a platform. None has a token. None has a freemium tier — they're public goods.

### Native-language tutorial output (40+ posts)

Tequ writes in **Japanese first** on three platforms:
- **[Zenn](https://zenn.dev/tequ)** — primary technical platform (28+ posts)
- **[Qiita](https://qiita.com/tequ)** — secondary technical platform (10+ posts)
- **[Note](https://note.com/tequ)** — long-form / op-ed (4+ posts)

Topic coverage from the index at tequ.dev:
- Ledger types inside an XRPL node
- Offline transaction verification
- rippled 2.0.0 release notes
- DEX candlestick data
- Multi-Purpose Tokens (MPT)
- Special transaction costs
- Clawback feature
- Hooks (basic code + transaction reading)
- XRPL public APIs (rippled vs Clio)
- Amendments lifecycle / activation
- Xahau Network introduction (giant thread)
- Transaction codes
- Local-node testing setup
- Payment channels
- Evernode contract tutorial
- DID feature
- Transaction fees
- Transaction metadata
- Consensus deep-dives (multiple posts)
- Account metadata
- First-class objects
- Fee voting
- Account recovery
- Node setup / update guides (2023 edition)
- Order book usage
- Reserve requirements
- Payment functionality
- Clio API beta release coverage
- NFT mistakes (anti-pattern catalog)
- IOU / XRPL token explainers
- Account blackholing
- XLS-20 / XLS-14 (NFT standards)

The pattern: **deep, dry, accurate, technical** — no marketing. Each post is a reference page that future XRPL developers will Google and find.

## The signature loop (what makes the playbook work)

```
       ┌───────────────────────────────────┐
       │  1. Identify a small, specific    │
       │     XRPL developer/user pain      │
       └─────────────┬─────────────────────┘
                     │
                     ▼
       ┌───────────────────────────────────┐
       │  2. Ship a focused tool that       │
       │     solves it (one URL, one        │
       │     answer, no platform ambition)  │
       └─────────────┬─────────────────────┘
                     │
                     ▼
       ┌───────────────────────────────────┐
       │  3. Write a Japanese-language     │
       │     tutorial documenting the      │
       │     primitive, citing the tool    │
       └─────────────┬─────────────────────┘
                     │
                     ▼
       ┌───────────────────────────────────┐
       │  4. Each tool + tutorial earns    │
       │     a small slice of community    │
       │     reputation; reputation        │
       │     compounds                     │
       └─────────────┬─────────────────────┘
                     │
                     ▼
       ┌───────────────────────────────────┐
       │  5. After ~5 years of compounding,│
       │     author an XLS standard that   │
       │     formalizes a primitive you've │
       │     been using in your tools      │
       │     (XLS-30d Native AMM)          │
       └─────────────┬─────────────────────┘
                     │
                     ▼
       ┌───────────────────────────────────┐
       │  6. Get added to XRPLF + Xahau   │
       │     orgs based on body of work    │
       └─────────────┬─────────────────────┘
                     │
                     ▼
       ┌───────────────────────────────────┐
       │  7. Land first rippled C++ patch  │
       │     (NFTokenMintOffer); now you   │
       │     can change XRPL without       │
       │     Ripple                        │
       └───────────────────────────────────┘
```

His own framing of this outcome (Dec 2 2024 tweet): **"We can change XRP Ledger without Ripple😂"** — the literal "anti-establishment authenticity" frame from Gstack's F5.

## The five characteristics that make Tequ's playbook reproducible

1. **Small, specific tools** — never a platform. Each tool is sub-1 000 LOC, fits in a single Vercel deployment, has zero token economics.
2. **Native-language first** — Japanese for Tequ, but the *principle* is what works. He owns the Japanese-language XRPL search-engine surface area completely. Vietnamese-language XRPL surface area is *empty* today.
3. **Standards authorship** — XLS-30d was a 2022 proposal that took 2 years to become canonical. Tequ wrote it once and the community ratified it. Standards last forever; tools age.
4. **Cross-network membership** — both XRPLF + Xahau orgs. He doesn't pick a side; he's a citizen of both. We should target the same.
5. **Patience compounds** — 9 years (2017 → 2026). Most playbooks demand outcome in 90 days. Tequ's outcome is 9 years of reputation. We can compress to 90 days because we already have **30 days of artifacts** + the 2026 distributed funding shift opens a faster lane than 2017 did.

## One-to-one mapping: Tequ artifacts → our equivalents

| Tequ artifact | Type | Our planned equivalent | Anchor | Source code |
|---|---|---|---|---|
| `xrpl-tax.tequ.dev` | Personal-domain tax tool | `rlusd-calc.phamnim.dev` (RLUSD trust-line + multi-chain cost calculator) | B | New, ~250 LOC TS + ~150 LOC frontend |
| `jed.tequ.dev` | Real-time on-chain monitor | (not relevant — Jed-specific moment is over) | – | – |
| `trustline-checker.tequ.dev` | Trust-line scam-check | (subsume into `rlusd-calc.phamnim.dev`) | B | – |
| `xrpeasynft.com` | NFT marketplace | (out of scope; not our product line) | – | – |
| `XLS-30d` (Native AMM) | XLS standards proposal | **XLS-x402-on-XRPL** (agentic paid-tool envelope) | **A** | Discussion thread on `XRPLF/XRPL-Standards`; reference impl in n-payment v0.25 |
| `NFTokenMintOffer` (rippled C++) | First C++ patch | **One small rippled C++ patch by Day 90** (likely Clio API field exposure or amendment helper) | C1 | New, ~200 LOC C++ + tests |
| `XRPSwap` | Token swap UI | `amm-v2.phamnim.dev` (curve simulator + visualizer) | B | New, ~400 LOC TS + frontend |
| `xrpl-wallet-standard` (XLS-72d ref impl) | Standard reference impl | n-payment v0.25 reference impl of XLS-x402-on-XRPL | A | Existing repo; new code in `n-payment/src/xrpl/x402.ts` |
| `jshooks-template` | Hooks template (JS) | (out of scope v0.1; logged for v0.2 with Hooks ABI extension) | – | – |
| `hooks-schema` | Hooks ABI standard | Future: `xrpl-x402-abi` schema (composes XLS-x402 with Hooks for Xahau-side execution) | A v0.2 | – |
| `chooks-template` | Hooks template (C) | (out of scope v0.1) | – | – |
| 40+ Japanese posts on Zenn/Qiita/Note | Native-language tutorial corpus | **12 Vietnamese tutorials** on phamnim.substack.com + Notion mirror over 90 days | C2 | New, ~12 000 words |
| Member of XRPLF + Xahau | Org membership | **Apply to both by Day 90** | A+B+C compounding | – |

## What we already have that Tequ didn't have at year 1-2

This is the asymmetry that lets us compress 9 years to 90 days:

| Asset | Tequ year 1-2 (2017-2018) | Pham year 0 (2026-06) |
|---|---|---|
| Production SDK with shipping XRPL surface | None | n-payment v0.23.0 (36 versions, ~765 weekly npm downloads, 9 XRPL files in `n-payment/src/xrpl/`) |
| Public OSS proof-of-work | A few small repos | xrpl-builder (23 MCP tools), xrpl-cli-ng (270-commit fork), payment-skill (npm), n-payment |
| Native-language audience | None (had to build Zenn presence from scratch) | phamnim.substack.com + OverGuild HCMC + Cardano Vietnam Builder Series #1-#8 |
| Distributed-funding window | None (Ripple ran everything) | Ripple's June 2026 distributed funding announcement |
| Live agentic-AI section on xrpl.org | None | `xrpl.org/docs/agents/agentic-transactions` (live) |
| Existing community OSS template (XLS proposal format) | None | XLS-30d through XLS-547 already in repo as templates |
| Standards-grade x402 work referenced | None (x402 didn't exist) | n-payment x402 adapter in production + 30-day version history |

Each row is **one less unknown** between us and earning XRPLF org membership.

## What Tequ does that we shouldn't copy

Honest list of patterns that don't fit our context:

| Pattern | Why we shouldn't copy |
|---|---|
| Single-handed work | We have a full product portfolio (n-payment + OpenX + OpenLoop + arb-loop + Kinetic). Solo focus on XRPL exclusively would starve the rest. |
| 9-year horizon | Markets move faster now. Distributed funding + XLS-547 momentum + agentic-AI window are time-bounded. |
| No commercial product | We have n-payment as a commercial SDK; OpenX as a marketplace. XRPL contributions feed both. |
| Japanese-only language | Vietnamese is the analogue, but we should ALSO ship English secondary versions for global reach. Tequ doesn't translate; we should. |
| No paid product | We can monetize tools (`*.phamnim.dev`) via paid-MCP catalog — Tequ's model is pure public-good; ours is freemium. |

## What Tequ's quote tells us

> *"We can change XRP Ledger without Ripple😂"* — @_tequ_, Dec 2 2024

This is the mission statement of an ecosystem citizen. Three reads:

1. **Operationally:** Ripple is one validator and one proposer; the network governance is community-controlled. Anyone can write an amendment.
2. **Politically:** the XRPL community has a tradition of resisting Ripple-monopoly framing. Tequ leans into it (the 😂 is performative).
3. **Strategically for us:** the gap between "Ripple's roadmap" and "what the community needs" is the gap that contributors fill. **XLS-x402-on-XRPL is exactly that gap** — Ripple's official response to agentic AI is the documentation page; the *standard* underneath is undefined. We fill it.

## How we use this deep-dive in the rest of the session

- `04-contribution-lanes-brainstorm.md` ranks 10 candidate lanes; the 3 anchors A/B/C come directly from the artifact mapping table above
- `05-anchor-A-xls-x402-on-xrpl.md` describes the XLS authorship in detail (mirrors XLS-30d's lifecycle)
- `06-anchor-B-tequ-style-utility-cluster.md` describes the 3-tool MVP at `*.phamnim.dev` (mirrors the 4 utilities at `*.tequ.dev`)
- `07-anchor-C-rippled-cpp-and-vietnamese-tutorials.md` describes both sub-anchors (mirrors NFTokenMintOffer + the Zenn/Qiita post stream)
- `08-90-day-pipeline-and-named-prs.md` sequences the work week-by-week, citing target repos and PR titles
- `09-pre-mortem-and-self-review.md` stress-tests the Tequ-comparison: where the playbook breaks for us, what we mitigate

## Critical insight (the single sentence)

> *Tequ is the proof that the XRPL community will accept a non-Ripple-employee developer at the protocol level **if and only if** they earn it through a multi-year compounding loop of focused tools + native-language content + standards authorship + occasional protocol patches. The 2026 distributed funding shift compresses the loop window from years to months for anyone with existing artifacts — and we have the existing artifacts.*
