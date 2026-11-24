# memory-search.md vs nim-skill's actual source — mapping, gaps, and real-device evidence

> Source of this analysis: `bd-team/research/idea-note/memory-search.md` (a fully-formed
> external PRD titled "HyperMem" — Universal Hierarchical Memory & Agent Team Orchestration
> Architecture), read against a full source audit of `/Users/phamdat/pqd/nim-skill` (16
> shipped primitives at commit-time `0.10.0`/dist, PRDs 00–19) plus real filesystem
> measurements on this device. Written before any code changes, per `nim-workrule` WR-02
> (grep/verify before designing) — same discipline `docs/prd/19-...md`'s own Non-Goals
> section models.

---

## 1. What the idea note actually asks for (3 components, restated precisely)

1. **Component 1 — Workspace memory/lesson file structure.** A per-repo `.agent/` directory
   with `MEMORY.md` (≤800 tokens, curated invariants + active scratchpad), `ARCHIVE.md`
   (append-only historical log), `rules/*.md` (on-demand deep-dive files), `artifacts/`
   (raw tool-output dumps), and a compaction state machine that periodically distills the
   scratchpad into invariants + an archive entry via a strict JSON schema.
2. **Component 2 — Memory indexing / vector search / artifact pointers.** A rule that heavy
   tool output (>1,000 tokens) is never piped raw into context — it's written to disk and
   replaced with an `artifact://` pointer + a semantic one-line summary. A header-aware
   markdown chunker (splits on `##`/`###`, 80–450 token windows, prepends file-path +
   header-hierarchy prefix to each chunk). A hybrid retrieval engine: SQLite + `sqlite-vec`
   + FTS5, local embedding model (`BAAI/bge-small-en-v1.5`, 384-dim, ONNX), vector search +
   BM25 + Reciprocal Rank Fusion. Two MCP tools: `search_repo_knowledge` and
   `inspect_artifact_slice`.
3. **Component 3 — Global brain + multi-agent orchestration.** A `~/.agent/global_memory.md`
   cross-workspace layer (developer identity, safety rules) strictly isolated from the
   per-repo layer (no leakage either direction). A model-tier classifier routing tasks to
   frontier / 0G-Compute-TEE / local-3B execution paths, each with a different output-
   validation strategy (zero-shot JSON / hardware-attested / grammar-constrained). A shared
   "blackboard" JSON object for a Planner→Coder→Reviewer swarm's live state.

---

## 2. What already exists in nim-skill, verified by direct code read (not assumed)

