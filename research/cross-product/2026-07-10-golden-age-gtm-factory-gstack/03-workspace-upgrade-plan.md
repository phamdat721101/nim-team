# 03 — Workspace-upgrade plan

Goal: extract the proposal's genuinely-good machine and bolt it onto what bd-team + the products already are, **without** adopting the undefensible consultancy GTM and **without** violating the Jul 9 cash-first directive.

## Part 1 — The 3 loop primitives, mapped to what already exists

| Primitive | Proposal says | bd-team status today | Upgrade |
|---|---|---|---|
| **Server-side compaction** | Auto-compact context so long tasks stay stable | Already have (harness auto-compaction + `strategic-compact` skill) | No build. Keep long sessions; trust compaction. |
| **Coordination** | One thread spawns + stitches parallel sub-agents | Have `subagent` tool; the 5 named BD agents (lead-DM-replier, grant-drafter, substack-drafter, lighthouse-checkin, operator-meta) were *designed* Jun 7 but never shipped — cash still $0 | Ship **1** agent, not 5: the one that moves a pending artifact. Prove it collects before fanning out. |
| **Triggers** | Agent wakes on external events (GitHub issue, error log, reply) | **Missing.** This is the one genuinely-absent primitive. | The real upgrade. Wire 3 triggers (below) — but only *after* the first dollar. |

### The 3 triggers worth wiring (post-first-dollar)
1. **DM-reply trigger** → when any of the 3 pending Jul-9 threads (Kevin/PolyStation, Joey Lau/Virtuals, GOAT Foundation) gets a reply, agent drafts an approval-gated response (respects `communications.md` per-message approval).
2. **Grant-deadline trigger** → T-N before SCF / XRPL Wave 9-10 / Flare AI / FAssets Incentive close, agent assembles the submission from already-drafted materials.
3. **Paid-call trigger** → when the live HyperMove MCP Gateway logs a paid x402 call, log it to a `cash-arrival-log` and fire a follow-up. This closes the F6 reflexive loop against *real revenue signal*, not a hypothetical.

## Part 2 — Value-maxing config (adopt now, near-zero effort)
- OpenX already switched to **Nova Micro cheapest-default** (Jul 7). Extend the same discipline: route bd-team's own high-volume agent work (research sweeps, first-draft outreach, log summarization) through a **Luna-class cheap tier**; reserve expensive reasoning (Sol/Opus-class) for **taste and judgment** — Gstack scoring, security audit of money paths, final-send approval.
- Rule of thumb from the proposal, adopted: *"Luna/Nova for verifiable high-volume work; premium only where results are hard to check."*

## Part 3 — Daily routine, re-aimed at the actual cash directive
The proposal's 4-block routine is structurally sound; only the *content* of each block changes from "sell strangers' paywall conversions" to "convert what's already built + shipped."

```
[AM]   Distribution engine — not cold SDR. Push the shipped rail:
       HyperMove MCP Gateway URL + n-payment npm to the 3 warm threads
       already open (Virtuals / GOAT / PolyStation) and 1 new warm room
       (sqrDAO / APAC DAO). Value-maxed drafting on cheap tier.
[MID]  Diffuse + approve — review replies on mobile, approve/authorize
       per communications.md. Move the closest artifact toward a wallet-yes.
[PM]   Factory loop — but aimed inward: harden HyperMove MCP Gateway paid
       path (human-audited), or ship the AgenticFAssets hackathon submission
       (Rank 1 — hard external deadline). Agent drafts, Pham audits money code.
[LATE] Dream cycle — sweep the day, write ONE SKILL.md fix, update
       cash-arrival-log + lighthouse-pipeline, lock tomorrow's single ship.
       Then hard stop (keep the mandatory-rest rule).
```

**North Star swap:** replace *"close 1 paywall client/day = $3K"* with *"convert 1 already-written artifact/day into a counterparty yes."* First yes can be a signed pilot, a paid MCP call, a grant submission accepted, or a partnership call booked — anything a counterparty commits to with a wallet or a signature.

## Part 4 — What to adopt vs reject (decision, not discussion)
- **ADOPT:** loop primitives (compaction/coordination/triggers), value-maxing config, nightly dream-cycle → SKILL.md, attention-as-constraint framing, bounded-window human role.
- **REJECT:** cold-outbound $3K-upfront-from-strangers, "convert other people's paywalls" as the product, agent-self-audits-money-code.
- **REPLACE:** the North Star (paywall clients → artifact-to-yes conversions); the ICP (generic SaaS → real-agent-traffic data/RPC/MCP providers + the warm rooms Pham already has).

## Part 5 — Sequencing (respecting E2: collection is the bottleneck)
1. **Jul 11 (today+1):** pick the single Jul-9 artifact closest to a wallet-yes; run the draft→verify→taste→send loop manually; send it. **No agent-fleet build yet.**
2. **After first dollar / first committed yes:** wire the 3 triggers above so the machine optimizes a *proven* motion.
3. **Only then:** consider the `agents.md` Slack-controller fleet the proposal offered. Building it before the first yes would be the 46th machine and the 0th sale.

## On the offered `agents.md`
The proposal ends offering to draft an `agents.md` Slack-controller system prompt. It's the right artifact — but per E2 and Part 5, it should be built *after* the motion is proven, not before. Recommend: defer until one artifact converts, then codify the exact motion that worked into `agents.md` (so it encodes a real playbook, not a hypothetical one). Confirm before building.
