# nim-skill upgrade to latest -- all installed agent hosts (2026-10-18)

## Scope
- Source repo: /Users/phamdat/pqd/nim-skill (npm-linked globally, version 0.18.0 at task start)
- Agent hosts with nim-skill primitives installed on this device: Claude, Kiro, Cursor, Codex
  (each at ~/.<host>/skills/nim-*)

## What was found
1. The global `nim-skill` CLI binary already pointed at the live source repo via `npm link`
   (symlink chain /Users/phamdat/.local/bin/nim-skill -> nvm node bin -> npm-link'd package).
   `dist/` was already rebuilt from current `src/` (0 stale .ts files newer than dist/cli.js),
   so running the CLI itself was already "latest" by construction -- the actual staleness was
   entirely in what each host's installed skill FOLDER CONTENTS contained, not the CLI binary.
2. Diffed every skill under source `skills/*` against the corresponding folder in all 4 hosts.
   Found 2 genuine gaps:
   a. `nim-architect` (a complete, version-tagged skill added in commit c3e4496 "feat: add nim
      architect system design engine") was present on disk under `skills/nim-architect/` but
      MISSING from the `PRIMITIVES` array in `src/install.ts`. Confirmed via a direct node call
      to `expandTargets(['nim-architect'])` that this made the skill literally unreachable via
      the installer CLI (`{"names":["nim-architect"],"unknown":["nim-architect"]}`) -- not just
      stale, but never-deliverable on any host since that commit.
   b. `nim-memory`'s installed copies on all 4 hosts were missing a 43-line "Graph memory and
      lessons" section present in the source `skills/nim-memory/SKILL.md` -- ordinary content
      drift from source having moved on since the last `add`/`install` run on this device.

## Root cause (for the PRIMITIVES gap)
`tests/e2e/install.test.ts` had a test iterating `for (const p of PRIMITIVES)` asserting each
listed primitive's source exists and installs correctly -- but nothing asserted the REVERSE
direction (every skill folder that exists on disk is actually listed in PRIMITIVES). This meant
a new skill folder could be added to `skills/` and the test suite would stay green indefinitely
while the installer silently never delivered it to any host.

## Fix
- Added `nim-architect` to the `PRIMITIVES` array in `src/install.ts` (1-line change).
- Added a new regression test asserting `[...PRIMITIVES].sort()` equals the real directory
  listing of `skills/` on disk, closing the drift CLASS (any future added-but-unregistered skill
  now fails this test immediately), not just this one instance.
- Rebuilt (`npm run build`), ran full suite: 69/69 test files, 640/640 tests passing, `tsc
  --noEmit` clean.
- Reinstalled via the real CLI (`node dist/cli.js add all --host <host>` for host in
  claude/kiro/cursor/codex) rather than ad-hoc file copy, so the exact same code path a normal
  user would run was exercised and verified.
- Verified via direct `diff -rq` that all 22 primitives + the `nim-skill` umbrella are now
  byte-identical between source and all 4 hosts (zero drift), `nim-architect` is present with
  the correct `version: 0.18.0` frontmatter tag on every host, and `nim-memory`'s "Graph memory
  and lessons" section is present on every host.
- `git status` in the source repo confirmed only the 2 intended files changed
  (`src/install.ts`, `tests/e2e/install.test.ts`) -- no drive-by edits.

## Reusable lesson
When a package.json-driven "upgrade to latest" task targets a tool that's globally
npm-LINKED (not installed-from-registry) to a local source repo, "latest" has two independent
axes that can each be stale separately: (1) is dist/ built from current src/ (check via
`find src -newer dist/entrypoint.js`), and (2) does every *installed consumer* (here: each
agent host's copied skill-manifest folder) actually match the CURRENT source content, not just
whatever it was last copied from. Checking only the CLI's own `--version` output is insufficient
-- it reflects axis (1) only. A per-target `diff -rq` (or equivalent content hash comparison)
between source and every known consumer location is the only way to catch axis-(2) drift, and
is also the only way to catch a skill that exists on disk but was never wired into whatever
array/manifest drives the distribution mechanism itself (the PRIMITIVES gap here is a 3rd,
distinct failure mode: present-but-unregistered, which neither axis above describes cleanly).
Before trusting an installer's own "install everything" command, verify its internal
target-enumeration list is actually complete against the real filesystem, not just that the
command exits 0.
