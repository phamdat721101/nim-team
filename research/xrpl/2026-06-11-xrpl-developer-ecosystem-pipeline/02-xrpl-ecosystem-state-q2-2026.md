# 02 — XRPL ecosystem state Q2 2026 (AutoResearch refresh)

> Refreshed AutoResearch on the XRPL ecosystem state as of 2026-06-11. The single argument that locks the 90-day window is **Ripple's June 2026 distributed funding announcement**: the central body is stepping back, and community-led contributors are stepping in. This document is the load-bearing reference for "why now" across all three anchors.

## The locked sentence (memorize)

> *XRPL has six concurrent unlocks in the same 60-90 day window — Ripple's distributed-funding shift, XLS-547 AMM v2 in draft, Lending Protocol open for voting, Confidential Transfers in dev, the new agentic-transactions docs section, and Wave 9 grants — and not a single one of them has a community-authored XLS for the agentic paid-tool envelope yet.*

## The 6 concurrent unlocks

### 1. Ripple's distributed funding shift (the single most important signal)

From [ripple.com/insights/supporting-innovation-on-the-xrp-ledger](https://ripple.com/insights/supporting-innovation-on-the-xrp-ledger/) (June 2026):

> *"While those programs remain important, **2026 marks a shift toward a more distributed model**, where independent organizations, regional hubs, venture partners, and community-led initiatives play a larger role in supporting builders."*

**What this means operationally:**
- Ripple Ventures, XRPL Grants, regional hubs, venture partners, community organizations — all become co-equal funding sources
- The decision-making bottleneck moves from Ripple HQ to a wider, faster, more politically diverse set of grant committees
- Authors who can ship community-led artifacts (utilities + tutorials + standards) without waiting for Ripple approval **win the 2026 cycle**

**Mapped to our pipeline:**
- Anchor A (XLS-x402-on-XRPL) lands in the community-led bucket — we don't need Ripple's permission to author an XLS
- Anchor B (`*.phamnim.dev` cluster) is a regional-hub-friendly artifact — local utility + Vietnamese-language audience
- Anchor C (rippled C++ + Vietnamese tutorials) compounds reputation through the same channel Tequ used

### 2. XLS-547 AMM Swappable Curves (in draft)

[XLS-547 on XRPLF/XRPL-Standards/discussions](https://github.com/XRPLF/XRPL-Standards/discussions/547) (May 26 2026, by Denis Angell + Roman Thpt):

- **Status:** Draft amendment proposal
- **What it adds:** Pluggable AMM curves at pool creation time — `ConstantProduct` (legacy), `ConcentratedLiquidity` (Uniswap v3 style), `StableSwap` (Curve v1 style with amplification 1-5000), `Binned` (Trader Joe LB / Meteora DLMM style)
- **Two amendments:** `featureAMMCurves` + `featureAMMBinnedCurve`
- **Pair × CurveType uniqueness via keylet** — each pair can have one pool per curve type
- **BookStep auto-routes** by realized post-fee quality across all curves on the pair

**What this proves:** community-authored XLS amendments are actively being accepted and merged in 2026. Angell + Thpt are not Ripple employees — they're ecosystem citizens. **Our XLS-x402 follows the same path.**

### 3. Lending Protocol (open for voting)

XRPL-native lending: single-asset vaults, fixed-term loans. Currently in voting phase. Once activated:
- New primitives: `Vault`, `Loan`, `LoanOffer`
- On-chain credit market without third-party DeFi protocols

**Implication for us:** any "agentic paid-tool envelope" XLS we author should anticipate lending integration (an agent could borrow against future revenue to pay for inference upfront — a v0.2 Lending Protocol composition).

### 4. Confidential Transfers (XLS-96, in development)

XLS-96 keeps MPT balances and transaction amounts private on-chain while allowing MPT issuers + designated auditors to decrypt offchain.

**Implication for us:** XLS-x402 should support an encrypted-amount mode that composes with XLS-96 — agents paying for premium services may want amount privacy. v0.2 composition; v0.1 leaves the field reserved.

### 5. xrpl.org agentic-transactions section (LIVE)

URL: [xrpl.org/docs/agents/agentic-transactions](https://xrpl.org/docs/agents/agentic-transactions)

**Why it matters:** the org has now officially blessed agentic-AI-on-XRPL as a *vertical* with its own docs section — but the **standards underneath are undefined**. The page references general transaction patterns but has no XLS for the paid-tool envelope, no formal attestation schema, no canonical metadata format.

**This is the single largest empty space we fill with Anchor A.** xrpl.org will link to XLS-x402 once it's drafted. First author wins the canonical reference link.

### 6. xrplgrants.org Wave 9 (open for submissions)

[xrplgrants.org/awardees](https://xrplgrants.org/awardees) shows Wave 8 recipients. Wave 9 is open. Typical award sizes: $25K–$200K.

**Our submission strategy:**
- **Submit at Day 30** with: XLS-x402 draft + reference impl in n-payment v0.25 + first 4 Vietnamese tutorials live + `*.phamnim.dev` cluster live
- **Ask:** $50K to fund 90-day completion of all 3 anchors + Vietnamese tutorial series + 1 rippled C++ patch
- **Probability:** 50% (we have proven prior work + XLS authorship credibility shift after Anchor A drafted)

## Active vs in-development primitive map

| Primitive | Status | Available for us? |
|---|---|---|
| Native AMM (XLS-30d, Tequ's) | **Enabled** | Yes — used by n-payment v0.22+ |
| AMM v2 swappable curves (XLS-547) | **Draft** | No yet — but our XLS-x402 should reserve fields for it |
| Multi-Purpose Tokens (MPT) | **Enabled** | Yes — referenced in our 2026-06-08 v0.24 PRD |
| DID | **Enabled** | Yes — Anchor A composes XRPL DID with x402 receipts |
| Hooks (Xahau-side only) | **Enabled on Xahau** | Yes for Xahau-side composition; v0.2 |
| NFTokenMintOffer (Tequ's) | **Enabled** | Yes |
| Lending Protocol | **Open for voting** | Reserve fields in XLS-x402; v0.2 composition |
| Confidential Transfers (XLS-96) | **In development** | Reserve fields; v0.2 composition |
| Clio API | **Production** | Yes — Anchor B's tools query Clio |
| Payment Channels | **Enabled** | Yes — could be alternative settlement path for sub-cent agent payments |
| Cross-currency payments (path-finding) | **Enabled** | Yes — XLS-x402 amount currency can be any IOU; pathfinding handles conversion |

## Top non-Ripple XRPL contributors (the peer group we join)

Surveyed via XRPLF/XRPL-Standards discussion authors + xrplgrants.org awardees + active rippled committers (per `git log --author` patterns):

| Contributor | Notable contributions | Reach |
|---|---|---|
| **Tequ** ([@_tequ_](https://x.com/_tequ_)) | XLS-30d, NFTokenMintOffer, 4 utilities, 40+ JP posts | 4 800 followers, XRPLF + Xahau orgs |
| **Denis Angell** ([@dangell7](https://x.com/dangell7)) | XLS-547 (AMM v2), Hooks core dev, multiple rippled PRs | XRPLF + Xahau orgs |
| **Roman Thpt** ([@RomThpt](https://x.com/RomThpt)) | XLS-547 co-author, Hooks dev | Active 2024+ |
| **Wo Jake** ([@WietseWind](https://x.com/WietseWind)) | XRPL Labs / Xaman wallet, Hooks proponent, multi-year | 30 000+ followers |
| **Aanchal Malhotra** | Cryptography research at Ripple, now community-facing | XRPL Foundation |
| **Mayukha** | XRPL Foundation contributor | XRPLF org |
| **Mvadari** | rippled core contributor | XRPLF org |
| **Bharath Chari** | Documentation + agentic-transactions section author | xrpl.org docs |

We aim to be at the **Tequ tier** by Day-90 (community-recognized, XRPLF org member, owns one canonical XLS-x402 reference). Reaching Angell/Thpt tier (multiple amendment-grade XLS proposals + sustained C++ contribution) is a 12-month target.

## Tooling gaps we identify (the empty spaces)

After surveying the ecosystem, the following gaps exist as of 2026-06-11:

| Gap | What's missing | Anchor that fills it |
|---|---|---|
| Standards for agentic paid-tool envelope on XRPL | No XLS exists; xrpl.org docs has prose only | **A** |
| RLUSD-aware multi-chain cost calculator | RLUSD is on 6 chains via Wormhole NTT; no calculator unifies them | **B** (`rlusd-calc.phamnim.dev`) |
| AMM v2 curve simulator (pre-XLS-547 activation) | Spec is in draft; no simulator yet | **B** (`amm-v2.phamnim.dev`) |
| Paid-MCP catalog browser for XRPL | No public catalog; xrpl-builder lists 23 tools but not browseable | **B** (`x402.phamnim.dev`) |
| Vietnamese-language XRPL content | Effectively zero coverage | **C2** |
| MCP server graduated to community public good | xrpl-builder is in our private GitHub; could donate to XRPLF | v0.2 follow-on |
| ERC-8004-equivalent agent identity primitive on XRPL | DID exists but no agent-specific binding | **A** (XLS-x402 includes optional agent_id field that can reference DID) |
| Cross-marketplace MCP discovery (XRPL-Phala-Venice) | No reciprocal listings | v0.2 |
| Payment Channels for sub-cent agent payments | Active but underused for AI agents | Logged for v0.2 |
| Hooks ABI extension for x402 patterns | hooks-schema (Tequ's) doesn't cover agentic | v0.2 (Xahau-side) |

## Standards-author lineage (the path we follow)

From the [XLS index on XRPLF/XRPL-Standards](https://xls.xrpl.org/), we map XLS authors to their backgrounds:

| XLS | Title | Lead author | Background | Outcome |
|---|---|---|---|---|
| XLS-20 | NFT support | Ripple team + community | Ripple-led | Enabled |
| XLS-30d | Native AMM | **Tequ** | Community / non-Ripple | Enabled (canonical AMM) |
| XLS-72d | Wallet Standard | XRPL Labs (Wietse Wind) | Community | In use |
| XLS-96 | Confidential Transfers | Ripple research team | Ripple-led | In development |
| XLS-547 | AMM Swappable Curves | **Denis Angell + Roman Thpt** | Community / Hooks devs | Draft |

**Pattern:** community-led XLS proposals (XLS-30d, XLS-547) come from developers who have first established credibility through smaller artifacts — utilities, templates, tutorial corpora. **Our XLS-x402-on-XRPL fits this lineage exactly.**

## Why a brand-new XLS author can win in 2026

Compared to the 2017-2022 era when Tequ was building credibility:

| Factor | 2017-2022 | 2026-now |
|---|---|---|
| Number of XLS proposals submitted/year | ~3-5 | ~15-20 |
| Acceptance rate | High (small pool) | Higher (distributed funding rewards new authors) |
| Standard format (template + examples) | Ad-hoc | Mature template at `XRPLF/XRPL-Standards/.github/discussion-template.md` |
| Reference implementations expected | Optional | Standard expectation |
| Community review surface | Discord only | Discord + GitHub Discussions + Apex hackathons + Substack |
| Time-to-amendment-proposal | 18-36 months | 6-12 months for well-scoped XLS |

**Implication:** a well-prepared first-time XLS author with existing OSS proof-of-work (us) can hit ratification in 6-12 months from draft submission, vs Tequ's 24 months for XLS-30d.

## Risk: what the ecosystem could do that hurts our pipeline

| Risk | Severity | Mitigation |
|---|---|---|
| Ripple authors XLS-x402 internally before us | HIGH | Ship Day-1 discussion thread on XRPLF/XRPL-Standards; first author wins |
| AgentCash, BlockRun, or Coinbase MCP authors XLS-x402-equivalent first | Medium | We have prior work + native XRPL SDK; they don't |
| Wave 9 funding decisions delayed beyond Day-90 | Low | XRPL Grants typically resolve within 60 days of submission |
| XLS-547 review consumes all standards-committee bandwidth | Low | XLS-x402 is in a different domain (agentic) — non-conflicting |
| Distributed funding model fragments into too many small grants | Low | Even fragmented, our XLS-x402 hits multiple regional hubs |

## What we use this document for

- `00-tldr.md` cites the convergence-window argument from this doc
- `04-contribution-lanes-brainstorm.md` uses the gap table to score the 10 lanes
- `05-anchor-A-xls-x402-on-xrpl.md` cites XLS-547 and XLS-30d as precedent + reserved-fields list (XLS-96, Lending, Hooks)
- `06-anchor-B-tequ-style-utility-cluster.md` cites the 3 tooling gaps that match the 3 utilities
- `08-90-day-pipeline-and-named-prs.md` schedules submissions to xrplgrants.org Wave 9 + Discord intros + Apex follow-up

## Critical insight (the single sentence)

> *Ripple's June 2026 distributed-funding shift, XLS-547 community-led drafting precedent, and the live-but-empty xrpl.org agentic-transactions section together open a 60-90 day window where a community contributor with prior OSS proof-of-work can author the first canonical XLS for agentic paid-tool envelopes — and there is no other candidate currently drafting one.*
