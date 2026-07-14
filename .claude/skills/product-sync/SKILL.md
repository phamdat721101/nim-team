---
name: product-sync
description: Refresh the workspace's real-time mirror of product monorepo state (`_brain/product-state.md`) by polling each product's git log + package.json + branch. Diff against `CLAUDE.md` status claims, surface drift, prompt targeted patches. Auto-invoked at the top of `/daily-research`, PRD sessions, and `/cash-gate`. This is the F6 reflexive-loop primitive for the workspace ↔ product boundary.
disable-model-invocation: true
applies_to:
  - Pre-hook to /daily-research (fires before Phase 0)
  - Pre-hook to product PRD sessions
  - Weekly Friday /cash-gate retro (staleness audit)
  - Ad-hoc user invocation via `/product-sync`
---

# product-sync skill

Turns the workspace's stale claims in `CLAUDE.md` into real-time state read from each product monorepo's git log. Runs in <10 seconds; refreshes `_brain/product-state.md`; prompts targeted patches when drift is detected.

**This is the F6 reflexive-loop primitive for products.** Just as [`/cash-gate`](../cash-gate/SKILL.md) closes the ship→cash reflexive loop weekly, `/product-sync` closes the product→workspace reflexive loop per-session.

Triggered by any of:
- `/daily-research` Phase -1 (auto-fires before Phase 0 fetches the topic prompt)
- Product PRD session kickoff (auto-fires before design brainstorm)
- `/cash-gate` Phase 1 (weekly staleness audit)
- Direct `/product-sync` user invocation (any time)

---

## Phase 0: Preconditions

Verify:
- `scripts/product-status.sh` exists and is executable
- `_brain/` directory exists
- `git` + `jq` are available (both used by the script)

If any are missing, print setup instructions and END. Do NOT silently create placeholder files.

Setup command reference:

```bash
chmod +x scripts/product-status.sh
mkdir -p _brain
which git jq   # both must resolve
```

---

## Phase 1: Refresh the snapshot

Run the polling script:

```bash
bash scripts/product-status.sh
```

The script:
- Polls each of 11 workspace product monorepos
- Extracts branch, last commit sha/date/subject, recent 10 commits, package.json version
- Writes `_brain/product-state.md` (~250 lines typical)
- Prints summary table to stdout

Handle each product outcome:
- ✅ **git repo healthy** — captured normally
- 🟡 **directory exists, no `.git`** — flagged; probably a symlink or WIP scaffold
- ❌ **missing** — flagged; session continues but affected drift-check skipped

If any product returns ❌ MISSING or 🟡 no-git, print `scripts/clone-products.sh` help text so user can fix, but **do not block** the session — the sync should fail open.

---

## Phase 2: Diff against workspace claims

Read `CLAUDE.md` and grep the *Status* column of each product row in the "Repositories and products this workspace touches" tables. Compare against the freshly-generated `_brain/product-state.md`.

For each product where `CLAUDE.md` status disagrees with reality, print the delta with commit hash + date evidence.

Example drift row:

```
🟨 OpenX (fhe-ai-context) drift detected

  CLAUDE.md status column says:
    "PRD-U OAP v2 sprint Aug 4-29 + PRD-V portal Sep 8-19"

  _brain/product-state.md shows:
    Last commit: 1ccae85 on 2026-07-04 — "feat(openx-v2): PRD-U + PRD-V code-complete (Tasks 1-21)"
    Recent 10 commits show post-ship hardening in flight (schema fixes, Bedrock refactor)

  Proposed patch:
    "PRD-U + PRD-V code-complete Jul 4 (commit `1ccae85`); post-ship
     hardening + Bedrock → Nova Micro Converse API refactor Jul 9;
     live API at `13-229-63-192.sslip.io`"
```

Also flag drift when `CLAUDE.md` path claims are wrong (e.g. a workspace-known path `../../a/product` but reality shows the repo at `../../b/product`).

If zero drift, print `✅ No drift — CLAUDE.md is in sync with product-state.md` and skip Phase 3.

---

## Phase 3: Wait for approval on patches

For each drift row surfaced in Phase 2:

- User replies `approved N` (row number) → patch that specific row in `CLAUDE.md`
- User replies `approved all` → patch every drift row in one pass
- User replies `skip N` → keep `CLAUDE.md` as-is for that row (drift persists — will re-surface next `/product-sync`)
- User replies `cancel` → END without any `CLAUDE.md` edits

