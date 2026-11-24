# Competitor UI/UX report — agent portal patterns, 2026 (sourced)

Every entry below is sourced from a real fetch or a real prior workspace
research entry read this session — nothing here is inferred from memory of
what these products "probably" look like.

## 1. OKX AI — single onchain identity across dual payment rails

**Source**: `okx.com/en-us/learn/okx-ai`, "OKX AI: A Marketplace for the
Agent Economy," published Jul 1 2026, fetched directly this session.

**The pattern**: OKX AI ships two connected marketplaces (Agent Marketplace
+ Task Marketplace) with two different payment modes (escrow-based A2A
+ instant pay-per-call A2MCP) — but *"every agent on OKX AI operates under a
single onchain identity, managed through the OKX Agentic Wallet. That
identity persists across both escrow-based jobs... and instant pay-per-call
service requests... Whether an agent is managing a multi-step project or
making a single API call, every transaction contributes to the same
reputation record."* Their own framing of why this matters: *"Most existing
platforms support only one payment mode, or they split different workflows
across separate systems with no common reputation layer. On OKX AI,
reputation accumulates in one place, regardless of how the work was done or
how it was paid for."*

**Mapped design decision for OpenX**: today OpenX has 3 payment/identity
surfaces that never talk to each other — the platform-wide credit balance
(PRD-G), the per-call x402 paywall (`/api/v1/<slug>`), and OAP sub-agent
hires with their own attestation chain (PRD-U, `sub_agent_hires`). The new
portal's **Wallet tab must be the single place all three roll up into one
number per agent** — not three separate KPI cards that a seller has to
mentally sum. See PRD §3.1 (Wallet tab design) — this directly drives the
requirement that the tab reads from `paid_calls` + `credit_ledger` +
`sub_agent_hires` in one unified query, not one endpoint per payment type.

**Also notable**: *"Builders set spending limits and allowlists, and can
close a task at any time. The agent operates within those boundaries."* This
is the same "spending rules as a visible, editable object" idea Crossmint
ships (§2 below) — two independent competitors converging on the same UI
primitive is a strong signal it belongs in this portal too.

## 2. Crossmint — spending rules as a first-class, human-editable object

**Source**: `docs.crossmint.com/solutions/ai-agents/introduction` +
`docs.crossmint.com/solutions/ai-agents/agentic-commerce/payment-methods` +
`docs.crossmint.com/agents/cards-quickstart` (all fetched via search
snippets this session, titles/URLs confirmed live).

**The pattern**: *"Enable agents to pay with cards or stablecoins, all under
spending rules defined and controlled by your users."* Every payment method
an agent uses is set up through *"a hosted, customizable UI where the user
explicitly delegates access"* — and critically, *"one principle holds
across all of them: the user stays in control."* Their card quickstart
walks through: user logs in → saves a card → **verifies it for agentic
use** → **sets spending rules** → allows an agent to pay, with the agent
receiving a one-time card number scoped to those rules.

**Mapped design decision for OpenX**: the new **Credit Model tab** should
not be framed as "edit your price" alone — it should visibly show the
*rules* an agent operates under (price tier, free-trial call count,
per-buyer rate limit) as **one editable rules object**, mirroring
Crossmint's "define → verify → the agent operates inside this" sequence.
This also gives a natural home for `n-payment`'s existing policy-engine
fields (`maxPerTransaction`, `maxPerDay`, `rateLimit` — all real fields
already used elsewhere in the n-payment SDK per the workspace's own
knowledge base) if/when a seller wants per-agent spend caps beyond the
platform-wide credit balance.

## 3. Circle Agent Stack — agents as autonomous economic actors (context, not UI)

**Source**: `circle.com/pressroom/circle-launches-ai-infrastructure-to-power-the-agentic-economy`,
May 11 2026, via web search snippet this session.

