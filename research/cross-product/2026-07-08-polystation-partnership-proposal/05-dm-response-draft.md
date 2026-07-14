# DM response draft — PolyStation team (Path C: Profiles build sprint + composition partnership)

**⚠ REMINDER**: Per `.claude/rules/communications.md`, this DM requires **typed `approved`** from Pham before send. Draft only; not sent.

## Recipient (contact channel unknown; assumed via same channel Pham received the spec)

**Recipient**: PolyStation team member who shared the spec
**Platform**: same channel Pham received the shared Notion link (LinkedIn / X / email / Telegram / Discord — Pham to fill in)
**Ideal send time**: Thu Jul 10 or Fri Jul 11 morning VN time (~2 days after spec was shared; not too eager, not too slow)
**Conversion goal**: 30-min call → Path A sprint scope + Path B composition partnership implied
**Send-time rationale**: file was created Jul 8 = same day Pham received it. 2-day response time is professional; 24-hour response is too eager (looks desperate); 5-day response is too slow (looks disinterested).

## DRAFT (v3 — CURRENT PRIMARY: dev-team framing per user feedback Jul 8 16:59 VN)

**⚠ Latest**: v3 shipped as the current primary in [`06-dev-team-positioning.md`](./06-dev-team-positioning.md). Positioning shifted from "founder of OpenX + HyperMove + n-payment SDK" → **"independent dev team specialized in agentic + web3 primitives"** with capability + scale metrics as portfolio credentials. **Path B composition-partnership section REMOVED entirely** to eliminate competing-product-founder signal. Explicit **handoff-ready + no vendor lock + work-for-hire** terms added. See `06-dev-team-positioning.md` for full analysis of what PolyStation wants + positioning rationale.

## DRAFT (v2 — SHORTENED per user feedback Jul 8; ~200 words; icon-driven; product-name-neutral)

**⚠ Change log v2 vs v1**: (a) removed specific product names (OpenX / HyperMove / n-payment SDK) — replaced with generic capability descriptions; (b) tightened from ~650 words → ~200 words; (c) added icons + bullet structure for easy scan; (d) preserved full information (offer + composition angle + 2 asks + 3 scope questions).

```
Hey [name],

Thanks for sharing the Profiles spec — really elegant marketing hook. Pasted a wallet → card in <30s is exactly the friction-free entry that works. Using the Polymarket public API means zero auth barrier for eligible users.

Reading the spec, I already have ~80% of the Profiles engine primitives shipped in production (multichain public-API + wallet-parsing patterns, MCP tool distribution to 8 agent hosts, live visual-card generator surface). The 6 sub-primitives in your spec map to ~92-120h total engineering — 4-6 week sprint at my pace.

🚀 The offer
- **4-6 week sponsored sprint**, target Aug 30 launch
- Aligns with my other Q3 sprints (all wind down Aug 24-29)
- **$15-30K cash** + PolyStation build-partner credit + Substack co-post
- Sweat-equity variants welcome if budget is thin

🧩 Beyond Profiles (worth mentioning for later)
Your workspace positioning — "teams and agents work together on projects/meetings/connected apps" — maps to primitives I already ship in production:
- 🏪 an agent-marketplace layer (users publish + hire agents; per-query settlement)
- 🔌 an agent-callable dApp layer (3 lines of HTML → any web3 dApp callable across 27+ chains)
- 💳 an agentic-payment SDK (14 protocols × 5 stablecoin rails)
- 🧠 sub-agent orchestration + memory consolidation (shipping in my Aug 4-29 sprint)

Composing on shipped primitives = **6-12 months faster** than building from scratch. Not urgent — Profiles first.

📞 Two specific asks

**1. 30-min founder-to-founder call this week or next?** I'll walk through the Profiles engine plan (6 sub-primitives + tests + deploy) + share my Q3 shipping context.

**2. If sprint interests you**, could you share:
- 🎯 Target Profiles launch date
- 💰 Paid promotion budget (Content Rewards / X boosts / etc.)?
- 👥 Team building internally or shopping externally?

These 3 answers determine sprint sequencing.

📎 Links
- Calendly: https://calendly.com/phamdat721101/30min
- Email: phamdat721101@gmail.com
- GitHub: https://github.com/phamdat721101
- Substack: @phamnim

Recent tutorials showing the stack in action:
- Jun 21: "Paid HTTP for Agents"
- Jul 1: "One-prompt agent onboarding"
- Jul 5: "Publish an agent → train an agent team"

Looking forward.

Best,
Pham Nim
```

## DRAFT (v1 — ARCHIVED; verbose with specific product names)

