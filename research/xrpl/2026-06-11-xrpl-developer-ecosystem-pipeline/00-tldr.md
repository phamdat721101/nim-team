# 00 — TL;DR

**Date:** 2026-06-11  ·  **Owner:** Pham  ·  **Methodology:** Gstack (Garry Tan) + brain-skill ingestion + AutoResearch + create-prd skill + writing-plans skill  ·  **Target:** XRPLF + Xahau org membership by Oct 2026 (Day 90)  ·  **Prior work referenced:** n-payment v0.6.0 → v0.23.0 (36 versions, ~765 weekly npm downloads), xrpl-builder (23 MCP tools), xrpl-cli-ng (270-commit fork), payment-skill (npm), 3 Substack XRPL guides, OverGuild HCMC

## The locked sentence (memorize)

> *Tequ proved one developer can change XRP Ledger without Ripple by shipping focused tools, writing in Japanese, authoring **XLS-30d**, and landing **NFTokenMintOffer** in rippled C++. We are the Vietnamese-language analogue with a 30-day proof of work (n-payment v0.6.0 → v0.23.0 + xrpl-builder + xrpl-cli-ng + payment-skill + 3 Substack guides + OverGuild HCMC). The 90-day pipeline: author **XLS-x402-on-XRPL**, ship the **`*.phamnim.dev`** utility cluster, publish **12 Vietnamese tutorials**, and land **one rippled C++ patch** — earning a seat at XRPLF and Xahau orgs through the same loop Tequ ran for 9 years.*

## The single bet

Ripple's June 2026 announcement says it explicitly: *"2026 marks a shift toward a more distributed model where independent organizations, regional hubs, venture partners, and community-led initiatives play a larger role in supporting builders."*

That sentence opens a 90-day window for **non-Ripple ecosystem citizens to author the next wave of XLS standards and capture community-led grants**. Tequ ran this exact loop from 2017-2025 in Japan and ended up:
- Authoring XLS-30d (became canonical AMM)
- Landing NFTokenMintOffer in rippled C++ (Feb 2025)
- Member of both XRPLF + Xahau GitHub orgs
- Owner of 4 widely-used utilities at `*.tequ.dev`

