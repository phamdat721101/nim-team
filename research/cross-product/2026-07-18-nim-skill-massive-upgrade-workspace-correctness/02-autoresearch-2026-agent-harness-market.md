# 02 — AutoResearch: 2026 agent-harness market state

Four targeted web searches + two full-source fetches, run before any design claim was written
(per this workspace's own "guard-premise-check" discipline — design tasks must refuse to design
against memory).

## Finding 1 — Deterministic hooks, not prose, are the 2026 industry-standard enforcement pattern

Source: `hidekazu-konishi.com`'s Claude Code Hooks Complete Guide (validated 2026-06-07, cross-
checked against the official `code.claude.com/docs/en/hooks` reference). The load-bearing quote,
worth citing verbatim in the design doc because it states precisely the failure mode this session
is fixing:

> "A system prompt is a request. A hook is a guarantee... If the only thing standing between an
> agent and an irreversible action is a politely worded instruction, you do not have a control —
> you have a hope. Hooks move that control out of the model and into the harness... hooks make the
> enforcement deterministic where the prompt makes it probabilistic."

Mechanically, for this design:

- **`PreToolUse`** fires *before* a tool executes and can **block** it. The input carries
  `tool_name` + `tool_input` (e.g. `file_path` for a Write/Edit). A hook returns
  `{"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny",
  "permissionDecisionReason": "..."}}` and the call never happens. Critically: **this evaluates
  before any permission-mode check**, so it blocks even under `--dangerously-skip-permissions` — a
  hook cannot be bypassed by a mode switch.
- **`SessionStart`** fires once per session/resume; its stdout is injected directly into the
  model's context — the canonical place to seed "here is which workspace you're in, here is what
  already exists" *before* the first prompt.
- **`UserPromptSubmit`** fires before the model sees the prompt; can both inject context (freeze
  status, workspace identity) AND block the prompt outright with `decision:"block"`.
- **`PostToolUse`** fires after success; cannot undo, but can react (format, lint, audit-log).

The guide's explicit anti-pattern warning (§10) matters for this design too: *"Confusing the two
JSON shapes... `PreToolUse` decisions live under `hookSpecificOutput.permissionDecision`; almost
everything else uses a top-level `decision:'block'`. Returning the wrong shape silently does
nothing."* This is a concrete implementation detail the hook-adapter (see `04`) must get right, and
a concrete acceptance-test case (see `06`).

## Finding 2 — bd-team's dual-CLI ambiguity: Kiro CLI has its own, structurally similar, but
   differently-shaped hook system

Cross-checked via `introspect` against Kiro CLI's own documentation (validated 2026-07-14, commit
`106ed7591`). Kiro CLI supports `hooks` inside `.kiro/agents/<name>.json`, either as an object keyed
by trigger name or an array of hook documents:

```json
{
  "hooks": {
    "preToolUse": [
      { "matcher": "write", "command": "..." }
    ]
  }
}
```

Trigger names: `agentSpawn` (also accepted as `SessionStart` alias), `userPromptSubmit`,
`preToolUse` (can block), `postToolUse`, `stop`. Object-format hook fields: `command`, `matcher`,
`timeout_ms` (default 10000), `max_output_size` (default 10240), `cache_ttl_seconds` (default 0).
This is structurally the same *idea* as Claude Code's hooks (a command run at a lifecycle boundary,
matcher-scoped, can block on `preToolUse`) but a **different JSON shape and a different config
location** (`.kiro/agents/*.json` vs `.claude/settings.json`).

**This confirms the design must ship dual-format adapters** (§4 of the architecture doc), not pick
one CLI and hope. It also confirms — independent of the workspace's own `.claude/`-vs-`.kiro/`
confusion documented in `01`§5 — that Kiro's steering-file auto-load is scoped to
`.kiro/steering/` (workspace) + `~/.kiro/steering/` (global) only, with no documented path through
which Kiro's *built-in default agent* reads an arbitrary `CLAUDE.md` file. Custom agents can be
told to load arbitrary `resources`, but nothing in the docs suggests this happens automatically for
`CLAUDE.md` specifically.

## Finding 3 — `claude-creation-guard`: a real, shipped, MIT tool doing exactly the missing
   existence-check pattern

Source: `github.com/aplaceforallmystuff/claude-creation-guard` (fetched in full). This is directly
useful precedent, not a novel invention this session has to defend from scratch:

> "A Claude Code skill that prevents duplicate functionality by analyzing existing artifacts before
> creating new ones... When you ask Claude to create a new skill, agent, command, or CLI tool, this
> skill: 1. Searches all existing artifacts in `~/.claude/`. 2. Analyzes overlap with the proposed
> functionality. 3. Recommends one of five actions: **PROCEED** (<20% overlap) / **EXTEND** (50%+
> overlap with one artifact) / **COMPOSE** (multiple artifacts cover 80%+) / **ITERATE** (20-50%
> overlap) / **BLOCK** (would duplicate). 4. Waits for explicit user approval before creating
> anything."

Its `CLAUDE.md` integration pattern is exactly the shape of enforcement this workspace's own
`CLAUDE.md` currently lacks — a **mandatory** invocation clause with named trigger phrases, not just
"be careful":

> "Before creating ANY new skill, agent, command, or CLI tool, MUST invoke the `creation-guard`
> skill... STOP before writing any new artifact. Run creation-guard analysis. Search existing
> skills, agents, commands for overlap. Present findings with recommendation. Get explicit user
> approval. Only then proceed."