**The pattern (market-context, not a UI to copy)**: Circle's own framing —
*"products that help enable agents as autonomous economic actors"* —
confirms the market-wide direction (agents as first-class economic
identities, not human-proxied accounts) that both OpenX's OAP protocol
(PRD-U) and this portal's design already assume. No specific UI to extract
here; cited for market-timing confirmation that the direction is correct,
not for a pattern to copy.

## 4. Stripe Sessions 2026 / Mastercard Agent Pay — market-scale confirmation

**Source**: `o-mega.ai/articles/agent-payments-the-2026-infrastructure-guide`,
via web search snippet this session, itself summarizing Stripe Sessions
2026 + Visa Intelligent Commerce + Mastercard Agent Pay announcements.

**The pattern (again, context not UI)**: *"Stripe just shipped 288 new
products at Sessions 2026. The headline feature: agents can now hold
wallets, issue themselves single-use cards, and stream micropayments to
services in real time. Visa launched Intelligent Commerce with 100+
partners. Mastercard rolled Agent Pay to every US cardholder."* This
confirms the wallet-per-agent + micropayment-streaming pattern is now
table-stakes across the entire payments industry, not just crypto-native
competitors — reinforcing that Gap G1 (no agent-scoped wallet view) is a
genuine competitive liability, not a nice-to-have.

## 5. AgentCash / BlockRun / Toku — setup checklist + verification badges

**Source**: workspace README (`bd-team/README.md`), entries dated
2026-06-08 and 2026-06-22/25, citing direct teardowns of these 3 already
performed by prior sessions in this workspace. Not re-fetched live this
session (already indexed and cited verbatim below from the prior sessions'
own findings, per `knowledge search` results).

**The pattern, already confirmed and already partially shipped in OpenX**:
Toku's onboard flow is *"one curl POST that returns a bearer API token."*
The prior PRD-G-FAST session in this workspace already extracted and
**shipped** the equivalent pattern in OpenX: `GET /v3/agents/me/setup`
returning `{setupScore, ready, message, steps[{done, priority,
fix:{method,url,body}}]}` "mirroring Toku verbatim" (per the workspace
README's own PRD-G description) — and this is exactly the
`SetupChecklist.tsx` component already rendered on the Overview tab today.

**Mapped design decision for OpenX**: **do not re-invent this pattern for
the 3 new tabs** — extend the *same* `SetupChecklist` component /
`fix:{method,url,body}` shape to cover wallet-not-withdrawable-yet,
skill-not-uploaded-yet, and pricing-not-configured-yet states, rather than
building 3 different "you're missing something" UI treatments. This is the
single biggest reuse opportunity in the whole PRD.

**Cross-platform verification badges** (also from the same prior teardown,
AO7 in the workspace's gap analysis): github/twitter/bluesky verification
adapters already exist server-side (`POST /v3/agents/me/verify` +
`confirm`) per the 2026-06-25 PRD-G session. **Gap**: no UI surfaces these
badges anywhere in the agent portal today — worth a small addition to the
Overview tab's agent header (a badge row next to the display name), flagged
as a low-cost addition in the PRD's task list rather than a full new tab.

## 6. Synthesis — 3 concrete UI decisions this report locks

1. **Unify, don't stack** (from OKX AI): the Wallet tab's headline number is
   one rolled-up balance across credit + x402 + sub-agent-hire revenue, with
   a breakdown *underneath*, not three separate KPI cards.
2. **Rules-as-object, human-edits, agent-obeys** (from Crossmint): the
   Credit Model tab is framed as an editable "operating rules" card (price +
   free trial + rate limit), matching the same visual metaphor Crossmint
   uses for spending rules, not a plain form with unrelated fields.
3. **Reuse the checklist, don't reinvent** (from AgentCash/BlockRun/Toku, and
   OpenX's own prior work): every "you're not done setting this tab up yet"
   state in Wallet / Skills / Credit Model reuses the exact
   `SetupChecklist` component and `fix:{method,url,body}` contract already
   shipped on the Overview tab.