We have the **structural prerequisites** he had at year 1-2 of his journey, compressed to 30 days:
- An SDK with shipping XRPL surface (n-payment v0.23.0 — 36 versions in 30 days, ~765 weekly npm downloads)
- Publicly-documented OSS work (xrpl-builder 23 MCP tools, xrpl-cli-ng 270-commit fork, payment-skill on npm)
- Native-language audience (phamnim.substack.com + OverGuild HCMC + Cardano Vietnam Builder Series #1-#8)
- A live npm-installable proof-of-work (`npx skills add ...`)

Our 90-day pipeline replicates Tequ's loop with **three anchors** chosen to maximize cross-pollination with our existing n-payment / OpenX / OpenLoop products.

## The three anchors (Gstack-locked)

### Anchor A — Author **XLS-x402-on-XRPL** standard (the "be Tequ on standards" move)

**What it is:** A new XLS proposal to formalize the agentic paid-tool envelope on XRPL — analogous to x402 on Base/Solana but Native-XRPL: RLUSD settlement + Phala TEE attestation + AMM v2 routing + ERC-8004-equivalent agent identity, all expressible in a single XRPL transaction memo + on-chain receipt.

**Why it's the killer move:** XLS-547 (AMM Swappable Curves) is already taken by Denis Angell + Roman Thpt; the gap they didn't fill is the **agentic paid-tool envelope**. xrpl.org now has an `/docs/agents/agentic-transactions` section, but the standard underneath is undefined. We have the only SDK with all three primitives wired (n-payment v0.22 RLUSD + v0.24 AMM v2 plan + the existing x402 adapter at `n-payment/src/adapters/x402.ts`). **First author wins.**

**Gstack 44/45** (workspace top-tier; ties Venice v0.27 and OpenLoop's score).

### Anchor B — `*.phamnim.dev` utility cluster (the "be Tequ on utilities" move)

**What it is:** 3 small, focused web tools at our personal subdomain, mirroring Tequ's `*.tequ.dev`:

1. **`x402.phamnim.dev`** — Paid-MCP browser for XRPL (search, filter, "try free" preview, RLUSD price quote). Reuses `xrpl-builder` MCP tools.
2. **`amm-v2.phamnim.dev`** — AMM v2 curve simulator + visualizer (ConstantProduct vs ConcentratedLiquidity vs StableSwap, with live RLUSD pool data once XLS-547 lands).
3. **`rlusd-calc.phamnim.dev`** — RLUSD trust line calculator + cost estimator (multi-chain via our v0.22 Wormhole NTT integration; plus XRPL-native fee + reserve calculator).

**Why it works:** Tequ's pattern — a focused tool that solves one specific developer/user pain — is the cheapest, fastest way to earn community visibility. Each tool is ~50 LOC TS + ~200 LOC frontend; total ~3 days each.

**Gstack 41/45.**

### Anchor C — One rippled C++ contribution + 12 Vietnamese tutorials (the "be Tequ on protocol + content" move)

**What it is:** Two parallel sub-anchors:
- **C1 (rippled C++):** Land one small feature/fix patch in `XRPLF/rippled` — likely a small primitive (additional transaction validator hook, fee field exposure, Clio API field, or amendment-related type definition). Mirrors Tequ's NFTokenMintOffer (his first C++ patch) — small, well-scoped, ships with tests.
- **C2 (Vietnamese tutorials):** 12 Substack/Notion posts in Vietnamese covering: XRPL trust line bootstrap, RLUSD send/receive, AMM v2 swap routing, x402 paid-MCP flow, Hooks tutorial (basic + tx reading), Confidential Transfers (XLS-96), Lending Protocol overview, MPT, DID, agentic-transactions section walkthrough, Clio API, validator setup. **Vietnamese-first** mirrors Tequ's Japanese-first; we already have phamnim.substack.com + OverGuild HCMC distribution.

**Why it works:** C1 is the credibility move that opens XRPLF org membership (Tequ was added after his first C++ patch). C2 is the community move that compounds the audience and provides search-engine surface area (Vietnamese-language XRPL content is virtually empty today).

**Gstack 40/45 (combined; C1 alone scores 38, C2 alone 41).**

## Gstack 15-frame summary (aggregate across 3 anchors)

| # | Frame | A | B | C | Read |
|---|---|---|---|---|---|
| F1 | Cash flow > narrative | 3 | 2 | 2 | XLS authorship → grant flow; utility cluster → ad-supported; tutorials → audience compounding |
| F2 | Convergence | 3 | 3 | 3 | Distributed funding + AMM v2 + agentic-transactions section all open same 60-day window |
| F3 | Asymmetric "only X" | 3 | 3 | 2 | A: only SDK with all 3 primitives wired; B: only Vietnamese personal-domain XRPL cluster; C: one of dozens of community contributors |
| F4 | Leader in growing space | 2 | 2 | 2 | XRPL agentic-AI vertical is small but growing; rises to 3/3 by Day-180 |
| F5 | Anti-establishment | 3 | 3 | 3 | "We can change XRP Ledger without Ripple😂" — Tequ's quote becomes our north star |
| F6 | Reflexive loop | 3 | 3 | 3 | Each anchor feeds the others (tutorial cites tools cite standard cite SDK) |
| F7 | Burden of proof inverted | 3 | 2 | 2 | "Show me an XLS for agentic-paid-tool with all 3 primitives wired" — empty space |
| F8 | Tail optionality | 3 | 2 | 3 | A: XLS authorship leads to standards committee seat; C: rippled C++ contributions compound |
| F9 | Structural forcing | 3 | 2 | 2 | EU AI Act + GENIUS Act + Ripple's distributed shift force community contributors to fill the gap |
| F10 | Convenience moat | 2 | 3 | 2 | B is convenience-led (one URL → one answer) |
| F11 | Composability | 3 | 3 | 3 | Standards + tools + tutorials all compose on XRPL primitives |
| F12 | Contrarian-defensible | 3 | 2 | 2 | A is defensible because first author; B is replicable; C is one of many |
| F13 | Low-float | n/a | n/a | n/a | No new token |
| F14 | Rebalancing | 3 | 3 | 3 | Each anchor rebalances workload; if one slips, others continue |
| F15 | Anti-establishment open-source | 3 | 3 | 3 | All MIT |

**Aggregate:** A 44/45 · B 41/45 · C 40/45 · combined 90-day score 43/45 (workspace 2nd-tier ship-ready, behind only OpenLoop 44/45 + Venice v0.27 44/45).

## What ships in 90 days

| Anchor | What ships | Effort | Window |
|---|---|---|---|
| **A** XLS-x402-on-XRPL | Discussion thread on `XRPLF/XRPL-Standards`, draft markdown spec, reference implementation in n-payment v0.25, 1 community AMA | ~28h | Days 1-30 (draft); Days 31-60 (review); Days 61-90 (amendment proposal if community supports) |
| **B** `*.phamnim.dev` cluster | 3 utilities live on personal subdomain (x402 / amm-v2 / rlusd-calc) | ~22h | Days 1-30 |
| **C1** rippled C++ patch | 1 PR landed on `XRPLF/rippled` (or `XRPLF/clio`) with passing tests | ~30h | Days 31-90 |
| **C2** 12 Vietnamese tutorials | 1 post per week on phamnim.substack.com + Notion mirror | ~24h | Days 1-90 (continuous) |

**Total:** ~104h engineering + content over 90 days = ~1.2h/day average. **Sustainable as a side-channel** alongside OpenLoop (Jul 1-30) + arb-loop (Aug 1-30) sprints. The XRPL pipeline runs in evenings/weekends without consuming the main sprint capacity.

## Day-30 / 60 / 90 KPIs

| Metric | Day 30 (Jul 11) | Day 60 (Aug 10) | Day 90 (Sep 9) |
|---|---|---|---|
| XLS-x402 discussion comments | 5 | 25 | 50+ |
| `*.phamnim.dev` weekly visitors | 50 | 200 | 800 |
| Vietnamese tutorials published | 4 | 8 | 12 |
| rippled C++ PR status | scoped + WIP | submitted | landed (or 2nd round) |
| XRPLF org member status | applied | reviewed | granted (target) |
| Xahau org member status | introduced | applied | reviewed |
| Discord/X mentions on @_tequ_ thread | 0 | 5 | 20+ |
| Wave 9 grant outcome | submitted | reviewed | $25-75K decision |

## 90-day grant + partner pipeline (~$130K weighted cash + sizable in-kind)

| Target | Ask | Window | Probability | Weighted |
|---|---|---|---|---|
| XRPL Grants Wave 9 (XLS-x402 reference impl) | $50K | D+30 submit | 50% | $25K |
| Ripple Ventures (n-payment v0.24 + XLS-x402 portfolio) | $150K | D+60 | 25% | $37.5K |
| XRPLF community grant (utility cluster + tutorials) | $25K | D+45 | 40% | $10K |
| Xahau Foundation grant (Hooks ABI extension to agentic) | $25K | D+60 | 35% | $8.75K |
| Tequ-style co-marketing (cross-post our standards proposal) | in-kind only | D+30 | 60% | – |
| Apex Hackathon judge or speaker slot 2027 | in-kind only | D+90 | 50% | – |
| Doppler Finance partner DM (uses our AMM v2 + RLUSD) | $25K commercial | D+45 | 30% | $7.5K |
| Cross-product n-payment XRPL pull-through | $10K (sub-grant from main pipeline) | D+60 | 50% | $5K |
| Enterprise XRPL pilot (regulated industry, paid-MCP gateway) | $50K MRR | D+90 | 15% | $90K (annualized) |
| **Total weighted cash floor** | | | | **~$93K** |
| **Total weighted (incl. annualized pilot)** | | | | **~$183K** |

## Why ship now (the convergence window)

Six things landed in the same 60-90-day window:
1. **Ripple's June 2026 distributed funding announcement** — Ripple is explicitly shifting away from being the central funding/coordination body
2. **XLS-547 (AMM Swappable Curves)** in draft by Angell + Thpt — proves community-led XLS authorship is actively being accepted
3. **Lending Protocol open for voting** — single-asset vaults, fixed-term loans
4. **Confidential Transfers (XLS-96)** in development
5. **`xrpl.org/docs/agents/agentic-transactions`** section is now live — the org is officially blessing agentic-AI-on-XRPL as a vertical, but no XLS underneath yet
6. **xrplgrants.org Wave 9** open

Window closes when AgentCash, BlockRun, Coinbase MCP, or another XRPL-friendly entrant authors XLS-x402-equivalent first. We have ~30-60 days first-mover.

## What this session does NOT do

- ❌ Ship code (this is the spec package; engineering follows post-lock; per-anchor PRDs in `05-`, `06-`, `07-`)
- ❌ Replace the n-payment SDK roadmap (sister topic; both progress in parallel; XRPL anchor A's reference implementation lands in n-payment v0.25 or v0.26)
- ❌ Cover Hooks-only contributions in depth (Xahau-specific work is logged for v0.2)
- ❌ Cover Apex Hackathon 2027 prep (logged for Day-90+ once we have credibility)
- ❌ Cover xrpl-builder full graduation/donation playbook (logged as v0.2 follow-on; v0.1 keeps it in our own GitHub)

## Day-1 measure of success

After Day 1:
- Topic + session folder live in bd-team workspace
- 3 anchors locked
- Discord intro post drafted in `XRPL Devs` channel: "Hi, I'm Pham, building n-payment SDK. Going to write up an XLS for agentic paid-tool envelope on XRPL — feedback wanted."
- One DM sent to @_tequ_ + Denis Angell + Roman Thpt + 3 XRPLF maintainers introducing the work and the Tequ-inspired playbook

After Week 1:
- XLS-x402 discussion thread opened on `XRPLF/XRPL-Standards` with skeleton proposal
- `x402.phamnim.dev` deployed with 3 paid-MCP entries
- 1 Vietnamese tutorial published

If those three artifacts ship by July 18, this session is a hit.

## Sub-PRD index

| PRD | File | Maintainer-skill |
|---|---|---|
| Anchor A — XLS-x402-on-XRPL standard | `05-anchor-A-xls-x402-on-xrpl.md` | Standards authoring + spec writing |
| Anchor B — `*.phamnim.dev` utility cluster | `06-anchor-B-tequ-style-utility-cluster.md` | Frontend TS + Next.js + Vercel |
| Anchor C — rippled C++ + Vietnamese tutorials | `07-anchor-C-rippled-cpp-and-vietnamese-tutorials.md` | C++ + content writing |
| Brainstorm + scoring | `04-contribution-lanes-brainstorm.md` | Gstack methodology |
| 90-day pipeline | `08-90-day-pipeline-and-named-prs.md` | Ops + comms |
| Pre-mortem | `09-pre-mortem-and-self-review.md` | Self-review |

## Recap: the locked sentence

> *Tequ proved one developer can change XRP Ledger without Ripple by shipping focused tools, writing in Japanese, authoring **XLS-30d**, and landing **NFTokenMintOffer** in rippled C++. We are the Vietnamese-language analogue with a 30-day proof of work (n-payment v0.6.0 → v0.23.0 + xrpl-builder + xrpl-cli-ng + payment-skill + 3 Substack guides + OverGuild HCMC). The 90-day pipeline: author **XLS-x402-on-XRPL**, ship the **`*.phamnim.dev`** utility cluster, publish **12 Vietnamese tutorials**, and land **one rippled C++ patch** — earning a seat at XRPLF and Xahau orgs through the same loop Tequ ran for 9 years.*
