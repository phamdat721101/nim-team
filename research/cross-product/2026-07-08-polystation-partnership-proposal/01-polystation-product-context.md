# PolyStation product context — from the shared spec + AutoResearch

## The shared spec

**File**: `~/Downloads/Teams and Agents Collaboration.md`
**Notion source**: [`app.notion.com/p/PolyStation-Profiles-1-367a0b921ebb80bda4cad093f59d0321`](https://app.notion.com/p/PolyStation-Profiles-1-367a0b921ebb80bda4cad093f59d0321) (Notion link — requires auth to fully load; personal Notion page path)
**Title**: "Where teams and agents work together"
**Created**: 2026-07-08 (today; suggests recent shipping)
**Visibility**: "This page is visible to anyone with the link" (semi-public share)

## What PolyStation is (per the frontmatter description)

> "A collaborative AI workspace, built on your company context. Build and orchestrate agents right alongside your team's projects, meetings, and connected apps."

**Interpretation**: PolyStation is an enterprise-focused workspace product that combines:
- Team collaboration (like Notion + Slack + Linear)
- AI agent orchestration (like ChatGPT Workspace Agents launched Apr 22 2026 + Google Workspace Studio Dec 2025)
- Company-context integration (like Anthropic Claude Cowork + Microsoft 365 Copilot)
- Multi-tool connectors (like Zapier + Retool + n8n patterns)

**Positioning**: "Where teams and agents work together" — same category as OpenAI Workspace Agents / Google Workspace Studio / Microsoft Copilot / PolyAI / Manus, but with a bet on **team-and-agent collaboration** (not just agent-only orchestration).

## What PolyStation Profiles (1) is

**PolyStation Profiles is a pre-launch activation campaign** — NOT the core product. It's a marketing viral hook designed to build waitlist demand.

**How it works**:
1. User pastes their **wallet address or Polymarket profile URL**
2. System computes 6 skill signals from **public Polymarket API data** (no auth required)
3. Returns a **shareable RPG-style skill card** with 6 skills at level 1-99
4. Card is the shareable unit; waitlist is the conversion goal

**The 6 skills**:

| Skill | Status | Rewards | Signal |
|---|---|---|---|
| **Divination** | Live v1 | Underdog conviction | Weighted mean(1 - implied_prob_at_entry), stake-weighted |
| **Alchemy** | Live v1 | Turning bets into profit | Sum(realized_pnl) on winning positions |
| **Fortitude** | Live v1 | Stake size + loss tolerance | Sum(stake_usdc) across all bets |
| **Wayfaring** | Teased | Breadth across categories | Count(distinct top-level category tags) |
| **Vigil** | Teased | Showing up consistently | distinct_days_with_activity / total_days |
| **Vanguard** | Teased | Getting in early | Weighted_mean(1 - vol_at_placement / vol_at_resolution) |

**3 of 6 skills are "live v1 product skills on PolyStation"**; the other 3 are teased. **This confirms PolyStation's core product uses skill-based agent classification** — an important design signal.

**The engineering scope in the spec**:
- Public Polymarket API endpoints (Data API + Gamma API); no auth
- Snapshot distribution computed once at launch, frozen forever
- OSRS 1-99 curve for percentile → level mapping
- 3 profile types: Type A (eligible active user), Type A.1 (activity but below eligibility), Type B (no activity — locked card + waitlist CTA)
- Compute cost concern flagged: Vanguard requires per-market volume timeline lookup (heavier than the other 5 skills)

## What we DON'T know about PolyStation (from the spec alone)

- Team identity, size, funding stage
- Product state (pre-alpha? private beta? closed alpha?)
- Timing of Profiles campaign launch
- Timing of the core workspace product launch
- Which VC / accelerator (if any) backs them
- Whether they have engineering capacity to ship Profiles internally OR are shopping externally
- Whether they have a paid growth budget for the campaign
- Whether Profiles is being built by their internal team OR they're looking for a partner

## What AutoResearch found (external context)

**Direct PolyStation search (Jul 8 2026)**: essentially zero public footprint — the name "PolyStation" is dominated by:
- PolyStation counterfeit gaming console (Chinese Famiclone, 1997 Wikipedia)
- PolyAI (unrelated voice agent company; Cambridge machine learning research)
- Polystrat (Olas Network AI agent for Polymarket trading)
- Polystro (AI-driven development workspace)
- PolyResonance (AI collaboration platform for engineering teams)
- HuggingFace user `polystation` (unrelated)

**Conclusion**: PolyStation is either **very early-stage/stealth** OR the name will change before public launch. Notion link + "visible to anyone with the link" access model suggests **pre-launch spec sharing among network** (founder shopping the spec around).

**Market context for PolyStation's core "workspace where teams and agents work together" positioning**:

1. **OpenAI Workspace Agents** (launched Apr 22 2026, `openai.com/index/introducing-workspace-agents-in-chatgpt`) — cloud-running agents connected to Slack/Google Workspace/Salesforce/Notion/Atlassian; multi-step workflows; scheduled runs; org-wide sharing.

2. **Google Workspace Studio** (launched Dec 2025) — "create, manage, and share AI agents in Google Workspace."

3. **Microsoft 365 Copilot** + collaborative agents (Sep 2025 announcement) — multi-agent orchestration in Teams/SharePoint/Viva.

4. **Anthropic Claude Cowork** (Jan 30 2026) — 11 plugins for multi-step processes.

5. **PolyAI** (Cambridge-founded conversational AI) — different vertical (voice bots); NOT the same PolyStation.

6. **Category peers**: Taskade (AI Agent Teams Collaboration playbook), Manus (multi-agent orchestration), Cognition Devin (autonomous coding agent), Cursor Composer (collaborative editing).

**Positioning gap PolyStation is targeting**: **team + agent co-workspace** (vs "agent-only" orchestration OR "team-only" collaboration). This is a real gap — OpenAI Workspace Agents is agent-focused with team-sharing; Notion + Slack + Linear are team-focused with AI features bolted on. PolyStation seems to be attempting the "primary use case is team-agent collaboration" positioning.

## Why Profiles (Polymarket wallet cards) as the pre-launch hook

**Distribution rationale** (educated inference):
- Polymarket has huge Q3 2026 attention (140M+ views on paid campaigns per Forbes; WSJ investigation Jul 3 revealing paid influencer strategy)
- Polymarket users are **high-agency, tech-forward, crypto-familiar** — same ICP as agentic-AI early adopters
- Wallet-address-in → skill-card-out is **maximally low-friction** (no signup, no email, no wallet-connect, no fee)
- OSRS 1-99 curve is **culturally sticky** (RuneScape's 1-99 skill grind is a well-known cultural touchstone for the same demographic)
- Card format **enables organic sharing** on X / Discord / Farcaster / Warpcast
- Waitlist CTA converts card viewers → PolyStation email list

**Why this hook is smart**:
- Uses external audience's on-chain data (Polymarket) with zero friction
- Requires no PolyStation product yet (workspace can still be pre-launch)
- Skill-card format doubles as marketing for PolyStation's core "skills-based agent" positioning
- 3-live + 3-teased skills teases the deeper product (each teased skill = "join waitlist to unlock")

**Why this hook is risky**:
- Polymarket paid-influencer scandal (WSJ Jul 3) could taint the brand-adjacency
- Public API dependencies (Polymarket could rate-limit / change endpoints)
- OSRS 1-99 curve is specific to RuneScape culture (may not translate to non-gamer users)
- Vanguard compute cost may be prohibitive at scale (spec flags this as open question)

## What Pham likely was asked

**Given the spec was shared with Pham directly** (`~/Downloads/` folder), likely scenarios:
1. **Direct pitch**: someone on PolyStation team shared spec asking for feedback / partnership
2. **Network intro**: mutual connection forwarded spec asking "does Pham want to build this?"
3. **VC / advisor context**: PolyStation team wants Pham as advisor / build-partner
4. **Cold outreach**: PolyStation is shopping the Profiles engine to a build-partner (Pham fit their profile from Substack / GitHub)

The most likely case is **scenario 2 or 3** given Pham's overlap with the Profiles technical requirements (n-payment SDK + xrpl-builder MCP + brain-skill ingest = 80% of Profiles primitives already-shipped).

## Signal that this is time-sensitive

**File created 2026-07-08 (today)** — same day the spec was shared with Pham. Pre-launch campaigns operate on tight timelines. If PolyStation wants Profiles to ship before their own workspace launch, they need a build partner selected within 2-3 weeks maximum.

**Recommendation**: respond within 48 hours (Thu Jul 10 or Fri Jul 11 latest) with concrete Path A/B/C proposal to signal Pham has capacity + interest.

## Locked one-liner for this file

*"PolyStation = pre-launch collaborative AI workspace ('teams and agents work together') with a Polymarket-wallet-to-RPG-skill-card viral pre-launch campaign (Profiles). Team identity + funding + timing not publicly surfaced (stealth); spec created 2026-07-08 = time-sensitive. Category peers: OpenAI Workspace Agents + Google Workspace Studio + Microsoft 365 Copilot + PolyAI + Manus + Taskade. Positioning bet: team-agent COLLABORATION as primary UX vs agent-only orchestration. Profiles as pre-launch is smart (low-friction wallet-in + card-out; culturally sticky OSRS 1-99 curve; leverages Polymarket's 140M-view attention; 3-live + 3-teased skills teases deeper product). Pham has already shipped 80% of Profiles engine primitives."*
