# Memory search, chunked-recall, and cross-project context sharing — Gstack-reviewed PRD package

Analyzed `research/idea-note/memory-search.md` (an external, fully-formed PRD titled
"HyperMem" — Universal Hierarchical Memory & Agent Team Orchestration Architecture,
proposing `.agent/` workspace files, a `sqlite-vec`+ONNX-embedding vector/BM25 hybrid
search engine, and a `~/.agent/global_memory.md` cross-workspace layer) against
nim-skill's actual v0.10.0 source (16 shipped primitives, 19 prior PRD documents) and
real, measured device state (25 distinct agent-config projects on this machine).
Applied nim-skill's own harness discipline (enforce mode, memory, compact mode,
workrule, workspace, and `nim-log` handler — `.nim/agent-support-log.md`) to the
analysis itself, then Gstack-reviewed the design before finalizing PRDs.

## Takeaways

1. **~90% of the idea note's Component 1 (workspace memory file structure) already
   ships, under different names.** `nim-baseline` already lints a memory file's size/
   budget exactly like the idea note's `MEMORY.md` spec; `nim-workspace`'s
   `active_session.md` + `nim-lessons`' structured JSONL already do the idea note's
   `ARCHIVE.md` job, in two complementary shapes.
2. **One real gap PRD 19 already explicitly declined to build, for a documented
   reason** — compacting a growing memory corpus into curated invariants
   (`nim-compact`, new). PRD 19 §4's own Non-Goals section refused to rewrite
   `active_session.md`'s accumulate-forever design; this PRD resolves the tension by
   writing the distillation to a NEW sibling file, never touching the source.
3. **One real gap requiring re-scoping an existing DRAFT PRD, not re-deriving from
   scratch** — `nim-search` (PRD 13, DRAFTed 2026-07-20, never built) already made a
   fully-reasoned BM25-over-embeddings decision, but for tool-manifest search, not
   memory/lesson search. This session re-examined that reasoning against the new
   corpus shape and found it still holds — same conclusion, re-verified, not assumed
   to transfer silently.
4. **One genuinely new gap with device-measured evidence, not a hypothetical** —
   `nim-globalmem`. `grep`-confirmed on this exact device: `~/.kiro/skills/gstack/
   CLAUDE.md`, `~/.claude/skills/gstack/CLAUDE.md`, and `~/.agents/skills/gstack/
   CLAUDE.md` are three 1023-line files hand-duplicated across host-specific skill
   directories with zero drift-detection mechanism. This is the concrete,
   present-tense shape of "share memory/context/lesson between projects" the user
   asked about — sharper than the idea note's own more speculative cross-workspace-
   identity scenario.
5. **The finalized design adds 2 new primitives (`nim-compact`, `nim-globalmem`),
   finally builds 1 previously-DRAFTed-but-unbuilt primitive (`nim-search`, retargeted),
   and adds 1 additive field to an already-shipped primitive (`nim-logcompact`'s
   artifact-pointer half)** — zero embeddings, zero vector DB, zero new npm
   dependency, byte-identical-off for every new config block, same discipline every
   prior nim-skill PRD has followed.
6. **Gstack scoring: 38/42 (F13 N/A)** — matches PRD 13's own pre-ship score exactly,
   for the identical reason (F4/F7/F9/F12/F14 honestly scored at their pre-adoption
   floor). Pre-mortem weighted ≈4.0/15, below the 6/15 ship-it threshold, slightly
   above PRD 13's own 3.5/15 because this PRD bundles 4 changes instead of 1.
7. **nim-skill's own primitives were used live during this analysis**: `nim-skill
   workrule check` (confirmed 7 live WR questions), a WR-02 grep pass across `src/`
   before designing anything, a live `vitest run` proving 422/422 tests pass
   unmodified (confirming this design-only session touched zero `src/` files), a
   `.nim/lessons.jsonl` capture recording this session's reusable pattern
   ("check for a renamed-existing-capability and a prior DRAFT PRD's own reasoning
   before proposing anything new"), and a `.nim/agent-support-log.md` WR-06 entry.

## File table

| File | Description |
|---|---|
| [`01-idea-note-vs-nim-skill-mapping.md`](./01-idea-note-vs-nim-skill-mapping.md) | Component-by-component comparison: idea note's HyperMem architecture vs. nim-skill's actual shipped code + real device measurements |

The finalized PRDs (following nim-skill's own `docs/prd/` template and numbering) ship
directly into the nim-skill repository, not this research folder:

- [`/Users/phamdat/pqd/nim-skill/docs/prd/20-master-prd-v14-distillation-search-globalmem.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/20-master-prd-v14-distillation-search-globalmem.md) — master PRD (problem, gaps, architecture, non-goals, rollback contract)
- [`/Users/phamdat/pqd/nim-skill/docs/prd/21-tasks-nim-compact-search-globalmem.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/21-tasks-nim-compact-search-globalmem.md) — 46-task bite-sized breakdown across 5 phases, each independently shippable
- [`/Users/phamdat/pqd/nim-skill/docs/prd/22-gstack-and-pre-mortem-v014.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/22-gstack-and-pre-mortem-v014.md) — 15-frame Gstack scoring + 5-Tigers/Paper-Tigers/Elephants pre-mortem
- [`/Users/phamdat/pqd/nim-skill/docs/product-context-for-agent.md`](file:///Users/phamdat/pqd/nim-skill/docs/product-context-for-agent.md) — refreshed with an explicit "pending, unapproved design" callout so a future session doesn't assume this shipped

## Open follow-ups

- **PRDs 20/21/22 are DRAFT for approval — zero code has been written.** The next step
  is explicit sign-off, then Phase A execution per PRD 21.
- The Day-30 KPI in PRD 22 §3 (does `nim-search` return a genuinely useful result
  against THIS repo's own `.nim/agent-learnings.md` for a real, non-synthetic query)
  cannot be checked until Phase A ships and some real usage accumulates.
- `route-model.md` and `agent-repo.md` (this topic's other loose idea notes) remain
  untriaged.

## Cross-references

- Source idea note: [`research/idea-note/memory-search.md`](../memory-search.md)
- Prior session in this exact topic, same shape (idea note → mapping → finalized
  PRD): [`research/idea-note/2026-08-22-nim-skill-error-format-upgrade/`](../2026-08-22-nim-skill-error-format-upgrade/)
- The DRAFT PRD this session re-scoped rather than re-derived:
  [`/Users/phamdat/pqd/nim-skill/docs/prd/13-master-prd-v07-nim-search.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/13-master-prd-v07-nim-search.md)
- The prior PRD whose Non-Goals decision this session's `nim-compact` design respects:
  [`/Users/phamdat/pqd/nim-skill/docs/prd/19-master-prd-v13-remediation-and-strict-plan-mode.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/19-master-prd-v13-remediation-and-strict-plan-mode.md)
- nim-skill source: [`/Users/phamdat/pqd/nim-skill/`](file:///Users/phamdat/pqd/nim-skill/)

## Locked sentence

*The idea note's three components map onto nim-skill's existing surface as: ~90% already
shipped under different names (workspace memory linting, append-only archive log, model-
tier classifier); one real gap PRD 19 already explicitly declined to solve by rewriting
the wrong file, resolved here as a new sibling distillation primitive; one real gap
requiring a DRAFT PRD's own BM25-over-embeddings reasoning to be re-examined against a new
corpus shape rather than re-derived or silently assumed to transfer; and one genuinely new
gap with device-measured, present-tense evidence (three identical 1023-line `CLAUDE.md`
copies with zero drift detection) rather than a hypothetical multi-agent-swarm scenario.*
