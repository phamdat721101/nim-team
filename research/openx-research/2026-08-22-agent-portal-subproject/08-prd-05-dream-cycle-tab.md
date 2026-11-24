# Sub-PRD 5 — Dream Cycle tab

**Functional design source of truth**: the prior session's PRD §5 AND
§1.5.3 (the connect-flow subsection added after the user's follow-up
question in that same session) — the entity model, the read sequence, the
link/verify-ownership flow, the shared-service-credential limitation and
its named v2 follow-up, and the human-approval-gated candidate table are
all **reused verbatim, in full, including the honesty/privacy discipline**.
This is the tab where "don't redesign, just re-house" matters most, since
it carries the most safety-relevant logic (never trust a typed agent_id
without server-side verification against HyperMove's own scoped list).

## 1. Files

```
packages/agent-portal/src/app/[agentId]/dream-cycle/page.tsx   (~300 LOC)
packages/api/src/services/dreamCycleBridgeService.ts            (~150 LOC, in packages/api — unchanged location; this is backend, not frontend)
```

## 2. Endpoints + migrations (unchanged)

```
POST /v3/studio/agents/:id/dream-cycle/link      # the verify-then-save flow, §1.5.3 of prior session
GET  /v3/studio/agents/:id/dream-cycle           # composed dashboard read
POST /v3/studio/agents/:id/dream-cycle/flag-candidate
```
Migrations `045_dream_cycle_link.sql` + `046_dream_cycle_supplier_candidates.sql`
— unchanged, applied once to the shared database.

## 3. What's different from the prior session's design

Nothing functional. The only difference is *where the not-yet-linked CTA
and the dashboard render* — inside `packages/agent-portal`'s own route
instead of a marketplace-app sub-route. The literal 8-step
link/verify/save sequence from the prior session's §1.5.3 is copy-pasted
into this file's implementation notes below **verbatim**, because it's
short and safety-critical enough that re-deriving it from a cross-file
reference risks drift:

```
1. Seller is already inside [agentId] (wallet-owns-this-OpenX-agent
   already verified per shell sub-PRD 1 §5 — assumed, not redone here)
2. Seller clicks the "Dream Cycle" tab
3. hypermove_dream_agent_id IS NULL on this agent row → render the
   "Link your HyperMove agent" CTA (NOT the dashboard)
4. Seller is shown a plain-text input: "Enter your HyperMove agent_id"
5. Seller clicks "Verify ownership"
6. Server-side ONLY: calls HyperMove's list_my_dream_agent_ids MCP tool,
   using OpenX's own configured service credential — never a
   per-request value from the client
7. If the entered agent_id is NOT in the returned list → inline error,
   nothing saved
8. If it IS in the list → save hypermove_dream_agent_id, then render the
   dashboard
```

**Same limitation, restated, not solved**: step 6 checks against
whichever HyperMove identity the shared service credential is
authenticated as, not a per-seller HyperMove login — the named v2
follow-up (per-seller HyperMove OAuth/device-code) remains an open,
tracked deferral (file 09's task list), inherited unchanged into this
sub-project.

## 4. Component reuse

Ports `DreamDiffReview` and `TaskChain` from `@openx/ui/studio` for
visual consistency with how OpenX's own L1-L3 "Cognitive Memory" tab
(the renamed existing `memory/` route in the marketplace app) already
displays similar diff/chain concepts — **not** because the two systems
are the same (they are explicitly different, per the naming-collision
finding in the prior session's gap G4), but because reusing the same
*visual grammar* for "here's a proposed change, approve or reject it"
reduces the cognitive load of learning two different diff-review UIs for
two conceptually similar (but data-wise distinct) actions.

## 5. Acceptance criteria

Identical to the prior session's PRD §8 Dream Cycle criterion (no MCP
call before link is saved — test-first, per the prior session's task list
discipline) — re-verified against this package's actual deployed build,
not just its source.
