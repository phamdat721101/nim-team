# Sub-project architecture

## 1. Where it lives in the monorepo

New workspace package, added to `package.json`'s `workspaces` array
(currently: `agent`, `api`, `contracts`, `frontend`, `openx-mcp`,
`runtime-utils`, `sdk`, `shared`, `ui`, `worker`, `zama-contracts` — 11
entries, read directly from `package.json` this session):

```
packages/agent-portal/          # NEW — 12th workspace package
  package.json
  next.config.mjs
  tailwind.config.ts             # per file 01 §4
  src/
    app/
      layout.tsx                 # shell + nav (agent-accent chrome)
      page.tsx                   # fleet picker (ports V1Home.tsx's logic)
      [agentId]/
        layout.tsx                # tab strip
        wallet/page.tsx
        skills/page.tsx
        credit-model/page.tsx
        dream-cycle/page.tsx
    components/                  # ported, not duplicated — see §3
    lib/
```

**Why a new package, not a new app-outside-the-monorepo**: this is a
standalone deployable unit (the user's "sub-project" requirement) while
still sharing the monorepo's existing `packages/sdk` (typed API client
helpers already exported for the main app) and `packages/shared`
(migrations — the 3 new migrations from the prior session's PRD §5's
tables live here, shared regardless of which frontend reads them).
Splitting into a separate repo would duplicate the SDK/shared dependency
and double the deploy-credential surface for zero benefit at this scale.

## 2. Package manifest (concrete)

```jsonc
// packages/agent-portal/package.json
{
  "name": "@openx/agent-portal",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3010",
    "build": "next build",
    "start": "next start -p 3010"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "@privy-io/react-auth": "^1.x"   // exact version pinned to match packages/frontend's — see §4
  }
}
```

Root `package.json` gains one new script (mirroring the existing pattern
for every other package — `api:dev`, `frontend:dev`, etc.):

```jsonc
"agent-portal:dev": "npm run dev -w packages/agent-portal",
"agent-portal:build": "npm run build -w packages/agent-portal",
```

## 3. Component reuse strategy — port, don't duplicate

**The concrete mechanism**: `packages/frontend/src/components/studio/*`
components (`SetupChecklist`, `KPICard`, `TrainingStagePill`,
`SkillsPanel`, `SkillUploadModal`, `DreamDiffReview`, `TaskChain`,
`EvalScorecard`) are **moved** (not copied) into a new shared location,
`packages/ui/src/studio/` (reusing the *existing* `packages/ui` package as
the shared-component host — this is the one legitimate use of that
package this session recommends, separate from its stale-tokens problem
in file 01 §2, which is about *tokens* not *components*). Both
`packages/frontend` and the new `packages/agent-portal` import from there.

**Why move instead of duplicate**: these 8 components are already
correctly built against the exact color tokens in file 01 §1/§3 (both
apps share those tokens verbatim per the design decision) — duplicating
them into `agent-portal` would create two copies that drift the moment
either app's version gets a bugfix. This is a genuine refactor with real
blast radius (8 import paths change in `packages/frontend`), sized and
sequenced explicitly in file 09's task list rather than treated as free.

**What is NOT moved**: `AppShell.tsx`, `WalletConnect.tsx`, `PublishWizard.tsx`,
`CognitiveLanes.tsx`, `MarketplaceCard.tsx`, `ChatBubble.tsx` — all
marketplace-specific, stay in `packages/frontend`. Only the `studio/`
subdirectory's 8 components move.

## 4. Authentication — same wallet identity, cross-app session

**The real constraint this section exists to solve**: Privy sessions are
normally scoped per-origin (per-app). If `agent-portal` runs on its own
port/subdomain, a seller who's already signed in on the marketplace app
would have to sign in *again* on the agent portal — a real UX regression
versus today's single-app experience, and worth solving explicitly rather
than accepting silently.

**Resolution, concrete**: both apps share the **same Privy App ID**
(configured via the same `NEXT_PUBLIC_PRIVY_APP_ID` env var value in both
apps' `.env`). Privy's own session model persists a signed-in wallet
session at the Privy-hosted layer, keyed by App ID, not by consuming
app's origin — so a seller who signs in on `openx.so` and then navigates
to `agent.openx.so` (or whatever subdomain the sub-project deploys to,
per §5) re-authenticates near-instantly via Privy's existing session,
without re-entering credentials. **This is Privy's documented behavior for
same-App-ID, different-origin apps** — not a new mechanism this PRD
invents, just the correct configuration choice, flagged here so an
implementer doesn't accidentally provision a second Privy App ID (which
would break this and force a real second sign-in).

**Every API call is identical to the existing pattern** — file 03 of the
prior session's PRD already specified `x-wallet-address` header re-checked
per-request server-side; this sub-project's frontend calls the exact same
`packages/api` endpoints (`/v3/studio/agents/:id/wallet`, etc.) over the
network, no new backend auth path.

## 5. Deploy topology

```
openx.so                    → packages/frontend  (existing, unchanged)
agent.openx.so               → packages/agent-portal  (NEW)
api.openx.so (or existing    → packages/api  (existing, unchanged — both
  13-229-63-192.sslip.io)      frontends call the same backend)
```

Both frontends are independent Next.js deployments (independent build,
independent deploy pipeline, independent rollback) that both call the one
shared `packages/api` backend. This is the literal meaning of "sub-project"
the user asked for: agent-portal ships on its own cadence, a bug in it
cannot block a marketplace-app release and vice versa.

**Cross-linking**: the marketplace app's existing `/studio/[agentId]`
sidebar (per the earlier same-day session's read of `page.tsx`) gets one
new link added — "Manage wallet, skills & Dream Cycle →" pointing to
`https://agent.openx.so/[agentId]/wallet` — this is the only change made
to the existing `packages/frontend` app's UI for this whole sub-project
(one link, not a re-architecture of the existing Overview page).

## 6. What is explicitly NOT duplicated from the main app

- No second copy of `AGENT_BACKEND_URL` resolution logic — imported from
  `packages/sdk` if that constant is already exported there (verify at
  implementation time; if not yet exported, export it once from `sdk` and
  have both apps import it — never define it twice).
- No second Postgres connection config — `packages/agent-portal` is a
  frontend-only package; it never talks to the database directly, only
  through `packages/api` over HTTP, identical to how `packages/frontend`
  already works.
- No second migration set — all migrations (existing + the 3 new ones from
  the prior session's PRD) live in the one shared `packages/shared/migrations/`
  directory regardless of which frontend eventually reads the resulting
  data.
