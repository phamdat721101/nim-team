# 04 — Contribution lanes brainstorm + Gstack scoring

> 10 candidate contribution lanes brainstormed against the Tequ playbook and the XRPL Q2 2026 unlock map, then scored on the 15-frame Gstack lens. This file is the **justification** for the 3-anchor lock (A + B + C) used in PRDs 05, 06, 07.

## The 10 candidate lanes

| # | Lane | One-line description | Maps to Tequ artifact |
|---|---|---|---|
| **A** | XLS-x402-on-XRPL standard | Author the XLS for agentic paid-tool envelope on XRPL (RLUSD + AMM v2 + Phala + DID) | XLS-30d (Native AMM) |
| **B** | `*.phamnim.dev` utility cluster | 3 small focused tools (`x402.phamnim.dev`, `amm-v2.phamnim.dev`, `rlusd-calc.phamnim.dev`) | `*.tequ.dev` cluster |
| **C1** | rippled C++ contribution | One small patch landed in `XRPLF/rippled` (Clio API field, amendment helper, or transaction validator hook) | NFTokenMintOffer (Tequ's first C++ patch) |
| **C2** | Vietnamese tutorial series | 12 Substack/Notion posts in Vietnamese over 90 days | 40+ Japanese posts on Zenn/Qiita/Note |
| **D** | Hooks ABI extension for agentic | Extend Tequ's `hooks-schema` with x402-on-Hooks patterns for Xahau-side execution | hooks-schema |
| **E** | xrpl-builder MCP graduation | Donate / relicense xrpl-builder to XRPLF as community public good | (no Tequ analogue — pure additive) |
| **F** | XRPL DID + ERC-8004-equivalent agent identity primitive | Author XLS for agent identity (DID-based) on XRPL | XLS-30d–style standards work |
| **G** | Reference-implementation paid-MCP catalog on XRPL | Public-facing dApp consuming AMM v2 + RLUSD + paid-MCP-as-a-service | XRPSwap, xrpeasynft.com |
| **H** | Co-author / peer-review XLS-547 (AMM v2) | Add formal review comments + suggest amendments to Angell + Thpt's draft | (no Tequ analogue — community participation) |
| **I** | Lending Protocol integration helper SDK | Pre-build SDK for the upcoming Lending Protocol amendment (single-asset vaults) | XRPSwap-style early-mover tool |
| **J** | Apex Hackathon 2027 mentor / judge slot | Earn a position at the next Apex via 90-day proof-of-work | (no Tequ analogue — orthogonal credibility) |

## Gstack 15-frame scoring matrix

Each lane scored 0/3, 1/3, 2/3, or 3/3 on the 15 frames. **Aggregate /45.**

| Frame | A | B | C1 | C2 | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|---|---|
| F1 Cash flow > narrative | 3 | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 1 | 2 | 1 |
| F2 Convergence | 3 | 3 | 2 | 3 | 2 | 1 | 2 | 2 | 2 | 2 | 1 |
| F3 Asymmetric "only X" | 3 | 3 | 2 | 3 | 2 | 2 | 2 | 1 | 1 | 2 | 1 |
| F4 Leader in growing space | 2 | 2 | 2 | 2 | 1 | 1 | 2 | 1 | 1 | 2 | 1 |
| F5 Anti-establishment | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 2 | 1 |
| F6 Reflexive loop | 3 | 3 | 2 | 3 | 1 | 2 | 2 | 2 | 1 | 1 | 1 |
| F7 Burden of proof inverted | 3 | 2 | 2 | 2 | 2 | 1 | 2 | 1 | 1 | 1 | 1 |
| F8 Tail optionality | 3 | 2 | 3 | 3 | 1 | 2 | 2 | 1 | 1 | 1 | 2 |
| F9 Structural forcing | 3 | 2 | 2 | 2 | 2 | 1 | 2 | 1 | 1 | 1 | 1 |
| F10 Convenience moat | 2 | 3 | 1 | 2 | 1 | 2 | 1 | 2 | 1 | 1 | 1 |
| F11 Composability | 3 | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 1 | 2 | 1 |
| F12 Contrarian-defensible | 3 | 2 | 2 | 2 | 2 | 1 | 2 | 1 | 1 | 1 | 1 |
| F13 Low-float | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| F14 Rebalancing | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 1 | 2 | 1 |
| F15 Anti-establishment OSS | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 1 |
| **Aggregate /45** | **44** | **41** | **38** | **41** | **28** | **23** | **30** | **23** | **18** | **23** | **15** |

## Top-3 lock

| Rank | Lane | Score | Lock as |
|---|---|---|---|
| 1 | **A** XLS-x402-on-XRPL | 44/45 | **Anchor A** |
| 2 | **B** `*.phamnim.dev` cluster | 41/45 | **Anchor B** |
| 2 (tie) | **C2** Vietnamese tutorials | 41/45 | **Anchor C2** (combined with C1 as Anchor C) |
| 3 | **C1** rippled C++ patch | 38/45 | **Anchor C1** (combined with C2 as Anchor C) |

**Combined Anchor C** = C1 (rippled C++) + C2 (Vietnamese tutorials) = 40/45 average. Locking C1+C2 together because they share the protocol-level/content compounding loop and reuse the same writing capacity.

**Aggregate locked-3 score:** A 44 + B 41 + C 40 → average **41.7/45**, workspace 2nd-tier ship-ready.

## Why we reject the other 6 lanes (D, E, F, G, H, I, J)

### D — Hooks ABI extension for agentic (28/45)
**Why rejected for v0.1:** Hooks are Xahau-side only; v0.1 stays XRPL-mainnet focused. The agentic case on XRPL doesn't need Hooks (XRPL has Memo + DestinationTag + Path-finding which is enough). **Logged for v0.2** as the natural Xahau-membership path.

### E — xrpl-builder MCP graduation (23/45)
**Why rejected for v0.1:** Donating/relicensing is a one-time event with low compounding return. xrpl-builder works fine as our private infrastructure powering Anchor B. **Logged for v0.3+** once XRPLF acceptance is the bottleneck rather than authorship.

### F — XRPL agent-identity XLS (30/45)
**Why rejected for v0.1:** XRPL DID already exists as a primitive. A separate "agent identity" XLS would compete with our XLS-x402 for community attention. **Subsume into Anchor A** as an optional `agent_id` field referencing DID — best of both worlds.

### G — Paid-MCP catalog dApp (23/45)
**Why rejected for v0.1:** This is an n-payment / OpenX product feature, not an XRPL-ecosystem contribution. The catalog already exists conceptually in xrpl-builder. **Already covered by Anchor B's `x402.phamnim.dev` tool** (smaller, simpler, ships in 3 days).

### H — XLS-547 peer review (18/45)
**Why rejected:** Low leverage. Angell + Thpt are skilled XRPL devs already; our review comments would be marginal. Better to author our own XLS (Anchor A) than amend theirs. **Schedule for low-cost engagement during the natural review cycle** (1-hour comment cycle, not anchored work).

### I — Lending Protocol integration SDK (23/45)
**Why rejected for v0.1:** Lending Protocol is in voting; if it ratifies, we add a small adapter to n-payment SDK. Speculation-grade; not contribution-grade. **Logged for n-payment v0.27** post-Lending-activation.

### J — Apex Hackathon 2027 mentor/judge (15/45)
**Why rejected:** Outcome, not lever. Earned through Anchors A+B+C, not a separate lane. **Logged as natural Day-90+ outcome.**

## Why A is 44/45 (the maxed-out lane)

Frames maxed (3/3): F1 cash flow (XLS authorship → grant flow → enterprise pilot pull-through); F2 convergence (Ripple distributed shift + agentic-transactions docs gap + Wave 9 + XLS-547 precedent); F3 asymmetric "only X" (only SDK with all 3 primitives wired); F5 anti-establishment ("change XRPL without Ripple"); F6 reflexive (XLS feeds tutorials feeds tools feeds XLS); F7 burden of proof inverted (empty space on standards side); F8 tail optionality (XLS authorship → standards committee seat → XRPLF org); F9 structural forcing (EU AI Act + GENIUS Act + agentic vertical push); F11 composability (composes with XLS-547, XLS-96, Lending, Hooks); F12 contrarian-defensible (first author wins canonical reference link); F14 rebalancing (3 anchors auto-rebalance); F15 OSS authentic (MIT XLS draft + reference impl).

Frames at 2/3: F4 (TAM small but growing — gets to 3/3 at Day-180 with 100+ active loops/week using XLS-x402); F10 convenience (XLS itself is a spec, not user-facing tool — convenience is downstream).

**Pessimistic A: 39/45** (Ripple authors XLS-x402-equivalent internally before us; F1 + F3 + F12 each drop one). Mitigation: Day-1 discussion thread on `XRPLF/XRPL-Standards` locks first-author claim before Ripple can move.

## Why B is 41/45

Maxed (3/3): F2 convergence (3 tooling gaps from `02-` map exactly to 3 utilities); F3 asymmetric (only Vietnamese personal-domain XRPL cluster); F5 anti-establishment (personal subdomain, no platform); F6 reflexive (each tool drives traffic to others); F10 convenience (one URL → one answer; the entire UX bet); F11 composability (each tool composes with our SDK + xrpl-builder + Anchor A's XLS); F14 rebalancing (3 tools, 3 days each, one slips other ship); F15 OSS authentic.

At 2/3: F1 cash flow (utilities are public goods; ad/sponsorship revenue minor); F4 (smaller TAM than A); F7 (proof-of-empty-space less obvious than A); F8 (tail optionality lower — utilities don't compound to standards committee seat); F9 (structural forcing weaker — utilities are nice-to-have, not regulatory-grade); F12 (more replicable than A; any team can fork the pattern).

**Pessimistic B: 36/45** (3 tools see <50 weekly visitors combined; F1 + F4 + F12 drop). Mitigation: each tool ships behind feature flag in our existing OpenX domain first to validate demand before standalone subdomains.

## Why combined C (C1 + C2) is 40/45

C1 alone is 38/45 because:
- F10 convenience is 1/3 (rippled C++ patch is invisible to most developers; only protocol-level)
- F1 cash flow is 1/3 (rippled C++ doesn't generate direct revenue; pulls through grants only)

C2 alone is 41/45 (matches B):
- Vietnamese tutorials own empty search-engine surface (F3 maxed)
- Distribution via OverGuild HCMC + Cardano Vietnam compounds (F6 maxed)
- F1 is 2/3 (Substack subscriber revenue + DevRel grants)

**Combined C** captures the protocol-level credibility (C1) + the audience compounding (C2) at shared writing capacity. Average score 40/45 because C1's weakness on F10 is offset by C2's strength.

**Pessimistic C: 35/45** (rippled C++ patch reviewer cycles take 4+ months; tutorial output drops below 1/week). Mitigation: scope C1 narrowly (single small patch, not feature-grade); C2 has buffer (12 posts in 90 days = 1.3 weeks per post = bandwidth for slipping).

## Why we DON'T pick a 4th anchor

Three anchors is the right count because:
1. **Capacity:** ~104h over 90 days = ~1.2h/day average. Adding a 4th anchor would push to ~140h, dropping daily availability to side-channel-only and starving OpenLoop + arb-loop sprints.
2. **Compounding:** 3 anchors give us 3 independent reputation signals (standards work + utilities + protocol+content). Adding a 4th doesn't add a *new kind* of signal.
3. **Tequ's loop:** he had 4 utilities + 40 posts + 1 XLS + 1 C++ patch over 9 years. Compressing to 90 days, our 3 anchors cover 4-of-4 categories (XLS authorship, utilities, protocol, content). A 4th anchor would be redundant within categories.
4. **Pre-mortem risk:** the more anchors, the more dependency surface. 3 anchors with ~$93K weighted cash pipeline is the right risk-adjusted bet.

## What about lane H (XLS-547 peer review)?

**Schedule as low-cost engagement, not as anchor.** Specifically:
- Read XLS-547 fully on Day 1
- Submit one substantive review comment on the GitHub Discussion within Week 1
- Attend any community calls Angell + Thpt host
- **Cite XLS-547 in our XLS-x402** (the agentic envelope can route through any AMM v2 curve)

Total cost: ~3 hours over 90 days. Total benefit: warm relationship with Angell + Thpt; cross-citation lifts both XLS proposals. No formal anchor budget.

## Aggregate decision

**Lock 3 anchors:**

| Anchor | Score | Effort | Window |
|---|---|---|---|
| **A** XLS-x402-on-XRPL standard | 44/45 | ~28h | Days 1-30 (draft); Days 31-90 (review + amendment) |
| **B** `*.phamnim.dev` utility cluster | 41/45 | ~22h | Days 1-30 |
| **C** rippled C++ patch (C1) + 12 Vietnamese tutorials (C2) | 40/45 | ~54h | Days 1-90 (continuous) |

**Total ~104h over 90 days = ~1.2h/day average.** Sustainable as side-channel alongside OpenLoop (Jul 1-30) + arb-loop (Aug 1-30) sprints. Aggregate Gstack 41.7/45 → workspace 2nd-tier ship-ready.

**Pessimistic case 36/45** — still A- thesis. Path to 45/45 by Day-180: F4 → 3/3 once 100+ active agentic loops on XRPL referencing XLS-x402.

## Critical insight (the single sentence)

> *Of 10 candidate contribution lanes, the three highest-Gstack-scoring lanes (XLS-x402-on-XRPL standards work, `*.phamnim.dev` utility cluster, and combined rippled-C++ + Vietnamese-tutorials) together exactly mirror Tequ's 4-category compounding loop (standards + utilities + protocol + content) at ~104h total effort spread over 90 days — making this the maximum-leverage allocation of side-channel capacity alongside the main OpenLoop and arb-loop sprints.*