<details>
<summary>Click to expand v1 (original ~650 words)</summary>

```
Hey [name],

Thanks for sharing the PolyStation Profiles spec — really elegant marketing hook. Pasted a wallet, want a card in <30s: F7 burden-of-proof inverted + F10 convenience moat is exactly right. And using Polymarket's public API as the data source means zero friction for eligible users.

I'm Pham Nim, founder of HyperMove + OpenX + n-payment SDK. Reading the spec, I already have ~80% of the Profiles engine primitives shipped in production. Three concrete data points before the ask:

1. n-payment SDK v0.29.1 (shipped Jun 21, ~765 weekly npm downloads) handles public-API-integration + wallet-parsing + snapshot-distribution patterns across 27 chains. The Polymarket Data API integration would take me ~12h using the existing src/xrpl/, src/goat/, src/flare/ patterns.

2. openx-builder-skill v0.1 (MIT, shipped Jun 28 to github.com/phamdat721701/openx-builder-skill) is an 8-host Anthropic Agent Skill installer (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory). Direct template for shipping polystation_profile_query as an MCP tool = ~8h.

3. hypermove.dev/portal/generate is live today at hypermove.xyz — Next.js 14 visual card generator with wagmi + wallet detection. Direct template for Profiles card generation surface = ~28h.

The 6 sub-primitives in your spec map to ~92-120h total engineering at my pace. Ship-able in 4-6 weeks.

The specific offer:

I'd love to ship the Profiles engine end-to-end as a sponsored 4-6 week sprint, targeting Aug 30 launch (which aligns with my other Q3 sprints — HyperMove Sprint 1 Aug 1, OpenX PRD-U OAP v2 Aug 4-29, all winding down by Aug 24 - Aug 29). Compensation range $15-30K cash + PolyStation build-partner credit + Substack co-post attribution. Happy to consider sweat-equity variants if budget is thin.

Beyond Profiles: I noticed the workspace positioning ("teams and agents work together, built on company context, connected apps") maps cleanly to a longer conversation about how OpenX (agent marketplace where PolyStation users publish/hire agents), HyperMove (agent-callable dApp layer PolyStation calls through), and n-payment SDK (agentic-payment rail underneath) could compose with your core workspace product. Not urgent — first thing is Profiles. But worth mentioning because building on shipped composition primitives = 6-12 months faster than building from scratch.

Two specific asks:

1. Would you have 30 minutes this week or next for a founder-to-founder call? I can walk through the Profiles engine plan (all 6 sub-primitives + tests + deploy) + share my HyperMove + OpenX + n-payment shipping context.

2. If sprint sounds interesting: could you share (a) target Profiles launch date, (b) whether the campaign has paid promotion budget (Content Rewards / X paid boosts / etc.), and (c) whether your team is building Profiles internally or shopping externally? These 3 answers determine sprint sequencing.

Calendly: https://calendly.com/phamdat721101/30min
Email: phamdat721101@gmail.com
GitHub: https://github.com/phamdat721101
OpenX: https://openx.the-valley.xyz
HyperMove: https://hypermove.xyz
Substack: @phamnim

Recent Substack tutorials that show the stack in action:
- Jun 21: "Paid HTTP for Agents — Shipping an x402 RLUSD Service on XRPL Testnet"
- Jul 1: "OpenX ships one-prompt agent onboarding"
- Jul 5: "From publish an agent to train an agent team"

Looking forward to the call.

Best,
Pham Nim
Founder, HyperMove + OpenX + n-payment SDK
```

</details>

## Structure of the v2 DM (per `02-deal-flow-structure.md` 6-step framework)

1. **HOOK**: reference specific F7 + F10 Gstack framings from the spec ("F7 burden-of-proof inverted + F10 convenience moat" — signals Pham has deeply engaged with the spec, not skimmed)
2. **VALUE STACK**: 3 concrete data points that map Pham's shipped primitives directly to Profiles sub-primitives
3. **OFFER**: 4-6 week sponsored sprint at $15-30K + build-partner credit + Substack co-post (concrete deliverable, specific dollar range, specific timing)
4. **PROOF**: 3 shipped-product proofs (n-payment v0.29.1 npm downloads + openx-builder-skill MIT + hypermove.dev/portal/generate live) + 3 Substack tutorial URLs
5. **ASK**: 2 specific asks (30-min call + 3 scope-defining questions)
6. **FOLLOW-UP**: implied (Path C ladder Day 3 nudge + Day 7 alt-path + Day 14 warm-drop per communications.md)

## Why this DM works

