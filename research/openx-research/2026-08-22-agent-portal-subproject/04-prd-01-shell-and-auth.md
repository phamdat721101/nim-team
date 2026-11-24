# Sub-PRD 1 — App shell + auth (the genuinely new piece)

Unlike sub-PRDs 2-5, this one has no direct prior-session analogue — the
existing `/studio` fleet-picker (`V1Home.tsx`) exists inside the
marketplace app; this sub-PRD ports its *logic*, not its file, into the
new standalone package.

## 1. Files

```
packages/agent-portal/src/app/
  layout.tsx        # root shell: agent-accent header, sign-in gate
  page.tsx           # fleet picker — ports V1Home.tsx's data-fetching logic
  [agentId]/
    layout.tsx        # tab strip: Wallet | Skills | Credit Model | Dream Cycle
```

## 2. `layout.tsx` (root) — ~90 LOC

Ports the exact sign-in gate pattern already read from `V1Home.tsx`
(`usePrivy` → not-authenticated → "Sign in" button → `login()`). The one
visual difference: the header chrome uses the new `agent-accent` (violet)
token from design file 01 §3/§4, not `primary` (cyan) — this is the single
place in the whole sub-project where the new accent color appears, exactly
as scoped in the design derivation.

```tsx
// packages/agent-portal/src/app/layout.tsx (excerpt)
<header className="border-b border-outline-variant/40 bg-agent-accent/5">
  <div className="flex items-center gap-3 px-6 py-4">
    <span className="font-headline text-lg font-bold text-agent-accent">
      OpenX Agent Portal
    </span>
    <span className="text-xs text-on-surface-variant">
      Manage your fleet — wallet, skills, pricing, and learning
    </span>
  </div>
</header>
```

## 3. `page.tsx` (fleet picker) — ~140 LOC

Ports `V1Home.tsx`'s data-fetching logic (`GET /v3/studio/agents` with
`x-wallet-address` header) verbatim — same endpoint, same shape, same
ownership model (per architecture file 02 §4). **Difference from
`V1Home.tsx`**: this page's card grid uses the denser spacing tokens from
design file 01 §4 (`row-dense`, `table-cell`) rather than the marketplace
app's browsing-optimized spacing, and each card links to
`[agentId]/wallet` (this sub-project's own default landing tab) rather
than the marketplace app's Overview page.

**Explicitly not ported**: `V1Home.tsx`'s inline wallet-panel toggle
(`walletOpen` state + `TopUpModal`) — that's *buyer-side* top-up
functionality, out of scope for an owner-facing management tool; the new
Wallet tab (sub-PRD 2) is a completely different, owner-facing view of a
completely different data slice (agent-scoped earnings, not
account-wide buyer credits).

## 4. `[agentId]/layout.tsx` (tab strip) — ~70 LOC

4 tabs, each a plain `<Link>` (no client-side tab-switching state needed —
Next.js route-per-tab, matching the existing marketplace app's own
`/studio/[agentId]/{training,tasks,memory}` pattern exactly, just in a new
package). Active-tab styling uses `primary` (cyan, unchanged) — only the
top-level header chrome gets the new accent, per the minimal-delta design
decision.

## 5. Ownership check — client-side gate, server-side re-verify

Client-side: if `GET /v3/studio/agents/:id` (reused verbatim from the
prior session) returns 403, render a "you don't own this agent" message
and a link back to the fleet picker — this is purely a UX nicety; the
**real** enforcement is the existing server-side `requireOwner()` check on
every sub-endpoint (Wallet/Skills/Credit-Model/Dream-Cycle), which this
sub-project relies on exactly as-is, adding no new trust boundary.

## 6. Acceptance criteria

- [ ] Fleet picker renders the same agent list a seller would see on the
  marketplace app's `/studio` page (same data, same ownership scope —
  verified by comparing both pages' rendered agent-id sets for the same
  test wallet)
- [ ] Clicking an agent card lands on `[agentId]/wallet`, not a 404
- [ ] A non-owner navigating directly to `[agentId]/wallet` for someone
  else's agent sees the 403 message, and the underlying API call still
  returns 403 (proves the client-side message isn't the only gate)
