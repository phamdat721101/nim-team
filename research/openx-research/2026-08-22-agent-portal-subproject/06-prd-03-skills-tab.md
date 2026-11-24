# Sub-PRD 3 — Skills tab

**Functional design source of truth**: the prior session's PRD §3 — list/
edit/deprecate endpoints, status pills, trigger-summary display, all
**reused verbatim**.

## 1. File

```
packages/agent-portal/src/app/[agentId]/skills/page.tsx   (~230 LOC)
```

## 2. Endpoints (unchanged)

```
GET   /v3/studio/agents/:id/skills
POST  /v3/studio/agents/:id/skills
PATCH /v3/studio/agents/:id/skills/:skillId
```

## 3. What's different from the prior session's design

- **No redirect logic needed here** — the prior session's §3.3 point about
  `training/` redirecting to `skills/` was specific to the marketplace
  app's existing route structure. This sub-project has no `training/`
  route at all (it never existed here), so there is **nothing to
  redirect**; `skills/` is simply the only skill-management surface,
  from day one, in this package.
- **Upload widget**: ports `SkillUploadModal` from the new shared
  `@openx/ui/studio` location (architecture file 02 §3) — same component,
  same import path both apps now use.

## 4. Acceptance criteria

Identical to the prior session's PRD §8 (list renders, PATCH status
transitions work) — re-verified against this package's build.