**For PolyStation**: they immediately understand that (a) Pham has read the spec deeply enough to reference specific Gstack frames, (b) Pham has already-shipped primitives that reduce their build time from 3-6 months internal → 4-6 weeks external, (c) Pham has a shipping track record (Substack + GitHub + npm) not just a pitch, (d) the offer is concrete ($15-30K cash range, 4-6 week timeline, specific deliverable list).

**For Pham**: this DM opens Path A immediately + implies Path B for follow-up + establishes technical credibility upfront so the 30-min call is scoped to "which parts of Profiles do we build first" not "why should we trust you."

**Length**: ~650 words. Longer than DM #7 CTO (~600 words) but appropriate for founder-to-founder cold outreach where the recipient shared the spec first (implicit warm-relationship floor).

## Follow-up cadence

- **Day 3 (Sat Jul 12 or Sun Jul 13)**: soft nudge with 1 new piece of info — "quick nudge — noticed Cloudflare Monetization Gateway launched Jul 1 (~20% of internet traffic) which is directly relevant to how Profiles could be paid-MCP-callable from Claude Desktop. Would love your CTO perspective."
- **Day 7 (Thu Jul 17 or Fri Jul 18)**: alternate-path — email if LinkedIn/X DM was original channel; or LinkedIn if email was original. Attach 1-page async scope document if no response.
- **Day 14 (Thu Jul 24 or Fri Jul 25)**: warm-drop; log in `_brain/sales/lighthouse-pipeline.md` as "cold — retry Q4 with new PolyStation-adjacent hook (Substack #17 XRPL published Jul 20; OpenX PRD-U OAP v2 shipping Aug 29; HyperMove Sprint 1 Aug 1)."

## Approval checklist before send

- [ ] Recipient name + preferred contact channel confirmed with Pham
- [ ] Send-time appropriate for recipient timezone
- [ ] Draft reviewed by Pham; any edits requested applied
- [ ] Calendly + email + Substack links all functional
- [ ] Substack tutorial URLs verified
- [ ] Response tracking entry added to `_brain/sales/lighthouse-pipeline.md`
- [ ] Pham types `approved` in the terminal before sending

## Audit line placeholder

Post-approval + send, paste into this session's `## Comms audit` section:

```
[bd-team via Pham · approved YYYY-MM-DD HH:MM]: DM sent to PolyStation team member via <platform>; recipient: <name>; ask: (1) 30-min founder-to-founder call + (2) 3 scope-defining questions (launch date + paid budget + internal-vs-external team); offer: Profiles engine 4-6 week sponsored sprint $15-30K + build-partner credit + Substack co-post; response: pending; follow-up cadence: Day 3 soft nudge (Cloudflare Monetization Gateway new-info) + Day 7 alt-path (email/LinkedIn switch + 1-page async scope doc) + Day 14 warm-drop; conversion goal: Path C combined (Path A sprint + Path B composition partnership)
```

## Alternative DM variants (if primary is edited)

**Variant B — shorter (400 words) if the primary feels too long**:
- Drop the workspace-composition paragraph
- Keep only Path A concrete offer + 30-min call ask + Calendly link
- Faster for LinkedIn InMail 300-char preview

**Variant C — technical-only if recipient is engineer-tone**:
- Lead with sub-primitive breakdown (~92h across 6 sub-primitives)
- Skip the Gstack references
- Emphasize the ~80% code-pattern reuse from n-payment/xrpl-builder/hypermove.dev
- Include a direct link to a GitHub gist with proposed file structure

**Variant D — VC/investor-tone if recipient is business/PM**:
- Lead with unit economics ($15-30K sprint budget + $30K weighted MRR annualized composition)
- Skip technical sub-primitive detail
- Emphasize distribution multiplier (OpenX + HyperMove + n-payment cross-listing)
- Include a direct link to prior lighthouse partnerships (HyperMove × GOAT Jun 16 funded)

**Default recommendation**: use Primary Variant. Adjust to B/C/D only if Pham has specific intel about recipient tone/role.

## Locked one-liner

*"Path C DM opens Path A concrete + implies Path B for follow-up. 6-step deal-flow framework: Hook (Gstack F7+F10 references) → Value Stack (3 shipped primitives) → Offer ($15-30K sponsored sprint Aug-Sep) → Proof (npm + MIT installer + live demo + 3 Substack tutorials) → Ask (30-min call + 3 scope-defining questions) → Follow-up (Day 3 + 7 + 14 ladder). ~650 words. Approval-required per communications.md. Response tracking via `_brain/sales/lighthouse-pipeline.md`."*