| Idea-note ask | Primitive that already does ~this | Gap size |
|---|---|---|
| `MEMORY.md` ≤800 tokens, curated invariants, block on overflow | `nim-baseline` (`src/baseline/rules.ts`) — `checkLen`/`checkBudget`/`checkProgressive`/`checkTaskSpecific` already lint an agent-memory file for line count, instruction-density, and generic/derivable/lintable bloat, and require a link to a `detailDir/` once the file crosses `maxLines`. | **Small.** Same job, different vocabulary (`AGENTS.md`/`CLAUDE.md` root files, not a nested `.agent/MEMORY.md`). No compaction *action* exists — `nim-baseline` only lints/reports, it never rewrites the file. |
| `ARCHIVE.md` append-only historical log + 3-line structured summary per task | `nim-lessons` (`src/lessons/store.ts`) — append-only JSONL, load-on-construct, best-effort persist, TTL-on-read. `nim-workspace`'s `active_session.md` (`bootstrap.ts`'s `appendHandoff()`) — same append-only, human-readable Markdown, one `## Session <ISO>` block per handoff. | **None — already shipped, twice, in two different shapes** (structured JSONL for machine-queryable lessons; append-only Markdown for human-readable session handoff). The idea note's `ARCHIVE.md` is not a new file class; it is `active_session.md` renamed. |
| Compaction state machine: distill scratchpad → invariants, reset scratchpad, strict JSON schema output | **Nothing.** `nim-baseline` never writes. `nim-workspace`'s `active_session.md` is deliberately accumulate-forever (per PRD 19 §4 Non-Goals: *"Ephemeral scratchpad / aggressive context overwrite... is a deliberate, already-shipped goal. This PRD does not touch it."*). | **Real, confirmed-by-explicit-prior-decision gap.** PRD 19 explicitly declined to build this exact thing when the idea note's predecessor (`error-format.md`) asked for it, on the grounds that overwriting the audit trail regresses an existing goal. **The correct fix is a NEW, separate distilled file next to `active_session.md`, not a rewrite of it** — same shape PRD 19 already used for the analogous case. |
| Never pipe raw tool output >1,000 tokens into context; write to disk, inject an `artifact://` pointer instead | `nim-logcompact` (`src/logcompact/compact.ts`) — does the compaction half (caps/windows/error-extracts raw stdout/stderr before it reaches context) but **discards** the excess text; it does not persist it to disk with a retrievable pointer. | **Real, partial gap.** The compact-before-context half is shipped and load-bearing (per `.nim/agent-support-log.md`'s own entries, `nim-logcompact` has already prevented real context bloat multiple times in this exact repo). The missing half is: keep the discarded raw text somewhere addressable, so a later "actually show me line 4,200 of that log" request is answerable. |
| Header-aware markdown chunker, 80–450 token windows, file-path+header prefix | **Nothing exists that CHUNKS.** `nim-index`'s `estimate.ts` measures per-tool token cost from already-atomic `{name, description}` pairs — it never splits a long document into retrievable pieces. | **Real, new gap** — no primitive today turns one large `.md` file into N addressable, self-describing chunks. |
| Vector search + BM25 hybrid + RRF, sqlite-vec + local embedding model | **Deliberately, explicitly rejected as a default** by `docs/prd/13-master-prd-v07-nim-search.md` (DRAFT, unbuilt) for the *tool-manifest-search* case — BM25-only, zero embeddings, citing arXiv 2605.15184 ("grep generally yields higher accuracy than vector retrieval") and the zero-network-default invariant. | **A decision already exists for the sibling problem (tool search); it needs to be re-examined, not re-derived from scratch, for THIS problem (memory-chunk search).** §4 below argues the same reasoning holds, with one adjustment. |
| Two MCP tools: `search_repo_knowledge`, `inspect_artifact_slice` | **Nothing.** nim-skill has no MCP server at all — it is a CLI + npm-importable harness, not an MCP host. Confirmed via `grep -r "mcp\|MCP" src/` returning zero hits outside comments/docs. | **Out of scope for nim-skill as currently scoped** (see §6). An MCP tool surface is a hosting concern one layer above nim-skill's own "primitive as SKILL.md + npm export + CLI subcommand" packaging discipline — but nothing prevents a *consuming* project (like `hypermove-app`, which DOES run an MCP server, per `~/.kiro/steering/hypermove-mcp-xrpl.md`) from wrapping the new primitive's CLI/npm surface as its own MCP tool. Not nim-skill's job to ship the MCP wrapper itself. |
| `~/.agent/global_memory.md` cross-workspace layer, strictly isolated from per-repo layer | **Nothing exists at this layer.** `nim-workspace`'s whole design (`docs/prd/17-...md`+ `bootstrap.ts`) is explicitly single-repo-scoped — `CONSTITUTION.md`/`docs/features/`/`active_session.md` all live inside one repo root, and `checkLocationMatch`'s whole job is enforcing that a *different* repo's content never gets written into this repo's tree. There is no companion concept of a `~/.something` cross-repo file nim-skill reads FROM. | **Real, new gap** — and the highest-leverage one, because the device audit (§5) shows the isolation the idea note WORRIES about failing is a problem that already exists in the opposite direction: identical `CLAUDE.md` files hand-copied across 3 sibling host dirs (`~/.kiro/skills/gstack/CLAUDE.md`, `~/.claude/skills/gstack/CLAUDE.md`, `~/.agents/skills/gstack/CLAUDE.md` — all 1023 lines, presumably identical) with zero mechanism keeping them in sync, and zero mechanism preventing one from silently drifting from the others. |
| Model-tier classifier: frontier / 0G-Compute-TEE / local-3B, three different output-validation strategies | `nim-profile` (`src/profile/index.ts` + `tiers.ts`) — **already does exactly this**, minus the 0G-Compute-TEE-specific hardware-attestation tier. Detects `frontier` / `open-weight-verified` / `open-weight-untested` and tightens enforcement accordingly. | **Small, narrow gap.** `nim-profile`'s 3 tiers map cleanly onto the idea note's "frontier / confidential-compute / small-local" 3-tier scheme; only a hardware-attestation-specific verify strategy is missing, and `nim-enforcer`'s `VerifyStrategy` union is exactly the extension point for it (`kind: 'evidence'` already exists for a not-dissimilar "claim needs a cited source" check; a `kind: 'attestation'` variant is the natural sibling, not a new primitive). |
| Shared blackboard JSON for a Planner→Coder→Reviewer swarm | **Nothing.** No multi-agent-role/session-state primitive exists in nim-skill today. | **Real, but explicitly the LOWEST-grounded ask in this idea note** — no real multi-agent swarm exists in this workspace to validate the shape against (see §6 Non-Goals). |

---

## 3. Real-device evidence for the two problems the idea note names (measured, not assumed)

The idea note's Problem Statement (§1.1) names three failure modes. Two are directly
measurable on this device right now; the third needs a caveat.

### 3.1 "Context Bloat & Attention Collapse" — confirmed as a live, growing risk, not yet critical

```
bd-team/CLAUDE.md:                       182 lines  (well within nim-baseline's healthy band)
bd-team/README.md:                       339 lines  (this file IS the memory-search-relevant
                                                       precedent: it documents its own dashboard
                                                       rebuild step so nobody forgets it)
bd-team/.nim/agent-support-log.md:        52,323 bytes  ← growing append-only, per-primitive log
nim-skill/.nim/agent-learnings.md:        169 lines / 12,535 bytes  ← growing append-only
gstack/CLAUDE.md (x3 identical copies):   1,023 lines each
```

`nim-skill/.nim/agent-learnings.md` at 169 lines is not yet over `nim-baseline`'s
`blockLines` threshold, but it is monotonically append-only with no compaction mechanism —
exactly the failure mode the idea note's Pattern-B compaction cycle exists to prevent
*before* it becomes a problem, not after. This is real evidence FOR building the compaction
half, and real evidence that the fix should apply to `.nim/*.md`/`.nim/*.jsonl` files (which
nim-skill's own primitives already produce), not a brand-new `.agent/` directory tree that
would compete with the one that already exists.

### 3.2 "Cross-Repository Memory Pollution" — confirmed, but in the OPPOSITE direction from what the idea note worries about

The idea note frames this as "agent leaks repo-specific detail INTO a global store." The
device audit found the live, actual failure mode is different and arguably worse:
**identical files silently duplicated across sibling host directories with no sync
mechanism and no drift detection**:

```
~/.kiro/skills/gstack/CLAUDE.md     1023 lines
~/.claude/skills/gstack/CLAUDE.md   1023 lines
~/.agents/skills/gstack/CLAUDE.md   1023 lines
```

These are almost certainly the same file, hand-copied into 3 host-specific skill
directories (Kiro CLI, Claude Code, and a third "agents" host convention) — because
different coding-agent hosts each expect a skill's memory file at their own conventional
path. **`nim-workspace`'s existing `checkLocationMatch`/`scanOffStackSignal` checks a
single repo's internal consistency; nothing checks whether N copies of the SAME logical
file, across N host-specific paths, have drifted from each other.** This is the concrete,
measured shape of "share memory/context/lesson between project[s]" the user's prompt asked
about — not a hypothetical.

### 3.3 "Multi-Model Behavioral Variance" — partially addressed already, 0G-specific claim unverified on this device

`nim-profile` already exists for this. No evidence was found on this device of an active 0G
Compute TEE integration to validate that specific sub-claim against (searched
`/Users/phamdat/pqd` and `/Users/phamdat/biz-team` for `0g\|0G Compute` — zero hits outside
the idea note itself). **This sub-claim is treated as aspirational/future, not
ground-truthed** — flagged here explicitly per the WR-07 pre-delivery-contract discipline
(don't claim verification of something not actually checkable from this device).

---

## 4. Vector search vs BM25 — re-examining `nim-search`'s (PRD 13, unbuilt) decision for THIS problem

PRD 13 rejected embeddings for **tool-manifest search** (dozens of short `{name,
description}` strings, written by developers in consistent technical vocabulary within one
project). The idea note asks for search over **memory/lesson/archive prose** — a materially
different corpus shape:

| Dimension | Tool-manifest search (PRD 13's case) | Memory/lesson/archive search (this idea note's case) |
|---|---|---|
| Corpus size | Dozens of entries per project | Potentially hundreds of chunks per repo over a project's life (`ARCHIVE.md` grows forever) |
| Entry length | 1 short sentence | 80–450 token prose chunks (per the idea note's own chunker spec) |
| Vocabulary consistency | High — same project, same author, technical terms | Lower — a lesson written in month 1 and a lesson written in month 8 may describe the same failure mode in different words |
| Query shape | "which tool does X" (near-exact terminology match likely) | "has something LIKE this happened before" (paraphrase-tolerance more valuable) |

PRD 13's own §7 already names this exact tension honestly: *"At the tool-name/description
scale this primitive operates at (dozens, not millions, of short strings)... BM25's known
weakness (no paraphrase understanding) matters far less than at document-corpus scale."*
That caveat cuts the other way for memory/lesson search: a growing `ARCHIVE.md`/lessons
corpus is closer to "document-corpus scale" than "dozens of short strings," and paraphrase-
tolerance is more likely to matter (see §3.1's own numbers — nim-skill's `agent-learnings.md`
is already 169 lines and will keep growing).

**Decision for the PRD in §5 below**: ship the SAME BM25-only, zero-dependency default PRD
13 chose, for the SAME zero-network-invariant reason — but do not repeat PRD 13's implicit
claim that BM25 is sufficient forever for every corpus shape. Name a semantic/embedding mode
as an explicit, structured v2 candidate (not built now), the same way PRD 13 itself already
deferred "nim-search-semantic." This is the deterministic-first, semantic-later precedent
`nim-lessons`' own Notes section, `nim-search`'s own §4, and PRD 19's own §4 Non-Goals all
independently already established — applying it a fourth time here is consistency, not a
new judgment call.

---

## 5. What this means for "apply for current agent team and working flow in this device"

Concretely, on this device, right now:

1. **bd-team already has the exact `nim.json` config surface this idea note is asking
   nim-skill to grow into** (`workspace` + `harness.lessons` + `harness.memory` +
   `harness.enforcer` + `harness.monitor` + `workrule` — all live, all populated with real
   data). The idea note's Component 1 (workspace memory structure) is describing a design
   nim-skill has already partially shipped under different names; the gap is the missing
   *compaction action*, not the file structure itself.
2. **25 separate agent-config projects exist on this device** (`.kiro`/`.claude`/`.agents`
   dirs, `AGENTS.md`/`CLAUDE.md`/`GEMINI.md` files). None of them currently share a
   cross-project memory layer. The `gstack` skill's identical-triplicate `CLAUDE.md` is
   the sharpest evidence that Component 3's global-layer idea has a real, present-tense use
   case on THIS device specifically — not a hypothetical multi-agent-swarm scenario.
3. **The "distill scratchpad → invariants" compaction action (Component 1's centerpiece) has
   no home today** — and PRD 19 already declined to build it into `active_session.md`
   specifically, for a documented reason. The correct target is therefore a NEW, sibling,
   config-gated primitive (or an addition to `nim-lessons`/`nim-baseline`, whichever is the
   better fit — determined in §5 of the PRD below), not a rewrite of `active_session.md`'s
   accumulate-forever design.

---

## 6. Explicitly out of scope for this PRD round (named, not silently dropped)

- **The MCP tool surface** (`search_repo_knowledge`, `inspect_artifact_slice`). nim-skill
  ships primitives as SKILL.md + npm export + CLI subcommand — it has never shipped an MCP
  server, and adding one now would be a packaging-model change bigger than this idea note's
  actual ask. A *consuming* project (e.g. `hypermove-app`, which already runs an MCP
  gateway) can trivially wrap the new CLI/npm surface as its own MCP tool once it ships —
  that composition is free, and does not require nim-skill itself to become an MCP host.
- **0G Compute TEE hardware-attestation adapter.** No live integration exists on this device
  to validate the shape against (§3.3). Deferred as a named future candidate, same
  discipline as every other "not built here, but the extension point is real" deferral in
  this codebase's history (`nim-search`, `nim-lessons`' fuzzy-match mode, `nim-cache`'s
  "pluggable provider before a second provider exists").
- **Multi-agent swarm blackboard state.** No real Planner→Coder→Reviewer swarm exists in
  this workspace today to validate the shape against. Named explicitly as a future
  candidate once a real multi-agent orchestration use case exists, per the same
  "don't build the plugin interface speculatively before a second real provider" precedent
  `nim-search`'s own §12 decision 2 already states for a structurally identical judgment
  call.
- **Semantic/embedding search mode.** Deferred per §4 above — BM25-only for this round,
  named as a structured future candidate, not silently omitted.

---

## 7. Locked one-paragraph summary

The idea note's three components map onto nim-skill's existing surface as: **~90% already
shipped** (Component 1's file structure, Component 3's model-tier classifier), **one real
and previously-declined-for-a-documented-reason gap** (the compaction *action* — distilling
a growing memory/lesson corpus into curated invariants — which needs a new sibling file, not
a rewrite of the existing accumulate-forever `active_session.md`), **one real and
genuinely new gap with a device-measured concrete case** (a cross-project/cross-host-config
memory layer — the `gstack` triplicate-`CLAUDE.md` problem), and **one gap where an existing,
deliberate, evidence-based nim-skill decision (BM25-over-embeddings, PRD 13) needs to be
reapplied to a different corpus shape (memory/lesson chunks, not tool manifests) rather than
re-derived from scratch or silently assumed to transfer unchanged.**
