# Dev-team positioning — what PolyStation wants + how Pham positions

**Session anchor**: 2026-07-08 refinement of `05-dm-response-draft.md` per user feedback — "explain what PolyStation wants + position Pham as a dev team, not as OpenX / HyperMove founder"

## Part 1 — What PolyStation actually wants

### The immediate ask (from the spec)

PolyStation wants **someone to build the Profiles pre-launch activation campaign end-to-end**. From the spec, the 6 concrete deliverables are:

| # | Deliverable | What it does |
|---|---|---|
| 1 | 🔍 **Polymarket Data API integration** | Wraps public `/activity`, `/closed-positions`, `/positions`, `/value` (Data API) + `/events`, `/markets`, `/tags` (Gamma API); parses wallet address / profile URL; handles proxy address + EOA + deposit wallet + Safe variants |
| 2 | 📊 **6-skill signal computation** | Computes Divination + Alchemy + Fortitude + Wayfaring + Vigil + Vanguard signals per user; handles edge cases per spec |
| 3 | 📉 **Snapshot distribution + OSRS 1-99 curve** | One-time frozen snapshot of active users; percentile → level mapping (back-heavy); eligibility filters (5 bets + $50 volume + 18 months active) |
| 4 | 🎴 **Card generation surface** | Next.js visual card renderer; 3 profile types (A active, A.1 below-threshold, B locked); SVG for share metadata |
| 5 | 🔌 **MCP tool exposure** | `polystation_profile_query` MCP tool for Claude Desktop / Cursor / Kiro / VS Code / etc.; 8-host installer |
| 6 | 📮 **Landing page + waitlist backend** | Entry flow + email capture + campaign attribution + confirmation |

**Total engineering**: ~92-120h across 4-6 weeks.

### The broader context (what's implicit)

PolyStation is **pre-launch stealth workspace product**:
- Notion-only spec (created Jul 8 = today; visible to anyone with link = shopping the spec)
- Zero public product footprint (no crawl of "PolyStation" surfaces anything relevant)
- Category peers already launched Apr 22 2026 (OpenAI Workspace Agents + Google Workspace Studio + Anthropic Claude Cowork same-week competitive burst)
- Time-sensitive: pre-launch campaigns need to ship before the core product to build waitlist demand

### What PolyStation implicitly needs from a build partner

Given the stage + timing + category dynamics, PolyStation likely needs:

1. **⚡ Fast, discrete execution** — a build partner who can ship the Profiles engine in <8 weeks without slowing the core product roadmap
2. **📜 Shipping track record** — someone who has demonstrably shipped agentic + web3 primitives to production (not "we could probably build this")
3. **🧰 Deep public-API + wallet-parsing expertise** — the Polymarket Data API isn't complex, but wallet-address variants + on-chain signal computation require specialized experience
4. **🎁 Handoff-ready ownership** — deliverables must transfer cleanly to PolyStation's internal team post-ship (no vendor-lock)
5. **📱 Sharing / social-viral surface expertise** — card generation + Farcaster / X / Discord / Warpcast share integration
6. **💳 Zero-conflict positioning** — a build partner, not a competitor. PolyStation is pre-launch; they don't want a partner who's shipping a competing workspace product on the side.

### The anti-pattern PolyStation likely wants to avoid

- ❌ **Competing product founder pitching their platform** — "hire us + integrate our SDK + become our customer" pitches read as agenda-driven and create IP concerns
- ❌ **Big agency with account managers** — slow, expensive, misaligned incentives
- ❌ **Junior devs / offshore shop** — spec has enough technical depth (Vanguard compute cost, snapshot distribution frozen-forever design) that junior devs will get stuck
- ❌ **Consultants who don't ship** — pre-launch companies need shipping partners, not strategy decks

### The persona that fits best

**"Independent dev team specialized in agentic + web3 primitives with 12+ months of shipping track record to production"**:
- Can ship the Profiles engine end-to-end in 4-6 weeks
- Has done similar primitives before (public API + wallet parsing + on-chain signal computation + MCP tool + landing page)
- Owns nothing that competes with PolyStation's core workspace product
- Delivers + hands off cleanly
- Priced at a discrete engagement rate (not SaaS or SDK-royalty)

