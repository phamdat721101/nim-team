# 00 — TL;DR

> *"The 2nd GOAT AI Builder Grant publicly named Pham Nim as the n-payment author on June 16. v0.28.0 shipped today (June 18) with XRPL T54-canonical x402 — bringing the SDK to 27 chains × 14+ protocols, the only chain-agnostic agentic-payment surface in the market. Three anchored GTM motions over the next 90 days — Cross-Ecosystem Distribution × Skill Catalog × Vietnamese Substack pipeline — turn this warm-relationship signal into ~$215-300K weighted Q3 pipeline, 2 000+ weekly npm downloads, and a defensible solo-builder narrative that competitors (Coinbase Bedrock AgentCore, AgentCash, Hyperspace, Cross402) cannot copy in the same window."*

## The 3 facts that drive this plan

1. **HyperMove brand recognition** (Jun 16 official GOAT article) explicitly names *"n-payment comes from **Pham Nim**, a Web3 developer-relations engineer and BTCFi builder"* and credits **Kinetic** (`signal.overguild.com/?mode=tokens`) as the live demo. **Match 6 partially closed.** Pham is the 2nd-place GOAT AI Builder Grants project.

2. **n-payment v0.28.0 published today (Jun 18)** with XRPL T54-canonical x402 (RLUSD-first). 35+ src/ subdirs, 28 examples, 7 CLI shell skills, 50+ docs/PRDs, README repositioned chain-agnostic. **One `fetchWithPayment(url)` call covers 27 chains × 14+ protocols.** No competitor ships this surface.

3. **The market is post-hype, pre-utility.** x402 cleared 165M txns / 69K agents in 2026 but peaked at 731K txns/day in December 2025 and fell >90% by February (per @GOATNetwork Jun 17). The shake-out is over; the SDK distribution slot is now open. **First-mover wins distribution; second-mover wins enterprise.**

## The 3 locked anchors

| # | Anchor | Score | Sprint | Outcome (Day-90) |
|---|---|---|---|---|
| **A1** | **Cross-Ecosystem Distribution × GOAT Lighthouse × Vietnamese DevRel** | **44/45** | 12 weeks, ~80h | 4-6 ecosystem grants filed ($150-250K weighted), HyperMove expansion grant locked, Vietnamese ambassador slot under GOAT Developer Advocate Program |
| **A2** | **Skill Catalog Distribution + IDE Placement** | **42/45** | 12 weeks, ~40h | 5+ catalog placements (Anthropic Skills + Cursor MCP + Kiro + npx skills + AgentKit ecosystem), 2 000+ weekly npm downloads, 50+ paid-MCP servers shipped by 3rd-party devs |
| **A3** | **Substack 12-Week Vietnamese Pipeline** | **40/45** | 12 weeks, ~30h | 12 posts published (English + Vietnamese parallel), phamnim.substack.com 5K+ subscribers, the canonical Vietnamese-language BTCFi+Agent corpus owns the search slot |

**Aggregate weighted Q3 2026 pipeline: ~$215-300K.** Up from the workspace's prior ~$130K weighted because HyperMove ratification flipped the position from cold-pitch to warm-grantee.

**Total Pham hours: ~150 over 90 days = ~12.5h/week** — fits inside Pham's existing 60h/week budget without displacing PRD-G sprint, OpenLoop / arb-loop, or the daily briefings. **Sustainable.**

## What this plan onboards (the funnel)

### Buyer-side users (AI agents + their devs)

```
   Substack post / catalog listing / GOAT article share
            ↓
       npm install n-payment
            ↓
   `fetchWithPayment('https://api.example.com/data')`
            ↓
       First paid call succeeds in <5 minutes
            ↓
   Pham reaches out: "Saw your install. Want to be a case study?"
            ↓
       Lighthouse case study published
            ↓
       Used in next ecosystem grant pitch
```

### Seller-side developers (API monetizers)

```
   "Sell APIs to other agents" Substack post / paid-MCP demo / skill template
            ↓
   `npm install n-payment + paste 5 lines of createPaywall middleware`
            ↓
   First $0.01 paid call earned within 24h
            ↓
   Listed on `paid-mcp.phamnim.dev` registry (Day-30 deliverable)
            ↓
   Pham reaches out: "Your endpoint is now discoverable via x402scan + AgentKit. Want me to write a tutorial?"
            ↓
       Co-authored Substack post → drives more buyer traffic to seller endpoint
```

## Today's recommended action (Day-1 = Jun 18)

**ACTION A: Public ratification + warm DM to Kevin Liu (already drafted in today's daily briefing).**

Send the DM **today**, not tomorrow. The HyperMove article is 48h old; the warmth window is widest now. Tweet the announcement same-hour: *"v0.28.0 ships today + n-payment was ratified as the n-payment SDK behind GOAT's 2nd Builder Grants project (HyperMove). Vietnamese-language tutorial #1 lands Mon."*

Concrete Day-1 deliverables (~2.5 hours total):
1. **Send DM to Kevin Liu** (text in [`07-day-1-7-30-90-action-calendar.md`](./07-day-1-7-30-90-action-calendar.md)) (~15 min)
2. **Reply-thread to @bxHyperMove + @GOATNetwork + @0x1164** publicly thanking + linking to v0.28 npm page (~15 min)
3. **Submit n-payment v0.28.0 release post** to phamnim.substack.com (drafted, no need to write from scratch — pull from CHANGELOG) (~45 min)
4. **Update n-payment README** with HyperMove badge + GOAT Builder Grants link (~30 min)
5. **Identify @bxHyperMove handle status** — clarify whether Pham operates it or it's a co-grantee (~30 min)

If only one of these gets done today, do **#1**.

## Why this plan beats the May 20 GTM-PLAN-PAS.md

| Old plan (May 20, v0.12) | This plan (Jun 18, v0.28) |
|---|---|
| 8 protocols, 17 chains | **27 chains × 14+ protocols** (3.4× chain coverage, 1.75× protocol coverage) |
| No grant ratification | **HyperMove warm relationship** (Match 6 partially closed) |
| 3 abstract revenue plays (Framework PaaS / Residential Proxy / Treasury SaaS) | **3 distribution-anchored motions** with named DMs, named PRs, named ecosystem partners |
| No Vietnamese DevRel | **Vietnamese ambassador slot** (empty across APAC; GOAT Developer Advocate Program open) |
| Targets enterprise via PLG | **Targets ecosystem grants first**, enterprise via lighthouse case studies |
| No Substack pipeline | **12-week Substack pipeline** + existing 5-post archive at phamnim.substack.com |
| 90-day plan ends at "scale" | **Day-90 ends at $215-300K weighted pipeline + measurable KPIs** |

The May 20 plan was correct for v0.12; the world has moved (HyperMove + v0.28). This plan absorbs everything still useful (ICP framing, PaaS pricing, treasury SaaS optionality) and replaces what's stale.

## What's NOT in this plan (and why)

- **No paid ads**. Every dollar of Pham's GTM is OSS distribution + ecosystem grants + Substack. Paid ads come at Day-180 only if organic curve flatlines.
- **No new product features**. v0.28 is the GTM build. Roadmap to v0.29/v0.30 (per existing PRDs) is product-side work, not GTM.
- **No conferences/travel**. Pham's APAC ambassador work happens via existing OverGuild HCMC + sqrDAO + APAC DAO + Risein channels (per Jun 13 APAC research).
- **No outside capital**. The plan is self-funding via grants. Capital raise is a Day-180 elephant only if grant pipeline closes <$100K.

End of TL;DR.
