# 00 — TL;DR (2-minute read)

## The ask

Analyze all source code → learn "product for agent" context → apply Gstack + AutoResearch to
understand how nim-skill improves workspace performance and how to build a more effective
workspace baseline → finalize a full PRD package with detailed tasks for a **massive nim-skill
upgrade** that makes the agent work correctly in this project workspace and **prevents repeated
small errors**.

## What was found (source-grounded, not assumed)

1. **nim-skill is real and mature** — v0.4.0, MIT, 9 primitives (`guard`, `error-handler`,
   `monitor`, `enforcer`, `context`, `memory`, `cache`, plus the Jul-16-shipped `baseline`,
   `index-meter`, `profile`), 173 tests, ~93% coverage, a clean 5-step `runHarnessed()` pipeline
   with a hard byte-identical-when-disabled rollback contract. This is not vaporware — it's a
   disciplined, well-tested TypeScript library at `/Users/phamdat/pqd/nim-skill`.

2. **But the newest 3 primitives are explicitly CLI-only / library-only, not runtime hooks.**
   `nim-baseline` lints a memory file when you run a command. `nim-index` meters tool-disclosure
   tokens when you run a command. `nim-profile` pre-resolves a config object a *project* calls
   before `runHarnessed()`. None of the 9 primitives ever fire automatically *during* an agent's
   live multi-turn session inside a workspace like bd-team. They are pre-flight checks a human has
   to remember to run — the exact same "optional-by-discipline" failure mode as everything else in
   this workspace.

3. **The Jul 17 root-cause report is the smoking gun.** A real, dated, evidenced incident: the
   agent wrote ~2,000 lines of a *different client's* Java/Spring/Postgres analysis into bd-team (a
   TypeScript/web3 research workspace), duplicated a cost-optimization task twice with contradicting
   numbers in the same session, and created a new skill file (`research-skill`) that silently claims
   the same territory as an existing one (`daily-research`). The report's own root-cause #4: **"the
   nim-skill harness was NEVER INVOKED for these tasks — zero session rows logged that day."** The
   harness that exists to prevent exactly this had a `.nim/agent-learnings.md` file sitting right
   there and was never called.

4. **A previously-undiscovered second layer: bd-team's `.claude/` config may be dead configuration
   under Kiro CLI.** This workspace runs on **Kiro CLI**, not Claude Code (confirmed via system
   context "kiro-cli chat"). Kiro CLI has its *own* native hook system — `.kiro/agents/*.json` with
   `agentSpawn` / `preToolUse` / `postToolUse` / `stop` triggers, plus `.kiro/steering/*.md` for
   persistent instructions. **bd-team has zero `.kiro/` directory anywhere.** The only Kiro config
   in the system context is `~/.kiro/agents/*` (23 generic language reviewers) and
   `~/.kiro/steering/*` (17 generic global steering files — the exact same files injected as
   "CONTEXT ENTRY" at the top of this session, confirming they're global, not workspace-scoped).
   Kiro's documentation gives zero indication it auto-reads `CLAUDE.md` or `.claude/settings.json`.
   That means the 5 PreToolUse safety hooks bd-team ships (`rm -rf` guard, force-push guard,
   pipe-to-shell guard, `--dangerously-skip-permissions` guard, `_ingest/` write-block) are Claude-
   Code-format hooks that may simply not be evaluated by the CLI actually running this workspace.
   **This has to be verified before it ships as a claim, not asserted** — see the pre-mortem.

5. **2026 AutoResearch confirms the fix pattern is industry-standard**: lifecycle hooks, not prose,
   are how deterministic agent enforcement works in 2026 ("hooks make the enforcement deterministic
   where the prompt makes it probabilistic" — Claude Code hooks reference). `claude-creation-guard`
   is a real, MIT, shipped skill doing exactly the missing existence-check pattern (5-way
   PROCEED/EXTEND/COMPOSE/ITERATE/BLOCK recommendation before creating any new artifact). "Cross-repo
   context" is a named, benchmarked 2026 industry problem (Cortex Engineering-in-Age-of-AI Benchmark:
   incidents-per-PR +23.5%, change-failure-rate +~30% since AI-adoption accelerated) — this is not an
   idiosyncratic bd-team problem, it's the industry's named failure mode and this workspace hit it.

## The fix (2 tracks)

**Track A — nim-skill core (ships in `/Users/phamdat/pqd/nim-skill`):** two new v0.5 primitives.

- **`nim-workspace`** — a hook-native (not CLI-only) primitive that runs on `PreToolUse`/`preToolUse`
  for `Write`/`Edit` calls. Three checks, same 5-way recommendation taxonomy as `claude-creation-guard`
  but generalized beyond skills to *any* file: (a) **identity** — does this content's declared
  subject matter match this workspace's declared stack? (b) **existence** — does a file/skill/pattern
  claiming this territory already exist? (c) **staleness** — is the workspace's own memory file
  (`product-state.md`/`CLAUDE.md`-equivalent) past its own stated cadence?
- **`nim-lessons`** — a persistent, queryable, auto-captured error/lesson log (distinct from
  `nim-memory`'s verify-result cache) so a mistake gets written once and is checked against on every
  future `PreToolUse` of a similar shape. Closes the "OpenClaw pattern" gap AutoResearch surfaced.
- A **dual hook-adapter layer** — thin wrappers that expose both primitives as real blocking hooks
  in *both* Claude Code's `.claude/settings.json` format and Kiro CLI's `.kiro/agents/*.json` format,
  because this workspace's own confusion about which CLI reads which config is itself evidence the
  adapter must be explicit, not assumed.

**Track B — bd-team wiring (ships in `/Users/phamdat/biz-team/bd-team`):** actually create the
`.kiro/` directory this workspace has never had, wire `nim-workspace` + `nim-lessons` into it as
real `preToolUse` hooks, and add a runtime verification task to settle the Kiro-vs-Claude-Code
question with evidence instead of inference.

## Gstack (informal, design-informing — not a formal product-pitch score)

F2 convergence 3/3 (four independent signals land the same week) · F3 only-X 3/3 (no other harness
combines hook-native existence+identity+subject-matter gating with a byte-identical rollback
contract) · F7 burden-of-proof-inverted 3/3 (the Jul 17 incident *is* the proof) · F12
contrarian-defensible 3/3 (goes against "prose instructions are enough," which is what this
workspace's own CLAUDE.md currently assumes). F1 cash flow: N/A — this is internal infra, not a
revenue play, and it is scored honestly low/NA rather than inflated to look ship-worthy on a frame
that doesn't apply.

## Ship plan

7-day sprint across both repos: Days 1-3 nim-skill core (`nim-workspace` + `nim-lessons` +
dual-format hook adapters + tests), Days 4-5 bd-team wiring (`.kiro/agents/default.json` +
`.claude/settings.json` patch + verification task), Days 6-7 dogfood + verify + retro. ~46 bite-sized
tasks. Full detail in `06-implementation-tasks.md`.