This tool is scoped to **skills/agents/commands only** — it does not check workspace identity
(is this the right repo?) or subject-matter fit (does this content's stack match this repo's
stack?), and it is a skill (prompt-level, model-invoked when triggered by phrase-matching), not a
hard `PreToolUse` hook (deterministic, cannot be skipped by the model choosing not to notice the
trigger phrase). `nim-workspace`'s design (see `04`) generalizes this taxonomy to *any file*, adds
the two missing checks (identity + staleness), and — critically — ships as an actual blocking hook,
not a phrase-triggered skill, closing the gap `claude-creation-guard` itself has (a model could, in
principle, create a file without ever saying a trigger phrase like "create a skill for...").

## Finding 4 — "Cross-repo context" is a named, benchmarked, industry-wide 2026 problem — this is
   not an idiosyncratic bd-team failure

Source: `riftmap.hashnode.dev`, "AI coding agents need cross-repo context" (updated 2026-05-12),
citing the **Cortex 2026 Engineering-in-Age-of-AI Benchmark**:

> "Three weeks ago, the Cortex 2026 Engineering in the Age of AI Benchmark put incidents per pull
> request up 23.5% and change failure rates up roughly 30% since AI adoption accelerated... The
> phrase that's settled into the conversation... isn't 'blast radius' or 'service catalog.' It's
> cross-repo context. Teams operating AI coding agents at scale are... building it themselves."

This directly validates the Jul 17 incident as an instance of a *named, measured, industry-wide*
failure class, not a one-off mistake specific to this session or this model. Worth citing in the
design doc's problem statement (`05`) precisely because it inverts the burden of proof (Gstack F7):
the question is no longer "is cross-repo confusion a real risk worth engineering around," it's "why
hasn't this workspace already engineered around a problem the industry has already quantified."

A companion finding, same search batch: `medium.com/@michaelhay_90395`, "Your AI agent doesn't know
about the other repo, and that's a problem" — *"The problem is that nobody told it. There's no
formal handoff. There's no pickup protocol. The downstream component finds out when something
breaks."* — matches the bd-team↔sibling-product relationship exactly (`_brain/product-state.md` is
bd-team's attempt at a "formal handoff," and it went stale on its own cadence day).

## Finding 5 — MAST taxonomy: a citable academic framework for multi-agent failure classification

Source: `oreilly.com/radar`, "Why Multi-Agent Systems Need Memory Engineering," citing Cemri et al.'s
MAST (Multi-Agent System failure Taxonomy):

> "Cemri et al. published the most systematic analysis of multi-agent failure to date. Their MAST
> taxonomy, built from over 1,600 annotated execution traces across frameworks like AutoGen, CrewAI,
> and LangGraph, identifies 14 distinct failure modes. The failures cluster into three categories:
> system design issues, interagent misalignment, and task verification breakdowns... 36% of failures
> are misalignment."

The Jul 17 bd-team incident maps cleanly onto MAST's "system design issues" cluster (no formal
workspace-boundary check exists in the system's design, so nothing had to misbehave for the failure
to occur — the design itself permitted it). This is a useful framing device for the pre-mortem in
`07`: it lets us classify *which* of MAST's three clusters `nim-workspace` closes (system design)
versus which it does not (interagent misalignment / task-verification — those remain open problems
this upgrade does not claim to solve, and the PRD should say so explicitly rather than overclaim).

## Finding 6 — "Context Rot" and the file-based-memory mitigation stack (validates `nim-lessons`,
   identifies the one piece still missing)

Source: `mindstudio.ai/blog/context-rot-ai-coding-agents-how-to-prevent` — *"the practical strategies
that prevent it: structured skills, planning frameworks, and file-based memory systems that keep
your agent anchored across long sessions and multi-day builds."* nim-skill's `nim-context` (token
budget) and `nim-baseline` (memory-file hygiene) already address the "structured" and "budget" half
of this stack. The missing half, surfaced by a companion source
(`linkedin.com/pulse/.../how-i-taught-openclaw-never-repeat-mistake`):

> "I built three things on top of OpenClaw's memory system: an auto-capture error log, local-first
> search with QMD, and heartbeat-driven memory maintenance. Together, they turn a forgetful
> assistant into something that genuinely compounds over time."

This is the precise shape of the gap `nim-memory` (v0.2.1's `nim-memory-lite`) does **not** cover.
`nim-memory` is a *verify-result* cache — it remembers "did this exact output verify successfully
before," keyed by content hash. It has no concept of "here is a *lesson* learned from a failure,
queryable independent of any specific output's content hash, checked against on a *future,
different* action of a similar *shape*." That gap is exactly what the new `nim-lessons` primitive
(see `04`§3) is designed to close — a small, append-only, queryable log distinct from `nim-memory`'s
cache, matching the "auto-capture error log" pattern this source names directly, without adopting
the rest of that stack (no QMD dependency, no heartbeat scheduler — nim-skill stays local-first and
zero-network on the default path per its own `AGENTS.md` principle #3).

## What this AutoResearch does NOT claim

This search batch did not find (and this design does not claim) any evidence that a competing
harness ships the *exact* combination `nim-workspace` proposes (existence + identity + subject-
matter + staleness, in one hook, generalized beyond skills to any file, with a byte-identical-off
rollback contract). `claude-creation-guard` is the closest precedent and it is explicitly narrower
(skills/agents/commands only, phrase-triggered not hook-native). This is stated as an honest Gstack
F3 justification in `03`, not an unverifiable "nobody else does this" claim.
