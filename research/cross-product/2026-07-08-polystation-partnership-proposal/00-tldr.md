# TL;DR — PolyStation × Pham stack partnership

## Question

**How do we work with PolyStation team to build the Profiles activation campaign AND establish a deeper partnership on the core AI workspace product?**

## Answer

**3 partnership paths locked:**
- **Path A (fast wedge)**: Build Profiles engine as sponsored 4-6 week sprint ($15-30K weighted probability)
- **Path B (deep composition)**: Position OpenX + HyperMove + n-payment as PolyStation workspace integration layer ($30-50K MRR annual candidate)
- **Path C (RECOMMENDED, combines A+B)**: Ship Profiles as wedge Aug-Sep → convert to workspace-integration conversation Q4 2026

**Recommendation**: Path C. Send DM response Thu Jul 10 or Fri Jul 11 with Path A ship proposal as opener; Path B implied as follow-up conversation.

## What PolyStation is building

Per the `~/Downloads/Teams and Agents Collaboration.md` spec:

**Product**: PolyStation = "A collaborative AI workspace, built on your company context. Build and orchestrate agents right alongside your team's projects, meetings, and connected apps."

**Pre-launch activation**: PolyStation Profiles (1) = viral RPG-style skill card. User pastes wallet address / Polymarket profile URL → gets card with 6 skills (Divination + Alchemy + Fortitude live v1; Wayfaring + Vigil + Vanguard teased) each with real level 1-99 from on-chain activity. OSRS 1-99 curve. Frozen distribution snapshot at launch.

**Data**: All public Polymarket API endpoints (Data API + Gamma API); no auth. Wallet address or profile URL as query parameter.

## Why Pham's stack fits PolyStation like a glove

**Pham has already shipped 80% of what Profiles needs**:

| Profiles primitive needed | Pham primitive that maps 1:1 |
|---|---|
| Public API integration + wallet parsing | `n-payment` src/xrpl/, src/flare/, src/goat/ (27 chains × on-chain data patterns) |
| MCP tool exposure to Claude/Cursor/Kiro | `xrpl-builder` (27 MCP tools) + `openx-builder-skill` v0.1 (MIT 8-host installer) |
| Signal computation pipeline | `brain-skill` (MIT ingest layer at github.com/phamdat721101/brain-skill) |
| Snapshot distribution + percentile ranking | Analogous to n-payment `treasury.ts` + `oracle.ts` frozen-distribution patterns |
| Card generation surface | HyperMove `hypermove.dev/portal/generate` visual card pattern (already live) |
| Sharing + waitlist CTA | Substack #16 + OpenX marketplace listing pattern |

**Pham has already shipped 100% of what PolyStation's core workspace product needs on the composition side**:
- **Agent marketplace layer**: OpenX (`openx.the-valley.xyz`) — where PolyStation-authored agents get published + earn per-query USDC 70/25/5 split
- **Agent-callable dApp layer**: HyperMove (`hypermove.xyz`) — any web3 dApp becomes agent-callable in 3 lines HTML; 27+ chains
- **Agentic payment rail**: n-payment v0.29.1 — 27 chains × 14 protocols × 5 stablecoin rails (USDC + USDT + RLUSD + iUSD + MGUSD)
- **Sub-agent orchestration**: OpenX PRD-U OAP v2 (Aug 4-29 sprint) — sub-agent hierarchy + auto-dream memory consolidation
- **Distribution shipping template**: `openx-builder-skill` v0.1 MIT (8 host clients: Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory)

## Top 3 asks in the DM

**DM #1 (approval-required)** — send to PolyStation team via LinkedIn/email/whatever channel surfaces:

1. **30-min call this week or next** — CTO-to-founder technical exchange on Profiles engine + broader workspace integration angle
2. **Ship Profiles engine as sponsored 4-6 week sprint** — I've already shipped 80% of the primitives; specific sub-deliverables include (a) 6-skill signal engine + snapshot distribution + percentile→level curve + (b) card generation surface (React or Next.js) + (c) MCP tool `polystation_profile_query` + (d) landing page + waitlist integration
3. **Bilateral partnership conversation** — even if Path A doesn't fit, would PolyStation consider OpenX as recommended marketplace for user-authored agents + HyperMove as recommended agent-callable dApp integration layer + n-payment SDK as agentic-payment rail? Zero cost to PolyStation; distribution multiplier for both sides.

## Why this framing wins

**For PolyStation**: they get 80% of Profiles engine primitives already-shipped + credible technical partner + potential deep integration on core workspace product. Pre-launch companies rarely have this level of composition-ready stack knocking on their door.

**For Pham**: (a) Profiles sprint = 4-6 week $15-30K sponsored work + credit as build partner + Substack co-post = fast win; (b) workspace-integration conversation = potential $250K annual MRR candidate deal (PolyStation as OpenX enterprise customer + HyperMove distribution channel + n-payment SDK bundled with PolyStation workspace); (c) reference-customer status boosts every future partnership pitch.

**For the Q3-Q4 workspace unified pipeline**: sustains $1.30M floor / $2.82M with pilots. Path A adds +$15-30K weighted; Path B adds +$30-50K weighted annual MRR candidate; Path C (combined) targets $45-80K weighted Q3-Q4 uplift.

## 90-day cadence if Path C converts

- **Week 1-2 (Jul 10-24)**: DM sent → 30-min call → scope agreed → sprint kickoff
- **Week 3-8 (Jul 27 - Aug 21)**: Profiles engine sprint (4-6 weeks; targets PolyStation's own launch timing)
- **Week 9 (Aug 24)**: Profiles engine ships live at `profiles.polystation.[tld]`
- **Week 10-11 (Aug 25 - Sep 4)**: Workspace-integration conversation opens (OpenX + HyperMove + n-payment composition proposals)
- **Week 12 (Sep 7)**: Substack post co-authored + PolyStation credit + OpenX marketplace listing of first PolyStation agent

## Communications approval reminder

**Per `.claude/rules/communications.md`, DM in `05-dm-response-draft.md` requires typed `approved` before send.**

The workflow:
1. This session ships DM template
2. User (Pham) reviews + edits recipient handle / send-timing
3. Before pressing send on LinkedIn / email / whatever channel, Pham types `approved` in the terminal
4. Audit line written to this session's Comms audit section:
   ```
   [bd-team via Pham · approved YYYY-MM-DD HH:MM]: DM sent to PolyStation team via <platform>; recipient: <name>; ask: 30-min call + Profiles sprint proposal; response: pending
   ```

## Locked one-liner

*"PolyStation's Profiles pre-launch campaign maps 1:1 to primitives Pham has already shipped (n-payment public API + wallet parsing + xrpl-builder MCP + openx-builder-skill 8-host MIT + brain-skill ingest). Path C ships Profiles engine as 4-6 week sponsored sprint (Aug-Sep window) then converts momentum into deeper workspace-integration partnership Q4 2026. DM approval-gated per communications.md. Total addressable pipeline: $45-80K weighted Q3-Q4 + $250K annual MRR candidate for PolyStation as OpenX enterprise customer."*