Never auto-patch without user approval. `CLAUDE.md` is the workspace's contextual identity — silent edits break the reflexive loop and Pham's trust in the workspace state.

Use `strReplace` with the *exact* current status-column text as `oldStr`. Do not rewrite whole table rows — keep the patch surface minimal.

---

## Phase 4: Optional — refresh downstream messaging

If drift was detected AND the invoking context is a comms-drafting session (`/daily-research` shipping outbound DMs, Substack draft in flight, grant application draft in flight), prompt:

```
Refreshed CLAUDE.md status shows [N] products have shipped since last outbound comms.

Update this session's Substack/DM/grant drafts to reference:
- live URLs instead of "planned deployment"
- commit hashes instead of sprint dates
- shipped versions instead of "v0.X sprint"

[Y] loop through drafts and propose refreshed language per-draft
[N] continue with existing drafts (drift will surface as stale messaging in outbound)
```

On `Y`, walk each in-flight draft and propose targeted refresh. Per [`.claude/rules/communications.md`](../../rules/communications.md), external comms require separate write-approval — the sync skill only *proposes*; the user + comms-rule chain approves.

---

## Phase 5: Report back

Print:

```
✅ Product state refresh complete

Snapshot file: _brain/product-state.md (N lines, timestamp X)
Products polled: 11 (M healthy · P missing · Q no-git)
Drift detected: R products
CLAUDE.md patches applied: S
Downstream comms drafts refreshed: T (of U in flight)

Next product-sync: auto-fires at next /daily-research, PRD session, or /cash-gate
Or run manually: /product-sync
```

Continue with the originally-invoked session (daily-research Phase 0, PRD kickoff, cash-gate Phase 1, or END if user invoked directly).

---

## Phase 6: Log the sync (optional)

If the invoking session ships a briefing / PRD / retro, append a one-line "Product-sync footer" to that session's README:

```markdown
## Product-sync footer (<YYYY-MM-DD HH:MM>)

Product state snapshot refreshed pre-session. Drift detected: N products.
CLAUDE.md patches applied: <list>. See [`_brain/product-state.md`](../../../_brain/product-state.md).
```

For standalone `/product-sync` invocations (not wrapping another session), skip this phase.

---

## Constraints

- **Never auto-patch `CLAUDE.md`** without explicit user `approved` per row (or `approved all`)
- **Never overwrite `_brain/product-state.md`** outside Phase 1 (regenerate only at sync-time)
- **Never edit anything inside product monorepos** (`../../openx/*`, `../../hypermove/*`, etc.) — this skill is READ-ONLY on product source
- **The script fails-open**: missing products print ❌ but don't block the session; work continues with reduced fidelity for those products only
- **Never touch external comms drafts** without a Phase 4 opt-in from user — comms rule chain must fire separately

---

## Why this skill matters (F6 reflexive-loop primitive for products)

Without `/product-sync`:
- Workspace `CLAUDE.md` drifts 7-30 days behind product reality (observed on Jul 9)
- Outbound DMs pitch pre-ship code as future promises when it's actually live
- Grant applications under-sell shipped work by 30-50% weighted-probability points
- Every session starts from a false-context state → cascade of stale claims

With `/product-sync` firing pre-session:
- Every daily-research / PRD / cash-gate reads live state (git log + package.json + README hero)
- `CLAUDE.md` gets targeted patches on approval, not silent drift
- F6 reflexive loop closes at product ↔ workspace boundary (previously silent)
- F1 cash flow climbs because DMs reference commit hashes not sprint dates
- Gstack scoring reflects real state, not intent

---

## Cross-references

- [`scripts/product-status.sh`](../../../scripts/product-status.sh) — the polling script this skill invokes
- [`_brain/product-state.md`](../../../_brain/product-state.md) — the mirror file this skill maintains
- [`scripts/clone-products.sh`](../../../scripts/clone-products.sh) — sibling verification (existence check only, no state)
- [`.claude/skills/daily-research/SKILL.md`](../daily-research/SKILL.md) — invokes this skill at Phase -1
- [`.claude/skills/cash-gate/SKILL.md`](../cash-gate/SKILL.md) — invokes this skill at Phase 1
- [`.claude/rules/communications.md`](../../rules/communications.md) — external-write approval chain (used in Phase 4)
- [`CLAUDE.md`](../../../CLAUDE.md) — workspace context; product status lines get patched from this snapshot
