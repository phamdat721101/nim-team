# OpenX Agent Portal — standalone sub-project (2026-08-22, session 2)

**Size: XL, decomposed into 6 ≤L pieces** (per `effort-sizing.md`). This
session supersedes the scope of the same-day
[agent-portal-management-upgrade](../2026-08-22-agent-portal-management-upgrade/)
session's *delivery shape* — not its content. That session's design (4 new
tabs, gap matrix, competitor report, connect-flow) is **kept and reused
verbatim** as the functional spec. What changes here is packaging: instead
of 4 new routes bolted onto `/studio/[agentId]` inside the existing
`packages/frontend` app, this session specs a **standalone sub-project**
— its own Next.js app, its own package in the OpenX monorepo workspace,
its own UI/UX system explicitly derived from (not copied verbatim from)
OpenX's existing design language — that OpenX's main app can link out to
or iframe/embed.

**nim-skill discipline applied**: `nim-skill workrule check` re-run this
session; before writing anything, read the *actual* rendered design system
(`tailwind.config.ts` + `globals.css` in `packages/frontend`) rather than
assuming the "official" `packages/ui` design-token package is what's live
on screen. **This surfaced a real, previously-undocumented finding (see
file 01 §3) that changes the sub-project's grounding**: `packages/ui`'s
tokens (Indigo/Emerald, "FHE Second Brain v1.0") are a **stale, unused**
design system from an earlier product name — the live app never imports
`@fhe-ai-context/ui`'s tailwind preset. The actual live design system is
hand-rolled directly in `packages/frontend/tailwind.config.ts` (X-Blue
cyan `#00f0ff` + Matrix-Green `#13ff43`, "openx_infrastructure_system").
This sub-project derives from the **live** system, and flags the
`packages/ui` drift explicitly rather than silently building on the dead
one.

## Why a standalone sub-project, not more tabs

The user's ask changed shape: "make new product with new UI/UX... work as
sub-project for agent portal management in specific." Read literally and
taken seriously, that means:

1. A **new UI/UX**, not a re-skin of the existing `/studio` shell — but
   still visibly *of* OpenX, so it reads as "OpenX's agent-management
   product," not an unrelated app.
2. A **sub-project**, meaning its own deployable unit with its own build/
   deploy lifecycle, not new routes inside the existing `packages/frontend`
   Next.js app that ship on every frontend deploy regardless of whether
   this feature is ready.
3. Scoped **specifically** to agent portal management — i.e., this
   sub-project's entire reason to exist is Wallet + Skills + Credit Model
   + Dream Cycle, not a general-purpose OpenX feature surface.

## Files

| # | File | Content |
|---|---|---|
| 01 | [design-system-derivation.md](01-design-system-derivation.md) | The real, sourced OpenX design system today (colors/type/components/the ui-package drift finding) + the derived-but-distinct sub-project design system, with an explicit visual differentiation rule so it doesn't look identical to the main app |
| 02 | [sub-project-architecture.md](02-sub-project-architecture.md) | Where it lives in the monorepo, how it authenticates against the same wallet/ownership model, how it talks to the existing API, deploy topology |
| 03 | [prd-master.md](03-prd-master.md) | Master PRD — scope, non-goals, flag/rollback strategy for a whole sub-project (not a feature flag inside one app) |
| 04 | [prd-01-shell-and-auth.md](04-prd-01-shell-and-auth.md) | Sub-PRD 1 — app shell, wallet connect, agent-fleet picker (ports the flow from the prior session's §1.5, doesn't redesign it) |
| 05 | [prd-02-wallet-tab.md](05-prd-02-wallet-tab.md) | Sub-PRD 2 — Wallet |
| 06 | [prd-03-skills-tab.md](06-prd-03-skills-tab.md) | Sub-PRD 3 — Skills |
| 07 | [prd-04-credit-model-tab.md](07-prd-04-credit-model-tab.md) | Sub-PRD 4 — Credit Model |
| 08 | [prd-05-dream-cycle-tab.md](08-prd-05-dream-cycle-tab.md) | Sub-PRD 5 — Dream Cycle bridge |
| 09 | [implementation-plan-and-tasks.md](09-implementation-plan-and-tasks.md) | Cross-PRD task list, sequencing, and effort estimate |

## Relationship to the prior same-day session

Do not re-read the prior session for the *functional* design (endpoints,
migrations, data models, gap matrix, connect flow) — it's correct and is
imported by reference into sub-PRDs 2-5 below. This session only changes:
**where the code lives, what visual system it uses, and how it's deployed
and authenticated as a standalone thing.** Any conflict between the two
sessions' descriptions of an endpoint or migration should be resolved in
favor of the prior session (it is the source of truth for *what* the
system does); this session is the source of truth for *how it's packaged*.

## Locked sentence

*OpenX's agent-management surface becomes its own sub-project — `openx-agent-portal`, a standalone Next.js app in the OpenX monorepo with a UI/UX system derived from OpenX's actual live design tokens (X-Blue cyan + Matrix-Green, not the stale unused `packages/ui` "FHE Second Brain" tokens this session discovered), reusing the exact Wallet/Skills/Credit-Model/Dream-Cycle functional design and connect-flow already specced this same day, deployed and versioned independently of the main marketplace app so agent-portal iteration never blocks or is blocked by marketplace-app releases.*
