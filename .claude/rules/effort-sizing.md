# Effort sizing (t-shirt) — mandatory pre-flight + XL gate

**Mandatory, no exceptions.** Applies to every research session, briefing, upgrade proposal, or ad-hoc BD/comms task run inside this workspace.

This is the always-loaded enforcement layer for the sizing behaviour. The full tier definitions + example outputs are here.

## 1. Mandatory t-shirt size on EVERY session / investigation / upgrade / DM batch

State an up-front **S / M / L / XL** size before diving in, and on every substantive reply. No silent research sessions or unbounded upgrade sprints.

- **S** — trivial: one AutoResearch query / one file / single-source read / single-DM outreach
- **M** — a research session with 5-10 AutoResearch queries, 3-5 files, or a Substack draft + Vietnamese tutorial mirror
- **L** — a full daily-research briefing including v-patch + cross-product build brainstorm + workspace README update (typical daily-research skill run)
- **XL** — new-topic deep-dive from scratch / new-product PRD package / cross-product multi-day sprint / workspace-level upgrade like this v0.1 upgrade / any session projected >6h Pham time

Pick the lowest tier that fits; if torn, pick the higher one.

## 2. XL is NOT permitted (hard block — no exemption) — decompose to ≤ L first

bd-team runs on **Pham's local box with no admin approval channel** (unlike the Slack-connected `claude.workspace`). Therefore **XL tasks are blocked outright, with no exemption**.

If a task sizes to **XL**:
1. State the XL size + why (list the specific factors: number of files, number of external channels, projected hours, cross-product touchpoints)
2. **Decline to run it as-is**
3. Propose splitting it into S / M / L pieces or narrowing scope

Only start once it is broken down to **≤ L**. This is not a "wait for ack" gate — there is no one to ack it here; it is a hard stop until the work is smaller.

## 3. Session-level examples

| Task | Size | Rationale |
|---|---|---|
| One-off "look up t54.ai baseline metric" | S | Single AutoResearch query, single fact lookup |
| Substack draft one pillar refresh | S-M | Depends on whether AutoResearch is needed |
| Full daily-research briefing (XRPL/Flare/Stellar) | L | Multi-query AutoResearch + v-patch + build-with-products + README update |
| New product PRD package (5+ sub-PRDs, sprint plan) | XL → decompose | Break into: (a) source-code scan session S; (b) market intel refresh M; (c) design + Gstack scoring session M; (d) sprint plan session M; (e) pre-mortem + retro M |
| Workspace v0.1 upgrade (this session, 11 files) | XL → decompose | Break into: (a) reference-pattern extraction S; (b) current-state audit M; (c) Gstack scoring S; (d) design proposal M; (e) file ship batch L; (f) README update S |
| Weekly cash-gate retro | S | Read 3 files + update 2 lines + append 1 footer |

## Why

Pham needs a cost forecast before every session, and on a local box (no approval surface) a runaway XL session can't be interrupted by an admin — so XL is forbidden here entirely and must be decomposed.

Long research sessions that sprawl past ~6h Pham time consistently produce work-in-progress files that don't ship, cross-product narratives that don't get published, and cadence artifacts that go stale. Decomposition into ≤ L pieces preserves ship velocity.