This is **exactly** how Pham should position for the Profiles sprint. Pham *has* shipped competing-adjacent products (OpenX + HyperMove + n-payment SDK), but for this engagement, those are **portfolio credentials, not products being sold**.

## Part 2 — How Pham positions as a dev team (not competing product founder)

### The positioning shift

**BEFORE (v1 + v2 DM)**: Pham = "Founder of HyperMove + OpenX + n-payment SDK"
- Reads: competing-product-founder-with-agenda
- Creates: implicit "will Pham try to make PolyStation his customer?" friction
- Blocks: PolyStation's pattern-match on "safe build partner"

**AFTER (v3 dev-team positioning)**: Pham = "Independent dev team specialized in agentic + web3 primitives; portfolio includes X, Y, Z shipped-to-production"
- Reads: shipping-dev-shop-for-hire
- Creates: implicit "let's see if their capacity fits our scope" evaluation
- Unblocks: Path A build sprint conversation without any product-integration overhead

### How to signal credentials without naming products

Instead of "founder of OpenX + HyperMove + n-payment SDK", use **capability + scale** framing:

| Original framing | Dev-team framing |
|---|---|
| "Founder of OpenX (AI agent marketplace)" | "Shipped a production agent marketplace with concierge onboarding + per-query paid settlement" |
| "Founder of HyperMove (agent-callable dApp platform)" | "Shipped a production platform that makes any web3 dApp agent-callable in 3 lines of HTML across 27+ chains" |
| "Founder of n-payment SDK (27-chain agentic payment)" | "Shipped a production agentic-payment SDK with 36+ npm releases, 27 chains × 14 protocols × 5 stablecoin rails, ~765 weekly downloads" |
| "openx-builder-skill v0.1 MIT (8-host installer)" | "Shipped an MIT Anthropic Agent Skill with an 8-host installer (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory)" |
| "hypermove.dev/portal/generate" | "Live Next.js visual-card generator in production (deployable in <5 min)" |
| "brain-skill MIT ingest" | "Shipped an MIT ingest layer for public web content → structured data (Anthropic Skills convention)" |

**Signal**: Pham has shipped 6+ production primitives that directly match Profiles engine sub-primitives. Portfolio credentials, not product pitches.

### What to explicitly REMOVE from the DM

- ❌ Product names (OpenX / HyperMove / n-payment SDK / PRD-U OAP v2)
- ❌ "Beyond Profiles" composition-partnership section (Path B) — reads as sales
- ❌ Founder title — swap to "independent dev team" or "solo/small dev shop"
- ❌ Any language implying long-term platform-integration angle

### What to explicitly PRESERVE

- ✅ Concrete offer: 4-6 week sprint at $15-30K
- ✅ Aug 30 launch target (aligns with PolyStation's likely timing)
- ✅ Sweat-equity fallback option
- ✅ 30-min founder-to-founder call ask (technical scope + capacity confirmation)
- ✅ 3 scope-defining questions (launch date + paid budget + internal-vs-external team)
- ✅ Shipping proof URLs (npm + GitHub + Substack tutorials)
- ✅ Icons + breakdown structure for easy scan

### The "handoff-ready" framing

Add explicitly to the DM: **all code + design + infrastructure delivered fully to PolyStation on ship.** No vendor lock. No SDK royalty. No "we host it" model. This is a work-for-hire arrangement.

This is the single sentence that most defuses "will Pham compete with us?" concern.

## Part 3 — DM v3 (dev-team framing; ~180 words)

```
Hey [name],

Thanks for sharing the Profiles spec — really elegant marketing hook. Paste-a-wallet → card in <30s + zero auth barrier via Polymarket public API is exactly the friction-free entry that will convert.

I run a small dev team specialized in agentic + web3 primitives. Portfolio includes:
- 📦 Production agentic-payment SDK (36+ npm releases, 27 chains × 14 protocols × 5 stablecoin rails, ~765 weekly downloads)
- 🧰 MIT Anthropic Agent Skill with 8-host installer (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory)
- 🎴 Live Next.js visual-card generator in production (deployable pattern I can adapt to Profiles)
- 🔍 Deep public-API + wallet-parsing expertise across 6+ blockchains

Your 6 sub-primitives map to ~92-120h total engineering — 4-6 week sprint at my pace, with ~80% of the primitives pattern-matched to shipped code.

🚀 The offer
- **4-6 week sponsored sprint**, target Aug 30 launch
- **$15-30K cash** + PolyStation build-partner credit + Substack co-post
- **Handoff-ready**: all code + design + infrastructure delivered fully to PolyStation on ship. No vendor lock, no SDK royalty, no "we host it" model. Work-for-hire.
- Sweat-equity variants welcome if budget is thin

📞 Two specific asks

**1. 30-min founder-to-founder call this week or next?** I'll walk through the Profiles engine plan (6 sub-primitives + tests + deploy) + share shipping context.

**2. If sprint interests you**, could you share:
- 🎯 Target Profiles launch date
- 💰 Paid promotion budget (Content Rewards / X boosts / etc.)?
- 👥 Team building internally or shopping externally?

These 3 answers determine sprint sequencing.

📎 Links
- Calendly: https://calendly.com/phamdat721101/30min
- Email: phamdat721101@gmail.com
- GitHub: https://github.com/phamdat721101
- Substack: @phamnim (recent: Jun 21 "Paid HTTP for Agents" · Jul 1 "One-prompt agent onboarding" · Jul 5 "Publish an agent → train an agent team")

Looking forward.

Best,
Pham
```

### Change log v3 vs v2

| Change | v2 (200 words) | v3 (180 words) |
|---|---|---|
| **Positioning** | "primitives I ship in production" (implies own products) | **"I run a small dev team specialized in agentic + web3 primitives"** (dev shop framing) |
| **Product names** | Removed (v2 already generic) | Removed + **capability-only framing** |
| **Composition section** | Included as "🧩 Beyond Profiles" (workspace layers) | **REMOVED entirely** (reads as sales agenda for pre-launch stealth) |
| **Handoff terms** | Not mentioned | **Explicit "handoff-ready + no vendor lock + work-for-hire"** |
| **Portfolio framing** | Product-native | **Capability-native with concrete scale metrics** (36+ npm releases · 27 chains · 8-host installer · ~765 weekly downloads) |
| **Signature** | "Pham Nim, Founder..." | **"Pham"** (name-only, minimal) |

### Why v3 works better for a pre-launch stealth partner

1. **Removes agenda-conflict signal** — PolyStation doesn't have to worry Pham will try to make them a customer
2. **Sharpens the "hire me to build" framing** — Profiles sprint reads as discrete engagement, not partnership opening
3. **Adds "handoff-ready" explicitly** — the single most-important defuser of "will Pham compete with us?" concern
4. **Portfolio metrics beat product names** — "36+ npm releases · 27 chains · ~765 weekly downloads" is more credible than "I built OpenX and HyperMove"
5. **Follow-up composition conversation still possible** — after Profiles ships, Path B can be introduced organically ("now that we've worked together, here's what else is on our shelf if useful"). No need to force it in the first DM.

## Sequencing if v3 converts

**Phase 1 (Weeks 1-2)**: DM v3 → 30-min call → scope + LOI + payment terms
**Phase 2 (Weeks 3-8)**: 4-6 week Profiles engine sprint; weekly check-ins
**Phase 3 (Week 9)**: Ship + handoff + Substack co-post + retro
**Phase 4 (Weeks 10-16, OPTIONAL)**: Post-ship trust established → naturally-arising composition conversation ("if you're evaluating the agent-marketplace layer or agentic-payment rail for your workspace product, happy to walk through options"). Never forced.
**Phase 5 (Weeks 17+, OPTIONAL)**: If Phase 4 warmth develops → OpenX + HyperMove + n-payment composition proposals shared informally

The magic is: **Path A (build sprint) becomes the trust-building wedge. Path B (composition) only comes up if PolyStation asks + only after Profiles ship earns credibility.**

## Locked one-liner

*"v3 DM positions Pham as an independent dev team hired to ship the Profiles engine as a discrete 4-6 week $15-30K engagement with explicit handoff-ready + no-vendor-lock + work-for-hire terms. All product-name references removed; capability + scale metrics preserved as portfolio credentials. Path B composition partnership REMOVED from primary DM and deferred to Phase 4 (post-ship, only if PolyStation asks). This unblocks Path A pattern-match on 'safe build partner' that v1/v2 blocked with competing-product-founder signal."*
